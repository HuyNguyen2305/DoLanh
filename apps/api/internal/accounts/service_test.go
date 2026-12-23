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

func TestVisitor(t *testing.T) {
	for _, c := range []struct{ name, peer, forwarded, want string }{
		{"passed on by the website", "127.0.0.1:5000", "203.0.113.9", "203.0.113.9"},
		{"website on a private network", "10.0.0.2:5000", "203.0.113.9", "203.0.113.9"},
		{"made-up addresses before the real one", "[::1]:5000", "1.1.1.1, 203.0.113.9", "203.0.113.9"},
		{"outsiders cannot choose an address", "198.51.100.7:5000", "203.0.113.9", "198.51.100.7"},
		{"nothing passed on", "127.0.0.1:5000", "", "127.0.0.1"},
		{"nonsense passed on", "127.0.0.1:5000", "unknown", "127.0.0.1"},
		{"IPv4 written as IPv6", "[::ffff:127.0.0.1]:5000", "::ffff:203.0.113.9", "203.0.113.9"},
		{"IPv6 counts per network", "127.0.0.1:5000", "2001:db8:1:2:3:4:5:6", "2001:db8:1:2::/64"},
	} {
		if got := visitor(c.peer, c.forwarded); got != c.want {
			t.Errorf("%s: got %s, want %s", c.name, got, c.want)
		}
	}
}
