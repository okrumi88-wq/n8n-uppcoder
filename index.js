// n8n on Uppcoder: map Uppcoder's env vars to n8n's, then start n8n.
// Uppcoder sets PORT and (when PostgreSQL is attached) POSTGRES_*.
// n8n needs N8N_PORT, DB_TYPE/DB_POSTGRESDB_*, and N8N_ENCRYPTION_KEY
// (set N8N_ENCRYPTION_KEY in the Uppcoder stack's environment variables;
// never commit it to this repo).
const { spawn } = require('node:child_process');

// --- Port: n8n must listen on Uppcoder's PORT ---
process.env.N8N_PORT = process.env.PORT || '5678';
process.env.N8N_LISTEN_ADDRESS = '0.0.0.0';
process.env.N8N_PROTOCOL = 'https';

// --- Database: use Uppcoder's PostgreSQL when attached ---
if (process.env.POSTGRES_HOST) {
  process.env.DB_TYPE = 'postgresdb';
  process.env.DB_POSTGRESDB_HOST = process.env.POSTGRES_HOST;
  process.env.DB_POSTGRESDB_PORT = process.env.POSTGRES_PORT || '5432';
  process.env.DB_POSTGRESDB_DATABASE = process.env.POSTGRES_DB;
  process.env.DB_POSTGRESDB_USER = process.env.POSTGRES_USER;
  process.env.DB_POSTGRESDB_PASSWORD = process.env.POSTGRES_PASSWORD;
}

// --- Host / webhook URL from Uppcoder's own address ---
if (process.env.UPPCODER_SELF_URL) {
  try {
    const u = new URL(process.env.UPPCODER_SELF_URL);
    process.env.N8N_HOST = u.hostname;
    process.env.WEBHOOK_URL = process.env.UPPCODER_SELF_URL.replace(/\/$/, '') + '/';
  } catch {
    // leave n8n defaults
  }
}

// --- Start n8n ---
let n8nBin;
try {
  n8nBin = require.resolve('n8n/bin/n8n');
} catch {
  console.error('n8n is not installed. Run: npm install n8n');
  process.exit(1);
}
const child = spawn(process.execPath, [n8nBin], { stdio: 'inherit', env: process.env });
const shutdown = () => {
  try {
    child.kill('SIGTERM');
  } catch {
    // already gone
  }
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
child.on('exit', (code) => process.exit(code ?? 0));
child.on('error', (err) => {
  console.error('Failed to start n8n:', err);
  process.exit(1);
});
