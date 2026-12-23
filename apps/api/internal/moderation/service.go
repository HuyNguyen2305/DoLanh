package moderation

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/handovers"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/listings"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/messages"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/notifications"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

// Problems a caller can explain, besides those of the other modules.
var (
	ErrOwn      = errors.New("this is about yourself")
	ErrReported = errors.New("you already reported this, and it is still open")
	ErrTooMany  = errors.New("too many reports today")
	ErrGone     = errors.New("the listing is not up any more")
)

const (
	maxPerDay = 10

	aboutListing      = "listing"
	aboutConversation = "conversation"
	aboutHold         = "hold"
)

// NewReport is what a person fills in to report something.
type NewReport struct {
	About    string `json:"about" enum:"listing,conversation,hold"`
	TargetID string `json:"targetId" format:"uuid" doc:"The listing, conversation or hold"`
	Reason   string `json:"reason" enum:"scam,wrong_info,prohibited,abuse,handover,other"`
	Note     string `json:"note,omitempty" doc:"What happened, up to 1000 characters. Needed for a hold and for the reason other"`
}

// Summary is one reported thing in the list of what waits for an admin.
type Summary struct {
	ID          string    `json:"id" format:"uuid" doc:"The oldest open report about it"`
	About       string    `json:"about" enum:"listing,conversation,hold"`
	Reason      string    `json:"reason" enum:"scam,wrong_info,prohibited,abuse,handover,other"`
	ItemName    string    `json:"itemName"`
	SubjectName string    `json:"subjectName" doc:"Who it is about"`
	Reports     int64     `json:"reports" doc:"How many people reported it"`
	CreatedAt   time.Time `json:"createdAt"`
}

// Party is someone in a report, as an admin sees them.
type Party struct {
	ID         string `json:"id" format:"uuid"`
	Name       string `json:"name"`
	Phone      string `json:"phone"`
	Admin      bool   `json:"admin" doc:"Cannot be suspended"`
	Suspension string `json:"suspension,omitempty" doc:"Why they are suspended"`
	Reports    int64  `json:"reports" doc:"How many reports were ever made about them"`
}

// Complaint is what one person said.
type Complaint struct {
	ReporterID string    `json:"reporterId" format:"uuid"`
	SubjectID  string    `json:"subjectId" format:"uuid"`
	Reason     string    `json:"reason" enum:"scam,wrong_info,prohibited,abuse,handover,other"`
	Note       string    `json:"note,omitempty"`
	CreatedAt  time.Time `json:"createdAt"`
}

// Case is one reported thing with everything an admin needs to decide.
type Case struct {
	About      string               `json:"about" enum:"listing,conversation,hold"`
	ItemName   string               `json:"itemName"`
	Complaints []Complaint          `json:"complaints" nullable:"false"`
	People     []Party              `json:"people" nullable:"false"`
	Listing    *listings.OwnListing `json:"listing,omitempty" doc:"Missing once the item was deleted"`
	Hold       *handovers.Facts     `json:"hold,omitempty" doc:"Only for a reported hold"`
	SellerID   string               `json:"sellerId,omitempty" doc:"Which of the people sells. Missing when a reported hold was deleted with its item"`
	Messages   []messages.Said      `json:"messages,omitempty" doc:"Only for a reported conversation, up to the moment of the last report"`
}

// Decision closes every open report about one thing.
type Decision struct {
	Action  string `json:"action" enum:"dismiss,take_down,complete_hold,cancel_hold" doc:"dismiss changes nothing"`
	Suspend string `json:"suspend,omitempty" format:"uuid" doc:"Also suspend this person, one of those in the case"`
	Note    string `json:"note,omitempty" doc:"Why. Needed unless nothing changes. The seller or the suspended person reads it"`
}

// Service holds the rules for reports and what admins may do about them.
type Service struct {
	pool     *pgxpool.Pool
	accounts *accounts.Service
	listings *listings.Service
	holds    *handovers.Service
	chats    *messages.Service
	news     *notifications.Service
}

// NewService connects the rules to the database and the modules an admin acts on.
func NewService(pool *pgxpool.Pool, accounts *accounts.Service, listings *listings.Service, holds *handovers.Service, chats *messages.Service, news *notifications.Service) *Service {
	return &Service{pool: pool, accounts: accounts, listings: listings, holds: holds, chats: chats, news: news}
}

