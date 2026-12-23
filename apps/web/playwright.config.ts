import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/** Where the API under test writes its log, including the fake sign-in codes. */
export const apiLog = path.join(import.meta.dirname, '.next/e2e-api.log');

// Own ports, so tests never talk to servers left running by hand.
const env = {
  API_PORT: '8181',
  API_URL: 'http://localhost:8181',
  NOTIFY_PROVIDER: 'fake',
  IDENTITY_PROVIDER: 'fake',
  STORAGE_DIR: path.join(import.meta.dirname, '.next/e2e-files'),
  DATABASE_URL: 'postgres://dolanh:dolanh@localhost:5433/dolanh_e2e?sslmode=disable',
};

// The tests make their own database, dolanh_e2e, with the tables of the development one.
// Needs that one (docker compose up -d --wait, then goose up) and a finished build (npm run build).
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  // More at once compete for the computer, and the long tests run out of time.
  workers: process.env.CI ? undefined : 4,
  use: { baseURL: 'http://localhost:3100', trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: [
    {
      command: `node tests/e2e/database.mjs && go -C ../api run ./cmd/server > "${apiLog}" 2>&1`,
      url: 'http://localhost:8181/health',
      env,
      timeout: 120_000,
    },
    { command: 'npm run start -- --port 3100', url: 'http://localhost:3100', env },
  ],
});
