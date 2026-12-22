package listings

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/text/unicode/norm"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/notifications"
)

// Problems a caller can explain, besides those of the items module.
var (
	ErrNotVerified = errors.New("only verified sellers with a name can sell")
	ErrNotAdmin    = errors.New("only admins can do this")
	ErrNotWaiting  = errors.New("the listing is no longer waiting for review")
)

const (
	city        = "TP. Hồ Chí Minh" // The first version covers one city.
	maxDays     = 90
	pageSize    = 24
	inReview    = "in_review"
	published   = "published"
	rejected    = "rejected"
	maxNoteRune = 500
)

// Draft is what a seller fills in to sell an item.
type Draft struct {
	ItemID    string `json:"itemId" format:"uuid"`
	Price     int64  `json:"price" doc:"Whole đồng"`
	Condition string `json:"condition" enum:"nhu-moi,tot,da-dung"`
	Flaws     string `json:"flaws,omitempty" maxLength:"1000"`
	Ward      string `json:"ward" maxLength:"200" doc:"Public. The exact address is never asked for here"`
	MustGoBy  string `json:"mustGoBy" maxLength:"10" doc:"The last day it is for sale, such as 2026-03-14"`
}

// PublicCoverage is what the public sees of a warranty or an insurance policy.
type PublicCoverage struct {
	Provider     string `json:"provider"`
	EndsOn       string `json:"endsOn"`
	Transferable bool   `json:"transferable"`
}

// PublicItem is what the public sees of an item. It is stored as it was reviewed.
type PublicItem struct {
	Category     string          `json:"category" enum:"sofa,ban-ghe,giuong,tu-lanh,may-giat,den"`
	Name         string          `json:"name"`
	Brand        string          `json:"brand,omitempty"`
	Model        string          `json:"model,omitempty"`
	Size         string          `json:"size,omitempty"`
	Material     string          `json:"material,omitempty"`
	PurchasedOn  string          `json:"purchasedOn"`
	PurchaseTime string          `json:"purchaseTime,omitempty"`
	PricePaid    int64           `json:"pricePaid"`
	Warranty     *PublicCoverage `json:"warranty,omitempty"`
	Insurance    *PublicCoverage `json:"insurance,omitempty"`
	Photos       []string        `json:"photos" nullable:"false" doc:"Photo ids, best first"`
	Papers       []string        `json:"papers" nullable:"false" enum:"receipt,warranty,insurance,manual,other" doc:"Which papers come with it. The papers themselves are private"`
}

// Listing is what everyone may see.
type Listing struct {
	ID          string     `json:"id" format:"uuid"`
	Price       int64      `json:"price"`
	Condition   string     `json:"condition" enum:"nhu-moi,tot,da-dung"`
	Flaws       string     `json:"flaws,omitempty"`
	Ward        string     `json:"ward"`
	City        string     `json:"city"`
	MustGoBy    string     `json:"mustGoBy"`
	PublishedAt *time.Time `json:"publishedAt,omitempty"`
	SellerName  string     `json:"sellerName"`
	Held        bool       `json:"held" doc:"Someone is about to collect it, so it cannot be reserved now"`
	Item        PublicItem `json:"item"`

	itemID, sellerID, status, note string
}

// OwnListing adds what only the seller sees.
type OwnListing struct {
	Listing
	ItemID     string `json:"itemId" format:"uuid"`
	Status     string `json:"status" enum:"in_review,rejected,published,withdrawn,sold"`
	ReviewNote string `json:"reviewNote,omitempty" doc:"Why it was rejected"`
}

// Search says which listings to show. Empty fields do not filter.
type Search struct {
	Text     string
	Category string
	MaxPrice int64
	Warranty bool
	IDs      []string
	Sort     string // "newest", "cheapest" or "dearest".
	Page     int    // From 1.
}

// Service holds the listing rules.
type Service struct {
	store    store
	accounts *accounts.Service
	items    *items.Service
}

// NewService connects the listing rules to the database, the accounts, the items and the news.
func NewService(pool *pgxpool.Pool, accounts *accounts.Service, items *items.Service, news *notifications.Service) *Service {
	return &Service{store: store{pool, items, news}, accounts: accounts, items: items}
}

// Submit puts an item up for review. It appears in public only after an admin approves it.
func (s *Service) Submit(ctx context.Context, seller accounts.User, d Draft) (OwnListing, error) {
	if seller.Suspension != "" {
		return OwnListing{}, accounts.ErrSuspended
	}
	if !seller.Verified || seller.DisplayName == nil {
		return OwnListing{}, ErrNotVerified
	}
	d, err := clean(d, time.Now())
	if err != nil {
		return OwnListing{}, err
	}
	l, err := s.store.create(ctx, seller.ID, d)
	if err != nil {
		return OwnListing{}, err
	}
	l.SellerName = *seller.DisplayName
	return own(l), nil
}

// Find returns one page of public listings and how many there are in all.
func (s *Service) Find(ctx context.Context, search Search) ([]Listing, int64, error) {
	found, total, err := s.store.search(ctx, search)
	if err != nil {
		return nil, 0, err
	}
	return found, total, s.addNames(ctx, found)
}

// Get returns a public listing.
func (s *Service) Get(ctx context.Context, id string) (Listing, error) {
	found, _, err := s.Find(ctx, Search{IDs: []string{id}, Page: 1})
	if err != nil {
		return Listing{}, err
	}
	if len(found) == 0 {
		return Listing{}, items.ErrNotFound
	}
	return found[0], nil
}

// Own returns the latest listing of each of the seller's items.
func (s *Service) Own(ctx context.Context, seller accounts.User) ([]OwnListing, error) {
	found, err := s.store.own(ctx, seller.ID)
	if err != nil {
		return nil, err
	}
	out := make([]OwnListing, len(found))
	for i, l := range found {
		if seller.DisplayName != nil {
			l.SellerName = *seller.DisplayName
		}
		out[i] = own(l)
	}
	return out, nil
}

