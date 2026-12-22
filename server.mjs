import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COURSES, getCourseById } from './data/courses.mjs';
import {
  US_STATES,
  getSenateRoster,
  getRepresentativesByState,
  getMemberProfile,
  matchOfficialMember
} from './data/representatives.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const SUBMISSIONS_FILE = path.join(__dirname, 'data', 'submitted-arguments.json');
const AI_CACHE_FILE = path.join(__dirname, 'data', 'ai-briefs-cache.json');

// Minimal .env loader (zero external dependencies; supports both .env and Windows .env.txt)
async function loadEnv() {
  for (const filename of ['.env', '.env.txt']) {
    try {
      const raw = await fs.readFile(path.join(__dirname, filename), 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const idx = trimmed.indexOf('=');
        if (idx === -1) continue;
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (key && !(key in process.env)) {
          process.env[key] = val;
        }
      }
    } catch {
      // file is optional
    }
  }
}

await loadEnv();

const PORT = Number(process.env.PORT || 3000);
const CONGRESS_API_KEY = (process.env.CONGRESS_API_KEY || '').trim();
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const GOVINFO_API_KEY = (process.env.GOVINFO_API_KEY || '').trim();
const RESEND_FROM_EMAIL = (
  process.env.RESEND_FROM_EMAIL || "Know What You're Voting For <constituents@mail.knowwhatyourvotingfor.com>"
).trim();
const MAX_DAILY_EMAILS = Number(process.env.MAX_DAILY_EMAILS || 80);
const INBOUND_WEBHOOK_SECRET = (process.env.INBOUND_WEBHOOK_SECRET || '').trim();
const ADMIN_SECRET = (process.env.ADMIN_SECRET || '').trim();
const ADMIN_SECRET_MIN_LENGTH = 16;

// Multi-layer anti-abuse state for POST /api/send-constituent-email
const emailRateState = {
  byIp: new Map(),       // ip -> [timestamps]
  byCookie: new Map(),   // cookieId -> [timestamps]
  byKeyBill: new Map(),  // `${ip|cookie}:${billKey}` -> timestamp
  byContentHash: new Map(), // sha256 -> timestamp
  globalDay: []          // [timestamps in last 24h]
};

