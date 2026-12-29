# Deepslate docs: rules for writers and coding agents

This repository is the source of https://docs.deepslate.eu (Mintlify). `CLAUDE.md` points here. Both files are excluded from the site by `.mintignore`.

## Working rules

- Never guess. Take every command, endpoint, parameter, default, limit and error string from source code, the OpenAPI spec, the protobuf files or a test. Leave out what cannot be verified and say so in the hand-off.
- Ask instead of assuming. Push back with a source when an instruction conflicts with the facts.
- No page for an unreleased feature. No comparison with competitors. No "known limitations" framing; state technical constraints as facts at the step they affect.
- Owner-approved exception (2026-12-16): the "Europe's fastest" claim and the Opal leaderboard comparison stay. Add no other claim or comparison of that kind.
- Do not promise quality ("no transcription errors", "under 300 ms"). No latency figures and no price per minute; link to https://deepslate.eu for pricing.
- Never commit with `--no-verify`. Ask how to handle uncommitted changes before starting. Work on a branch.
- Run `pnpm check` and `pnpm lint:prose` (Vale, rules in `styles/Deepslate/`) before handing off and fix findings instead of suppressing them. Before structural changes to `docs.json`, run `pnpm exec mint instructions configure navigation`.

## Readers

Developers and their coding agents (always written "coding agent"). Four integration paths of equal rank: the platform (dashboard, REST API, SIP), LiveKit, Pipecat, and the raw Realtime API. `/overview` routes each reader to one path. Agents read the Markdown export of each page (`/<page>.md`), so check that output too: `pnpm dev`, then open `http://localhost:3000/<page>.md`.

## Terms

One term per concept. There is no glossary page or glossary table; a term must be clear from the sentence it is used in.

| Use | For | Do not use |
|---|---|---|
| voice agent; inbound voice agent, outbound voice agent | the thing that answers or places calls | bot, assistant, voicebot; bare `assistant` or `agent` for the REST resources outside code font |
| speech model | an Opal model id such as `opal-v2.1` | LLM, model (alone) |
| Opal | the model family | |
| generation strategy | the reusable call configuration | model, strategy |
| tool | anything the voice agent can call | extension, function |
| Realtime API | the realtime interface; WebSocket is its transport | Opal WebSocket Protocol, Deepslate Realtime |
| platform | the product at app.deepslate.eu | phone-bot, console |
| dashboard | the web UI of the platform | UI, web app |
| planned call | a scheduled outbound call (API: planned session) | agent task |
| API key | the credential (API: API token) | token |

Rules for "agent":

