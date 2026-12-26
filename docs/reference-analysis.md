# Lintel reference analysis

The primary reference is [Lintel on Aura](https://lintel-3d.aura.build/). The embedded public preview was inspected in the Codex browser and in Playwright-controlled Chrome. The first browser reached a 48% loader. Chrome completed initialization and showed the fixed WebGL canvas, chapter panels and contact sheet.

## Observations at 1280 × 800

- The loader uses a graphite drafting grid, white monospaced percentage and status, a slim warm orange progress rule, and a scale ruler, pencil and eraser. At completion the pencil traces along the ruler, then the overlay yields to the plan.
- The hero is arranged around a measured plan printed on pale drafting paper. A compact brand wordmark anchors the upper left, the five chapter links sit in a centered bar, and the enquiry link sits at right. The main heading uses Saira Stencil One at approximately 45 px, weight 400 and 0.45 px tracking. The frame shows solid and outlined versions of the large type during the opening scroll. Geist and Geist Mono support display copy and micro-labels.
- Near 5% the plan is already viewed obliquely, with raised ink-drawn partitions, labeled spaces and furnishings. The site moves towards the entry and passes through an opening door. The exterior near 10% shows a warm lit concrete face while the space beyond it remains white with dark outlines.
- The WebGL canvas is fixed and viewport-sized. At this width the scroll track measured 25,118 CSS pixels, followed by an 800 px contact section. The sequence is therefore delivered as a continuous pinned visual with a separate scroll driver.
- Stop order is entrance hall, dining and kitchen, olive courtyard, master suite, and garden pool and suite. The inset studio panel alternates pale right and dark left. At desktop it measures about 512 × 650 px. The panel has a room toggle, an inner scroll region and persistent actions. A space marker links the inset to the room composition.
- Previous and next stop controls and a card visibility toggle sit in a compact bottom strip. Chapter navigation indicates the active stop. The light control offers morning, noon, golden hour and night. Golden-hour shots show long warm shadows and localized pendant or table lights.
- The closing scroll follows the exterior back towards the front door. The finale uses a centered enquiry sheet with scope selection, labeled fields, chapter links and replay.
- This analysis describes visible behavior and computed DOM styles. Exact camera coordinates, lens parameters, curves and internal durations cannot be read from screenshots.

## FORM direction

FORM uses an original single-storey courtyard concept, a measured vellum sheet, a charcoal and brass drafting treatment, and an independent continuous camera route. The narrative carries the reference’s plan-to-place progression and five stops. FORM’s typography, layout, copy, model, images and studio content are independently authored.

## Responsive and checkpoint capture

Playwright recorded 43 checkpoints per viewport, for 215 images across 1920 × 1080, 1440 × 900, 1280 × 800, 768 × 1024 and 390 × 844. The checkpoint groups subdivide seven approximate intervals using 0%, 10%, 25%, 50%, 75%, 90% and 100% within each interval, sharing boundaries between groups. A separate 1280 × 800 pass sampled the full route in 5% increments. The 1920 × 1080 origin capture includes the plan mid-unfurl.

| Viewport | Measured scroll track | Measured hero display type |
| --- | ---: | ---: |
| 1920 × 1080 | 33,910 px | 56 px |
| 1440 × 900 | 28,258 px | 57.6 px |
| 1280 × 800 | 25,118 px | 51.2 px on resize, 45.44 px on first load |
| 768 × 1024 | 32,152 px | 36 px |
| 390 × 844 | 26,500 px | 45 px |

The phone view hides the full chapter nav and lowers the panel to give the scene room above it. The phone plan remains near the right edge while the title overlays it. The closing form reflows into a longer sheet. The reference’s narrowest bottom controls reach the visible edge in the captured phone view.

## Comparison scope

FORM preserves the relation between each chapter and a spatial stop, the transition from plan to full materials, and the return to an enquiry at the entrance. It uses more compact scroll travel, a different camera route through its own floor plan, a fixed charcoal navigation bar, an accessible phone disclosure, separate lettering and a different enquiry flow. The comparison used corresponding beats and viewport sizes. Absolute camera coordinates and pixel parity were outside the comparison.

A continuous scroll recording captured the completed hero through the final enquiry at 1440 × 900. At the first stop the room-view toggle moved the panel edge about 32 px toward the outside of the viewport and reduced its computed opacity from 1 to 0.

At 1440 × 900 the Craft link kept its ivory text on hover and gained a 6% ivory background fill. Activating it settled the camera at the dining and kitchen stop, around scroll position 9,157 px. All four time-of-day options were present at the stop.