function getClientIp(req) {
  const cf = req.headers['cf-connecting-ip'];
  if (cf) return String(cf).trim();
  const xff = req.headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function parseCookies(req) {
  const out = {};
  const header = String(req.headers.cookie || '');
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function pruneOlderThan(arr, cutoffMs) {
  return arr.filter((ts) => ts >= cutoffMs);
}

function isAllowedCongressRecipient(addr) {
  return /^[^\s@]+@([a-z0-9-]+\.)?(senate|house)\.gov$/i.test(String(addr || '').trim());
}

function checkAndRecordEmailQuota({ ip, cookieId, billKey, text }) {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const oneDayAgo = now - 24 * 60 * 60 * 1000;

  // 1. Global daily circuit breaker (protects Resend quota)
  emailRateState.globalDay = pruneOlderThan(emailRateState.globalDay, oneDayAgo);
  if (emailRateState.globalDay.length >= MAX_DAILY_EMAILS) {
    return {
      allowed: false,
      status: 429,
      error: 'Daily direct-send limit reached on our server. Please use "Open in Email App" or "Copy Full Email" instead!'
    };
  }

  // 2. Per-IP limits (3/hour, 10/day)
  const ipTimes = pruneOlderThan(emailRateState.byIp.get(ip) || [], oneDayAgo);
  const ipLastHour = ipTimes.filter((ts) => ts >= oneHourAgo);
  if (ipLastHour.length >= 3) {
    return {
      allowed: false,
      status: 429,
      error: 'Rate limit reached (max 3 direct emails per hour). Please wait a bit or use "Open in Email App".'
    };
  }
  if (ipTimes.length >= 10) {
    return {
      allowed: false,
      status: 429,
      error: 'Daily limit reached (max 10 direct emails per day). You can still use "Open in Email App" or official web forms.'
    };
  }

  // 3. Per-cookie browser limits (3/hour, 10/day)
  const cookieTimes = pruneOlderThan(emailRateState.byCookie.get(cookieId) || [], oneDayAgo);
  const cookieLastHour = cookieTimes.filter((ts) => ts >= oneHourAgo);
  if (cookieLastHour.length >= 3 || cookieTimes.length >= 10) {
    return {
      allowed: false,
      status: 429,
      error: 'You have reached your recent direct-email limit. Please try again later or use "Open in Email App".'
    };
  }

  // 4. One direct email per bill per user per 24h
  if (billKey) {
    const ipBillTs = emailRateState.byKeyBill.get(`ip:${ip}:${billKey}`) || 0;
    const ckBillTs = emailRateState.byKeyBill.get(`ck:${cookieId}:${billKey}`) || 0;
    if (ipBillTs >= oneDayAgo || ckBillTs >= oneDayAgo) {
      return {
        allowed: false,
        status: 429,
        error: 'You already sent a direct email on this bill within the last 24 hours. To follow up, use "Open in Email App" or the office web form.'
      };
    }
  }

  // 5. Duplicate message flood guard
  const contentHash = crypto.createHash('sha256').update(text.toLowerCase().replace(/\s+/g, ' ').trim()).digest('hex');
  const dupTs = emailRateState.byContentHash.get(contentHash) || 0;
  if (dupTs >= oneDayAgo) {
    return {
      allowed: false,
      status: 429,
      error: 'This exact message was already sent recently. Please write a personal message in your own words.'
    };
  }

  // Commit record
  return {
    allowed: true,
    record() {
      emailRateState.globalDay.push(now);
      ipTimes.push(now);
      cookieTimes.push(now);
      emailRateState.byIp.set(ip, ipTimes);
      emailRateState.byCookie.set(cookieId, cookieTimes);
      if (billKey) {
        emailRateState.byKeyBill.set(`ip:${ip}:${billKey}`, now);
        emailRateState.byKeyBill.set(`ck:${cookieId}:${billKey}`, now);
      }
      emailRateState.byContentHash.set(contentHash, now);
    }
  };
}

let aiBriefCache = {};
try {
  const cachedRaw = await fs.readFile(AI_CACHE_FILE, 'utf8');
  aiBriefCache = JSON.parse(cachedRaw) || {};
} catch {
  aiBriefCache = {};
}

async function persistAiBriefCache() {
  try {
    await fs.writeFile(AI_CACHE_FILE, JSON.stringify(aiBriefCache, null, 2), 'utf8');
  } catch {
    // ignore cache write issues on read-only hosts
  }
}

async function fetchCrsSummaryText(congress, type, number) {
  if (!CONGRESS_API_KEY) return '';
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://api.congress.gov/v3/bill/${congress}/${String(type).toLowerCase()}/${number}/summaries?format=json&api_key=${encodeURIComponent(
      CONGRESS_API_KEY
    )}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return '';
    const json = await res.json();
    const latest = json?.summaries?.[json.summaries.length - 1];
    return String(latest?.text || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 2400);
  } catch {
    return '';
  }
}

async function fetchGovInfoPdfUrl(congress, type, number) {
  const fallback = `https://www.govinfo.gov/app/collection/bills/${congress}`;
  if (!GOVINFO_API_KEY) return fallback;
  try {
    const typeSlug = String(type || 'hr').toLowerCase();
    const pkgPrefix = `BILLS-${congress}${typeSlug}${number}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const url = `https://api.govinfo.gov/collections/BILLS/2025-01-01T00:00:00Z?pageSize=1&packageId=${encodeURIComponent(
      pkgPrefix
    )}&api_key=${encodeURIComponent(GOVINFO_API_KEY)}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      return `https://www.govinfo.gov/app/search/%7B%22query%22%3A%22${encodeURIComponent(
        `${type} ${number}`
      )}%22%2C%22offset%22%3A0%7D`;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

async function generateNeutralBriefWithGemini({ billId, billNumber, title, latestAction, crsSummary }) {
  if (!GEMINI_API_KEY) return null;
  if (aiBriefCache[billId]) return aiBriefCache[billId];

  try {
    const prompt = [
      'You are a strictly non-partisan civic librarian summarizing a U.S. Congressional bill.',
      'Never take a political side or use loaded language. Return ONLY valid JSON with these exact keys:',
      '{"plainEnglishBrief": "2-3 clear sentences", "currentLaw": "1-2 sentences on baseline law/context", "keyProvisions": ["bullet 1", "bullet 2", "bullet 3"], "fiscalImpact": "1 short neutral sentence"}',
      `Bill: ${billNumber}`,
      `Title: ${title}`,
      `Latest Official Action: ${latestAction || 'Pending floor consideration'}`,
      crsSummary ? `Official CRS Summary: ${crsSummary}` : 'Official CRS Summary: Not yet published; summarize strictly from the official title and legislative action without inventing details.'
    ].join('\n');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
      GEMINI_API_KEY
    )}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(text);
    if (parsed && parsed.plainEnglishBrief && Array.isArray(parsed.keyProvisions)) {
      const clean = {
        plainEnglishBrief: String(parsed.plainEnglishBrief).trim(),
        currentLaw: String(parsed.currentLaw || '').trim(),
        keyProvisions: parsed.keyProvisions.slice(0, 4).map((p) => String(p).trim()),
        fiscalImpact: String(parsed.fiscalImpact || 'See official CBO cost estimate on Congress.gov.').trim(),
        generatedBy: 'gemini-3.5-flash-lite'
      };
      aiBriefCache[billId] = clean;
      persistAiBriefCache();
      return clean;
    }
    return null;
  } catch {
    return null;
  }
}

