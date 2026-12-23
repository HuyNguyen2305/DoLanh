import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '../../../..');
export const database = 'dolanh_e2e';

const inContainer = (args, input) =>
  execFileSync('docker', ['compose', 'exec', '-T', 'db', ...args], {
    cwd: root,
    input,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'inherit'],
  });

/** Runs SQL in the test database. */
export const sql = (text) =>
  inContainer(['psql', '-q', '-v', 'ON_ERROR_STOP=1', '-U', 'dolanh', database], text);

/** A new database with the same tables as the development one, and the made-up items with their photos. */
export function prepare() {
  const steps = [
    `dropdb --if-exists --force -U dolanh ${database}`,
    `createdb -U dolanh ${database}`,
    `pg_dump --schema-only -U dolanh dolanh | psql -q -v ON_ERROR_STOP=1 -U dolanh ${database} > /dev/null`,
  ];
  inContainer(['sh', '-c', steps.join(' && ')]);
  sql(readFileSync(path.join(root, 'db/seed.sql')));
  cpSync(path.join(root, 'db/seed-files'), process.env.STORAGE_DIR, { recursive: true });
}

if (process.argv[1] === import.meta.filename) prepare();
