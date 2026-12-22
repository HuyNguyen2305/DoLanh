package config

import (
	"errors"
	"fmt"
	"os"
	"strconv"
)

// Config holds the settings the API needs to start.
type Config struct {
	DatabaseURL string
	Port        int
}

// Load reads the settings and reports every problem at once.
func Load() (Config, error) {
	var errs []error
	c := Config{DatabaseURL: os.Getenv("DATABASE_URL")}
	if c.DatabaseURL == "" {
		errs = append(errs, errors.New("DATABASE_URL is required"))
	}
	// Real providers are added with their account. Refusing others keeps the fake, which logs codes, a clear choice.
	if p := os.Getenv("NOTIFY_PROVIDER"); p != "fake" {
		errs = append(errs, fmt.Errorf("NOTIFY_PROVIDER must be \"fake\", got %q", p))
	}
	port, err := strconv.Atoi(os.Getenv("API_PORT"))
	if err != nil || port < 1 || port > 65535 {
		errs = append(errs, fmt.Errorf("API_PORT must be a number from 1 to 65535, got %q", os.Getenv("API_PORT")))
	}
	c.Port = port
	return c, errors.Join(errs...)
}