// Report tells the admins about a public listing, or about a conversation or hold the reporter is part of.
func (s *Service) Report(ctx context.Context, reporterID string, d NewReport) error {
	shortest := 0
	if d.About == aboutHold || d.Reason == "other" {
		shortest = 1
	}
	note, err := messages.Clean("note", d.Note, shortest)
	if err != nil {
		return err
	}
	r := db.CreateReportParams{About: d.About, Reason: d.Reason, Note: toText(note)}
	subject := ""
	switch d.About {
	case aboutListing:
		offer, err := s.listings.Offer(ctx, d.TargetID)
		if err != nil {
			return err
		}
		subject, r.ItemName, r.ListingID = offer.SellerID, offer.ItemName, toUUID(d.TargetID)
	case aboutConversation:
		c, _, err := s.chats.Get(ctx, reporterID, d.TargetID)
		if err != nil {
			return err
		}
		subject, r.ItemName, r.ListingID = c.OtherID, c.ItemName, toUUID(c.ListingID)
	case aboutHold:
		h, err := s.holds.Facts(ctx, toUUID(d.TargetID))
		if err != nil {
			return err
		}
		switch reporterID {
		case h.BuyerID.String():
			subject = h.SellerID.String()
		case h.SellerID.String():
			subject = h.BuyerID.String()
		default:
			return items.ErrNotFound
		}
		r.ItemName, r.ListingID = h.ItemName, h.ListingID
	}
	if subject == reporterID {
		return ErrOwn
	}
	r.ReporterID, r.SubjectID, r.TargetID = toUUID(reporterID), toUUID(subject), toUUID(d.TargetID)

	q := db.New(s.pool)
	// shortcut: parallel reports can pass the limit by a few, lock the user if it must be exact.
	n, err := q.CountReportsLastDay(ctx, r.ReporterID)
	if err != nil {
		return err
	}
	if n >= maxPerDay {
		return ErrTooMany
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		added, err := db.New(tx).CreateReport(ctx, r)
		if err != nil {
			return err
		}
		if added == 0 {
			return ErrReported
		}
		admins, err := s.accounts.Admins(ctx, tx)
		if err != nil {
			return err
		}
		for _, admin := range admins {
			if admin == r.ReporterID {
				continue
			}
			if err := s.news.Add(ctx, tx, admin, r.ListingID, notifications.ReportReceived, r.ItemName); err != nil {
				return err
			}
		}
		return nil
	})
}

// Waiting returns what was reported and not decided yet, the longest waiting first.
func (s *Service) Waiting(ctx context.Context, admin accounts.User) ([]Summary, error) {
	if admin.Role != "admin" {
		return nil, listings.ErrNotAdmin
	}
	rows, err := db.New(s.pool).ListOpenReports(ctx)
	if err != nil {
		return nil, err
	}
	ids := make([]pgtype.UUID, len(rows))
	for i, row := range rows {
		ids[i] = row.Report.SubjectID
	}
	names := map[string]string{}
	people, err := s.accounts.Users(ctx, s.pool, ids...)
	for _, p := range people {
		names[p.ID] = name(p)
	}
	out := make([]Summary, len(rows))
	for i, row := range rows {
		r := row.Report
		out[i] = Summary{
			ID: r.ID.String(), About: r.About, Reason: r.Reason, ItemName: r.ItemName,
			SubjectName: names[r.SubjectID.String()], Reports: row.Count, CreatedAt: r.CreatedAt,
		}
	}
	return out, err
}

// Open returns the case a report belongs to. Reading a conversation this way is written down.
func (s *Service) Open(ctx context.Context, admin accounts.User, id string) (Case, error) {
	if admin.Role != "admin" {
		return Case{}, listings.ErrNotAdmin
	}
	q := db.New(s.pool)
	reports, err := q.ListSameTarget(ctx, toUUID(id))
	if err != nil {
		return Case{}, err
	}
	if len(reports) == 0 {
		return Case{}, items.ErrNotFound
	}
	first, last := reports[0], reports[len(reports)-1]
	out := Case{About: first.About, ItemName: first.ItemName, Complaints: make([]Complaint, len(reports))}
	for i, r := range reports {
		out.Complaints[i] = Complaint{
			ReporterID: r.ReporterID.String(), SubjectID: r.SubjectID.String(),
			Reason: r.Reason, Note: r.Note.String, CreatedAt: r.CreatedAt,
		}
	}
	if out.People, err = s.people(ctx, reports); err != nil {
		return Case{}, err
	}
	if first.ListingID.Valid {
		l, err := s.listings.Any(ctx, first.ListingID.String())
		if err != nil && !errors.Is(err, items.ErrNotFound) {
			return Case{}, err
		}
		if err == nil {
			out.Listing = &l
		}
	}
	switch first.About {
	case aboutListing:
		out.SellerID = first.SubjectID.String()
	case aboutHold:
		h, err := s.holds.Facts(ctx, first.TargetID)
		if err != nil && !errors.Is(err, items.ErrNotFound) {
			return Case{}, err
		}
		if err == nil {
			out.Hold, out.SellerID = &h, h.SellerID.String()
		}
	case aboutConversation:
		// First, so that nobody reads one without a trace.
		if err := audit(ctx, q, admin, "read_conversation", first.ID, pgtype.UUID{}, ""); err != nil {
			return Case{}, err
		}
		if out.SellerID, out.Messages, err = s.chats.Until(ctx, first.TargetID, last.CreatedAt); err != nil {
			return Case{}, err
		}
	}
	return out, nil
}

