package accounts

import (
	"errors"
	"strings"
	"testing"
)

func TestNormalizePhone(t *testing.T) {
	for _, raw := range []string{"0901234567", "+84901234567", "84901234567", " 090 123 4567 ", "090.123.4567", "(090) 123-4567"} {
		got, err := normalizePhone(raw)
		if err != nil || got != "+84901234567" {
			t.Errorf("%q: got %q, %v", raw, got, err)
		}
	}
	for _, raw := range []string{"", "abc", "901234567", "090123456", "09012345678", "0241234567", "+14155550100", "+84 0901234567", "0901234567; DROP"} {
		if got, err := normalizePhone(raw); !errors.Is(err, ErrInvalidPhone) {
			t.Errorf("%q: got %q, %v", raw, got, err)
		}
	}
}

func TestSetNameRejectsBadNames(t *testing.T) {
	for _, name := range []string{"", "   ", "a\nb", strings.Repeat("ă", 61)} {
		if _, err := (&Service{}).SetName(t.Context(), "", name); !errors.Is(err, ErrInvalidName) {
			t.Errorf("%q: got %v", name, err)
		}
	}
}