let billsCache = { fetchedAt: 0, source: 'curated', items: null };
const CACHE_TTL_MS = 15 * 60 * 1000;

let spotlightCache = { fetchedAt: 0, payload: null };
const SPOTLIGHT_TTL_MS = 30 * 60 * 1000;

const MAINSTREAM_OUTLETS = [
  { match: /associated press|\bap\b|apnews/i, name: 'AP News', type: 'Print/Wire' },
  { match: /reuters/i, name: 'Reuters', type: 'Print/Wire' },
  { match: /\bnpr\b/i, name: 'NPR', type: 'Broadcast' },
  { match: /\bpbs\b|newshour/i, name: 'PBS NewsHour', type: 'Broadcast' },
  { match: /cbs news/i, name: 'CBS News', type: 'Broadcast' },
  { match: /abc news/i, name: 'ABC News', type: 'Broadcast' },
  { match: /nbc news/i, name: 'NBC News', type: 'Broadcast' },
  { match: /fox news/i, name: 'Fox News', type: 'Broadcast' },
  { match: /\bcnn\b/i, name: 'CNN', type: 'Broadcast' },
  { match: /c-span/i, name: 'C-SPAN', type: 'Broadcast' },
  { match: /wall street journal|\bwsj\b/i, name: 'Wall Street Journal', type: 'Print/Wire' },
  { match: /new york times|\bnyt\b/i, name: 'New York Times', type: 'Print/Wire' },
  { match: /washington post/i, name: 'Washington Post', type: 'Print/Wire' },
  { match: /politico/i, name: 'Politico', type: 'Print/Wire' },
  { match: /the hill/i, name: 'The Hill', type: 'Print/Wire' }
];

function parseRssItems(xmlText) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRegex.exec(xmlText)) !== null) {
    const block = m[1];
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)?.[1] || '').trim();
    const link = (block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '').trim();
    const source = (block.match(/<source[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/source>/i)?.[1] || '').trim();
    if (title && link) {
      items.push({ title: title.replace(/\s*-\s*[^-]+$/, '').trim(), link, source });
    }
  }
  return items;
}

async function fetchLiveNewsForBill(bill) {
  if (!bill.newsQuery) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const rssUrl =
      'https://news.google.com/rss/search?' +
      new URLSearchParams({
        q: bill.newsQuery,
        hl: 'en-US',
        gl: 'US',
        ceid: 'US:en'
      }).toString();

    const res = await fetch(rssUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;

    const xml = await res.text();
    const parsed = parseRssItems(xml);
    const mainstreamMatches = [];

    for (const item of parsed) {
      const outlet = MAINSTREAM_OUTLETS.find((o) => o.match.test(item.source || item.title));
      if (outlet) {
        mainstreamMatches.push({
          name: outlet.name,
          type: outlet.type,
          headline: item.title,
          url: item.link
        });
      }
    }

    return {
      totalFound: parsed.length,
      mainstreamMatches: mainstreamMatches.slice(0, 4)
    };
  } catch {
    return null;
  }
}