- Write "voice agent" in titles, headings, descriptions and at the first mention on a page. After that, bare "agent" is allowed only on pages where no other kind of agent appears.
- Other agents are always compounds: "coding agent" (Claude Code, Cursor, Codex), "LiveKit agent" (the reader's LiveKit worker code), "human agent" for a person.
- Direction is an adjective: "inbound voice agent", "outbound voice agent".
- The REST API has two resources: `assistants` (inbound) and `agents` (outbound). Name them only in code font and pair them with the direction: "an outbound voice agent (the `agents` resource)". Never write "create an agent" on an API page without the direction.
- The dashboard still says **Bots**, with **Inbound** and **Outbound** as the choice when creating one. Quote these labels exactly and in bold where the reader has to click them; do not use "bot" otherwise.
- Put "Voicebot", "Telefonbot", "KI-Telefonassistent" and "bot" into `keywords` so searches land.

Quote dashboard labels exactly and in bold. Name a label when it helps the reader find a control or connect a product term to what they see in the dashboard. Name pages, headings and URLs after tasks ("Answer calls", "Place calls"), not after the REST resources.

## Facts

- Numbers and strings that appear on more than one page are variables in the `variables` object of `docs.json`, used as `{{camelCaseName}}`. Never type such a value by hand. Variables do not work in frontmatter or inside a link target; type such a URL out inside a labelled link, never as a bare URL. Keep the variables inline in `docs.json`: `mint validate` does not resolve a `$ref` file.
- Tables of facts (errors, limits) are plain Markdown tables in `snippets/data/`. No JavaScript data imports: they do not reach the Markdown export.
- A fact marked unverified in the facts area is not published.
- Troubleshooting entries live once in `snippets/troubleshooting/`, one file per entry, 50 to 150 words, up to 250 for an entry with several causes. Layout: the file is one `<Accordion title="symptom in the reader's words" icon="...">` with a distinct icon; no frontmatter, no heading. Payloads and groups of values or field names go in a small code block or a table of at most 3 columns; a single value or field name may stay in the sentence. At most one code span and one bold dashboard label per sentence, except that a sentence saying where to find something may name every label on the way ("the column **Concurrent** on the **Billing** tab"). The entry ends with a short paragraph starting "To check, ...": the action, the expected result and, if needed, whom to contact. Pages include entries by import (`import BotInterrupts from "/snippets/troubleshooting/bot-interrupts.mdx";` then `<BotInterrupts />` inside an `<AccordionGroup>`); never restate them. Do not use `<Snippet file=...>`: it does not reach the Markdown export.
- A troubleshooting title states only what the reader observes. Before writing an entry, trace every cause of that symptom in the source.
- Name one cause as fact only if something the reader can observe proves it, such as a status code, a log line or a field value. Saying that a symptom has several causes is not hedging.
- One proven cause: one or two plain sentences on the cause without code font (name the speech model or path first if the entry applies only there), then the fix as a short numbered list with one action per line.
- Several causes: one sentence saying so, one first check that separates them, then a table of what the reader sees, the cause and the fix, most common or cheapest to check first. Add numbered steps only for a fix that does not fit its cell.
- Drop an entry if no cause of its symptom can be checked by the reader.

## Page types

Every page declares one type in frontmatter (`type:`) and follows its skeleton. Never mix types. Complete "After reading this page, the reader can ___" before writing; split the page if the answer has unrelated verbs.

| type | purpose | skeleton |
|---|---|---|
| `overview` | route the reader | one tagline; card grids with icons and one-line subtitles (paths, coding agents, SDKs, trust); no table, no paragraphs |
| `quickstart` | first working result on one path | prerequisites; numbered steps with one action each; complete runnable sample; expected output; "Next steps" with 2 to 4 links |
| `how-to` | finish one task | prerequisites; steps; constraints at the step they affect; verification; troubleshooting snippets |
| `concept` | explain how something works | a diagram first; then at most 3 short sections of 2 to 3 sentences, keeping "because" and "so"; "See also" with links to the how-to pages |
| `reference` | look up a fact | tables and field lists; no narrative; every row complete on its own |
| `troubleshooting` | get unstuck | accordion groups by area; each entry is one collapsed accordion whose title is the symptom, included from `snippets/troubleshooting/` |
| `agent-entry` | set up a coding agent | copyable prompt; docs MCP URL; `AGENTS.md` snippet for the reader's repo; under 400 words |

## Frontmatter

```yaml
---
title: "Title Case, Four Words at Most"
description: "A short pitch of at most 12 words. No colon, no list of topics."
type: how-to
keywords: ["terms readers search for, including German terms customers use"]
---
```

## Writing

- Sentences under 25 words, one idea each. Paragraphs of 2 to 4 sentences with the point first.
- On quickstart, how-to, reference and troubleshooting pages, turn any paragraph over 4 sentences into steps, a list or a table. Concept pages stay prose.
- Address the reader as "you". Active voice, present tense. Write conditions as "if" clauses, condition before instruction.
- Every H2 section must make sense alone: name the feature in the heading or first sentence. Replace "it", "this", "the above" with the named thing.
- Keep a constraint in the same paragraph as the thing it constrains. Use the same value for the same fact everywhere.
- State versions, defaults, limits and units as exact values.
- Page titles: title case and as short as possible, four words at most ("Place Calls", "Built-in Tools", "LiveKit Quickstart"). No colons and no lists in a title. A title never repeats its sidebar group name, which shows as the eyebrow above it ("Custom Tools" in the Tools group, not "Tools").
- Headings inside a page: sentence case, start at H2, name what the section covers. Not "Overview", "Introduction", "Summary", "What you'll learn".
- Do not restate the title, announce what the page covers, or close with a summary.
- No filler ("simply", "just", "in order to", "please note"), no evaluative words ("powerful", "seamless", "easy", "robust"), no hedging.
- No em or en dashes, no emoji, no "not just X but Y", no groups of three for rhythm.
- Bold only for dashboard labels. Code font for file names, commands, fields and values.
- Delete any sentence that could appear unchanged in another product's docs.
- Leave out what every reader already knows or can see on the screen: how single sign-on works, what a save button does, how to type into a form. Never repeat the same content under two headings or accordions.

## Layout for skimming readers

Readers skim. Design every page for scanning first; put detail behind an expand.

- Rhythm: one or two sentences, then an element (code, card, steps, accordion, diagram), then the next heading. No heading followed by several paragraphs.
- Tables: at most 3 columns. Headers of 1 to 3 words. Cells of a few words, never a sentence. If a cell needs a sentence, the content is not a table: use accordions with icons, cards, or a short list.
- Never place two tables in a row, and at most two per page outside reference pages. Vary the format: cards, accordions, steps, a short example, a diagram. Two-column tables of labels and values (fields, enum values, accepted formats, mappings) do not count toward that limit.
- Facts as labels and values go into a two-column table, never into a text block aligned with spaces. Code blocks are for what the reader copies: URLs, headers, commands, payloads.
- Options, settings and choices with explanations: one `<Accordion>` per item with an `icon`, title of a few words, explanation inside. Group them with `<AccordionGroup>`.
- Links to other pages that matter: `<Card>` with `icon` and a one-line subtitle, in `<Columns>`.
- Link cards that close a page go under their own H2: `## Next steps` on quickstart and how-to pages, `## See also` on concept and reference pages. That heading does not count toward a page type's section limit.
- Use the simplest element that carries the point: a sentence, then a list, then a table, then a diagram. Explain complex things simply; never dress a simple thing up.
- Diagrams: add one only for what prose shows badly: messages between several actors over time, branching with different consequences, or how components connect. A diagram that restates a list, a linear flow or the surrounding prose is cut.
- Pick the Mermaid type by purpose: `sequenceDiagram` for exchanges over time, `stateDiagram-v2` for lifecycles, `flowchart` for branching or components. Lay flowcharts out top to bottom with at most about 8 nodes.
- One question per diagram. Every node is named in the reader's terms, every arrow is labelled unless the direction alone says it, and colour or shape never carries meaning (Mintlify ignores theme overrides). If it would need a legend, split it.
- A node may carry a short subtitle on a second line in italics: `inb["Inbound voice agent<br/><i>prompt, tools, event hooks</i>"]`. Mintlify's renderer drops other HTML styling and Font Awesome icons (`fa:`), so do not use colour, `<span style>` or icons in a node.
- Introduce every diagram with a sentence. Inside it, set `accTitle` and an `accDescr` that states what the diagram conveys, not that a diagram exists. Check it in the preview in light and dark mode.
- Show an example instead of describing a format. Put the example value in a code block, not in a table header.
- Keep sentences readable: at most one code span and one bold label per sentence. A dashboard click path may name its labels in one sentence ("click **Bots**, then **New Bot**"). When a sentence would need several field names or values, move them into a two-column table below it, or into a small code block if the reader copies them.
- Icons are Font Awesome names (`phone`, `wave-square`, `robot`). Use one per card or accordion; pick icons that tell items apart.

## Site design

The owner approved this design on 2026-12-15. New pages follow it; do not change it without asking.

- Theme `aspen`: search, Support, the GitHub button, the Dashboard button and the light/dark toggle sit in the top bar.
- Header tabs are the large topics (Introduction, Platform, Realtime API, API Reference). The sidebar lists only the pages of the current tab.
- Icons: tabs have icons. Sidebar groups and pages have none; never add `icon` to page frontmatter. Cards, accordions and landing page links always have one.
- Landing page (`intro/overview.mdx`): full width, no table of contents, no "Copy page" menu, dithered logo on the right of the header. It is the only page with a custom layout, marked by `<div className="ds-landing" />` and styled in `style.css`.
- Cards get a subtitle only when the title does not explain itself. Self-explaining links (SDK packages, reference, trust) are borderless rows with an icon on the left (`ds-link-grid`, `ds-link`).
- Footer: link columns and social icons from `docs.json`. No duplicate destinations.
- Dithering is a brand element. Any dithered graphic follows the shared parameters in the dither spec kept with the design sources; ask before adding one.
- Styling lives in `style.css`, in numbered blocks. Colours come from the `--ds-*` tokens in block 1 (a teal-tinted neutral ladder per mode); never hard-code a grey. Teal marks state only: active nav and TOC item, tab indicator, focus ring, link hover, eyebrow. Exception: HTTP method labels carry one fixed colour per method (`--ds-method-*`), and GET is teal.
- Look: light page #FAFBFB with white boxes, dark page #090C0E with slightly lighter boxes. Boxes are 1px hairlines with no shadow (#D5DCDC light, white 9 percent dark); radii 4, 6 and 8 px. Small labels (eyebrow, sidebar groups, TOC title, tabs, table headers, API section heads, footer headers, pagination) are uppercase Paper Mono at 11 to 12 px, weight `--ds-label-weight` (600), with 0.08em tracking. Every h2 carries a hairline to the column edge; the TOC numbers top-level entries. Body text is 16 px on 26 px.
- Grid: article, pagination and footer share one left edge (39.5rem column from 1024 px). Keep sample lines short; give prompts, URLs and other unbreakable lines the `wrap` flag. Code blocks of 15 or more lines get the `lines` flag (line numbers); shorter ones do not. From 1324 px, where the TOC appears, the footer runs on to the TOC edge with the logo in its own column; endpoint pages with a code panel keep the footer in the content column. A footer narrower than 768 px shows its link columns 2 by 2. Below 1024 px header and content share a 32 px inset, below 752 px (phones) a 16 px inset. On phones the description sits under the title and "Copy page" below it; the menu shows the four tabs as one framed 2 by 2 switcher.
- Components: one primary button recipe (light #006668 with white text, dark #3FC4BF with #04201F text; the dark logo uses the same teal). `<Note>` is neutral with a teal icon and title; only Warning and Danger carry colour. Code blocks with a title sit in a sunken tray; untitled code and Mermaid diagrams are a single framed card with the copy or zoom controls floating top right (4 px inset on one-line blocks). Code lines wider than the card fade out at the right edge until scrolled to the end. Inline code chips never break inside short identifiers. API field badges, example values and playground chips share one mono chip with a hairline. Search, playground and drawer share one blurred backdrop.
- Interaction: one 150 ms colour transition; hovers step the border and surface, never move or lift a box; tabs show a 2 px teal underline at half strength on hover. Keyboard focus is a two-layer teal ring. Motion (press scale, arrow nudges) runs only under `prefers-reduced-motion: no-preference`. Keep text at WCAG AA in both modes.

## Mintlify

- Steps of a procedure stay in the page flow. Tabs only for language, SDK or coding agent variants, for "Dashboard", "REST API" and "Realtime API" variants of a step, and for one tab per speech model where the two speech models differ. Accordions for items the reader picks from (settings, options, symptoms); never for a required step.
- `<Steps>` for procedures. Cards only for links.
- Mark an experimental option with `<Experimental />` (import from `/snippets/experimental.mdx`), a muted sentence that says it is not for production. Put it as the first line of the section, directly under the heading, and the heading line shows an "Experimental" chip. For a whole accordion, also add `className="ds-experimental"` to the `<Accordion>` and put the snippet as the first line of its body. Do not mark sections on a page that is about experimental features as a whole.
- Callouts sparingly and never back to back: `<Note>` for skippable information, `<Warning>` for data loss, cost or security.
- Explain a concept or setting once, on one page, for every integration path. Tabs per path ("Dashboard", "REST API", "Realtime API") hold only where and how to set it: a click path, a REST field, a protobuf field. They never explain the meaning again, and no second page explains it for another path.
- On platform how-to pages, a step with a dashboard click path and a REST equivalent gets a `<Tabs>` pair titled "Dashboard" and "REST API", so both readers see both. Add a "Realtime API" tab when the same setting exists there.
- People and agents read the same content by default; `<Visibility>` is the exception. Most components (cards, tabs, steps, accordions, snippets) export to Markdown on their own, so check `/<page>.md` before adding a block.
- Use `<Visibility>` only as a pair, for a visual or interactive component that exports badly: the component in `for="humans"`, directly followed by the same facts as plain Markdown in `for="agents"`. Change both together. Example: the link grid in `intro/overview.mdx`.
- Never hide dashboard steps from agents, because they guide people through the dashboard, or REST steps from people. Use the tabs above.
- A REST method and path is an `<Endpoint method="GET" path="/api/v1/..." href="/api-reference/..." />` (import from `/snippets/endpoint.jsx`), never inline code. `href` is the endpoint's API reference page, so add no separate sentence linking to the reference. Place it below the sentence that introduces the request.
- Internal links are root-relative (`/platform/sip-setup`). Link text says where the link goes. Generated files (`/llms.txt`, `/llms-full.txt`, `.md` pages) are not pages: write them as full URLs.
- Every code block has a language tag and one introducing sentence. Samples are complete and runnable: imports, initialization, named placeholders such as `YOUR_API_KEY`, expected output. Use `example.com` for example URLs. Test every sample before publishing.
- Every image has alt text and a text equivalent with the same facts.
- When a page moves, add a redirect in `docs.json` and find inbound links with `pnpm exec mint broken-links --links-to /old-path`.
- Each tab has one folder and URL prefix: `intro/`, `platform/`, `realtime/`, `api-reference/`. One level only (`/platform/sip-setup`, never `/platform/sip/setup`). A new page goes into the folder of its tab.

## Exemplar pages

Match the format and length of the exemplar for the page type you are writing.

| type | exemplar |
|---|---|
| overview | `intro/overview.mdx` |
| quickstart | `intro/quickstart-realtime-api.mdx` |
| how-to | `platform/turn-taking.mdx` |
| concept | `intro/opal.mdx` |
| reference | `platform/prompt-variables.mdx` |
| troubleshooting | `intro/troubleshooting.mdx` |
| agent-entry | `intro/coding-agents.mdx` |
