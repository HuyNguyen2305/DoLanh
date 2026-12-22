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
	StorageDir  string
}

// Load reads the settings and reports every problem at once.
func Load() (Config, error) {
	var errs []error
	c := Config{DatabaseURL: os.Getenv("DATABASE_URL"), StorageDir: os.Getenv("STORAGE_DIR")}
	if c.DatabaseURL == "" {
		errs = append(errs, errors.New("DATABASE_URL is required"))
	}
	if c.StorageDir == "" {
		errs = append(errs, errors.New("STORAGE_DIR is required"))
	}
	// Real providers are added with their account. Refusing others keeps the fakes, which log codes and approve anyone, a clear choice.
	for _, name := range []string{"NOTIFY_PROVIDER", "IDENTITY_PROVIDER"} {
		if p := os.Getenv(name); p != "fake" {
			errs = append(errs, fmt.Errorf("%s must be \"fake\", got %q", name, p))
		}
	}
	port, err := strconv.Atoi(os.Getenv("API_PORT"))
	if err != nil || port < 1 || port > 65535 {
		errs = append(errs, fmt.Errorf("API_PORT must be a number from 1 to 65535, got %q", os.Getenv("API_PORT")))
	}
	c.Port = port
	return c, errors.Join(errs...)
}