async function buildMediaSpotlight(bills) {
  const now = Date.now();
  if (spotlightCache.payload && now - spotlightCache.fetchedAt < SPOTLIGHT_TTL_MS) {
    return spotlightCache.payload;
  }

  let liveFeedsUsed = false;
  const enriched = await Promise.all(
    bills.map(async (bill) => {
      const live = await fetchLiveNewsForBill(bill);
      if (live && live.totalFound > 0) {
        liveFeedsUsed = true;
      }

      // Counts come only from the live Google News search for this bill; nothing is estimated.
      const articleCount = live ? live.totalFound : 0;
      const broadcastMentions = live ? live.mainstreamMatches.filter((m) => m.type === 'Broadcast').length : 0;
      const attentionScore = articleCount + broadcastMentions;
      const mergedOutlets = live?.mainstreamMatches || [];
      const topHeadline = mergedOutlets[0];

      return {
        billId: bill.id,
        billNumber: bill.billNumber,
        chamber: bill.chamber,
        title: bill.title,
        topicTag: bill.topicTag,
        voteStatus: bill.voteStatus,
        voteState: bill.voteState,
        scheduledVoteAt: bill.scheduledVoteAt,
        rollCallDurationMinutes: bill.rollCallDurationMinutes,
        articleCount,
        broadcastMentions,
        attentionScore,
        whyInTheNews: topHeadline ? `${topHeadline.name}: ${topHeadline.headline}` : bill.status || '',
        outlets: mergedOutlets.slice(0, 3)
      };
    })
  );

  const topBills = enriched
    .sort((a, b) => b.attentionScore - a.attentionScore)
    .slice(0, 6);

  const payload = {
    source: liveFeedsUsed ? 'live-news' : 'no-news-found',
    updatedAt: new Date().toISOString(),
    topBills
  };

  spotlightCache = { fetchedAt: now, payload };
  return payload;
}

function matchCoursesForText(text = '') {
  const lower = text.toLowerCase();
  const matched = new Set();
  if (/defense|military|war|armed|veteran|foreign|security|aumf|ndaa/.test(lower)) {
    matched.add('war-powers-defense');
  }
  if (/drug|fentanyl|opioid|substance|narcotic|overdose|controlled/.test(lower)) {
    matched.add('drug-policy-public-health');
  }
  if (/contracep|health|medicaid|hospital|emtala|clinic|patient|fda/.test(lower)) {
    matched.add('reproductive-bodily-autonomy');
  }
  if (/privacy|data|surveillance|fisa|warrant|cyber|tech|internet/.test(lower)) {
    matched.add('digital-privacy-surveillance');
  }
  if (/appropriat|budget|tax|debt|spending|fiscal|continuing resolution|treasury/.test(lower)) {
    matched.add('federal-budget-appropriations');
  }
  if (matched.size === 0) {
    matched.add('federal-budget-appropriations');
  }
  return Array.from(matched);
}

function attachCourses(bill) {
  const courseIds = bill.relatedCourseIds?.length
    ? bill.relatedCourseIds
    : matchCoursesForText(`${bill.title} ${bill.policyArea || ''}`);
  return {
    ...bill,
    relatedCourses: courseIds.map(getCourseById).filter(Boolean)
  };
}

