package accounts

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"errors"
	"fmt"
	"math/big"
	"regexp"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/identity"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/notify"
)

// Problems a caller can fix. Anything else is an internal error.
var (
	ErrInvalidPhone = errors.New("not a Vietnamese mobile number")
	ErrInvalidName  = errors.New("name must have 1 to 60 characters")
	ErrTooManyCodes = errors.New("too many codes requested for this phone")
	ErrSendFailed   = errors.New("code could not be sent")
	ErrWrongCode    = errors.New("code is wrong, used or expired")
	ErrSignedOut    = errors.New("not signed in")
)

// User is a person with an account. DisplayName is nil until they choose one.
type User struct {
	ID          string  `json:"id" format:"uuid"`
	Phone       string  `json:"phone" doc:"International format, such as +84901234567"`
	DisplayName *string `json:"displayName" nullable:"true"`
	Role        string  `json:"role" enum:"user,admin"`
	Verified    bool    `json:"verified" doc:"Passed an identity check, so may publish"`
	Suspension  string  `json:"suspension,omitempty" doc:"Why the account may not sell, reserve or write. Missing for everyone else"`
}

// Session is a new sign-in. Token is shown only once.
type Session struct {
	Token     string    `json:"token"`
	ExpiresAt time.Time `json:"expiresAt"`
	User      User      `json:"user"`
}

// Service holds the account rules.
type Service struct {
	store    store
	sender   notify.CodeSender
	identity identity.Provider
}

// NewService connects the account rules to the database and the outside services.
func NewService(pool *pgxpool.Pool, sender notify.CodeSender, provider identity.Provider) *Service {
	return &Service{store: store{pool}, sender: sender, identity: provider}
}

// RequestCode sends a sign-in code and returns the challenge to present with it.
//
// shortcut: limits are per phone only, add per-visitor and daily total limits before a paid sender is connected.
func (s *Service) RequestCode(ctx context.Context, rawPhone string) (challenge string, err error) {
	phone, err := normalizePhone(rawPhone)
	if err != nil {
		return "", err
	}
	n, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		return "", err
	}
	code := fmt.Sprintf("%06d", n)
	challenge = rand.Text()
	if err := s.store.saveCode(ctx, phone, hash(challenge), hash(challenge+code)); err != nil {
		return "", err
	}
	// Sent here and not as a job, because a job would keep the readable code in the database.
	if err := s.sender.SendCode(ctx, phone, code); err != nil {
		return "", fmt.Errorf("%w: %w", ErrSendFailed, err)
	}
	return challenge, nil
}

// SignIn checks a code and starts a session, creating the user on their first visit.
func (s *Service) SignIn(ctx context.Context, challenge, code string) (Session, error) {
	phone, want, err := s.store.tryCode(ctx, hash(challenge))
	if err != nil {
		return Session{}, err
	}
	if subtle.ConstantTimeCompare(hash(challenge+code), want) != 1 {
		return Session{}, ErrWrongCode
	}
	token := rand.Text()
	user, expiresAt, err := s.store.startSession(ctx, phone, hash(challenge), hash(token))
	if err != nil {
		return Session{}, err
	}
	return Session{Token: token, ExpiresAt: expiresAt, User: user}, nil
}

// Authenticate returns the user a session token belongs to.
func (s *Service) Authenticate(ctx context.Context, token string) (User, error) {
	return s.store.sessionUser(ctx, hash(token))
}

// SignOut ends a session. Ending one that is already over is not an error.
func (s *Service) SignOut(ctx context.Context, token string) error {
	return s.store.endSession(ctx, hash(token))
}

// SetName changes the name other people see.
func (s *Service) SetName(ctx context.Context, userID, name string) (User, error) {
	name = strings.TrimSpace(name)
	if n := utf8.RuneCountInString(name); n < 1 || n > 60 || strings.ContainsFunc(name, unicode.IsControl) {
		return User{}, ErrInvalidName
	}
	return s.store.setName(ctx, userID, name)
}

// Contact is how to reach someone. Show the phone only to people who agreed to meet.
type Contact struct{ Name, Phone string }

// Contacts returns how to reach these users, by their id.
func (s *Service) Contacts(ctx context.Context, ids []string) (map[string]Contact, error) {
	return s.store.contacts(ctx, ids)
}

func hash(s string) []byte {
	sum := sha256.Sum256([]byte(s))
	return sum[:]
}

var (
	phoneSeparators = strings.NewReplacer(" ", "", ".", "", "-", "", "(", "", ")", "")
	mobileNumber    = regexp.MustCompile(`^(?:\+?84|0)([35789][0-9]{8})$`)
)

// normalizePhone turns the usual ways of writing a Vietnamese mobile number into +84...
func normalizePhone(raw string) (string, error) {
	m := mobileNumber.FindStringSubmatch(phoneSeparators.Replace(raw))
	if m == nil {
		return "", ErrInvalidPhone
	}
	return "+84" + m[1], nil
}
