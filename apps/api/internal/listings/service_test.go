package listings

import (
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
)

func TestPlainAndPatterns(t *testing.T) {
	if got := plain("Tủ LẠNH, Đèn Ngủ, ghế"); got != "tu lanh, den ngu, ghe" {
		t.Fatalf("got %q", got)
	}
	if got := patterns(`  tủ   50%_\ `); !slices.Equal(got, []string{"%tu%", `%50\%\_\\%`}) {
		t.Fatalf("got %q", got)
	}
	if got := patterns(" "); got == nil || len(got) != 0 {
		t.Fatalf("got %#v", got) // nil would be NULL in SQL, which matches nothing.
	}
}

func TestCleanNamesTheWrongField(t *testing.T) {
	now := time.Date(2026, 3, 14, 18, 0, 0, 0, time.UTC) // Already the 15th in Vietnam.
	valid := Draft{Price: 5_200_000, Ward: " Phường Bình Thạnh ", MustGoBy: "2026-03-16", Flaws: "Xước\r\nnhẹ"}
	got, err := clean(valid, now)
	if err != nil || got.Ward != "Phường Bình Thạnh" || got.Flaws != "Xước\nnhẹ" {
		t.Fatalf("got %+v, %v", got, err)
	}
	for _, c := range []struct {
		field  string
		change func(*Draft)
	}{
		{"price", func(d *Draft) { d.Price = 52 }},
		{"ward", func(d *Draft) { d.Ward = " " }},
		{"flaws", func(d *Draft) { d.Flaws = strings.Repeat("a", 501) }},
		{"flaws", func(d *Draft) { d.Flaws = "a\x00" }},
		{"mustGoBy", func(d *Draft) { d.MustGoBy = "2026-03-15" }},
		{"mustGoBy", func(d *Draft) { d.MustGoBy = "2026-06-14" }},
		{"mustGoBy", func(d *Draft) { d.MustGoBy = "" }},
	} {
		d := valid
		c.change(&d)
		var got *items.FieldError
		if _, err := clean(d, now); !errors.As(err, &got) || got.Field != c.field {
			t.Errorf("%s: got %v", c.field, err)
		}
	}
}

func TestPublicItemLeavesOutPrivateThings(t *testing.T) {
	coverage := &items.Coverage{Provider: "A", Number: "SECRET-1", StartsOn: "2026-01-01", EndsOn: "2027-01-01"}
	raw, err := json.Marshal(publicItem(items.Item{
		Details: items.Details{Name: "Sofa", Warranty: coverage, Insurance: coverage},
		Files: []items.File{
			{ID: "p1", Kind: "photo", Name: "SECRET-2.jpg"}, {ID: "SECRET-3", Kind: "receipt", Name: "SECRET-4.pdf"},
			{ID: "SECRET-5", Kind: "receipt"},
		},
	}))
	if err != nil || strings.Contains(string(raw), "SECRET") {
		t.Fatalf("got %s, %v", raw, err)
	}
	if !strings.Contains(string(raw), `"photos":["p1"],"papers":["receipt"]`) {
		t.Fatalf("got %s", raw)
	}
}