async function fetchLiveCongressBills() {
  if (!CONGRESS_API_KEY) {
    return { source: 'unconfigured', note: 'Add CONGRESS_API_KEY to show live bills from Congress.gov.', bills: [] };
  }

  const now = Date.now();
  if (billsCache.items && now - billsCache.fetchedAt < CACHE_TTL_MS) {
    return { source: billsCache.source, bills: billsCache.items };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://api.congress.gov/v3/bill/119?limit=20&sort=updateDate+desc&format=json&api_key=${encodeURIComponent(
      CONGRESS_API_KEY
    )}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`Congress.gov HTTP ${res.status}`);
    const json = await res.json();
    const rawBills = Array.isArray(json.bills) ? json.bills : [];

    const liveMapped = await Promise.all(
      rawBills.slice(0, 12).map(async (b) => {
        const type = String(b.type || 'HR').toUpperCase();
        const num = b.number || '';
        const congressNum = b.congress || 119;
        const isSenate = type.startsWith('S');
        const formattedNumber = isSenate ? `S. ${num}` : `H.R. ${num}`;
        const billId = `live-${type.toLowerCase()}-${num}-${congressNum}`;
        const congressUrl = `https://www.congress.gov/bill/${congressNum}th-congress/${
          isSenate ? 'senate-bill' : 'house-bill'
        }/${num}`;
        const fullTextUrl = `${congressUrl}/text`;
        const latestActionDate = b.latestAction?.actionDate || '';

        const [crsSummary, govInfoPdfUrl] = await Promise.all([
          fetchCrsSummaryText(congressNum, type, num),
          fetchGovInfoPdfUrl(congressNum, type, num)
        ]);

        const aiBrief = await generateNeutralBriefWithGemini({
          billId,
          billNumber: formattedNumber,
          title: b.title || formattedNumber,
          latestAction: b.latestAction?.text || '',
          crsSummary
        });

        return attachCourses({
          id: billId,
          billNumber: formattedNumber,
          chamber: isSenate ? 'Senate' : 'House',
          congress: congressNum,
          title: b.title || `${formattedNumber} — Congressional Legislation`,
          policyArea: b.originChamber || (isSenate ? 'U.S. Senate' : 'U.S. House'),
          topicTag: isSenate ? 'Senate Calendar' : 'House Calendar',
          sponsor: 'See official Congress.gov record',
          status: b.latestAction?.text || 'Active Legislative Action',
          // Congress.gov gives no floor vote times, so none are shown: only the real latest action.
          voteStatus: latestActionDate ? `Latest action ${latestActionDate}` : 'Latest action on Congress.gov',
          voteState: 'pending',
          rollCallDurationMinutes: isSenate ? 20 : 15,
          scheduledVoteAt: null,
          latestActionDate,
          newsQuery: `"${formattedNumber}" ${String(b.title || '').split(/\s+/).slice(0, 8).join(' ')}`,
          voteWindowNote: `Latest official action (${b.latestAction?.actionDate || 'Recent'}): ${
            b.latestAction?.text || 'Updated on Congress.gov'
          }`,
          plainEnglishBrief:
            aiBrief?.plainEnglishBrief ||
            crsSummary ||
            'Live legislative record synced from the official Congress.gov API. Open the full official bill text below to inspect exact statutory language.',
          currentLaw: aiBrief?.currentLaw || '',
          keyProvisions: aiBrief?.keyProvisions || [
            `Latest Action: ${b.latestAction?.text || 'Pending floor scheduling'}`,
            `Origin Chamber: ${b.originChamber || (isSenate ? 'Senate' : 'House')}`,
            'Full text, amendments, and roll-call updates linked directly from Congress.gov.'
          ],
          fiscalImpact:
            aiBrief?.fiscalImpact || 'Check official CBO cost estimate on the Congress.gov bill page.',
          officialSources: {
            congressUrl,
            fullTextUrl,
            govInfoPdfUrl,
            crsNote: aiBrief
              ? 'Plain-English brief auto-generated from official Congress.gov metadata & CRS summary.'
              : 'Live metadata synced directly from api.congress.gov.'
          },
          relatedCourseIds: matchCoursesForText(b.title || '')
        });
      })
    );

    billsCache = { fetchedAt: now, source: 'congress.gov-live', items: liveMapped };
    return { source: 'congress.gov-live', bills: liveMapped };
  } catch (err) {
    if (billsCache.items) {
      return { source: 'congress.gov-live', note: 'Showing the last Congress.gov sync.', bills: billsCache.items };
    }
    return { source: 'unavailable', note: `Congress.gov is unreachable right now (${err.message}).`, bills: [] };
  }
}

