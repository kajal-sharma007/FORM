# Animation map

## Lintel reference

Percentages are observed fractions of the **scrollable** 1280 × 800 document. Entries approximate phase boundaries. An iframe reports the rendered canvas as 1280 × 800 while the document scrolls behind it. Camera coordinates, field of view, easing curves and choreography internals are unavailable from the observed page. Screen direction and depth changes below describe the render.

| Stage | Observed range | Camera and scene | Material, light and typography |
| --- | --- | --- | --- |
| Loading and drawing | Before scroll and 0–5% | Static drafting board. Ruler and pencil move around the indicator. The sheet unfurls, then the plan fills the right and center. | The heading appears in outline and fills along the opening. A small entry hint sits at the bottom. |
| Plan rise and entry | Around 3–13% | Top-down drawing tilts into an oblique view. Partitions acquire height. The camera aligns with the entrance and moves past its opening door. | Dark ink and pale paper give way to textured concrete and wood around the threshold. The distant interior can still be seen in linework. |
| Services / entrance | Around 13–19% | Eye-level view down the entrance hall with the room continuation framed ahead. | The warm finished foyer contrasts against linework deeper in the plan. Pale inset at right and bottom room controls appear. |
| Craft / dining and kitchen | Around 20–39% | Travel towards the dining zone, then the island, pendant fixtures and back shelving occupy the right and center. Settled frame at 35%. | Stone, leather and wood finishes resolve. Dark craft inset on the left and warm illumination over the dining area. |
| Practice / courtyard | Around 40–54% | Exit into open air. The olive trunk becomes a focal point and the pool edge appears at left. Settled frame at 50%. | Sunlit landscape with long shadows, warm sky and a pale right-side inset. |
| Team / suite | Around 55–69% | The route moves into the suite and turns towards the bed, headboard, joinery and lighting. Settled frame at 65%. | Warm, close framing with dark left-side inset. |
| Process / garden pool | Around 70–84% | From the interior to pool level. The camera frames the water, garden furniture and glazed facade across the pool. | Golden-hour sunlight across the facade in the observed pass. The room strip persists through the change. |
| Return and enquiry | Around 85–100% | Exterior travel returns the camera to the entrance. At the bottom the entry elevation frames the enquiry sheet. | Persistent top links and a dark center sheet. The closing sheet holds scope fields and replay links. |

At 390 × 844 the center chapter navigation is hidden. The stopped panel sits over the lower part of the scene with narrower margins and its own scroll area. The enquiry is taller than the viewport and wraps into a vertical sequence. The 768 × 1024 capture shows the tablet typography and title position change. The reference uses about 31.4 viewport heights of travel before its enquiry across the sampled viewport heights.

## FORM walkthrough

Values are normalized camera coordinates, not document percentages. The named DOM markers map actual scroll offsets to path positions so navigation and reversal use the same camera states at each supported viewport. Positions and targets are measured in metres in the model’s coordinate system.

| Stage | Camera range | Representative endpoint position → target | FOV, desktop / portrait | Transition |
| --- | --- | --- | --- | --- |
| Drawing and assembly | 0.000–0.190 | `[-2.4, 3.5, 13.5]` → `[-4.6, 1.5, 2.7]` | 42° / 52° | Vellum reveals as a masked drawing. The orthogonal live start tips into an oblique approach. Floor, partitions, frames, joinery and canopy assemble in offset bands. |
| Threshold / Approach | 0.190–0.300 | `[-6.43, 1.49, 3.22]` → `[-4.45, 1.16, -0.35]` | 55° / 63° | Eye-level travel through the pivot entry. Surface finish sweeps across the architecture in world-space, with the outline receding around the first threshold. |
| Dining / Materials | 0.300–0.460 | `[-6.88, 1.55, -1.58]` → `[-3.1, 1.12, -3.44]` | 58° / 67° | Moves around the salon edge and turns toward the kitchen and dining furniture. Dark left inset. |
| Courtyard / Studio | 0.460–0.610 | `[0.24, 1.66, -1.94]` → `[2.49, 1.66, 1.67]` | 56° / 65° | Travels along the gallery and turns through its open bay toward the olive. Pale right inset. |
| Suite / Interiors | 0.610–0.750 | `[5.24, 1.70, 1.05]` → `[7.85, 1.28, 0.14]` | 60° / 72° | Crosses the court into the open west bay and frames the headboard and side lighting. Dark left inset. |
| Pool / Process | 0.750–0.870 | `[7.2, 2.28, 11.9]` → `[1, 1.38, 2.0]` | 49° / 61° | Exits toward the court and arcs around the pool edge. Pale right inset. |
| Return / Enquiry | 0.870–1.000 | `[-6.6, 1.68, 6.45]` → `[-6.53, 1.58, 3.79]` | 61° / 67° | Follows the terrace back to the entry, with the enquiry and replay links over the entrance view. |

The route uses independent Catmull–Rom position and target paths with quaternion interpolation and interpolated lenses. Native scroll offsets feed ScrollTrigger. Lenis uses a single GSAP ticker and a 1.1-second eased anchor jump. The route itself follows the scroll in both directions. Light controls interpolate sun direction, tone, fill, reflections and interior fixtures. Portrait view uses a wider lens and stacks the panel below the first scene view. Reduced motion displays the same content and plan in a static sequence.