// Withdraw takes the seller's listing down, so the item can change again.
func (s *Service) Withdraw(ctx context.Context, sellerID, id string) error {
	return s.store.withdraw(ctx, sellerID, id)
}

// Waiting returns the listings an admin has to look at, oldest first.
func (s *Service) Waiting(ctx context.Context, admin accounts.User) ([]Listing, error) {
	if admin.Role != "admin" {
		return nil, ErrNotAdmin
	}
	found, err := s.store.waiting(ctx)
	if err != nil {
		return nil, err
	}
	return found, s.addNames(ctx, found)
}

// Review publishes a waiting listing, or rejects it with a reason the seller will read.
func (s *Service) Review(ctx context.Context, admin accounts.User, id string, approve bool, note string) error {
	if admin.Role != "admin" {
		return ErrNotAdmin
	}
	note = strings.TrimSpace(note)
	if utf8.RuneCountInString(note) > maxNoteRune || !approve && note == "" {
		return &items.FieldError{Field: "note", Message: "must have 1 to 500 characters"}
	}
	if approve {
		return s.store.review(ctx, admin.ID, id, published, "")
	}
	return s.store.review(ctx, admin.ID, id, rejected, note)
}

// Photo returns a photo of a listing and whether everyone may see it.
// Before it is published only the seller and admins may. viewer is nil for a guest.
func (s *Service) Photo(ctx context.Context, viewer *accounts.User, id, photoID string) (data []byte, public bool, err error) {
	l, err := s.store.get(ctx, id)
	if err != nil {
		return nil, false, err
	}
	public = l.status == published
	// The seller only while it waits: later the item, and its photos, may belong to someone else.
	mayLook := public || viewer != nil && (viewer.Role == "admin" || viewer.ID == l.sellerID && l.status == inReview)
	if !mayLook || !slices.Contains(l.Item.Photos, photoID) {
		return nil, false, items.ErrNotFound
	}
	data, err = s.items.ReadPhoto(ctx, l.itemID, photoID)
	return data, public, err
}

func (s *Service) addNames(ctx context.Context, listings []Listing) error {
	ids := make([]string, len(listings))
	for i, l := range listings {
		ids[i] = l.sellerID
	}
	sellers, err := s.accounts.Contacts(ctx, ids)
	for i := range listings {
		listings[i].SellerName = sellers[listings[i].sellerID].Name
	}
	return err
}

func own(l Listing) OwnListing {
	return OwnListing{Listing: l, ItemID: l.itemID, Status: l.status, ReviewNote: l.note}
}

// clean trims the draft and checks it.
func clean(d Draft, now time.Time) (Draft, error) {
	if err := items.CheckPrice("price", d.Price); err != nil {
		return d, err
	}
	if err := items.CleanText("ward", &d.Ward, true); err != nil {
		return d, err
	}
	d.Flaws = strings.TrimSpace(strings.ReplaceAll(d.Flaws, "\r\n", "\n"))
	hidden := func(r rune) bool { return r != '\n' && unicode.IsControl(r) }
	if utf8.RuneCountInString(d.Flaws) > maxNoteRune || strings.ContainsFunc(d.Flaws, hidden) {
		return d, &items.FieldError{Field: "flaws", Message: "is longer than 500 characters or cannot be shown"}
	}
	last, err := items.ParseDate("mustGoBy", d.MustGoBy)
	if err != nil {
		return d, err
	}
	// last is the start of its day in Vietnam, so today is already in the past.
	if last.Before(now) || last.After(now.AddDate(0, 0, maxDays)) {
		return d, &items.FieldError{Field: "mustGoBy", Message: "must be within the next 90 days"}
	}
	return d, nil
}

// publicItem leaves out everything private: numbers, start dates and the papers themselves.
func publicItem(item items.Item) PublicItem {
	coverage := func(c *items.Coverage) *PublicCoverage {
		if c == nil {
			return nil
		}
		return &PublicCoverage{Provider: c.Provider, EndsOn: c.EndsOn, Transferable: c.Transferable}
	}
	p := PublicItem{
		Category: item.Category, Name: item.Name, Brand: item.Brand, Model: item.Model,
		Size: item.Size, Material: item.Material,
		PurchasedOn: item.PurchasedOn, PurchaseTime: item.PurchaseTime, PricePaid: item.PricePaid,
		Warranty: coverage(item.Warranty), Insurance: coverage(item.Insurance),
		Photos: []string{}, Papers: []string{},
	}
	for _, f := range item.Files {
		if f.Kind == "photo" {
			p.Photos = append(p.Photos, f.ID)
		} else if !slices.Contains(p.Papers, f.Kind) {
			p.Papers = append(p.Papers, f.Kind)
		}
	}
	return p
}

var categoryNames = map[string]string{
	"sofa": "sofa", "ban-ghe": "bàn ghế", "giuong": "giường", "tu-lanh": "tủ lạnh", "may-giat": "máy giặt", "den": "đèn",
}

// plain lets "tu lanh" find "Tủ lạnh".
func plain(text string) string {
	text = strings.Map(func(r rune) rune {
		if unicode.Is(unicode.Mn, r) {
			return -1
		}
		return r
	}, norm.NFD.String(strings.ToLower(text)))
	return strings.ReplaceAll(text, "đ", "d")
}

// patterns turns a search into one LIKE pattern for each word.
func patterns(text string) []string {
	out := []string{}
	for _, word := range strings.Fields(plain(text)) {
		out = append(out, "%"+strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(word)+"%")
	}
	return out
}
