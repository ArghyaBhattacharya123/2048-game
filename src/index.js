const ALLOWED_ORIGIN = "https://2048-game.arghyapersonalhandel.workers.dev";
const MAX_BODY_BYTES = 2048;
const MAX_TIME_MS = 7 * 24 * 60 * 60 * 1000;

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

const EXACT_PROFANITY = new Set([
  "ass",
  "baal",
  "bal",
  "bc",
  "bkl",
  "chu",
  "ckm",
  "cock",
  "cum",
  "fag",
  "fck",
  "fuk",
  "gaand",
  "gand",
  "laud",
  "mc",
  "mkc",
  "nig",
  "noti",
  "porn",
  "prick",
  "rape",
  "rapist",
  "sex",
  "tit",
  "twat",
  "wank",
  "বাল"
]);

const SUBSTRING_PROFANITY = [
  // English
  "fuck",
  "fuk",
  "fck",
  "shit",
  "bitch",
  "btch",
  "cunt",
  "pussy",
  "whore",
  "slut",
  "bastard",
  "asshole",
  "ashole",
  "dumbass",
  "jackass",
  "motherfucker",
  "mofo",
  "dickhead",
  "cocksucker",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "blowjob",
  "handjob",
  "dildo",
  "jizz",
  // Hinglish & Hindi (Romanized + Devanagari)
  "madarchod",
  "maderchod",
  "bhenchod",
  "behenchod",
  "bhosdike",
  "bhosdi",
  "bhosda",
  "chutiya",
  "chutiye",
  "chutiyapa",
  "chutmar",
  "chut",
  "choot",
  "gandu",
  "gaandu",
  "randi",
  "raandi",
  "harami",
  "haramzada",
  "haramkhor",
  "kamina",
  "kamine",
  "kutta",
  "kutte",
  "kutti",
  "kutia",
  "lauda",
  "laude",
  "loda",
  "lawda",
  "lawde",
  "lavda",
  "lund",
  "chud",
  "chodu",
  "chodna",
  "choda",
  "chodi",
  "chod",
  "chudai",
  "chudne",
  "jhat",
  "jhaat",
  "jhant",
  "jhatu",
  "chus",
  "chush",
  "chos",
  "chosh",
  "bhadwa",
  "bhadwe",
  "मादरचोद",
  "मदरचोद",
  "बहनचोद",
  "भेनचोद",
  "भोसड़ीके",
  "भोसडिके",
  "भोसड़ी",
  "भोसडी",
  "भोसड़ा",
  "चूतिया",
  "चुतिया",
  "चूत",
  "चूद",
  "चोद",
  "चोदा",
  "चोदी",
  "चोदू",
  "चूस",
  "चुस",
  "चोस",
  "झाट",
  "झांट",
  "झाँट",
  "झाटू",
  "झांटू",
  "गांडू",
  "गांड",
  "रंडी",
  "हरामी",
  "हरामजादा",
  "हरामखोर",
  "कुत्ता",
  "कुत्ते",
  "कुत्ती",
  "लौड़ा",
  "लौड़े",
  "लोड़ा",
  "लंड",
  "भड़वा",
  // Banglish & Bengali (Romanized + Bengali)
  "bara",
  "baara",
  "bada",
  "bokachoda",
  "bakachoda",
  "barachoda",
  "khanki",
  "khankir",
  "magi",
  "magir",
  "maagi",
  "magichoda",
  "banchod",
  "baanchod",
  "banchot",
  "gudmarani",
  "podmarani",
  "chudir",
  "chudi",
  "chudao",
  "shuorer",
  "suorer",
  "haramjada",
  "baler",
  "dhyamna",
  "rendi",
  "বাড়া",
  "বাঁড়া",
  "বোকাচোদা",
  "মাদারচোদ",
  "বহেনচোদ",
  "খানকি",
  "খানকির",
  "মাগি",
  "মাগী",
  "বানচোদ",
  "চোদা",
  "চোদি",
  "চুদ",
  "চুদি",
  "চুদির",
  "চুদো",
  "চুষ",
  "চোষ",
  "ঝাঁট",
  "ঝাট",
  "ঝাঁটু",
  "ঝাটু",
  "গান্ডু",
  "গাঁড়ু",
  "রান্ডি",
  "রণ্ডী",
  "ভোসডিকে",
  "ভোসড়ি",
  "হারামি",
  "কুত্তা",
  "কুত্তে",
  "ল্যাওড়া",
  "লোড়া",
  "চুতিয়া",
  "চূত",
  "গুদমারানি",
  "পোদমারানি",
  "ধোন",
  "হারামজাদা",
  "শুয়োরের",
  "বালের"
];

const LEET_MAP = {
  "@": "a",
  "4": "a",
  "3": "e",
  "1": "i",
  "!": "i",
  "0": "o",
  "5": "s",
  "$": "s",
  "7": "t"
};

