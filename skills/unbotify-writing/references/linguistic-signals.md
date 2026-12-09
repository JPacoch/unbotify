# Linguistic and stylometric signals

Evidence-based editing notes drawn from two 2026 empirical studies on AI-generated prose:

1. El Attar, Dönmez, Maurer, and Falenska (2026), *A Systematic Analysis of Linguistic Features in AI-Generated English Text Detection Across Domains and Models*, Findings of IJCNLP-AACL 2026 (`2026.findings-aacl.10`). Analyzed 284 interpretable linguistic features across 30 LLMs and 10 writing domains.
2. Chen, Xiong, He, and Ross (2026), *Stylometric detection of AI-generated texts: evidence from human and machine-written essays*, *Digital Scholarship in the Humanities* 41(4) (`10.1093/llc/fqag064`). Evaluated 4,346 human and machine essays across 110 subject areas.

## Why word blacklists are not enough

El Attar et al. (2026) showed that most individual surface indicators of machine text are **domain- and model-dependent**. A feature that strongly flags an LLM in product reviews or student essays may be completely normal in academic prose, legal text, or API documentation, and newer models shift away from older lexical tics.

Two higher-order signals generalize far better across models and domains:

### 1. Lexical richness and specificity (ACL 2026)

Across model families and domains, lexical richness (vocabulary distribution and specificity) remained one of the most reliable separators of human and AI text. Machine drafts tend to recycle safe, high-frequency abstractions (*process, approach, capability, efficiency, solution*) instead of concrete domain nouns and verbs.

**How to edit for it:**
- Replace abstract placeholders with the exact object, mechanism, or metric (*"improves system efficiency"* -> *"cuts p99 query time from 180 ms to 42 ms"*).
- Do not artificially stuff obscure thesaurus words to inflate vocabulary diversity; specificity raises lexical richness naturally while keeping prose readable.

### 2. Stylistic uniformity vs. voice (DSH 2026)

Chen et al. (2026) found that across 110 distinct subject areas, AI essays cluster around **stylistic uniformity**, while human writing shows much wider structural and rhythmic variation and an identifiable authorial voice.

Common uniformity patterns to break up:
- **Flat sentence length:** Every sentence runs 16 to 24 words with a main clause plus one subordinate clause. Mix short, blunt sentences (5 to 10 words) with longer explanatory ones when the thought warrants it.
- **Identical paragraph templates:** Topic sentence -> two supporting sentences -> mini-conclusion, repeated in every section. Vary paragraph length; a single clear sentence is often enough.
- **Hedged neutrality:** Reflexive "on the one hand / on the other hand" balance when the document should take a clear engineering stance or make a concrete recommendation.

## Reading `scan-prose.mjs` output

When running `node scripts/scan-prose.mjs <file>`, interpret the numbers as diagnostics rather than strict pass/fail gates:

| Metric | What it measures | When to inspect closely |
| :--- | :--- | :--- |
| Sentence length CV (stddev / mean) | Rhythmic variation across sentences | Below `0.30` on documents with 8+ sentences often indicates monotonous, uniform cadence. |
| MATTR (50-word window) | Moving-average type-token ratio (lexical diversity independent of length) | Very low values (< `0.62`) in general prose suggest repetitive phrasing; technical references with repeated identifiers naturally score lower. |
| Em dashes | Total em dashes (`—`) and density per 1,000 words | Any em dash (`> 0`) is flagged; replace with periods, commas, colons or parentheses unless inside a verbatim quote. |
| Comma-conjunctions (`, and/but/so/which`) | Mechanical textbook comma chaining before conjunctions | `>= 3` hits with high density (`>= 12` per 1,000 words or `>= 35%` of sentences) points to repetitive, over-punctuated AI cadence. |
| Pattern hits | Counts of chatbot wrappers, negative parallelisms, `-ing` tails, inline-header bullets, and buzzword clusters | Single hits are often fine; clusters in the same section warrant a rewrite. |

## Calibrating by register

| Document type | Target voice | Watch out for |
| :--- | :--- | :--- |
| README / technical docs | Direct, scannable, imperative | Brochure hype, bloated intros, bold-lead-in bullets for simple prose |
| Essays / blog posts | Distinct point of view, concrete examples, natural cadence | Symmetrical paragraph cadence, hedged conclusions, negative parallelisms |
| Emails / PR descriptions | Short, factual, clear ask or change summary | Sycophantic openers, redundant wrap-ups, inflated scope descriptions |
| Changelogs / release notes | Specific user-visible changes | "Enhances", "streamlines", "elevates" without stating what changed |
