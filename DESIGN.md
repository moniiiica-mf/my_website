# Portfolio — design decisions

## Structure
- Public site: **Work / Fun / About** (no Notes).
- Private admin (`/admin`, login required, never public): Profile, About +
  experience timeline, Work projects, Fun projects (with filter tags),
  **LLM** page (everything MonicaLLM should know: background, Q&A,
  personality/tone, rules for what it may or may not say, suggested
  questions per page, on/off switch, test chat).
- `personal-llm/` — MonicaLLM source being migrated into the site.

## Layout (reference: rachelchen.tech structure, Monica's own identity)
- Left column: name on top, nav below (Work / Fun / About); the active item
  gets a small accent marker.
- Top: tagline next to the name; a toggle at top-right opens the AI panel.
- Work: 2-column grid of large covers; caption `Company / Type Year`.
- Fun: filter chips (All / Hackathon / Code / Design Concept …) + 4-column
  masonry grid with title + context line.
- About: intro paragraphs + timeline (year | company / role).
- Light warm-grey background, neo-grotesque type, one accent colour (TBD,
  not orange).

## Cursor
- Default: a small **filled circle** in the accent colour (replaces the
  system cursor on desktop; system cursor kept on touch devices).
- Over text: morphs into a thin vertical text-caret bar.
- Over links / project cards: grows into a larger ring (hover state).
- Smooth easing between states.

## MonicaLLM panel
- Right-hand side panel, collapsible and expandable.
- Header: "MonicaLLM" (text placeholder, no icon yet), reset + close.
- Empty state: "Ask me anything." + 3 suggested questions per page.
- Input pinned to the bottom ("Ask about Monica…").
