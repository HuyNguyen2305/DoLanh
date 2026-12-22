package items

import (
	"context"
	"errors"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/storage"
)

// Problems a caller can explain. Anything else is an internal error.
var (
	ErrNotFound = errors.New("item not found")
	ErrTooMany  = errors.New("too many items")
	ErrListed   = errors.New("the item is for sale, so it cannot change")
	ErrHistory  = errors.New("the item came from someone here, so its record stays")
)

// FieldError says which field of the details is wrong, such as "warranty.endsOn".
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

const (
	maxItems = 200
	minPrice = 1_000 // Less is a typing mistake, such as "9,5" for 9.5 million.
	maxPrice = 10_000_000_000
	timeOnly = "15:04"
)

// Vietnam has one time zone and no summer time.
var vietnam = time.FixedZone("Asia/Ho_Chi_Minh", 7*60*60)

// Details are what the owner fills in. Dates and times are Vietnamese, as on the receipt.
type Details struct {
	Category     string    `json:"category" enum:"sofa,ban-ghe,giuong,tu-lanh,may-giat,den"`
	Name         string    `json:"name" maxLength:"200"`
	Brand        string    `json:"brand,omitempty" maxLength:"200"`
	Model        string    `json:"model,omitempty" maxLength:"200"`
	Size         string    `json:"size,omitempty" maxLength:"200"`
	Material     string    `json:"material,omitempty" maxLength:"200"`
	PurchasedOn  string    `json:"purchasedOn" doc:"Such as 2026-03-14" maxLength:"10"`
	PurchaseTime string    `json:"purchaseTime,omitempty" doc:"Such as 14:30. Many receipts show none" maxLength:"5"`
	PricePaid    int64     `json:"pricePaid" doc:"Whole đồng"`
	Warranty     *Coverage `json:"warranty,omitempty"`
	Insurance    *Coverage `json:"insurance,omitempty"`
}

// Coverage is a warranty or an insurance policy.
type Coverage struct {
	Provider     string `json:"provider" maxLength:"200"`
	Number       string `json:"number,omitempty" doc:"Private. Only the owner sees it" maxLength:"200"`
	StartsOn     string `json:"startsOn,omitempty" doc:"The purchase date if left out" maxLength:"10"`
	EndsOn       string `json:"endsOn" doc:"The last day covered" maxLength:"10"`
	Transferable bool   `json:"transferable" doc:"The owner checked that it passes to the next owner"`
}

// Item is one thing a person owns, with its record.
type Item struct {
	ID string `json:"id" format:"uuid"`
	Details
	Listed     bool   `json:"listed" doc:"For sale or in review, so it cannot change"`
	HandedOver bool   `json:"handedOver" doc:"It came from another person here, so its details and older papers stay as they are"`
	Files      []File `json:"files" nullable:"false" doc:"Oldest first"`
}

// Service holds the item rules.
type Service struct {
	store    store
	accounts *accounts.Service
	files    storage.Files
	drawing  chan struct{} // One place for each photo being drawn.
}

// NewService connects the item rules to the database, the accounts and the file storage.
func NewService(pool *pgxpool.Pool, accounts *accounts.Service, files storage.Files) *Service {
	return &Service{store: store{pool}, accounts: accounts, files: files, drawing: make(chan struct{}, 2)}
}

// List returns everything the user owns, newest first.
func (s *Service) List(ctx context.Context, ownerID string) ([]Item, error) {
	return s.store.list(ctx, ownerID, "")
}

// Get returns one item. Someone else's item is not found, so nobody can tell that it exists.
func (s *Service) Get(ctx context.Context, ownerID, id string) (Item, error) {
	found, err := s.store.list(ctx, ownerID, id)
	if err != nil {
		return Item{}, err
	}
	if len(found) == 0 {
		return Item{}, ErrNotFound
	}
	return found[0], nil
}

// Create records a new item. Publishing it is a separate step that needs a verified seller.
func (s *Service) Create(ctx context.Context, ownerID string, d Details) (Item, error) {
	d, err := clean(d, time.Now())
	if err != nil {
		return Item{}, err
	}
	id, err := s.store.create(ctx, ownerID, d)
	return Item{ID: id, Details: d, Files: []File{}}, err
}

