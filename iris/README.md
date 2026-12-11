# IRIS Console — preview (v0.2, Q4 sync)

How IRIS, iCelestial's AI Chief of Staff, would run **Q4 FY 2026–27 (Jan–Mar 2027)**, synced to the iCelestial Q4 Plan and the HQ Pipeline & Billing Ledger (as of 11 Dec 2026).

## What is synced

- **Objectives** = the plan's 7 workstreams (WS1 Group set-up … WS7 Finance and tax), with finish dates.
- **Escalations** go to the workstream's accountable owner from the plan's RACI (Kamal Harvey, Knox, Czedale Heath).
- **Money rules** use the plan's budget lines (COJ, FSC, JIPO, OIC, February push channels) and the J$49,600 Q4 cash headroom. Spend inside a line is pre-approved; over a line is L2; unbudgeted spend over J$25,000 or over headroom is L3.
- **Plan rules** IRIS enforces: nothing built before a deposit, the February freeze on custom work, new SaaS builds out of scope, client email drafted for Knox, external parties (attorney, accountant) briefed by the owner.
- **Intake** is real Q4 work and live pipeline: Enterprises incorporation, KOC deposit and MASVS handover, drop-servicing close-out, OIC registration, CSQ KYC, Ferncourt deposit, association follow-ups, 2026 books.
- **Q4 tracker** tab: milestones and gates, budget lines, KPIs (headroom, 60 leads, 5 Launch sales, J$122,000 maintenance).

Illustrative only: the Gleaner and broker quotes, and people's weekly hours.

**Live preview:** https://icelestial21-cmd.github.io/client-previews/iris/

## What you can do

| Area | What it shows |
|---|---|
| Intake | Nine sample items (KOC fixtures, Meta ads top-up, FSC signature, LexStop "make it pop", Czedale's Consult Gem request and more), plus a form to add your own |
| Aperture | The five checks from the Soul doc (alignment, impact, urgency, dependency, ownership fit) lighting up in turn, with the priority score (impact × urgency) |
| Verdict | IRIS's output in her own voice: assignment, clarification request, escalation with options A and B, draft for Knox, or flag |
| Waiting on Knox | L1–L3 items only Knox can close; choosing an option routes or holds the item and logs it |
| Team load | Hours booked against capacity for Knox, Czedale, Builders 1–3 (planned), N.I.C.O.L.E. and ALICE |
| Decision log | Every decision with ID, time, level and reason; filter, override with a note, export CSV |
| Morning brief | The 7:30am summary IRIS would send Knox |
| Stand down | The header switch pauses all act-tier actions; IRIS keeps logging |

## Rules it follows (from the spec)

- L3: spend over J$25,000 or outside a budget line, legal/registration/signature, security.
- L2: spend J$5,000–25,000, conflicts with a Knox priority, nobody with room.
- Client-facing work is drafted for Knox; IRIS never sends it.
- Unclear low-risk items proceed on a stated default after 24 working hours; client-facing ones never do.

## Notes

- All people loads, items and amounts are **sample data**. Nothing is sent anywhere.
- State is kept in the visitor's browser (localStorage). "Reset preview" in the Decision log tab clears it.
- `noindex` is set; the page is reachable by link only.
