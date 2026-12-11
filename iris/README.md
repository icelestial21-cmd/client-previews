# IRIS Console — preview (v0.1)

How IRIS, iCelestial's AI Chief of Staff, works sample items under the **IRIS Operating Spec v1**.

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
