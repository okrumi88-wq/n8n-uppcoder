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

## Required setup (set in the stack terminal, not here)

- `N8N_ENCRYPTION_KEY`: a long random key used to encrypt stored credentials.
  Uppcoder's portal has no environment-variable field, so the key lives in the
  persistent home file `~/.config/n8n.env`, created in the stack's terminal:
  `echo 'export N8N_ENCRYPTION_KEY=<key>' > ~/.config/n8n.env && chmod 600 ~/.config/n8n.env`.
  `index.js` reads this file on every start and refuses to start without it.
  Keep a copy of the key somewhere safe: it cannot be recovered if lost.
  If n8n already started once without this key, it may refuse the new one;
  in that case stop the app, delete `~/.n8n`, and restart (no credentials
  exist yet, so nothing is lost).

## First run

Open the stack's HTTPS address and create the n8n owner account in the
web UI. The app starts private (behind the Uppcoder login) until made public.
