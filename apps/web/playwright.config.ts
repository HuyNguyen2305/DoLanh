import { defineConfig, devices } from '@playwright/test';

// Own ports, so tests never talk to servers left running by hand.
const env = {
  API_PORT: '8181',
  API_URL: 'http://localhost:8181',
  DATABASE_URL: 'postgres://dolanh:dolanh@localhost:5433/dolanh?sslmode=disable',
};

// Needs the database (docker compose up -d --wait) and a finished build (npm run build).
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:3100', trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: [
    {
      command: 'go -C ../api run ./cmd/server',
      url: 'http://localhost:8181/health',
      env,
      timeout: 120_000,
    },
    { command: 'npm run start -- --port 3100', url: 'http://localhost:3100', env },
  ],
});
