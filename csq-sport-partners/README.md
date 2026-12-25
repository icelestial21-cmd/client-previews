# CSQ Sport Partners demo

One partner per sport, shown on that sport's event cards and event pages as "Powered by [partner]".

- `index.html`: events list, event page and admin form. Entries are stored only in the viewer's browser.
- Add `?partner=Name` to the link to start with a partner name filled in.
- Not connected to the live CSQ site or database. Event posters load from CSQ's public storage.
- Matching is by exact sport, so Tennis does not include Table Tennis, Beach Tennis or Wheelchair Tennis.
