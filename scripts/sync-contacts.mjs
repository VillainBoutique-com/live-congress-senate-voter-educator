// Official website, contact page and phone number for each current Member of Congress,
// from the public-domain unitedstates/congress-legislators dataset, matched by Bioguide ID.
// Run `node scripts/sync-contacts.mjs` to refresh data/members-directory.json (no API key needed).
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE_URL =
  'https://raw.githubusercontent.com/unitedstates/congress-legislators/gh-pages/legislators-current.json';
const DIRECTORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'members-directory.json');
const FALLBACK = {
  Senate: { contactUrl: 'https://www.senate.gov/senators/senators-contact.htm', phone: '(202) 224-3121' },
  House: { contactUrl: 'https://www.house.gov/representatives/find-your-representative', phone: '(202) 225-3121' }
};

// Only accept links that really are on house.gov or senate.gov
function officialUrl(value) {
  return /^https:\/\/([\w-]+\.)*(house|senate)\.gov(\/|$)/i.test(value || '') ? value : '';
}

export async function loadOfficialContacts() {
  const res = await fetch(SOURCE_URL);
  if (!res.ok) throw new Error(`Contact data HTTP ${res.status}`);
  return new Map((await res.json()).map((m) => [m.id.bioguide, m.terms.at(-1)]));
}

export function contactFields(term, chamber) {
  const websiteUrl = officialUrl(term?.url);
  const digits = String(term?.phone || '').replace(/\D/g, '');
  return {
    phone:
      digits.length === 10
        ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
        : FALLBACK[chamber].phone,
    websiteUrl,
    contactUrl: officialUrl(term?.contact_form) || websiteUrl || FALLBACK[chamber].contactUrl
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const contacts = await loadOfficialContacts();
  const directory = JSON.parse(await fs.readFile(DIRECTORY, 'utf8'));
  directory.members = directory.members.map(({ email, govDomain, ...m }) => ({
    ...m,
    ...contactFields(contacts.get(m.bioguideId), m.chamber)
  }));
  directory.contactsSyncedAt = new Date().toISOString();
  await fs.writeFile(DIRECTORY, JSON.stringify(directory, null, 2), 'utf8');
  const known = new Set(directory.members.map((m) => m.bioguideId));
  console.log(`Updated ${directory.members.length} members.`);
  console.log('No official website listed:', directory.members.filter((m) => !m.websiteUrl).map((m) => m.name));
  console.log('In Congress but missing from the directory:', [...contacts.keys()].filter((id) => !known.has(id)));
}
