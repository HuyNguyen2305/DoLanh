import { existsSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// The whole project shares one .env in the root folder. Next.js only looks in its own.
const envFile = path.join(import.meta.dirname, '../../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config: NextConfig = {
  poweredByHeader: false,
  // No Next.js button on the page while developing, so screenshots stay clean. Errors still show.
  devIndicators: false,
  // Both stop Next.js writing an AGENTS.md. Our CLAUDE.md files hold those rules.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // Files go through a server action. The API's limit is 10 MB, plus room for the form around it.
    serverActions: { bodySizeLimit: '11mb' },
  },
};

export default config;
