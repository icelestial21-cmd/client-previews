# Daily refresh — how to rebuild hq/data.enc.json

Financial year runs April–March (Q1 Apr–Jun, Q2 Jul–Sep, Q3 Oct–Dec, Q4 Jan–Mar). Work in Jamaica time.
Periods for counts: `month` = 1st of this month → today; `quarter` = start of this FY quarter → today; `year` = 1 April of this FY → today.

## 1. Ledger (Google Sheets, id `10MJ1Z6aukpZBfIELayfpbooA9sbLYGzynX5vvovAxl4`)
- `Deals!A2:L` → `deals[]`: client, project, value, stage, invoice, date, deposit, paid, expectedClose, next, notes, billingMonth (numbers as numbers, blanks as null). billingMonth (YYYY-MM) decides which month an invoice counts in.
- `Payments!A2:E` → `payments[]`: date, client, amount, invoice, notes.
- `Expenses!A2:E` → `expenses[]`: date, vendor, amount, category, notes.

## 2. Gmail (icelestial21@gmail.com) — use search `resultCountEstimate` with pageSize 1, IDS_ONLY
For each period with start date S (YYYY/MM/DD): received = `after:S -in:sent`, unread = `after:S is:unread`, sent = `after:S in:sent`. `inboxNow` = `in:inbox`.
Receipts: search `after:<FY start> (subject:receipt OR subject:invoice OR subject:"payment received") -from:icelestial.com -from:me`, page through, and for each thread record `{date, vendor, link}`. Date = Gmail thread id as hex, shifted right 20 bits = epoch ms. Vendor = the company named in the subject. Link = `https://mail.google.com/mail/u/0/#all/<threadId>`.

## 3. Business mail (Hostinger, info@icelestial.com)
Get the mailbox id from `account_current`, list folders, and for each folder except Sent, Drafts, Trash, Junk and Spam use `messages_search` with `since` = period start and perPage 1: `pagination.total` is the count. Folder names to show:
Platforms & Tools, Social Media, Internal, Subscribed Newsletters → "Newsletters", Caribbean Sports Quest → "CSQ", Billing & Payments, Clients, Workflow Triggers → "Site & WhatsApp alerts", Message Reports (Failed) → "Bounced mail", Acquisition → "Outreach replies", INBOX → "Inbox".
`received` = sum over folders, `unread` = sum of `messages_search` with no `\Seen` (or folders_list unreadCount for the year), `byFolder` = non-zero counts sorted high→low. `inboxNow` = INBOX messageCount from folders_list.

## 4. needsReply (max 15, newest first)
Messages from the last 60 days in Hostinger `Clients`, `Caribbean Sports Quest`, and website messages in `Workflow Triggers` whose subject has "New Website Message" (skip "Test"), plus Gmail threads labelled Clients from the last 60 days. Each: `{date, from, subject, mailbox, where, link?}`.

## 5. Write data.json (outside the repo) and encrypt
```json
{ "generatedAt": "<ISO UTC>", "fy": {"label":"FY 2026/27","start":"2026-04-01","end":"2027-03-31"},
  "deals": [], "payments": [], "expenses": [], "receipts": [],
  "email": { "gmail": {"address":"icelestial21@gmail.com","inboxNow":0,"month":{"received":0,"unread":0,"sent":0},"quarter":{},"year":{}},
             "hostinger": {"address":"info@icelestial.com","inboxNow":0,"month":{"received":0,"unread":0,"byFolder":{}},"quarter":{},"year":{}},
             "needsReply": [] },
  "ledgerUrl": "https://docs.google.com/spreadsheets/d/10MJ1Z6aukpZBfIELayfpbooA9sbLYGzynX5vvovAxl4/edit",
  "notes": ["short plain flags, e.g. deposits overdue more than 14 days, rows marked Check"] }
```
Then `node hq/tools/encrypt.mjs /tmp/data.json`, commit only `hq/data.enc.json`, push to `main`. Never commit data.json and never print figures into the commit message.
