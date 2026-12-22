package handovers

import (
	"testing"
	"time"
)

func TestCheckPickup(t *testing.T) {
	now := time.Date(2026, 3, 14, 8, 0, 0, 0, time.UTC)
	for at, ok := range map[string]bool{
		"2026-03-14T08:00:00Z":      false, // Now is too late to come.
		"2026-03-14T09:00:00Z":      true,
		"2026-03-16T23:59:00+07:00": true, // The last day counts in full, in Vietnam.
		"2026-03-17T00:00:00+07:00": false,
	} {
		moment, err := time.Parse(time.RFC3339, at)
		if err != nil {
			t.Fatal(err)
		}
		if err := checkPickup(moment, "2026-03-16", now); (err == nil) != ok {
			t.Errorf("%s: got %v", at, err)
		}
	}
}