// Decide acts on a case and closes its reports, or changes nothing at all.
func (s *Service) Decide(ctx context.Context, admin accounts.User, id string, d Decision) error {
	if admin.Role != "admin" {
		return listings.ErrNotAdmin
	}
	shortest := 1
	if d.Action == "dismiss" && d.Suspend == "" {
		shortest = 0
	}
	note, err := messages.Clean("note", d.Note, shortest)
	if err != nil {
		return err
	}
	by := toUUID(admin.ID)
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		// A second admin waits here, and then finds nothing open.
		reports, err := q.LockSameTarget(ctx, toUUID(id))
		if err != nil {
			return err
		}
		if len(reports) == 0 {
			return items.ErrNotFound
		}
		first := reports[0]
		switch d.Action {
		case "take_down":
			if !first.ListingID.Valid {
				return ErrGone
			}
			if err := s.holds.EndOpen(ctx, tx, pgtype.UUID{}, first.ListingID); err != nil {
				return err
			}
			n, err := s.listings.TakeDown(ctx, tx, first.ListingID, pgtype.UUID{}, by, note)
			if err != nil {
				return err
			}
			if n == 0 {
				return ErrGone
			}
		case "complete_hold", "cancel_hold":
			if first.About != aboutHold {
				return handovers.ErrNotOpen
			}
			if err := s.holds.Settle(ctx, tx, first.TargetID, by, d.Action == "complete_hold", note); err != nil {
				return err
			}
		}
		if err := audit(ctx, q, admin, d.Action, first.ID, pgtype.UUID{}, note); err != nil {
			return err
		}
		if d.Suspend != "" {
			if err := s.suspend(ctx, tx, admin, reports, toUUID(d.Suspend), note); err != nil {
				return err
			}
		}
		ids := make([]pgtype.UUID, len(reports))
		for i, r := range reports {
			ids[i] = r.ID
		}
		return q.CloseReports(ctx, ids)
	})
}

// suspend stops one of the people in a case, and ends what they have open.
func (s *Service) suspend(ctx context.Context, tx pgx.Tx, admin accounts.User, reports []db.Report, who pgtype.UUID, reason string) error {
	if !slices.ContainsFunc(reports, func(r db.Report) bool { return r.SubjectID == who || r.ReporterID == who }) {
		return items.ErrNotFound
	}
	// First, because a new hold or message is refused from here on.
	if err := s.accounts.Suspend(ctx, tx, who, reason); err != nil {
		return err
	}
	if err := s.holds.EndOpen(ctx, tx, who, pgtype.UUID{}); err != nil {
		return err
	}
	if _, err := s.listings.TakeDown(ctx, tx, pgtype.UUID{}, who, toUUID(admin.ID), reason); err != nil {
		return err
	}
	return audit(ctx, db.New(tx), admin, "suspend", reports[0].ID, who, reason)
}

// Suspended returns everyone who is suspended.
func (s *Service) Suspended(ctx context.Context, admin accounts.User) ([]Party, error) {
	if admin.Role != "admin" {
		return nil, listings.ErrNotAdmin
	}
	found, err := s.accounts.Suspended(ctx)
	if err != nil {
		return nil, err
	}
	return s.parties(ctx, found)
}

// Restore ends a suspension. Listings that were taken down stay down, and can be sent in again.
func (s *Service) Restore(ctx context.Context, admin accounts.User, userID string) error {
	if admin.Role != "admin" {
		return listings.ErrNotAdmin
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := s.accounts.Restore(ctx, tx, toUUID(userID)); err != nil {
			return err
		}
		return audit(ctx, db.New(tx), admin, "restore", pgtype.UUID{}, toUUID(userID), "")
	})
}

func (s *Service) people(ctx context.Context, reports []db.Report) ([]Party, error) {
	ids := []pgtype.UUID{}
	for _, r := range reports {
		ids = append(ids, r.SubjectID, r.ReporterID)
	}
	found, err := s.accounts.Users(ctx, s.pool, ids...)
	if err != nil {
		return nil, err
	}
	return s.parties(ctx, found)
}

func (s *Service) parties(ctx context.Context, users []accounts.User) ([]Party, error) {
	ids := make([]pgtype.UUID, len(users))
	for i, u := range users {
		ids[i] = toUUID(u.ID)
	}
	rows, err := db.New(s.pool).CountReportsAbout(ctx, ids)
	counts := map[string]int64{}
	for _, row := range rows {
		counts[row.SubjectID.String()] = row.Count
	}
	out := make([]Party, len(users))
	for i, u := range users {
		out[i] = Party{
			ID: u.ID, Name: name(u), Phone: u.Phone, Admin: u.Role == "admin",
			Suspension: u.Suspension, Reports: counts[u.ID],
		}
	}
	return out, err
}

func audit(ctx context.Context, q *db.Queries, admin accounts.User, action string, report, user pgtype.UUID, note string) error {
	return q.AddAudit(ctx, db.AddAuditParams{
		AdminID: toUUID(admin.ID), Action: action, ReportID: report, UserID: user, Note: toText(note),
	})
}

func name(u accounts.User) string {
	if u.DisplayName == nil {
		return ""
	}
	return *u.DisplayName
}

// The ids were checked before, by Huma or by the database, so one that is no id finds nothing.
func toUUID(s string) (id pgtype.UUID) {
	_ = id.Scan(s)
	return id
}

// An empty text is stored as NULL.
func toText(s string) pgtype.Text { return pgtype.Text{String: s, Valid: s != ""} }
