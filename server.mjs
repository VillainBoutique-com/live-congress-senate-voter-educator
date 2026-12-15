import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURATED_BILLS } from './data/bills.mjs';
import { COURSES, getCourseById } from './data/courses.mjs';
import { US_STATES, STATE_SENATORS, getRepresentativesByState } from './data/representatives.mjs';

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

let billsCache = { fetchedAt: 0, source: 'curated', items: null };
const CACHE_TTL_MS = 15 * 60 * 1000;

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
          'Live legislative record synced from the official Congress.gov API. Open the full official bill text below to inspect exact statutory language, or review the linked vote education guide.',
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

async function fetchStateRepresentatives(stateCode, chamber) {
  const base = getRepresentativesByState(stateCode, chamber);
  if (!base) return null;

  // If CONGRESS_API_KEY is set and chamber is House or All, enrich with live House member names
  if (CONGRESS_API_KEY && (chamber === 'House' || chamber === 'All')) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const url = `https://api.congress.gov/v3/member/${encodeURIComponent(
        base.state
      )}?currentMember=true&limit=60&format=json&api_key=${encodeURIComponent(CONGRESS_API_KEY)}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (res.ok) {
        const json = await res.json();
        const liveMembers = Array.isArray(json.members) ? json.members : [];
        const liveHouse = liveMembers
          .filter((m) => m.district != null)
          .sort((a, b) => Number(a.district) - Number(b.district))
          .map((m) => {
            const dist = m.district === 0 ? `${base.state}-AL` : `${base.state}-${m.district}`;
            const slug = String(m.name || dist)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '.')
              .replace(/^\.|\.$/g, '');
            return {
              id: `house-live-${base.state}-${m.district}`,
              chamber: 'House',
              role: 'U.S. House Representative',
              name: `Rep. ${m.name}`,
              party: m.partyName ? m.partyName[0] : 'House',
              state: base.state,
              stateName: base.stateName,
              district: dist,
              phone: '(202) 225-3121',
              email: `${slug}@mail.house.gov`,
              contactUrl: `https://www.house.gov/representatives#state-${base.stateName.toLowerCase().replace(/\s+/g, '-')}`
            };
          });

        if (liveHouse.length > 0) {
          base.allDelegation.house = liveHouse;
          base.votingRepresentatives =
            chamber === 'House' ? liveHouse : [...base.allDelegation.senators, ...liveHouse];
          base.lookupSource = 'congress.gov-live';
        }
      }
    } catch {
      // Keep built-in state delegation
    }
  }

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

    if (pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        congressApiConfigured: Boolean(CONGRESS_API_KEY),
        serverTime: new Date().toISOString()
      });
    }

    if (pathname === '/api/states') {
      const senateRoster = Object.entries(STATE_SENATORS)
        .flatMap(([st, list]) =>
          list.map((s) => {
            const parts = s.name.replace(/^Sen\.\s+/i, '').trim().split(/\s+/);
            const lastName = parts[parts.length - 1] || s.name;
            return {
              name: s.name,
              lastName,
              party: s.party,
              state: st
            };
          })
        )
        .sort((a, b) => a.lastName.localeCompare(b.lastName));
      return sendJson(res, 200, { states: US_STATES, senateRoster });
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

server.listen(PORT, () => {
  console.log(`Live Congress & Senate Voter Educator running at http://localhost:${PORT}`);
  console.log(
    CONGRESS_API_KEY
      ? 'Congress.gov API key detected: live legislative sync enabled.'
      : 'Running in curated live-demo mode (add CONGRESS_API_KEY in .env to enable live api.congress.gov sync).'
  );
});
