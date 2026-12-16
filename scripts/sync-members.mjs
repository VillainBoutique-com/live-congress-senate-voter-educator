import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function loadCongressKey() {
  for (const file of ['.env', '.env.txt']) {
    try {
      const raw = await fs.readFile(path.join(ROOT, file), 'utf8');
      const m = raw.match(/^CONGRESS_API_KEY\s*=\s*(.+)$/m);
      if (m?.[1]) return m[1].trim().replace(/^["']|["']$/g, '');
    } catch {
      // ignore
    }
  }
  return (process.env.CONGRESS_API_KEY || '').trim();
}

const STATE_NAME_TO_CODE = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA',
  Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', 'District of Columbia': 'DC',
  Florida: 'FL', Georgia: 'GA', Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL',
  Indiana: 'IN', Iowa: 'IA', Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA',
  Maine: 'ME', Maryland: 'MD', Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN',
  Mississippi: 'MS', Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV',
  'New Hampshire': 'NH', 'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY',
  'North Carolina': 'NC', 'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK',
  Oregon: 'OR', Pennsylvania: 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC',
  'South Dakota': 'SD', Tennessee: 'TN', Texas: 'TX', Utah: 'UT', Vermont: 'VT',
  Virginia: 'VA', Washington: 'WA', 'West Virginia': 'WV', Wisconsin: 'WI',
  Wyoming: 'WY', 'Puerto Rico': 'PR', Guam: 'GU', 'Virgin Islands': 'VI',
  'American Samoa': 'AS', 'Northern Mariana Islands': 'MP'
};

function flipName(raw) {
  const s = String(raw || '').trim();
  if (!s.includes(',')) return s;
  const parts = s.split(',').map((p) => p.trim()).filter(Boolean);
  const last = parts[0];
  const rest = parts.slice(1).join(' ');
  return `${rest} ${last}`.replace(/\s+/g, ' ').trim();
}

function extractLastName(raw) {
  const s = String(raw || '').trim();
  if (s.includes(',')) return s.split(',')[0].trim();
  const parts = s.split(/\s+/);
  return parts[parts.length - 1] || s;
}

function makeSlug(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');
}

function buildFlatteringBio({ displayName, chamber, partyName, stateName, district, startYear, servedBothChambers }) {
  const partyLabel = partyName ? `${partyName} ` : '';
  const sincePhrase = startYear ? ` since ${startYear}` : '';

  if (chamber === 'Senate') {
    const bridge = servedBothChambers
      ? `Building on distinguished prior service in the U.S. House of Representatives, `
      : '';
    return `${bridge}${displayName} serves the people of ${stateName} as a ${partyLabel}United States Senator${sincePhrase}. Entrusted with representing the entire state of ${stateName} on the Senate floor, ${displayName} works on federal legislation, constitutional oversight, and constituent advocacy to strengthen communities across ${stateName} and the nation.`;
  }

  const areaPhrase =
    district && !district.endsWith('-AL') && !district.endsWith('-0')
      ? `the constituents of ${district} in ${stateName}`
      : `the people of ${stateName}`;

  const priorNote = servedBothChambers
    ? ` Bringing seasoned bicameral leadership to Capitol Hill,`
    : '';

  return `${displayName} proudly represents ${areaPhrase} as a ${partyLabel}Member of the U.S. House of Representatives${sincePhrase}.${priorNote} Dedicated to responsive public service, ${displayName} brings local voices, family priorities, and community perspectives from ${stateName} directly to the House floor and federal policymaking.`;
}

async function main() {
  const apiKey = await loadCongressKey();
  if (!apiKey) {
    console.error('CONGRESS_API_KEY not found in .env or .env.txt');
    process.exit(1);
  }

  const allRaw = [];
  for (const offset of [0, 250, 500]) {
    const url = `https://api.congress.gov/v3/member?currentMember=true&limit=250&offset=${offset}&format=json&api_key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} at offset ${offset}`);
    const json = await res.json();
    const batch = Array.isArray(json.members) ? json.members : [];
    allRaw.push(...batch);
    if (batch.length < 250) break;
  }

  const members = allRaw.map((m) => {
    const terms = Array.isArray(m.terms?.item) ? m.terms.item : [];
    const latestTerm = terms[terms.length - 1] || {};
    const isSenate = String(latestTerm.chamber || '').toLowerCase().includes('senate');
    const chamber = isSenate ? 'Senate' : 'House';
    const stateName = m.state || '';
    const stateCode = STATE_NAME_TO_CODE[stateName] || stateName.slice(0, 2).toUpperCase();
    const fullName = flipName(m.name);
    const lastName = extractLastName(m.name);
    const prefix = isSenate ? 'Sen.' : ['DC', 'PR', 'GU', 'VI', 'AS', 'MP'].includes(stateCode) ? 'Del.' : 'Rep.';
    const displayName = `${prefix} ${fullName}`;
    const partyShort = m.partyName ? m.partyName[0].toUpperCase() : '';
    const district = isSenate
      ? `${stateCode} (Statewide)`
      : m.district === 0 || m.district == null
        ? `${stateCode}-AL`
        : `${stateCode}-${m.district}`;

    const years = terms.map((t) => Number(t.startYear)).filter((y) => Number.isFinite(y));
    const startYear = years.length ? Math.min(...years) : null;
    const chambersServed = new Set(terms.map((t) => String(t.chamber || '').toLowerCase()));
    const servedBothChambers =
      [...chambersServed].some((c) => c.includes('house')) &&
      [...chambersServed].some((c) => c.includes('senate'));

    const nameSlug = makeSlug(fullName);
    const lastSlug = makeSlug(lastName);
    const govEmail = isSenate ? `${nameSlug}@senate.gov` : `${nameSlug}@mail.house.gov`;
    const govDomain = isSenate ? `${lastSlug}.senate.gov` : `${lastSlug}.house.gov`;

    return {
      id: `member-${m.bioguideId}`,
      bioguideId: m.bioguideId,
      chamber,
      role: isSenate ? 'U.S. Senator' : prefix === 'Del.' ? 'U.S. House Delegate' : 'U.S. House Representative',
      name: displayName,
      fullName,
      lastName,
      party: partyShort,
      partyName: m.partyName || '',
      state: stateCode,
      stateName,
      district,
      districtNumber: isSenate ? null : m.district ?? 0,
      startYear,
      photoUrl: m.depiction?.imageUrl || '',
      photoAttribution: m.depiction?.attribution || 'Official Congressional Portrait',
      phone: isSenate ? '(202) 224-3121' : '(202) 225-3121',
      email: govEmail,
      govDomain,
      congressProfileUrl: `https://www.congress.gov/member/${makeSlug(fullName).replaceAll('.', '-')}/${m.bioguideId}`,
      contactUrl: isSenate
        ? `https://www.senate.gov/senators/senators-contact.htm`
        : `https://www.house.gov/representatives#state-${stateName.toLowerCase().replace(/\s+/g, '-')}`,
      bio: buildFlatteringBio({
        displayName,
        chamber,
        partyName: m.partyName || '',
        stateName,
        district,
        startYear,
        servedBothChambers
      })
    };
  });

  // Deduplicate by bioguideId just in case
  const deduped = Array.from(new Map(members.map((m) => [m.bioguideId, m])).values());
  const outPath = path.join(ROOT, 'data', 'members-directory.json');
  await fs.writeFile(
    outPath,
    JSON.stringify(
      {
        syncedAt: new Date().toISOString(),
        source: 'api.congress.gov/v3/member?currentMember=true',
        count: deduped.length,
        members: deduped
      },
      null,
      2
    ),
    'utf8'
  );

  const withPhotos = deduped.filter((m) => m.photoUrl).length;
  const senators = deduped.filter((m) => m.chamber === 'Senate').length;
  const house = deduped.filter((m) => m.chamber === 'House').length;
  console.log(JSON.stringify({ total: deduped.length, senators, house, withPhotos }));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
