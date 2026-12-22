package identity

import "testing"

func TestFake(t *testing.T) {
	for phone, want := range map[string]bool{"+84901234567": true, "+84901230000": false} {
		got, err := Fake{}.Check(t.Context(), Person{Phone: phone})
		if err != nil || got.Verified != want || got.Reference == "" {
			t.Errorf("%s: got %+v, %v", phone, got, err)
		}
	}
}
