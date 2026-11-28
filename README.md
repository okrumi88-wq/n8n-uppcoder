# n8n on Uppcoder

Self-hosted n8n (workflow automation) on Uppcoder's Spark free tier, with
PostgreSQL. No secrets are stored in this repo.

## How it runs

Uppcoder clones this repo, runs `npm install`, and starts `index.js`.
`index.js` maps Uppcoder's environment variables to n8n's and starts n8n:

- `PORT` -> `N8N_PORT` (n8n must listen on Uppcoder's port)
- `POSTGRES_HOST/PORT/DB/USER/PASSWORD` -> `DB_POSTGRESDB_*`
  (`DB_TYPE=postgresdb`); without PostgreSQL attached, n8n falls back to SQLite
- `UPPCODER_SELF_URL` -> `N8N_HOST` and `WEBHOOK_URL`

## Required environment variable (set in the Uppcoder stack, not here)

- `N8N_ENCRYPTION_KEY`: a long random key used to encrypt stored credentials.
  Generate one and set it in the stack's environment variables. If it is lost
  or changed, saved credentials can no longer be decrypted.

## First run

Open the stack's HTTPS address and create the n8n owner account in the
web UI. The app starts private (behind the Uppcoder login) until made public.
