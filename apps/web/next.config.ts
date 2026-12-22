import { existsSync } from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// The whole project shares one .env in the root folder. Next.js only looks in its own.
const envFile = path.join(import.meta.dirname, '../../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const config: NextConfig = {
  poweredByHeader: false,
  // Both stop Next.js writing an AGENTS.md. Our CLAUDE.md files hold those rules.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
