package items

import (
	"errors"
	"strings"
	"testing"
	"time"
)

// 01:00 on 15 March in Vietnam, still the 14th in UTC.
var now = time.Date(2026, 3, 14, 18, 0, 0, 0, time.UTC)

func valid() Details {
	return Details{
		Category: "sofa", Name: " Sofa vải ", PurchasedOn: "2026-03-15", PurchaseTime: "00:30", PricePaid: 9_800_000,
		Warranty: &Coverage{Provider: " Nhà Mộc ", EndsOn: "2028-03-15"},
	}
}

func TestCleanFillsInAndTrims(t *testing.T) {
	in := valid()
	got, err := clean(in, now)
	if err != nil {
		t.Fatal(err)
	}
	if got.Name != "Sofa vải" || got.Warranty.Provider != "Nhà Mộc" || got.Warranty.StartsOn != "2026-03-15" {
		t.Fatalf("got %+v %+v", got, got.Warranty)
	}
	if in.Warranty.StartsOn != "" {
		t.Fatal("the caller's details changed")
	}
}

func TestCleanNamesTheWrongField(t *testing.T) {
	for _, c := range []struct {
		field  string
		change func(*Details)
	}{
		{"name", func(d *Details) { d.Name = "  " }},
		{"name", func(d *Details) { d.Name = strings.Repeat("ă", 101) }},
		{"brand", func(d *Details) { d.Brand = "a\nb" }},
		{"purchasedOn", func(d *Details) { d.PurchasedOn = "2026-03-16" }},
		{"purchasedOn", func(d *Details) { d.PurchasedOn = "2026-02-30" }},
		{"purchasedOn", func(d *Details) { d.PurchasedOn = "0026-03-01" }},
		{"purchaseTime", func(d *Details) { d.PurchaseTime = "01:01" }},
		{"purchaseTime", func(d *Details) { d.PurchaseTime = "25:00" }},
		{"pricePaid", func(d *Details) { d.PricePaid = 95 }},
		{"pricePaid", func(d *Details) { d.PricePaid = -5_000_000 }},
		{"pricePaid", func(d *Details) { d.PricePaid = 10_000_000_001 }},
		{"warranty.provider", func(d *Details) { d.Warranty.Provider = "" }},
		{"warranty.startsOn", func(d *Details) { d.Warranty.StartsOn = "x" }},
		{"warranty.endsOn", func(d *Details) { d.Warranty.EndsOn = "" }},
		{"warranty.endsOn", func(d *Details) { d.Warranty.EndsOn = "2026-03-14" }},
		{"insurance.provider", func(d *Details) { d.Insurance = &Coverage{EndsOn: "2028-01-01"} }},
	} {
		d := valid()
		c.change(&d)
		var got *FieldError
		if _, err := clean(d, now); !errors.As(err, &got) || got.Field != c.field {
			t.Errorf("%s: got %v", c.field, err)
		}
	}
}
