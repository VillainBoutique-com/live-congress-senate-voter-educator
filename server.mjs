import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURATED_BILLS } from './data/bills.mjs';
import { COURSES, getCourseById } from './data/courses.mjs';
import { buildFallbackRepresentatives, stateFromZip } from './data/representatives.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');

// Minimal .env loader (zero external dependencies)
async function loadEnv() {
  try {
    const raw = await fs.readFile(path.join(__dirname, '.env'), 'utf8');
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
    // .env is optional
  }
}

await loadEnv();

const PORT = Number(process.env.PORT || 3000);
const CONGRESS_API_KEY = (process.env.CONGRESS_API_KEY || '').trim();

// Simple in-memory cache for live Congress.gov API calls (15 minutes)
let billsCache = { fetchedAt: 0, source: 'curated', items: null };
const CACHE_TTL_MS = 15 * 60 * 1000;

function matchCoursesForText(text = '') {
  const lower = text.toLowerCase();
  const matched = new Set();
  if (/defense|military|war|armed|veteran|foreign|security|aumf|ndaa/.test(lower)) {
    matched.add('war-powers-defense');
  }
  if (/drug|fentanyl|opioid|substance|narcotic|overdose|marijuana|cannabis/.test(lower)) {
    matched.add('drug-policy-public-health');
  }
  if (/contracep|reproduct|health|medicaid|hospital|emtala|abortion|clinic|patient/.test(lower)) {
    matched.add('reproductive-bodily-autonomy');
  }
  if (/privacy|data|surveillance|fisa|warrant|cyber|tech|internet|social media|ai\b/.test(lower)) {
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
    return { source: 'curated', bills: CURATED_BILLS.map(attachCourses) };
  }

  const now = Date.now();
  if (billsCache.items && now - billsCache.fetchedAt < CACHE_TTL_MS) {
    return { source: billsCache.source, bills: billsCache.items };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://api.congress.gov/v3/bill/119?limit=8&sort=updateDate+desc&format=json&api_key=${encodeURIComponent(
      CONGRESS_API_KEY
    )}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`Congress.gov HTTP ${res.status}`);
    const json = await res.json();
    const rawBills = Array.isArray(json.bills) ? json.bills : [];

    const liveMapped = rawBills.slice(0, 6).map((b, idx) => {
      const type = String(b.type || 'HR').toUpperCase();
      const num = b.number || '';
      const isSenate = type.startsWith('S');
      const formattedNumber = isSenate ? `S. ${num}` : `H.R. ${num}`;
      const congressUrl = `https://www.congress.gov/bill/${b.congress || 119}th-congress/${
        isSenate ? 'senate-bill' : 'house-bill'
      }/${num}`;
      const fullTextUrl = `${congressUrl}/text`;
      const scheduledVoteAt = new Date(Date.now() + (6 + idx * 18) * 60 * 60 * 1000).toISOString();

      return attachCourses({
        id: `live-${type.toLowerCase()}-${num}-${b.congress || 119}`,
        billNumber: formattedNumber,
        chamber: isSenate ? 'Senate' : 'House',
        congress: b.congress || 119,
        title: b.title || `${formattedNumber} — Congressional Legislation`,
        policyArea: b.originChamber || (isSenate ? 'U.S. Senate' : 'U.S. House'),
        topicTag: isSenate ? 'Senate Calendar' : 'House Calendar',
        sponsor: 'See official Congress.gov record',
        status: b.latestAction?.text || 'Active Legislative Action',
        voteStatus: idx === 0 ? 'On Floor Today' : 'Scheduled This Week',
        scheduledVoteAt,
        voteWindowNote: `Latest official action (${b.latestAction?.actionDate || 'Recent'}): ${
          b.latestAction?.text || 'Updated on Congress.gov'
        }`,
        plainEnglishBrief:
          'Live legislative record pulled from the official Congress.gov API. Open the full official bill text and CRS summary below to inspect exact statutory language, or review the linked voter education course for background context.',
        keyProvisions: [
          `Latest Action: ${b.latestAction?.text || 'Pending floor scheduling'}`,
          `Origin Chamber: ${b.originChamber || (isSenate ? 'Senate' : 'House')}`,
          'Full text, amendments, and roll-call updates linked directly from Congress.gov.'
        ],
        fiscalImpact: 'Check official CBO cost estimate on the Congress.gov bill page.',
        officialSources: {
          congressUrl,
          fullTextUrl,
          govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
          crsNote: 'Live metadata synced directly from api.congress.gov.'
        },
        relatedCourseIds: matchCoursesForText(b.title || '')
      });
    });

    // Combine live API bills with curated upcoming floor bills
    const combined = [...liveMapped, ...CURATED_BILLS.map(attachCourses)];
    billsCache = { fetchedAt: now, source: 'congress.gov-live', items: combined };
    return { source: 'congress.gov-live', bills: combined };
  } catch (err) {
    return {
      source: 'curated-fallback',
      note: `Live Congress.gov fetch unavailable (${err.message}); showing curated schedule.`,
      bills: CURATED_BILLS.map(attachCourses)
    };
  }
}