async function fetchStateRepresentatives(stateCode, chamber) {
  const base = getRepresentativesByState(stateCode, chamber);
  if (!base) return null;
  base.lookupSource = 'congress.gov-official-directory';
  return base;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 50_000) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function loadSubmittedArguments() {
  try {
    const raw = await fs.readFile(SUBMISSIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Writes run one at a time so a new submission and a review can't overwrite each other.
let submissionsQueue = Promise.resolve();
function updateSubmittedArguments(change) {
  const run = submissionsQueue.then(async () => {
    const list = await loadSubmittedArguments();
    const result = change(list);
    await fs.writeFile(SUBMISSIONS_FILE, JSON.stringify(list, null, 2), 'utf8');
    return result;
  });
  submissionsQueue = run.catch(() => {});
  return run;
}

function saveSubmittedArgument(entry) {
  return updateSubmittedArguments((list) => {
    list.unshift(entry);
    return entry;
  });
}

function isAdminRequest(req) {
  const digest = (value) => crypto.createHash('sha256').update(String(value)).digest();
  return crypto.timingSafeEqual(digest(req.headers['x-admin-secret'] || ''), digest(ADMIN_SECRET));
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;

    if (pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        congressApiConfigured: Boolean(CONGRESS_API_KEY),
        geminiApiConfigured: Boolean(GEMINI_API_KEY),
        resendApiConfigured: Boolean(RESEND_API_KEY),
        govInfoApiConfigured: Boolean(GOVINFO_API_KEY),
        serverTime: new Date().toISOString()
      });
    }

    if (pathname === '/api/send-constituent-email' && req.method === 'POST') {
      const cookies = parseCookies(req);
      let cookieId = cookies.kwyvf_cid;
      const setCookieHeader = {};
      if (!cookieId || cookieId.length < 16) {
        cookieId = crypto.randomBytes(16).toString('hex');
        setCookieHeader['Set-Cookie'] = `kwyvf_cid=${cookieId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`;
      }

      if (!RESEND_API_KEY) {
        return sendJson(
          res,
          503,
          {
            error: 'Direct email sending is not configured yet (add RESEND_API_KEY). Use Open Email Draft or Copy instead.'
          },
          setCookieHeader
        );
      }

      const body = await readJsonBody(req);

      // Bot honeypot check (invisible field that real humans leave empty)
      if (String(body.website_url || '').trim() !== '') {
        return sendJson(res, 400, { error: 'Automated spam submission rejected.' }, setCookieHeader);
      }

      const to = Array.isArray(body.to) ? body.to.map((e) => String(e).trim()).filter(Boolean) : body.to ? [String(body.to).trim()] : [];
      const cc = Array.isArray(body.cc) ? body.cc.map((e) => String(e).trim()).filter(Boolean) : [];
      const allRecipients = [...to, ...cc];
      const subject = String(body.subject || '').trim();
      const text = String(body.text || '').trim();
      const billKey = String(body.billId || subject.slice(0, 40)).trim().toLowerCase();

      if (!to.length || !subject || !text) {
        return sendJson(res, 400, { error: 'Please select at least one representative and write your message.' }, setCookieHeader);
      }
      if (text.length < 20 || text.length > 3500) {
        return sendJson(
          res,
          400,
          { error: 'Please write a genuine message between 20 and 3,500 characters.' },
          setCookieHeader
        );
      }
      if (allRecipients.length > 10) {
        return sendJson(
          res,
          400,
          { error: 'To prevent spam, direct send is limited to 10 representatives per email (use "Open in Email App" for larger lists).' },
          setCookieHeader
        );
      }
      if (!allRecipients.every(isAllowedCongressRecipient)) {
        return sendJson(
          res,
          403,
          { error: 'Direct send only delivers to official U.S. House (.house.gov) and U.S. Senate (.senate.gov) addresses.' },
          setCookieHeader
        );
      }

      const quota = checkAndRecordEmailQuota({
        ip: getClientIp(req),
        cookieId,
        billKey,
        text
      });
      if (!quota.allowed) {
        return sendJson(res, quota.status, { error: quota.error }, setCookieHeader);
      }

      const resApi = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: RESEND_FROM_EMAIL,
          to,
          ...(cc.length ? { cc } : {}),
          subject,
          text
        })
      });

      const resJson = await resApi.json().catch(() => ({}));
      if (!resApi.ok) {
        return sendJson(
          res,
          resApi.status,
          {
            error: resJson?.message || 'Email delivery failed — verify your sending subdomain in Resend.',
            detail: resJson
          },
          setCookieHeader
        );
      }

      quota.record();
      return sendJson(
        res,
        200,
        {
          ok: true,
          id: resJson.id || null,
          message: 'Your constituent email has been sent!'
        },
        setCookieHeader
      );
    }

    if (pathname === '/api/states') {
      return sendJson(res, 200, { states: US_STATES, senateRoster: getSenateRoster() });
    }

    if (pathname === '/api/bills') {
      const data = await fetchLiveCongressBills();
      return sendJson(res, 200, {
        updatedAt: new Date().toISOString(),
        ...data
      });
    }

    if (pathname === '/api/spotlight') {
      const data = await fetchLiveCongressBills();
      const spotlight = await buildMediaSpotlight(data.bills);
      return sendJson(res, 200, spotlight);
    }

    if (pathname === '/api/courses') {
      return sendJson(res, 200, { courses: COURSES });
    }

    if (pathname === '/api/inbound-email' && req.method === 'POST') {
      // Optional shared-secret header check for Cloudflare Email Workers / Resend Inbound
      if (INBOUND_WEBHOOK_SECRET) {
        const provided = req.headers['x-webhook-secret'] || reqUrl.searchParams.get('secret') || '';
        if (provided !== INBOUND_WEBHOOK_SECRET) {
          return sendJson(res, 401, { error: 'Invalid webhook secret.' });
        }
      }

      const body = await readJsonBody(req);
      const fromRaw = String(body.from || body.sender || '').trim();
      const emailMatch = fromRaw.match(/([^\s<>"]+@[^\s<>"]+\.gov)/i);
      if (!emailMatch) {
        return sendJson(res, 403, {
          error: 'Ignored: only official .gov email senders are accepted at statements@knowwhatyourvotingfor.com.'
        });
      }

      const senderEmail = emailMatch[1].toLowerCase();
      const senderName =
        fromRaw.replace(/<[^>]+>/, '').replace(/"/g, '').trim() ||
        senderEmail.split('@')[0];
      const subject = String(body.subject || '').trim();
      const textBody = String(body.text || body.body || '').trim();

      // Parse bill number (e.g., H.R. 8070, S. 1141, HR 8070) and YES/NO from subject or opening line
      const combinedHeader = `${subject}\n${textBody.slice(0, 160)}`;
      const billMatch = combinedHeader.match(/\b(H\.?\s*R\.?|S\.?|H\.?\s*Res\.?|S\.?\s*Res\.?)\s*(\d+)\b/i);
      const normalizedBillNum = billMatch
        ? `${billMatch[1].replace(/\s+/g, '').toUpperCase().replace(/^HR$/, 'H.R.').replace(/^S$/, 'S.')} ${billMatch[2]}`
        : '';

      const side = /\b(NO|NAY|OPPOSE|AGAINST)\b/i.test(subject)
        ? 'against'
        : /\b(YES|YEA|SUPPORT|FOR)\b/i.test(subject)
          ? 'for'
          : '';

      if (!normalizedBillNum || !side || !textBody) {
        return sendJson(res, 422, {
          error: 'Could not auto-file: please include the bill number (e.g., H.R. 8070) and YES or NO in the subject line.',
          parsed: { senderEmail, normalizedBillNum, side }
        });
      }

      // Match against current live/curated bills
      const { bills } = await fetchLiveCongressBills();
      const cleanKey = (s) => String(s || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
      const matchedBill = bills.find((b) => cleanKey(b.billNumber) === cleanKey(normalizedBillNum));
      const billId = matchedBill ? matchedBill.id : `bill-${cleanKey(normalizedBillNum)}`;

      const matchedMember = matchOfficialMember({ email: senderEmail, name: senderName });
      await saveSubmittedArgument({
        id: `gov-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        billId,
        billNumber: matchedBill?.billNumber || normalizedBillNum,
        side,
        submitterName: matchedMember?.name || senderName,
        stateOrRegion:
          matchedMember?.district || (senderEmail.includes('senate.gov') ? 'U.S. Senate' : 'U.S. House'),
        memberState: matchedMember?.state || '',
        memberChamber: matchedMember?.chamber || (senderEmail.includes('senate.gov') ? 'Senate' : 'House'),
        contactEmail: senderEmail,
        verifiedDomain: senderEmail.split('@')[1] || 'gov',
        photoUrl: matchedMember?.photoUrl || '',
        memberBio: matchedMember?.bio || '',
        statement: textBody.slice(0, 600),
        sourceUrl: matchedMember?.congressProfileUrl || '',
        // The From address can be forged, so emailed statements wait for review too.
        status: 'pending_verification',
        submittedAt: new Date().toISOString()
      });

      return sendJson(res, 201, {
        ok: true,
        filedUnder: matchedBill?.billNumber || normalizedBillNum,
        status: 'pending_verification'
      });
    }

    if (pathname === '/api/arguments' && req.method === 'GET') {
      const billId = reqUrl.searchParams.get('billId') || '';
      const all = await loadSubmittedArguments();
      // Only statements a person has approved are ever public
      const filtered = all.filter((a) => a.status === 'approved' && (!billId || a.billId === billId));
      // Strip private verification email before returning publicly
      const publicItems = filtered.map(({ contactEmail, ...pub }) => pub);
      return sendJson(res, 200, { arguments: publicItems });
    }

    if (pathname === '/api/arguments' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const billId = String(body.billId || '').trim();
      const billNumber = String(body.billNumber || '').trim();
      const side = body.side === 'against' ? 'against' : body.side === 'for' ? 'for' : '';
      const submitterName = String(body.submitterName || '').trim();
      const stateOrRegion = String(body.stateOrRegion || '').trim();
      const contactEmail = String(body.contactEmail || '').trim().toLowerCase();
      const statement = String(body.statement || '').trim();
      const sourceUrl = String(body.sourceUrl || '').trim();
      const photoUrl = String(body.photoUrl || '').trim();

      if (!billId || !side || !submitterName || !statement || !contactEmail) {
        return sendJson(res, 400, {
          error: 'Please choose YES or NO and enter your Name/Office, official .gov email, and comment.'
        });
      }
      if (!/^[^\s@]+@[^\s@]+\.gov$/i.test(contactEmail)) {
        return sendJson(res, 403, {
          error: 'Only official .gov email addresses (such as @mail.house.gov or @senate.gov) can comment in this section.'
        });
      }
      if (statement.length > 600) {
        return sendJson(res, 400, {
          error: 'Comments are limited to 600 characters so both sides receive equal space.'
        });
      }

      const emailDomain = contactEmail.split('@')[1] || 'gov';
      const matchedMember = matchOfficialMember({ email: contactEmail, name: submitterName });
      const resolvedPhoto = /^https?:\/\//i.test(photoUrl) ? photoUrl : matchedMember?.photoUrl || '';
      await saveSubmittedArgument({
        id: `arg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        billId,
        billNumber,
        side,
        submitterName: matchedMember?.name || submitterName,
        stateOrRegion: stateOrRegion || matchedMember?.district || 'U.S. Congress',
        memberState: matchedMember?.state || '',
        memberChamber: matchedMember?.chamber || (emailDomain.includes('senate') ? 'Senate' : 'House'),
        contactEmail,
        verifiedDomain: emailDomain,
        photoUrl: resolvedPhoto,
        memberBio: matchedMember?.bio || '',
        statement,
        sourceUrl: /^https?:\/\//i.test(sourceUrl) ? sourceUrl : matchedMember?.congressProfileUrl || '',
        status: 'pending_verification',
        submittedAt: new Date().toISOString()
      });

      return sendJson(res, 201, {
        ok: true,
        message: 'Statement received. It will appear publicly only after we confirm it came from your office.'
      });
    }

    if (pathname === '/api/admin/arguments') {
      if (ADMIN_SECRET.length < ADMIN_SECRET_MIN_LENGTH) {
        return sendJson(res, 503, {
          error: `Review is off. Set ADMIN_SECRET (at least ${ADMIN_SECRET_MIN_LENGTH} characters) on the server.`
        });
      }
      if (!isAdminRequest(req)) {
        return sendJson(res, 401, { error: 'Wrong review password.' });
      }
      if (req.method === 'GET') {
        return sendJson(res, 200, { arguments: await loadSubmittedArguments() });
      }
      if (req.method === 'POST') {
        const body = await readJsonBody(req);
        const status = { approve: 'approved', reject: 'rejected' }[body.action];
        if (!status) return sendJson(res, 400, { error: 'Action must be approve or reject.' });
        const found = await updateSubmittedArguments((list) => {
          const item = list.find((a) => a.id === body.id);
          if (!item) return false;
          item.status = status;
          item.reviewedAt = new Date().toISOString();
          return true;
        });
        return found
          ? sendJson(res, 200, { ok: true, status })
          : sendJson(res, 404, { error: 'Statement not found.' });
      }
      return sendJson(res, 405, { error: 'Method not allowed.' });
    }

    if (pathname === '/api/member-profile') {
      const representative = getMemberProfile({
        stateCode: reqUrl.searchParams.get('state') || '',
        name: reqUrl.searchParams.get('name') || ''
      });
      return representative
        ? sendJson(res, 200, { representative })
        : sendJson(res, 404, { error: 'Member not found in the directory.' });
    }

    if (pathname === '/api/representatives') {
      const stateCode = reqUrl.searchParams.get('state') || '';
      const chamber = reqUrl.searchParams.get('chamber') || 'All';
      if (!stateCode) {
        return sendJson(res, 400, { error: 'Please select a U.S. state.' });
      }
      const data = await fetchStateRepresentatives(stateCode, chamber);
      if (!data) {
        return sendJson(res, 404, { error: `Unknown state code: ${stateCode}` });
      }
      return sendJson(res, 200, data);
    }

    const safePath = pathname === '/' ? '/index.html' : pathname;
    const filePath = path.normalize(path.join(PUBLIC_DIR, safePath));
    if (!filePath.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    try {
      const content = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(content);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    }
  } catch (err) {
    sendJson(res, 500, { error: 'Internal server error', detail: err.message });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Live Congress & Senate Voter Educator running on http://0.0.0.0:${PORT}`);
  console.log(
    CONGRESS_API_KEY
      ? 'Congress.gov API key detected: live legislative sync enabled.'
      : 'Running in curated live-demo mode (add CONGRESS_API_KEY in .env to enable live api.congress.gov sync).'
  );
});
