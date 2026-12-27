# Bernadine

A birthday page with three questions behind a frosted window, two wish boxes and a castle of 365 poem windows.

- **Add poems:** `poems.js`. Give each the next day number. Day 1 is 27 December 2026; windows light on their own day.
- **Photos, voice notes, friends' messages:** add `photo`, `voice` or `notes` to any day in `poems.js`; the examples are at the top of that file. `?demo` shows a sample.
- **Preview:** `?date=2027-01-09` for another day, `?light=dawn`, `day`, `dusk` or `night` for the light, `?ask` for the questions.
- **Secret window:** opens 27 December 2027. Its words are `SECRET` in `poems.js`.
- **Recorded voice:** put the files in `audio/`, then fill in `SOUNDTRACK` and `VOICE` at the top of `app.js`. Until then the visitor's own device reads the lines aloud.
- **Where wishes go:** `WHATSAPP` at the top of `app.js`.
