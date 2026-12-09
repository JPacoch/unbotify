# AI writing tells

Catalog adapted from [Wikipedia: Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (`WP:AISIGNS`).

## Caveats and false positives

Read these before flagging or rewriting anything:

- **Descriptive, not prescriptive.** Single words, em dashes, or triads do not prove AI authorship. Human writers use all of them. Look for clusters of multiple tells in the same passage.
- **Surface tics point to deeper problems.** Replacing a buzzword while leaving a vague, unsubstantiated claim behind still leaves bad prose. Fix the underlying emptiness first.
- **Domain rules override generic rules.** Legal briefs, academic papers, style-guided marketing copy, and API references each have valid conventions (for example, Title Case headings in a style guide that mandates them).
- **Do not trade one stiffness for another.** Deleting every em dash or forcing contractions into formal technical specs produces awkward, synthetic text.

## 1. Content and framing tells

- **Inflated significance / legacy puffery:** Treating ordinary events or software features as historic turning points.
  - Before: *The v2.1 release marks a pivotal shift in the logging landscape, standing as a testament to modern observability.*
  - After: *v2.1 cuts log ingestion latency by 40% and adds JSON schema validation.*
- **Promotional / brochure tone:** Adjectives that read like an ad rather than a description (*boasts, nestled, vibrant, groundbreaking, cutting-edge, game-changing*).
  - Before: *The CLI boasts a vibrant, cutting-edge plugin ecosystem.*
  - After: *The CLI loads plugins from npm packages or local directories.*
- **Superficial `-ing` tail clauses:** Tacking a vague participial phrase onto a concrete sentence to sound analytical (*...highlighting the importance of..., ...ensuring long-term scalability, ...fostering collaboration*).
  - Before: *We split the worker queue by region, ensuring reliable throughput and underscoring our commitment to uptime.*
  - After: *We split the worker queue by region to isolate regional spikes.*
- **Vague attributions:** Citing unnamed authorities instead of naming a source or stating the fact directly (*industry experts note, observers point out, widely recognized as*).
- **Formulaic "challenges and future" closings:** Generic wrap-up paragraphs (*Despite these challenges, the future looks bright as teams continue to evolve...*). Delete them unless they add a real next step or concrete limitation.

## 2. Structural and rhetorical tells

- **Negative parallelisms:** Overusing *"Not only X, but also Y"*, *"It is not just about X; it is about Y"*, or *"Less about X, more about Y"*. State what it is directly.
- **Rule of three (triplets):** Compulsively grouping adjectives, nouns, or clauses into threes (*fast, reliable, and scalable*; *clarity, precision, and elegance*). Cut redundant items or split into specific claims.
- **Synonym cycling (elegant variation):** Rotating awkward stand-ins to avoid repeating a normal noun (*the parser -> the engine -> the solution -> the utility*). Repeat the exact noun when clarity demands it.
- **False ranges:** Using *"from X to Y"* when X and Y do not sit on a coherent scale (*from startups to innovation*, *from speed to trust*).
- **Robotic transitions:** Opening consecutive paragraphs with *Furthermore, Moreover, Additionally, In addition, Consequently, Overall,* or *In conclusion*. Let the logical order carry the transition.

## 3. Overused AI vocabulary (cluster signals)

Any single word below can be fine in context. Flag them when several appear in the same section or replace plain, concrete terms:

- **Verbs:** delve, underscore, highlight, foster, showcase, leverage, navigate, embark, elevate, streamline, empower, unleash, revolutionize, spearhead, orchestrate, align.
- **Nouns:** tapestry, testament, landscape, realm, paradigm, synergy, ecosystem (when vague), cornerstone, catalyst, interplay, nuance, myriad, beacon, journey.
- **Adjectives:** crucial, pivotal, vibrant, intricate, meticulous, comprehensive, robust, seamless, transformative, enduring, groundbreaking, multifaceted.
- **Dramatic adverbs:** quietly, deeply, fundamentally, remarkably, notably, arguably, ultimately (especially in constructions like *"quietly reshaping"*).

## 4. Punctuation and formatting tells

- **Em dashes (`—`):** Avoid them almost completely. LLMs lean on em dashes for punchy asides and clause breaks where plain punctuation reads much more naturally. Replace them with periods, commas, parentheses or colons; keep an em dash only inside verbatim quotes or rare sentences that genuinely break without one.
  - Before: *The worker drains the queue—retrying failed jobs—without blocking requests.*
  - After: *The worker drains the queue and retries failed jobs without blocking requests.*
- **Mechanical `, and` and over-formal textbook commas:** LLMs obsessively place commas before `and`, `but`, `so` and `which` (compulsive Oxford commas, commas before conjunctions linking short clauses, and commas after every brief introductory word). Real human prose drops redundant commas on short clauses or splits long chained sentences cleanly.
  - Before: *The parser reads the file, validates the schema, and writes the output, and it exits with code 0, which lets CI continue.*
  - After: *The parser reads the file, validates the schema and writes the output. It exits with code 0 so CI can continue.*
- **Unnecessary Title Case:** Capitalizing Every Major Word In Subheadings or UI Labels when sentence case fits the document better.
- **Inline-header bullet lists:** Turning regular prose into lists where every bullet starts with a bold label and colon (`- **Performance:** It runs fast.`). Keep structured lists only when comparing parallel attributes; otherwise write plain bullets or short paragraphs.
- **Textbook bolding:** Bolding arbitrary phrases inside normal paragraphs to manufacture scannability.
- **Emoji decoration:** Prefixing headings or bullets with decorative emojis in technical or formal writing.
- **Typographic leftovers:** Curly quotes (`“ ”`, `‘ ’`) or non-breaking spaces (`\u00a0`) pasted into Markdown, configs or plain-text docs.

## 5. Chatbot artifacts

Always remove these unless quoting a transcript:

- **Conversational wrappers:** *"Great question!"*, *"Certainly!"*, *"Here is a breakdown:"*, *"I hope this helps!"*, *"Let me know if you would like me to..."*
- **Knowledge-cutoff or assistant disclaimers:** *"As an AI..."*, *"Based on the provided text..."*
- **Meta-signposting:** *"In this section, we will explore..."*, *"As mentioned earlier..."* when a direct heading or sentence works better.
- **Stray fenced wrappers:** Accidental outer ` ```markdown ` or ` ```wiki ` blocks left around pasted text.
