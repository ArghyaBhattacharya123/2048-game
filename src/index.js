const ALLOWED_ORIGIN = "https://2048-game.arghyapersonalhandel.workers.dev";
const MAX_BODY_BYTES = 2048;
const MAX_TIME_MS = 7 * 24 * 60 * 60 * 1000;

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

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
    return jsonResponse({ error: "Forbidden origin." }, 403);
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().trimStart().startsWith("application/json")) {
    return jsonResponse({ error: "Unsupported Media Type: expected application/json." }, 415);
  }

  const contentLengthHeader = request.headers.get("Content-Length");
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isFinite(contentLength) || contentLength < 0 || contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: "Payload too large." }, 413);
    }
  }

  const parsed = await readJsonLimited(request);
  if (parsed.error) {
    return jsonResponse({ error: parsed.error }, parsed.status);
  }
  const body = parsed.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ error: "Request body must be a JSON object." }, 400);
  }

  const displayName = sanitizeDisplayName(body.display_name);
  if (displayName.length < 2 || displayName.length > 16) {
    return jsonResponse({ error: "Guest name must be 2 to 16 characters." }, 400);
  }

  const score = body.score;
  const bestTile = body.best_tile;
  const moves = body.moves;
  const timeMs = body.time_ms;

  if (!Number.isSafeInteger(score) || score <= 0) {
    return jsonResponse({ error: "Score must be a positive integer." }, 400);
  }
  if (!isPowerOfTwo(bestTile)) {
    return jsonResponse({ error: "Best tile must be a valid power of 2." }, 400);
  }
  if (!Number.isSafeInteger(moves) || moves < 1 || moves > 1000000) {
    return jsonResponse({ error: "Moves must be a positive integer." }, 400);
  }
  if (!Number.isSafeInteger(timeMs) || timeMs < 500 || timeMs > MAX_TIME_MS) {
    return jsonResponse({ error: "Run time must be between 500ms and 7 days." }, 400);
  }

  // Anti-cheat sanity checks: speed floor (40ms/move) and generous cumulative bounds
  if (timeMs < moves * 40) {
    return jsonResponse({ error: "Run rejected by timing sanity check." }, 400);
  }
  const maxBoardSum = 8 + moves * 4;
  if (bestTile > maxBoardSum) {
    return jsonResponse({ error: "Run rejected: impossible tile for move count." }, 400);
  }
  const maxPossibleScore = moves * maxBoardSum;
  if (score > maxPossibleScore) {
    return jsonResponse({ error: "Run rejected: impossible score for move count." }, 400);
  }

  const id = crypto.randomUUID();

  await env.DB.prepare(
    "INSERT INTO leaderboard (id, display_name, is_guest, score, best_tile, moves, time_ms) VALUES (?, ?, 1, ?, ?, ?, ?)"
  )
    .bind(id, displayName, score, bestTile, moves, timeMs)
    .run();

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
  return jsonResponse({ ok: true, id, rank });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/leaderboard") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed." }, 405);
      }
      try {
        return await handleGetLeaderboard(url, env);
      } catch {
        return jsonResponse({ error: "Failed to load leaderboard." }, 500);
      }
    }

    if (url.pathname === "/api/submit") {
      if (request.method !== "POST") {
        return jsonResponse({ error: "Method not allowed." }, 405);
      }
      try {
        return await handleSubmit(request, url, env);
      } catch {
        return jsonResponse({ error: "Failed to submit score." }, 500);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return jsonResponse({ error: "Not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
