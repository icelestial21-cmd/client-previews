# iCelestial HQ (private dashboard)

Installable, passcode-locked dashboard for iCelestial billing, pipeline and email.

- `data.enc.json` is encrypted to the public key in `keys.json`. Only the passcode unlocks the private key, in the browser.
- The plain `data.json` is never committed.
- Refresh: build `data.json`, then run `node hq/tools/encrypt.mjs /path/to/data.json` and commit `hq/data.enc.json`.
- Source of truth for deals, payments and expenses: the "iCelestial HQ — Pipeline & Billing Ledger" Google Sheet.