function normalizeForProfanity(str, collapseToOne) {
  let out = "";
  for (const ch of str) {
    out += LEET_MAP[ch] || ch;
  }
  out = out.replace(/[\u200B-\u200F\uFEFF\s._\-'"`,;:+*/\\|()[\]{}<>?~^&#%]/g, "");
  return collapseToOne ? out.replace(/(.)\1+/gu, "$1") : out.replace(/(.)\1{2,}/gu, "$1$1");
}

function containsProfanity(rawName) {
  if (typeof rawName !== "string") return false;
  const base = rawName.normalize("NFC").toLowerCase();

  // Check whole-word / token-separated forms (catches short abbreviations like "b.c." or "m c")
  const tokens = base
    .replace(/[\u200B-\u200F\uFEFF]/g, "")
    .split(/[\s_-]+/)
    .filter(Boolean);

  for (const tok of tokens) {
    const cleanTok2 = normalizeForProfanity(tok, false);
    const cleanTok1 = normalizeForProfanity(tok, true);
    if (EXACT_PROFANITY.has(cleanTok2) || EXACT_PROFANITY.has(cleanTok1)) {
      return true;
    }
  }

  const compact2 = normalizeForProfanity(base, false);
  const compact1 = normalizeForProfanity(base, true);
  if (EXACT_PROFANITY.has(compact2) || EXACT_PROFANITY.has(compact1)) {
    return true;
  }

  for (const term of SUBSTRING_PROFANITY) {
    if (compact2.includes(term) || compact1.includes(term)) {
      return true;
    }
  }
  return false;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function isPowerOfTwo(n) {
  if (!Number.isSafeInteger(n) || n < 2) return false;
  return Number.isInteger(Math.log2(n));
}

function sanitizeDisplayName(raw) {
  if (typeof raw !== "string") return "";
  return raw.normalize("NFC").replace(/[\u0000-\u001F\u007F]/g, "").trim();
}

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function readJsonLimited(request) {
  if (!request.body) {
    return { error: "Invalid JSON payload.", status: 400 };
  }
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel().catch(() => {});
      return { error: "Payload too large.", status: 413 };
    }
    chunks.push(value);
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder().decode(combined);
    return { body: JSON.parse(text) };
  } catch {
    return { error: "Invalid JSON payload.", status: 400 };
  }
}

async function handleGetLeaderboard(url, env) {
  const mode = url.searchParams.get("mode") === "time" ? "time" : "score";
  const sql =
    mode === "time"
      ? "SELECT display_name, is_guest, score, best_tile, moves, time_ms, created_at FROM leaderboard WHERE best_tile >= 2048 ORDER BY time_ms ASC, score DESC LIMIT 100"
      : "SELECT display_name, is_guest, score, best_tile, moves, time_ms, created_at FROM leaderboard ORDER BY score DESC, time_ms ASC LIMIT 100";

  const { results } = await env.DB.prepare(sql).all();
  return jsonResponse({ entries: results || [] });
}

async function handleSubmit(request, url, env) {
  const origin = request.headers.get("Origin");
  if (origin !== null && origin !== ALLOWED_ORIGIN && origin !== url.origin) {
    return jsonResponse({ ok: false, error: "Forbidden origin." }, 403);
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().trimStart().startsWith("application/json")) {
    return jsonResponse({ ok: false, error: "Unsupported Media Type: expected application/json." }, 415);
  }

  const contentLengthHeader = request.headers.get("Content-Length");
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isFinite(contentLength) || contentLength < 0 || contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: "Payload too large." }, 413);
    }
  }

  const parsed = await readJsonLimited(request);
  if (parsed.error) {
    return jsonResponse({ ok: false, error: parsed.error }, parsed.status);
  }
  const body = parsed.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: "Request body must be a JSON object." }, 400);
  }

  const rawToken = typeof body.player_token === "string" ? body.player_token.trim() : "";
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(rawToken)) {
    return jsonResponse({ ok: false, error: "Invalid player token." }, 400);
  }

  const displayName = sanitizeDisplayName(body.display_name);
  if (displayName.length < 2 || displayName.length > 16) {
    return jsonResponse({ ok: false, error: "Guest name must be 2 to 16 characters." }, 400);
  }
  if (containsProfanity(displayName)) {
    return jsonResponse({ ok: false, error: "Please choose a respectful display name." }, 400);
  }

  const score = body.score;
  const bestTile = body.best_tile;
  const moves = body.moves;
  const timeMs = body.time_ms;

  if (!Number.isSafeInteger(score) || score <= 0) {
    return jsonResponse({ ok: false, error: "Score must be a positive integer." }, 400);
  }
  if (!isPowerOfTwo(bestTile)) {
    return jsonResponse({ ok: false, error: "Best tile must be a valid power of 2." }, 400);
  }
  if (!Number.isSafeInteger(moves) || moves < 1 || moves > 1000000) {
    return jsonResponse({ ok: false, error: "Moves must be a positive integer." }, 400);
  }
  if (!Number.isSafeInteger(timeMs) || timeMs < 500 || timeMs > MAX_TIME_MS) {
    return jsonResponse({ ok: false, error: "Run time must be between 500ms and 7 days." }, 400);
  }

  // Anti-cheat sanity checks: speed floor (40ms/move) and generous cumulative bounds
  if (timeMs < moves * 40) {
    return jsonResponse({ ok: false, error: "Run rejected by timing sanity check." }, 400);
  }
  const maxBoardSum = 8 + moves * 4;
  if (bestTile > maxBoardSum) {
    return jsonResponse({ ok: false, error: "Run rejected: impossible tile for move count." }, 400);
  }
  const maxPossibleScore = moves * maxBoardSum;
  if (score > maxPossibleScore) {
    return jsonResponse({ ok: false, error: "Run rejected: impossible score for move count." }, 400);
  }

  const hashedToken = await sha256Hex(rawToken);

  // Top-100-only qualification check before writing anything or storing token
  const scoreAheadRow = await env.DB.prepare(
    "SELECT COUNT(*) AS cnt FROM leaderboard WHERE (player_token IS NULL OR player_token != ?) AND (score > ? OR (score = ? AND time_ms < ?))"
  )
    .bind(hashedToken, score, score, timeMs)
    .first();
  const qualifiesScore = (scoreAheadRow && typeof scoreAheadRow.cnt === "number" ? scoreAheadRow.cnt : 0) < 100;

  let qualifiesTime = false;
  if (bestTile >= 2048) {
    const timeAheadRow = await env.DB.prepare(
      "SELECT COUNT(*) AS cnt FROM leaderboard WHERE best_tile >= 2048 AND (player_token IS NULL OR player_token != ?) AND (time_ms < ? OR (time_ms = ? AND score > ?))"
    )
      .bind(hashedToken, timeMs, timeMs, score)
      .first();
    qualifiesTime = (timeAheadRow && typeof timeAheadRow.cnt === "number" ? timeAheadRow.cnt : 0) < 100;
  }

  if (!qualifiesScore && !qualifiesTime) {
    return jsonResponse({ ok: false, error: "Run did not qualify for Top 100." }, 409);
  }

  const existing = await env.DB.prepare(
    "SELECT id, score, best_tile, time_ms FROM leaderboard WHERE player_token = ?"
  )
    .bind(hashedToken)
    .first();

  let resultId;
  if (existing) {
    const isHigherScore = score > existing.score;
    const isFaster2048 =
      bestTile >= 2048 && (existing.best_tile < 2048 || timeMs < existing.time_ms);
    if (!isHigherScore && !isFaster2048) {
      return jsonResponse(
        { ok: false, error: "Not higher than your personal best on the leaderboard." },
        409
      );
    }

    resultId = existing.id;
    await env.DB.prepare(
      "UPDATE leaderboard SET display_name = ?, score = ?, best_tile = ?, moves = ?, time_ms = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?"
    )
      .bind(displayName, score, bestTile, moves, timeMs, resultId)
      .run();
  } else {
    resultId = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO leaderboard (id, display_name, is_guest, score, best_tile, moves, time_ms, player_token) VALUES (?, ?, 1, ?, ?, ?, ?, ?)"
    )
      .bind(resultId, displayName, score, bestTile, moves, timeMs, hashedToken)
      .run();
  }

  const rankRow = await env.DB.prepare(
    "SELECT COUNT(*) + 1 AS rank FROM leaderboard WHERE score > ? OR (score = ? AND time_ms < ?)"
  )
    .bind(score, score, timeMs)
    .first();

  await env.DB.prepare(
    `DELETE FROM leaderboard
     WHERE id NOT IN (
       SELECT id FROM (
         SELECT id FROM leaderboard ORDER BY score DESC, time_ms ASC LIMIT 100
       )
       UNION
       SELECT id FROM (
         SELECT id FROM leaderboard WHERE best_tile >= 2048 ORDER BY time_ms ASC, score DESC LIMIT 100
       )
     )`
  ).run();

  const rank = rankRow && typeof rankRow.rank === "number" ? rankRow.rank : null;
  return jsonResponse({ ok: true, id: resultId, rank });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/leaderboard") {
      if (request.method !== "GET") {
        return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
      }
      try {
        return await handleGetLeaderboard(url, env);
      } catch {
        return jsonResponse({ ok: false, error: "Failed to load leaderboard." }, 500);
      }
    }

    if (url.pathname === "/api/submit") {
      if (request.method !== "POST") {
        return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
      }
      try {
        return await handleSubmit(request, url, env);
      } catch {
        return jsonResponse({ ok: false, error: "Failed to submit score." }, 500);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return jsonResponse({ ok: false, error: "Not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
