package identity

import (
	"context"
	"crypto/rand"
	"strings"
)

// Person is what we tell the identity service about someone.
type Person struct {
	Phone string
}

// Result is the answer of the identity service.
type Result struct {
	Verified  bool
	Reference string // The service's own name for this check.
}

// Provider checks that a person is who they say. An error means there is no answer, not a refusal.
type Provider interface {
	Name() string
	Check(ctx context.Context, person Person) (Result, error)
}

// Fake checks nothing. It refuses phones ending in 0000 and approves the rest. For development and tests only.
type Fake struct{}

// Name is stored with each check, so fake approvals can be found and removed later.
func (Fake) Name() string { return "fake" }

// Check answers from the phone number alone.
func (Fake) Check(_ context.Context, p Person) (Result, error) {
	return Result{Verified: !strings.HasSuffix(p.Phone, "0000"), Reference: "fake-" + rand.Text()}, nil
}
