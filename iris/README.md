# IRIS — iCelestial CRM (installable preview, v0.6)

IRIS is iCelestial's AI Chief of Staff, rebuilt as a CRM you can install as an app.

**Open / install:** https://icelestial21-cmd.github.io/client-previews/iris/
On iPhone: Share → Add to Home Screen. On Android or desktop Chrome: Install IRIS (sidebar or Settings).

## Journey prototype
Website → free account → client space and free CRM → upgrade, plus the iCelestial admin view: https://icelestial21-cmd.github.io/client-previews/iris/journey/ (sample data; nothing is sent or charged).

## Screens
| Screen | What it does |
|---|---|
| Today | Owner decisions (L1–L3) with options, what IRIS noticed (overdue deposits, idle proposals, care invoices, gates, capacity, cash), tasks due this week, next gates |
| Inbox | Triage list + detail. Run IRIS: five checks (alignment, impact, urgency, dependency, ownership fit), then route, draft, brief, ask, block or escalate. Keys: j / k / Enter / n |
| Pipeline | Ledger stages as a board. Drag to move. IRIS refuses In build / Balance due / Paid in full until the deposit is recorded |
| Clients | Accounts, contacts, care plans (with start and end dates), deals and payments per client |
| Billing | Deposits and balances owed, Record payment (auto-advances the stage and unblocks linked work), 28th care invoices, payments, ledger CSV export in the HQ sheet's column order |
| Tasks | Open and done tasks; weekly load per person |
| Plan | Workstreams, gates, budget lines and cash headroom used by IRIS's rules |
| Decision log | Every call, filter, override, CSV export |
| Settings | Export backup, import a workspace file, import the HQ ledger (Deals sheet) as CSV, reset weekly load, install |

## Data
- Everything is stored in the browser on the device (localStorage). Nothing is uploaded; there is no server.
- This public build ships with a **sample workspace** of fictional clients. The real iCelestial workspace is a private file imported in Settings. It is never committed here.
- Export a backup before clearing browser data or moving devices. Each device has its own copy.
- IRIS's rules are deterministic (no AI model calls yet).

## Design references
Linear (DESIGN.md via awesome-design-md): tonal surface ladder, hairline borders, single accent for action and focus. Superhuman: triage inbox with list/detail and keyboard. Mercury: sober money tables, tabular figures. Toggle adapted from Uiverse (AnthonyPreite, MIT). Palette: Crimson Depth #710014 (primary actions, owner decisions), Warm Sand #B38F6F (focus, progress, passed checks), Soft Pearl #F2F1ED (text; light-theme canvas), Obsidian Black #161616 (dark canvas). Themes: Obsidian (default), Pearl, or match the device, in Settings.

## Type
Darling Harbour (display) + Josefin Sans (UI), from the Canva Elegant Edition pairings. Darling Harbour is a paid Areatype font, so Playfair Display stands in until a web-licensed file is added: put `darling-harbour.woff2` in `iris/fonts/` and uncomment the `url()` line in the `@font-face` at the top of `app.css`.
