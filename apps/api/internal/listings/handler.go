package listings

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
)

type page struct {
	Body struct {
		Listings []Listing `json:"listings" nullable:"false"`
		Total    int64     `json:"total"`
		PageSize int       `json:"pageSize"`
	}
}

type waitingOutput struct {
	Body struct {
		Listings []Listing `json:"listings" nullable:"false"`
	}
}

type ownOutput struct {
	Body struct {
		Listings []OwnListing `json:"listings" nullable:"false"`
	}
}

type photoOutput struct {
	ContentType  string `header:"Content-Type"`
	CacheControl string `header:"Cache-Control"`
	Body         []byte
}

// Routes adds the listing endpoints to the API.
func (s *Service) Routes(api huma.API) {
	s.routePublic(api)
	s.routeSeller(api)
	s.routeAdmin(api)
}

func (s *Service) routePublic(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "find-listings", Method: http.MethodGet, Path: "/listings",
		Summary: "Search what is for sale",
	}, func(ctx context.Context, in *struct {
		Text     string   `query:"q" maxLength:"100"`
		Category string   `query:"category" enum:"sofa,ban-ghe,giuong,tu-lanh,may-giat,den"`
		MaxPrice int64    `query:"maxPrice" minimum:"0"`
		Warranty bool     `query:"warranty" doc:"Only items still under warranty"`
		IDs      []string `query:"ids" maxItems:"50" doc:"Only these listings"`
		Sort     string   `query:"sort" enum:"newest,cheapest,dearest" default:"newest"`
		Page     int      `query:"page" minimum:"1" maximum:"1000" default:"1"`
	}) (*page, error) {
		found, total, err := s.Find(ctx, Search(*in))
		if err != nil {
			return nil, httpError(ctx, err)
		}
		out := &page{}
		out.Body.Listings, out.Body.Total, out.Body.PageSize = found, total, pageSize
		return out, nil
	})

	huma.Register(api, huma.Operation{
		OperationID: "get-listing", Method: http.MethodGet, Path: "/listings/{id}",
		Summary: "Get something that is for sale", Errors: []int{http.StatusNotFound},
	}, func(ctx context.Context, in *struct {
		ID string `path:"id" format:"uuid"`
	}) (*struct{ Body Listing }, error) {
		l, err := s.Get(ctx, in.ID)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		return &struct{ Body Listing }{l}, nil
	})

	huma.Register(api, huma.Operation{
		OperationID: "get-listing-photo", Method: http.MethodGet, Path: "/listings/{id}/photos/{photoId}",
		Summary: "Get a photo. A session is needed only before the listing is published", Errors: []int{http.StatusNotFound},
	}, func(ctx context.Context, in *struct {
		accounts.SessionInput
		ID      string `path:"id" format:"uuid"`
		PhotoID string `path:"photoId" format:"uuid"`
	}) (*photoOutput, error) {
		var viewer *accounts.User
		if in.Token() != "" {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err == nil {
				viewer = &user
			} else if !errors.Is(err, accounts.ErrSignedOut) {
				return nil, httpError(ctx, err)
			}
		}
		data, public, err := s.Photo(ctx, viewer, in.ID, in.PhotoID)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		out := &photoOutput{ContentType: "image/jpeg", CacheControl: "private, no-store", Body: data}
		if public {
			out.CacheControl = "public, max-age=300" // Short, so a withdrawn listing is soon forgotten.
		}
		return out, nil
	})
}

func (s *Service) routeSeller(api huma.API) {
	submit := operation("submit-listing", http.MethodPost, "/listings", "Put my item up for review",
		http.StatusForbidden, http.StatusNotFound, http.StatusConflict)
	submit.DefaultStatus = http.StatusCreated
	huma.Register(api, submit, func(ctx context.Context, in *struct {
		accounts.SessionInput
		Body Draft
	}) (*struct{ Body OwnListing }, error) {
		user, err := s.accounts.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		l, err := s.Submit(ctx, user, in.Body)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		return &struct{ Body OwnListing }{l}, nil
	})

	huma.Register(api, operation("list-my-listings", http.MethodGet, "/me/listings", "Get the latest listing of each of my items"),
		func(ctx context.Context, in *accounts.SessionInput) (*ownOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			found, err := s.Own(ctx, user)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &ownOutput{}
			out.Body.Listings = found
			return out, nil
		})

	huma.Register(api, operation("withdraw-listing", http.MethodPost, "/listings/{id}/withdraw", "Take my listing down", http.StatusNotFound, http.StatusConflict),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID string `path:"id" format:"uuid"`
		}) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Withdraw(ctx, user.ID, in.ID); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})
}

func (s *Service) routeAdmin(api huma.API) {
	huma.Register(api, operation("list-waiting-listings", http.MethodGet, "/admin/listings", "Get the listings that wait for review", http.StatusForbidden),
		func(ctx context.Context, in *accounts.SessionInput) (*waitingOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			found, err := s.Waiting(ctx, user)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &waitingOutput{}
			out.Body.Listings = found
			return out, nil
		})

	huma.Register(api, operation("review-listing", http.MethodPost, "/admin/listings/{id}/review", "Publish or reject a listing",
		http.StatusForbidden, http.StatusConflict),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID   string `path:"id" format:"uuid"`
			Body struct {
				Approve bool   `json:"approve"`
				Note    string `json:"note,omitempty" maxLength:"1000" doc:"Why it is rejected. The seller reads this"`
			}
		}) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Review(ctx, user, in.ID, in.Body.Approve, in.Body.Note); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})
}

func operation(id, method, path, summary string, errors ...int) huma.Operation {
	return huma.Operation{
		OperationID: id, Method: method, Path: path, Summary: summary,
		Security: []map[string][]string{{"session": {}}},
		Errors:   append(errors, http.StatusUnauthorized),
	}
}

func httpError(ctx context.Context, err error) error {
	switch {
	case errors.Is(err, ErrNotVerified), errors.Is(err, ErrNotAdmin):
		return huma.Error403Forbidden(err.Error())
	case errors.Is(err, ErrNotWaiting), errors.Is(err, ErrHeld):
		return huma.Error409Conflict(err.Error())
	default:
		return items.HTTPError(ctx, err)
	}
}