// Update replaces all details of an item.
func (s *Service) Update(ctx context.Context, ownerID, id string, d Details) (Item, error) {
	d, err := clean(d, time.Now())
	if err != nil {
		return Item{}, err
	}
	if err := s.store.update(ctx, ownerID, id, d); err != nil {
		return Item{}, err
	}
	return s.Get(ctx, ownerID, id)
}

// Delete removes an item, its record and its files.
func (s *Service) Delete(ctx context.Context, ownerID, id string) error {
	keys, err := s.store.delete(ctx, ownerID, id)
	if err == nil {
		s.removeFiles(ctx, keys...)
	}
	return err
}

// clean trims the details and checks them.
func clean(d Details, now time.Time) (Details, error) {
	for _, f := range []struct {
		field    string
		value    *string
		required bool
	}{
		{"name", &d.Name, true},
		{"brand", &d.Brand, false},
		{"model", &d.Model, false},
		{"size", &d.Size, false},
		{"material", &d.Material, false},
	} {
		if err := CleanText(f.field, f.value, f.required); err != nil {
			return d, err
		}
	}

	bought, err := ParseDate("purchasedOn", d.PurchasedOn)
	if err != nil {
		return d, err
	}
	if bought.After(now) {
		return d, &FieldError{"purchasedOn", "is in the future"}
	}
	if d.PurchaseTime != "" {
		clock, err := time.Parse(timeOnly, d.PurchaseTime)
		if err != nil {
			return d, &FieldError{"purchaseTime", "is not a time such as 14:30"}
		}
		at := bought.Add(time.Duration(clock.Hour())*time.Hour + time.Duration(clock.Minute())*time.Minute)
		if at.After(now) {
			return d, &FieldError{"purchaseTime", "is in the future"}
		}
		d.PurchaseTime = clock.Format(timeOnly)
	}
	if err := CheckPrice("pricePaid", d.PricePaid); err != nil {
		return d, err
	}

	if d.Warranty, err = cleanCoverage("warranty", d.Warranty, d.PurchasedOn); err != nil {
		return d, err
	}
	d.Insurance, err = cleanCoverage("insurance", d.Insurance, d.PurchasedOn)
	return d, err
}

func cleanCoverage(field string, in *Coverage, purchasedOn string) (*Coverage, error) {
	if in == nil {
		return nil, nil
	}
	c := *in
	if err := CleanText(field+".provider", &c.Provider, true); err != nil {
		return nil, err
	}
	if err := CleanText(field+".number", &c.Number, false); err != nil {
		return nil, err
	}
	if c.StartsOn == "" {
		c.StartsOn = purchasedOn
	}
	start, err := ParseDate(field+".startsOn", c.StartsOn)
	if err != nil {
		return nil, err
	}
	end, err := ParseDate(field+".endsOn", c.EndsOn)
	if err != nil {
		return nil, err
	}
	if end.Before(start) {
		return nil, &FieldError{field + ".endsOn", "is before the start"}
	}
	return &c, nil
}

// CleanText trims a text and checks that it is at most 100 characters that can be shown.
func CleanText(field string, value *string, required bool) error {
	*value = strings.TrimSpace(*value)
	switch {
	case required && *value == "":
		return &FieldError{field, "is empty"}
	case utf8.RuneCountInString(*value) > 100:
		return &FieldError{field, "is longer than 100 characters"}
	case strings.ContainsFunc(*value, unicode.IsControl):
		return &FieldError{field, "has characters that cannot be shown"}
	}
	return nil
}

// ParseDate returns the start of that day in Vietnam.
func ParseDate(field, value string) (time.Time, error) {
	day, err := time.ParseInLocation(time.DateOnly, value, vietnam)
	if err != nil || day.Year() < 1950 || day.Year() > 2100 {
		return time.Time{}, &FieldError{field, "is not a date such as 2026-03-14"}
	}
	return day, nil
}

// CheckPrice refuses amounts that must be a mistake.
func CheckPrice(field string, amount int64) error {
	if amount < minPrice || amount > maxPrice {
		return &FieldError{field, "must be between 1.000 and 10.000.000.000 đồng"}
	}
	return nil
}
