// n8n on Uppcoder: map Uppcoder's env vars to n8n's, then start n8n.
// Uppcoder sets PORT and (when PostgreSQL is attached) POSTGRES_*.
// n8n needs N8N_PORT, DB_TYPE/DB_POSTGRESDB_*, and N8N_ENCRYPTION_KEY.
// The encryption key does NOT come from the portal (Uppcoder has no env-var
// field) and must never be committed to this repo. It lives in the
// persistent home file ~/.config/n8n.env, created in the stack terminal:
//   echo 'export N8N_ENCRYPTION_KEY=<long random key>' > ~/.config/n8n.env
//   chmod 600 ~/.config/n8n.env
// This file is read below on every start. If it is missing, the app exits
// with an error instead of starting with a random key.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// --- Encryption key: read from ~/.config/n8n.env ---
try {
  const envFile = path.join(os.homedir(), '.config', 'n8n.env');
  const content = fs.readFileSync(envFile, 'utf8');
  const m = content.match(/^\s*export\s+N8N_ENCRYPTION_KEY=(.+?)\s*$/m)
    || content.match(/^\s*N8N_ENCRYPTION_KEY=(.+?)\s*$/m);
  if (m) {
    let v = m[1].trim();
    if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) v = v.slice(1, -1);
    if (v) process.env.N8N_ENCRYPTION_KEY = v;
  }
} catch {
  // file not present yet; the check below will fail loudly
}
if (!process.env.N8N_ENCRYPTION_KEY) {
  console.error('N8N_ENCRYPTION_KEY missing: create ~/.config/n8n.env (see header) and restart.');
  process.exit(1);
}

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
