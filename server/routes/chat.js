const express = require("express");
const { KnowledgeBase, ChatLogs } = require("../models");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router(); //6 to 123

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "am",
  "was",
  "were",
  "be",
  "been",
  "being",
  "to",
  "of",
  "for",
  "in",
  "on",
  "at",
  "by",
  "with",
  "and",
  "or",
  "but",
  "if",
  "about",
  "from",
  "as",
  "it",
  "this",
  "that",
  "these",
  "those",
  "please",
  "me",
  "i",
  "you",
  "my",
  "your",
  "we",
  "our",
  "can",
  "could",
  "would",
  "should",
  "do",
  "does",
  "did",
  "what",
  "when",
  "how",
  "which",
  "tell",
]);

// Lightweight synonym map to improve keyword recall without introducing ML dependencies.
const SYNONYM_GROUPS = {
  exam: ["test", "examination", "midterm", "final"],
  schedule: ["date", "timeline", "plan"],
  marks: ["score", "weightage", "percentage"],
  assignment: ["task", "submission", "homework"],
  syllabus: ["course", "curriculum", "topics"],
  unit: ["module", "chapter"],
  cla: ["continuous", "assessment"],
};

const VARIANT_TO_CANONICAL = Object.entries(SYNONYM_GROUPS).reduce(
  (acc, [canonical, variants]) => {
    acc[canonical] = canonical;
    for (const variant of variants) {
      acc[variant] = canonical;
    }
    return acc;
  },
  {},
);

const CATEGORY_HINTS = {
  syllabus: ["syllabus", "unit", "topic", "hours", "course"],
  assessment: ["assessment", "marks", "weightage", "bloom", "cla"],
  exams: ["exam", "schedule", "date", "deadline", "mid", "end"],
};

const tokenize = (text) => text.toLowerCase().match(/\b[a-z0-9]+\b/g) || [];

const stemToken = (token) => {
  if (token.length > 5 && token.endsWith("ing")) return token.slice(0, -3);
  if (token.length > 4 && token.endsWith("ed")) return token.slice(0, -2);
  if (token.length > 4 && token.endsWith("es")) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith("s")) return token.slice(0, -1);
  return token;
};

const normalizeTokens = (tokens) =>
  tokens.map(stemToken).filter((token) => token && !STOPWORDS.has(token));

const expandTokens = (tokens) => {
  const expanded = new Set();
  for (const token of tokens) {
    const canonical = VARIANT_TO_CANONICAL[token] || token;
    expanded.add(token);
    expanded.add(canonical);

    const group = SYNONYM_GROUPS[canonical];
    if (group) {
      for (const variant of group) expanded.add(variant);
    }
  }
  return expanded;
};

const preprocessText = (text) => {
  const phrase = text.toLowerCase().replace(/\s+/g, " ").trim();
  const baseTokens = normalizeTokens(tokenize(phrase));
  const expanded = expandTokens(baseTokens);
  return { phrase, baseTokens, expanded };
};

const scoreEntry = (entry, userData) => {
  let score = 0;
  const matchedKeywords = [];

  for (const rawKeyword of entry.keywords) {
    const keywordPhrase = rawKeyword.toLowerCase().trim();
    if (!keywordPhrase) continue;

    const keywordTokens = normalizeTokens(tokenize(keywordPhrase));
    let keywordMatched = false;

    // Exact phrase hits are strongest when keyword has more than one token.
    if (keywordTokens.length > 1 && userData.phrase.includes(keywordPhrase)) {
      score += 6;
      keywordMatched = true;
    }

    for (const keywordToken of keywordTokens) {
      if (userData.expanded.has(keywordToken)) {
        score += 2;
        keywordMatched = true;
      } else {
        for (const userToken of userData.baseTokens) {
          const isPartialMatch =
            keywordToken.length >= 4 &&
            userToken.length >= 4 &&
            (keywordToken.includes(userToken) ||
              userToken.includes(keywordToken));

          if (isPartialMatch) {
            score += 1;
            keywordMatched = true;
            break;
          }
        }
      }
    }

    if (keywordMatched) matchedKeywords.push(rawKeyword);
  }

  const category = entry.category ? entry.category.toLowerCase() : "";
  const categoryHints = CATEGORY_HINTS[category] || [];
  if (categoryHints.some((hint) => userData.expanded.has(hint))) {
    score += 2;
  }

  return { score, matchedKeywords };
};

router.post("/ask", protect, async (req, res) => {
  try {
    let { query } = req.body;
    if (!query) {
      return res.status(400).json({ message: "Query is required" });
    }

    const userData = preprocessText(query);

    const kbEntries = await KnowledgeBase.find();

    const ranked = kbEntries
      .map((entry) => {
        const { score, matchedKeywords } = scoreEntry(entry, userData);
        return { entry, score, matchedKeywords };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    const topMatch = ranked[0];
    const secondMatch = ranked[1];
    const isLowConfidence = !topMatch || topMatch.score < 3;
    const isAmbiguous =
      topMatch &&
      secondMatch &&
      Math.abs(topMatch.score - secondMatch.score) <= 1 &&
      topMatch.score < 8;

    let responseAnswer =
      "Sorry, I don't have that info. Please contact the academic office.";
    let suggestions = [];

    if (isLowConfidence) {
      suggestions = ranked.slice(0, 3).map((item) => item.entry.question);
      if (suggestions.length > 0) {
        responseAnswer = `I am not fully sure. Did you mean: ${suggestions.join(" | ")}?`;
      }
    } else if (isAmbiguous) {
      suggestions = ranked.slice(0, 3).map((item) => item.entry.question);
      responseAnswer = `I found multiple close matches. Please pick one: ${suggestions.join(" | ")}`;
    } else {
      responseAnswer = topMatch.entry.answer;
    }

    // Log the transaction
    await ChatLogs.create({
      userId: req.user.id,
      query: query,
      response: responseAnswer,
    });

    res.json({
      answer: responseAnswer,
      suggestions,
      confidenceScore: topMatch ? topMatch.score : 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/logs", protect, async (req, res) => {
  try {
    const logs = await ChatLogs.find({ userId: req.user.id }).sort({
      timestamp: 1,
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
