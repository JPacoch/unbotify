#!/usr/bin/env node

import fs from "node:fs";

const AI_CLUSTER_WORDS = [
  "delve", "delves", "delving", "underscore", "underscores", "underscoring",
  "highlight", "highlights", "highlighting", "foster", "fosters", "fostering",
  "showcase", "showcases", "showcasing", "leverage", "leverages", "leveraging",
  "navigate", "navigating", "embark", "elevate", "elevates", "streamline",
  "streamlines", "empower", "empowers", "unleash", "revolutionize", "spearhead",
  "tapestry", "testament", "landscape", "realm", "paradigm", "synergy",
  "cornerstone", "catalyst", "interplay", "myriad", "beacon",
  "crucial", "pivotal", "vibrant", "intricate", "meticulous", "comprehensive",
  "robust", "seamless", "seamlessly", "transformative", "groundbreaking",
  "multifaceted", "notably", "arguably", "ultimately"
];

const CHATBOT_PATTERNS = [
  /^(great question|certainly|absolutely|of course|sure thing|here(?:'s| is) (?:a |the )?(?:breakdown|summary|overview|draft|rewritten))/i,
  /\b(i hope this helps|let me know if you(?:'d| would) like|as an ai(?: language model)?)\b/i
];

const NEGATIVE_PARALLELISM = /\b(not (?:just|only|merely)\b[^.!?\n]{2,80}\b(?:but(?: also)?|it(?:'s| is))\b)/gi;
const ROBOTIC_TRANSITION = /^(furthermore|moreover|additionally|in addition|consequently|in conclusion|overall|to summarize),?\b/i;
const ING_TAIL = /,\s+(?:ensuring|highlighting|underscoring|fostering|demonstrating|reflecting|showcasing|paving the way|creating a sense of)\b/gi;
const COMMA_CONJUNCTION = /,\s+(?:and|but|so|which)\b/gi;
const INLINE_HEADER_BULLET = /^\s*[-*+]\s+\*\*[^*\n]{2,50}:\*\*/;
const EMOJI_PREFIX = /^\s*(?:#{1,6}|[-*+])\s+[\p{Extended_Pictographic}]/u;

function parseArgs(argv) {
  let json = false;
  let filePath = null;
  for (const arg of argv) {
    if (arg === "--json") {
      json = true;
    } else if (arg === "-h" || arg === "--help") {
      console.log("Usage: node scan-prose.mjs [--json] [file]");
      console.log("Reads from [file] or stdin and reports stylometric and AI-pattern signals.");
      process.exit(0);
    } else if (!filePath) {
      filePath = arg;
    }
  }
  return { json, filePath };
}

function stripCode(markdown) {
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  let fenceChar = "";
  const kept = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
      } else if (marker === fenceChar) {
        inFence = false;
        fenceChar = "";
      }
      kept.push({ line: i + 1, text: "" });
      continue;
    }
    if (inFence) {
      kept.push({ line: i + 1, text: "" });
      continue;
    }
    // Strip inline code spans and markdown URLs while keeping link labels.
    const cleaned = line
      .replace(/`[^`]+`/g, " ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
    kept.push({ line: i + 1, text: cleaned });
  }
  return kept;
}

function isTitleCaseHeading(headingText) {
  const words = headingText
    .replace(/[^A-Za-z0-9\s'-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 4 && /[a-z]/.test(w));
  if (words.length < 3) return false;
  const capitalized = words.filter((w) => /^[A-Z][a-z]/.test(w)).length;
  return capitalized / words.length >= 0.8;
}

function computeMATTR(words, windowSize = 50) {
  if (words.length === 0) return null;
  if (words.length <= windowSize) {
    return new Set(words).size / words.length;
  }
  const counts = new Map();
  let unique = 0;
  for (let i = 0; i < windowSize; i++) {
    const w = words[i];
    const prev = counts.get(w) || 0;
    if (prev === 0) unique++;
    counts.set(w, prev + 1);
  }
  let sum = unique / windowSize;
  const windows = words.length - windowSize + 1;
  for (let i = windowSize; i < words.length; i++) {
    const outWord = words[i - windowSize];
    const outCount = counts.get(outWord) - 1;
    counts.set(outWord, outCount);
    if (outCount === 0) unique--;

    const inWord = words[i];
    const inCount = (counts.get(inWord) || 0) + 1;
    counts.set(inWord, inCount);
    if (inCount === 1) unique++;

    sum += unique / windowSize;
  }
  return sum / windows;
}

function analyze(rawText) {
  const rawLines = rawText.split(/\r?\n/);
  const proseLines = stripCode(rawText);

  const inlineHeaderBullets = [];
  const titleCaseHeadings = [];
  const emojiPrefixes = [];
  const roboticTransitions = [];
  const chatbotArtifacts = [];
  const negativeParallelisms = [];
  const ingTails = [];
  const emDashLines = [];
  const commaConjunctions = [];

  let emDashCount = 0;
  let curlyQuoteCount = 0;
  let nbspCount = 0;

  let prevBlank = true;
  for (let i = 0; i < proseLines.length; i++) {
    const { line, text } = proseLines[i];
    const rawLine = rawLines[i] || "";

    if (INLINE_HEADER_BULLET.test(rawLine)) {
      inlineHeaderBullets.push(line);
    }
    if (EMOJI_PREFIX.test(rawLine)) {
      emojiPrefixes.push(line);
    }

    const headingMatch = text.match(/^\s*#{1,6}\s+(.+)$/);
    if (headingMatch) {
      if (isTitleCaseHeading(headingMatch[1])) {
        titleCaseHeadings.push({ line, text: headingMatch[1].trim() });
      }
      prevBlank = true;
      continue;
    }

    const trimmed = text.trim();
    if (!trimmed) {
      prevBlank = true;
      continue;
    }

    if (prevBlank && ROBOTIC_TRANSITION.test(trimmed)) {
      roboticTransitions.push({ line, match: trimmed.match(ROBOTIC_TRANSITION)[0] });
    }
    prevBlank = false;

    for (const pattern of CHATBOT_PATTERNS) {
      const m = trimmed.match(pattern);
      if (m) chatbotArtifacts.push({ line, match: m[0] });
    }

    for (const m of trimmed.matchAll(NEGATIVE_PARALLELISM)) {
      negativeParallelisms.push({ line, match: m[0].slice(0, 80) });
    }
    for (const m of trimmed.matchAll(ING_TAIL)) {
      ingTails.push({ line, match: m[0].trim() });
    }
    for (const m of trimmed.matchAll(COMMA_CONJUNCTION)) {
      commaConjunctions.push({ line, match: m[0].trim() });
    }

    const emMatches = trimmed.match(/—/g);
    if (emMatches) {
      emDashCount += emMatches.length;
      emDashLines.push(line);
    }

    const curlyMatches = trimmed.match(/[“”‘’]/g);
    if (curlyMatches) curlyQuoteCount += curlyMatches.length;

    const nbspMatches = rawLine.match(/\u00a0/g);
    if (nbspMatches) nbspCount += nbspMatches.length;
  }

  // Build continuous prose excluding headings and pure table/rule lines for stylometrics.
  const proseBody = proseLines
    .map((entry) => entry.text.trim())
    .filter((line) => line && !/^#{1,6}\s/.test(line) && !/^\|.*\|$/.test(line) && !/^[-*_]{3,}$/.test(line))
    .map((line) => line.replace(/^[-*+]\s+/, "").replace(/^\d+\.\s+/, ""))
    .join(" ");

  const words = (proseBody.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []);
  const wordCount = words.length;

  const sentences = proseBody
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/)
    .map((s) => (s.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []).length)
    .filter((len) => len >= 3);

  let sentenceMean = null;
  let sentenceStddev = null;
  let sentenceCV = null;
  if (sentences.length > 0) {
    sentenceMean = sentences.reduce((a, b) => a + b, 0) / sentences.length;
    const variance = sentences.reduce((sum, len) => sum + (len - sentenceMean) ** 2, 0) / sentences.length;
    sentenceStddev = Math.sqrt(variance);
    sentenceCV = sentenceMean > 0 ? sentenceStddev / sentenceMean : 0;
  }

  const mattr = computeMATTR(words, 50);

  const clusterSet = new Set(AI_CLUSTER_WORDS);
  const clusterCounts = new Map();
  for (const w of words) {
    if (clusterSet.has(w)) {
      clusterCounts.set(w, (clusterCounts.get(w) || 0) + 1);
    }
  }
  const clusterTerms = [...clusterCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([word, count]) => ({ word, count }));
  const clusterTotal = clusterTerms.reduce((sum, item) => sum + item.count, 0);

  const emDashPer1k = wordCount > 0 ? (emDashCount / wordCount) * 1000 : 0;
  const commaConjunctionCount = commaConjunctions.length;
  const commaConjunctionPer1k = wordCount > 0 ? (commaConjunctionCount / wordCount) * 1000 : 0;
  const excessiveCommaConjunctions =
    commaConjunctionCount >= 3 &&
    (commaConjunctionPer1k >= 12 || (sentences.length > 0 && commaConjunctionCount / sentences.length >= 0.35));

  return {
    summary: {
      words: wordCount,
      sentences: sentences.length,
      sentenceLengthMean: sentenceMean !== null ? Number(sentenceMean.toFixed(1)) : null,
      sentenceLengthStddev: sentenceStddev !== null ? Number(sentenceStddev.toFixed(1)) : null,
      sentenceLengthCV: sentenceCV !== null ? Number(sentenceCV.toFixed(2)) : null,
      mattr50: mattr !== null ? Number(mattr.toFixed(3)) : null,
      emDashCount,
      emDashPer1kWords: Number(emDashPer1k.toFixed(1)),
      commaConjunctionCount,
      commaConjunctionPer1kWords: Number(commaConjunctionPer1k.toFixed(1))
    },
    signals: {
      lowSentenceVariation: sentences.length >= 8 && sentenceCV !== null && sentenceCV < 0.30,
      hasEmDashes: emDashCount > 0,
      emDashLines,
      excessiveCommaConjunctions,
      commaConjunctions,
      clusterVocabularyHits: clusterTotal,
      clusterVocabularyTerms: clusterTerms,
      chatbotArtifacts,
      negativeParallelisms,
      ingTails,
      roboticTransitions,
      inlineHeaderBullets,
      titleCaseHeadings,
      emojiPrefixes,
      curlyQuoteCount,
      nbspCount
    }
  };
}

function formatText(report, label) {
  const s = report.summary;
  const sig = report.signals;
  const out = [];

  out.push(`Prose scan: ${label}`);
  out.push(`Words: ${s.words} | Sentences: ${s.sentences}`);
  if (s.sentenceLengthMean !== null) {
    const uniformityNote = sig.lowSentenceVariation ? " [low variation: check cadence]" : "";
    out.push(
      `Sentence length: mean ${s.sentenceLengthMean}, stddev ${s.sentenceLengthStddev}, CV ${s.sentenceLengthCV}${uniformityNote}`
    );
  }
  if (s.mattr50 !== null) {
    out.push(`Lexical richness (MATTR-50): ${s.mattr50}`);
  }
  const emNote = sig.hasEmDashes ? " [avoid em dashes]" : "";
  out.push(`Em dashes: ${s.emDashCount} (${s.emDashPer1kWords} per 1k words)${emNote}`);
  const commaNote = sig.excessiveCommaConjunctions ? " [heavy , and/but/so/which cadence]" : "";
  out.push(`Comma-conjunctions (, and/but/so/which): ${s.commaConjunctionCount} (${s.commaConjunctionPer1kWords} per 1k words)${commaNote}`);

  const findings = [];
  if (sig.hasEmDashes) {
    findings.push(`Em dashes (${s.emDashCount}): lines ${sig.emDashLines.slice(0, 10).join(", ")}`);
  }
  if (sig.excessiveCommaConjunctions) {
    findings.push(
      `Repetitive comma-conjunctions (${s.commaConjunctionCount}): lines ${sig.commaConjunctions.slice(0, 10).map((x) => x.line).join(", ")}`
    );
  }
  if (sig.chatbotArtifacts.length) {
    findings.push(`Chatbot artifacts (${sig.chatbotArtifacts.length}): lines ${sig.chatbotArtifacts.map((x) => x.line).join(", ")}`);
  }
  if (sig.clusterVocabularyHits > 0) {
    const top = sig.clusterVocabularyTerms.slice(0, 8).map((x) => `${x.word}(${x.count})`).join(", ");
    findings.push(`AI-cluster vocabulary (${sig.clusterVocabularyHits} hits): ${top}`);
  }
  if (sig.negativeParallelisms.length) {
    findings.push(`Negative parallelisms (${sig.negativeParallelisms.length}): lines ${sig.negativeParallelisms.map((x) => x.line).join(", ")}`);
  }
  if (sig.ingTails.length) {
    findings.push(`Superficial -ing tails (${sig.ingTails.length}): lines ${sig.ingTails.map((x) => x.line).join(", ")}`);
  }
  if (sig.roboticTransitions.length) {
    findings.push(`Robotic paragraph transitions (${sig.roboticTransitions.length}): lines ${sig.roboticTransitions.map((x) => x.line).join(", ")}`);
  }
  if (sig.inlineHeaderBullets.length) {
    findings.push(`Inline-header bold bullets (${sig.inlineHeaderBullets.length}): lines ${sig.inlineHeaderBullets.slice(0, 10).join(", ")}`);
  }
  if (sig.titleCaseHeadings.length) {
    findings.push(`Title Case headings (${sig.titleCaseHeadings.length}): lines ${sig.titleCaseHeadings.map((x) => x.line).join(", ")}`);
  }
  if (sig.emojiPrefixes.length) {
    findings.push(`Emoji-prefixed headings/bullets (${sig.emojiPrefixes.length}): lines ${sig.emojiPrefixes.join(", ")}`);
  }
  if (sig.curlyQuoteCount > 0 || sig.nbspCount > 0) {
    findings.push(`Typography: ${sig.curlyQuoteCount} curly quotes, ${sig.nbspCount} non-breaking spaces`);
  }

  if (findings.length === 0) {
    out.push("Signals: none flagged.");
  } else {
    out.push("Signals (review in context):");
    for (const f of findings) {
      out.push(`- ${f}`);
    }
  }
  return out.join("\n");
}

const { json, filePath } = parseArgs(process.argv.slice(2));
const input = filePath ? fs.readFileSync(filePath, "utf8") : fs.readFileSync(0, "utf8");
const report = analyze(input);

if (json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(formatText(report, filePath || "stdin"));
}
