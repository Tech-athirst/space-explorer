# Space Explorer • art and continuity guide

## Setting

A coastal vocational school with a working launch range. The tower and runway are landmarks visible from the hill and from the school. The benches have power supplies, patch cords and analogue scopes because people use them. A schematic that teaches a concept must be drawn by the game from data. Background sketches are set dressing.

The illustrations were generated for this project using a shared model sheet and location references. They are original production assets for this build, not scans of physical paintings. Keep these masters available when commissioning or making another shot.

- [Model sheet](artforms/characters/cast.webp) — proportions, profiles, colour chips and wardrobe.
- [Expressions](../public/artforms/characters/faces.webp) — square three-by-three atlas. Rows are Kai, Vega and Mira. Columns are listening, blinking and speaking with a smile. Never flip a portrait. The parting and clips would move.
- [Kai’s walk](../public/artforms/animations/walk.webp) — four columns by two rows, transparent full-body cels read left to right. Use one cycle per 960 ms on the flat workshop path. Do not stretch or warp the artwork.

## Cast

| Character | Fixed design | Performance and voice |
| --- | --- | --- |
| Kai, protagonist | 18, lanky, about seven heads tall. Warm brown skin, soft narrow jaw, brown eyes, wavy blue-black hair with one cowlick. Rust hoodie, indigo jacket, cream shearling collar, tan canvas satchel. | Nervous with people, delighted by a specific observation. Starts by admitting a wiring mistake. By graduation, he delegates an independent test. Use attentive eyes and a small, surprised smile. |
| Professor Vega | Late fifties, slightly taller, long angular face, copper skin, brown eyes behind square teal glasses. Swept silver hair, short white moustache. Ivory coat, olive vest and blue shirt. | Patient and economical. Looks at the circuit before offering advice. Gives one concrete test, then waits. Keep the smile lines and quiet delivery. |
| Mira | 18, slightly shorter, round face, hazel eyes, olive complexion, chin-length plum bob, two parallel yellow clips at her right temple. Sea-green overshirt, striped ivory tee, navy trousers. | A practical bench partner with dry humour. Has her own ideas and makes mistakes. Responds to Kai’s actual question. Her final check is independent of his. |

## Shot and lighting rules

1. Start at [the bedroom bench](../public/artforms/backgrounds/bedroom.webp) at night. The yellow lamp lights the notebook and breadboard. Hold the harbour in cool shadow. Push in towards the LED.
2. Cut to [the hill](../public/artforms/backgrounds/coast.webp) in morning light. Keep Kai on the right and the skyline visible. The title belongs in the quieter left field. Use the small flock only on the moving establishing shot.
3. Use [the location atlas](../public/artforms/backgrounds/places.webp) as a 2 × 2 grid. Top left is the workshop path, top right the hangar, bottom left the cockpit, bottom right the bench insert. Preserve 16:9. Inset the crop slightly to exclude neighbouring seams. The path has a level ground plane for Kai’s entrance.
4. The [classroom master](../public/artforms/backgrounds/classroom.webp) places Kai left, Mira centre and Vega right. Window light comes from screen left. Use a close-up of the bench or a tighter crop for a change of emphasis. The cockpit is a training view in Level 1.
5. Preserve believable scale and eyelines. Never add random particles, floating symbols or a perpetual camera loop. Use separate portrait frames for expressions. Keep pauses at sentence boundaries. Keep dialogue readable after movement ends.

## Interface

- Paper #F6EDDC for dialogue and active pages, ink #192B34 for reading, dark slate #12212B for the workstation, sea glass #91C5BD for instruments and brass #EFBF79 for the next action. Reserve brighter light for live signals, real selection and faults.
- Georgia or a compatible serif for display and speech, Lato or a system sans for controls, monospace for pin labels and measurements. Use real HTML for dialogue, never baked lettering.
- Use 8 px spacing increments with 16–24 px panel padding. Align lesson illustrations and the adjacent paper dialogue. Preserve input focus, non-colour status labels and the Static animation preference.
- Reuse Painting, DialogueBox and Orbit from src/components/Storybook.tsx. New lesson art uses a typed shot key. Keep layout styles in src/styles/studio.css and circuit-specific mechanics in academy.css.

## Review before release

Inspect the full sheet first, then every rendered shot. Check hair clips, collar, glasses, hands, feet, pupils, perspectives, equipment scale, light direction, atlas seams, captions and diagram truth values. Review desktop and phone crops, skip and replay, reduced motion, sound off and saved-game restore. Reject an off-model cel rather than hiding it with a glow or camera shake. Keep the title background local and load later shots as needed. Recheck the lab with the existing test suite after any styling change.