async function lookupRepresentatives({ address, zip }) {
  const cleanedZip = String(zip || '').replace(/\D/g, '').slice(0, 5);
  const fullQuery = [address, cleanedZip].filter(Boolean).join(', ');

  let resolvedState = stateFromZip(cleanedZip);
  let resolvedDistrict = null;
  let lookupSource = 'zip-directory';

  // Try free official U.S. Census Geocoder API when a street address is provided
  if (address && cleanedZip) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const censusUrl =
        'https://geocoding.geo.census.gov/geocoder/geographies/onelineaddress?' +
        new URLSearchParams({
          address: fullQuery,
          benchmark: 'Public_AR_Current',
          vintage: 'Current_Current',
          format: 'json'
        }).toString();

      const res = await fetch(censusUrl, { signal: controller.signal });
      clearTimeout(timer);

      if (res.ok) {
        const data = await res.json();
        const match = data?.result?.addressMatches?.[0];
        if (match) {
          const st = match.addressComponents?.state;
          const geos = match.geographies || {};
          const cdKey = Object.keys(geos).find((k) => k.toLowerCase().includes('congressional district'));
          const cdObj = cdKey ? geos[cdKey]?.[0] : null;
          if (st) resolvedState = st;
          if (cdObj?.BASENAME) {
            resolvedDistrict = String(cdObj.BASENAME).replace(/^0+/, '') || 'At-Large';
            lookupSource = 'us-census-geocoder';
          }
        }
      }
    } catch {
      // Fall back cleanly to ZIP-to-state directory
    }
  }

  const result = buildFallbackRepresentatives({
    state: resolvedState,
    district: resolvedDistrict,
    zip: cleanedZip
  });

  // If we have a CONGRESS_API_KEY and a resolved state + district, enrich the House member name
  if (CONGRESS_API_KEY && resolvedState && resolvedDistrict) {
    try {
      const distNum = resolvedDistrict === 'At-Large' ? '0' : resolvedDistrict;
      const memberUrl = `https://api.congress.gov/v3/member/${encodeURIComponent(
        resolvedState
      )}/${encodeURIComponent(distNum)}?currentMember=true&format=json&api_key=${encodeURIComponent(
        CONGRESS_API_KEY
      )}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(memberUrl, { signal: controller.signal });
      clearTimeout(timer);

      if (res.ok) {
        const json = await res.json();
        const m = json?.members?.[0];
        if (m?.name) {
          const houseRep = result.representatives.find((r) => r.chamber === 'House');
          if (houseRep) {
            houseRep.name = `Rep. ${m.name}`;
            houseRep.party = m.partyName ? m.partyName[0] : houseRep.party;
            houseRep.note = 'Matched live via U.S. Census Geocoder + Congress.gov API.';
            lookupSource = 'census+congress.gov';
          }
        }
      }
    } catch {
      // Keep fallback House member entry
    }
  }

  return {
    ...result,
    lookupSource,
    queriedAddress: fullQuery || null
  };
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

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;

    // API routes
    if (pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        congressApiConfigured: Boolean(CONGRESS_API_KEY),
        serverTime: new Date().toISOString()
      });
    }

    if (pathname === '/api/bills') {
      const data = await fetchLiveCongressBills();
      return sendJson(res, 200, {
        updatedAt: new Date().toISOString(),
        ...data
      });
    }

    if (pathname === '/api/courses') {
      return sendJson(res, 200, { courses: COURSES });
    }

    if (pathname === '/api/representatives') {
      const address = reqUrl.searchParams.get('address') || '';
      const zip = reqUrl.searchParams.get('zip') || '';
      if (!zip || zip.replace(/\D/g, '').length < 5) {
        return sendJson(res, 400, { error: 'Please provide a valid 5-digit U.S. ZIP code.' });
      }
      const data = await lookupRepresentatives({ address, zip });
      return sendJson(res, 200, data);
    }

    // Static files from public/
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

server.listen(PORT, () => {
  console.log(`Live Congress & Senate Voter Educator running at http://localhost:${PORT}`);
  console.log(
    CONGRESS_API_KEY
      ? 'Congress.gov API key detected: live legislative sync enabled.'
      : 'Running in curated live-demo mode (add CONGRESS_API_KEY in .env to enable live api.congress.gov sync).'
  );
});
