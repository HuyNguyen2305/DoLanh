package messages

import (
	"strings"
	"testing"
)

func TestClean(t *testing.T) {
	for in, want := range map[string]string{
		"  Còn không ạ?\r\nEm qua xem  ": "Còn không ạ?\nEm qua xem",
		"a\x00b\tc":                      "abc",
		strings.Repeat("ạ", 1000):        strings.Repeat("ạ", 1000),
	} {
		if got, err := Clean("body", in, 1); err != nil || got != want {
			t.Errorf("%q: got %q, %v", in, got, err)
		}
	}
	for _, in := range []string{"", " \n ", "\x00", strings.Repeat("ạ", 1001)} {
		if _, err := Clean("body", in, 1); err == nil {
			t.Errorf("%q was accepted", in)
		}
	}
	if got, err := Clean("note", " ", 0); err != nil || got != "" {
		t.Errorf("an optional text: got %q, %v", got, err)
	}
}
