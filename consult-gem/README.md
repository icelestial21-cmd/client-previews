# Consult Gem — app preview (v0.2)

Expert-consultation platform from the iCelestial group (SaaS line). Mission: democratize access to expert consultation services.

**Live preview:** https://icelestial21-cmd.github.io/client-previews/consult-gem/

## What works in the preview

| Screen | Route | What you can do |
|---|---|---|
| Home | `#home` | Search "what are you stuck on", gem-card situations, how it works, webinars teaser |
| Find an expert | `#experts` | Search, topic filters, sort by fit / rate / name |
| Expert + booking | `#expert-<id>` | Pick session length (price updates), day, time; enter details; confirm |
| Confirmation | `#confirmed-<id>` | Booking summary, copy details, jump into the call room |
| Call room | `#call-<id>` | Live timer, mute / camera toggles, shared notes saved to the booking, end call |
| Webinars & workshops | `#webinars` | Filter, save or release a seat (capacity meter) |
| My sessions | `#sessions` | Upcoming calls and seats, past calls with notes, cancel with confirm dialog |
| Apply as an expert | `#apply` | Validated application form |
| Expert studio | `#studio` | Weekly availability switches, rate, session lengths; changes show on the sample profile |

Launch scope follows the Nov 2026 Consult Gem profile: expert booking, video calls, webinars and workshops. No AI matching yet. Data is stored in the visitor's browser (localStorage) only; no payment, email or real video happens.

## Placeholders

- All experts, rates, webinars and seat counts are **sample content**, labelled on the page.
- No reviews or testimonials are shown; the profile says reviews appear after real sessions.
- Payments: "Preview: no payment is taken" (PayPal is the group's planned processor).

## Design references

- **Refero — Delphi** (leading direction): orbit hero with a raised search panel, gem-coloured situation deck, small capsule buttons, two-tone headings, low category stamps.
- **Refero screens — Cal.com and Fresha booking**: info · day · time layout with a running summary and a disabled Continue until a slot is picked.
- **Uiverse** (MIT): segmented radio by Yaya12085 (session lengths) and switch by BurgiSimon (studio availability), rebuilt in Consult Gem tokens.
- **Open Peeps** (CC0): empty states and the application thank-you.
- Tokens carried from the Consult Gem landing draft: paper `#F9F7F2`, emerald `#0F7A5C`, action orange `#D63A00`, Outfit + Inter.

## Run locally

```
python3 -m http.server 8000
# open http://localhost:8000/
```

Single file (`index.html`) plus `assets/`. No build step.

A product by iCelestial · Secured by AegisSphere
