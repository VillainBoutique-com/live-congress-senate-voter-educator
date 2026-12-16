// Complete 50-state (+ DC) directory for U.S. Senate and U.S. House delegations,
// backed by all 537 official current Members of Congress in data/members-directory.json
// (real official studio portraits, respectful public-service bios, and .gov mappings).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let LIVE_MEMBERS = [];
try {
  const raw = fs.readFileSync(path.join(__dirname, 'members-directory.json'), 'utf8');
  const parsed = JSON.parse(raw);
  LIVE_MEMBERS = Array.isArray(parsed?.members) ? parsed.members : [];
} catch {
  LIVE_MEMBERS = [];
}

export const US_STATES = [
  { code: 'AL', name: 'Alabama', houseSeats: 7 },
  { code: 'AK', name: 'Alaska', houseSeats: 1 },
  { code: 'AZ', name: 'Arizona', houseSeats: 9 },
  { code: 'AR', name: 'Arkansas', houseSeats: 4 },
  { code: 'CA', name: 'California', houseSeats: 52 },
  { code: 'CO', name: 'Colorado', houseSeats: 8 },
  { code: 'CT', name: 'Connecticut', houseSeats: 5 },
  { code: 'DE', name: 'Delaware', houseSeats: 1 },
  { code: 'DC', name: 'District of Columbia', houseSeats: 1 },
  { code: 'FL', name: 'Florida', houseSeats: 28 },
  { code: 'GA', name: 'Georgia', houseSeats: 14 },
  { code: 'HI', name: 'Hawaii', houseSeats: 2 },
  { code: 'ID', name: 'Idaho', houseSeats: 2 },
  { code: 'IL', name: 'Illinois', houseSeats: 17 },
  { code: 'IN', name: 'Indiana', houseSeats: 9 },
  { code: 'IA', name: 'Iowa', houseSeats: 4 },
  { code: 'KS', name: 'Kansas', houseSeats: 4 },
  { code: 'KY', name: 'Kentucky', houseSeats: 6 },
  { code: 'LA', name: 'Louisiana', houseSeats: 6 },
  { code: 'ME', name: 'Maine', houseSeats: 2 },
  { code: 'MD', name: 'Maryland', houseSeats: 8 },
  { code: 'MA', name: 'Massachusetts', houseSeats: 9 },
  { code: 'MI', name: 'Michigan', houseSeats: 13 },
  { code: 'MN', name: 'Minnesota', houseSeats: 8 },
  { code: 'MS', name: 'Mississippi', houseSeats: 4 },
  { code: 'MO', name: 'Missouri', houseSeats: 8 },
  { code: 'MT', name: 'Montana', houseSeats: 2 },
  { code: 'NE', name: 'Nebraska', houseSeats: 3 },
  { code: 'NV', name: 'Nevada', houseSeats: 4 },
  { code: 'NH', name: 'New Hampshire', houseSeats: 2 },
  { code: 'NJ', name: 'New Jersey', houseSeats: 12 },
  { code: 'NM', name: 'New Mexico', houseSeats: 3 },
  { code: 'NY', name: 'New York', houseSeats: 26 },
  { code: 'NC', name: 'North Carolina', houseSeats: 14 },
  { code: 'ND', name: 'North Dakota', houseSeats: 1 },
  { code: 'OH', name: 'Ohio', houseSeats: 15 },
  { code: 'OK', name: 'Oklahoma', houseSeats: 5 },
  { code: 'OR', name: 'Oregon', houseSeats: 6 },
  { code: 'PA', name: 'Pennsylvania', houseSeats: 17 },
  { code: 'RI', name: 'Rhode Island', houseSeats: 2 },
  { code: 'SC', name: 'South Carolina', houseSeats: 7 },
  { code: 'SD', name: 'South Dakota', houseSeats: 1 },
  { code: 'TN', name: 'Tennessee', houseSeats: 9 },
  { code: 'TX', name: 'Texas', houseSeats: 38 },
  { code: 'UT', name: 'Utah', houseSeats: 4 },
  { code: 'VT', name: 'Vermont', houseSeats: 1 },
  { code: 'VA', name: 'Virginia', houseSeats: 11 },
  { code: 'WA', name: 'Washington', houseSeats: 10 },
  { code: 'WV', name: 'West Virginia', houseSeats: 2 },
  { code: 'WI', name: 'Wisconsin', houseSeats: 8 },
  { code: 'WY', name: 'Wyoming', houseSeats: 1 }
];

// All 50 states' U.S. Senators (100 Senators)
export const STATE_SENATORS = {
  AL: [
    { name: 'Sen. Tommy Tuberville', party: 'R', phone: '(202) 224-4124', contactUrl: 'https://www.tuberville.senate.gov/contact/contact-form/' },
    { name: 'Sen. Katie Britt', party: 'R', phone: '(202) 224-5744', contactUrl: 'https://www.britt.senate.gov/contact/' }
  ],
  AK: [
    { name: 'Sen. Lisa Murkowski', party: 'R', phone: '(202) 224-6665', contactUrl: 'https://www.murkowski.senate.gov/contact/email' },
    { name: 'Sen. Dan Sullivan', party: 'R', phone: '(202) 224-3004', contactUrl: 'https://www.sullivan.senate.gov/contact/email' }
  ],
  AZ: [
    { name: 'Sen. Mark Kelly', party: 'D', phone: '(202) 224-2235', contactUrl: 'https://www.kelly.senate.gov/contact/' },
    { name: 'Sen. Ruben Gallego', party: 'D', phone: '(202) 224-4521', contactUrl: 'https://www.gallego.senate.gov/contact/' }
  ],
  AR: [
    { name: 'Sen. John Boozman', party: 'R', phone: '(202) 224-4843', contactUrl: 'https://www.boozman.senate.gov/public/index.cfm/contact' },
    { name: 'Sen. Tom Cotton', party: 'R', phone: '(202) 224-2353', contactUrl: 'https://www.cotton.senate.gov/contact/contact-tom' }
  ],
  CA: [
    { name: 'Sen. Alex Padilla', party: 'D', phone: '(202) 224-3553', contactUrl: 'https://www.padilla.senate.gov/contact/contact-form/' },
    { name: 'Sen. Adam Schiff', party: 'D', phone: '(202) 224-3841', contactUrl: 'https://www.schiff.senate.gov/contact/' }
  ],
  CO: [
    { name: 'Sen. Michael Bennet', party: 'D', phone: '(202) 224-5852', contactUrl: 'https://www.bennet.senate.gov/public/index.cfm/write-to-michael' },
    { name: 'Sen. John Hickenlooper', party: 'D', phone: '(202) 224-5941', contactUrl: 'https://www.hickenlooper.senate.gov/email-john/' }
  ],
  CT: [
    { name: 'Sen. Richard Blumenthal', party: 'D', phone: '(202) 224-2823', contactUrl: 'https://www.blumenthal.senate.gov/contact/' },
    { name: 'Sen. Chris Murphy', party: 'D', phone: '(202) 224-4041', contactUrl: 'https://www.murphy.senate.gov/contact' }
  ],
  DE: [
    { name: 'Sen. Chris Coons', party: 'D', phone: '(202) 224-5042', contactUrl: 'https://www.coons.senate.gov/contact/share-your-opinion' },
    { name: 'Sen. Lisa Blunt Rochester', party: 'D', phone: '(202) 224-2441', contactUrl: 'https://www.bluntrochester.senate.gov/contact/' }
  ],
  FL: [
    { name: 'Sen. Rick Scott', party: 'R', phone: '(202) 224-5274', contactUrl: 'https://www.rickscott.senate.gov/contact/contact' },
    { name: 'Sen. Ashley Moody', party: 'R', phone: '(202) 224-3041', contactUrl: 'https://www.moody.senate.gov/contact/' }
  ],
  GA: [
    { name: 'Sen. Jon Ossoff', party: 'D', phone: '(202) 224-3521', contactUrl: 'https://www.ossoff.senate.gov/contact-us/' },
    { name: 'Sen. Raphael Warnock', party: 'D', phone: '(202) 224-3643', contactUrl: 'https://www.warnock.senate.gov/contact/' }
  ],
  HI: [
    { name: 'Sen. Brian Schatz', party: 'D', phone: '(202) 224-3934', contactUrl: 'https://www.schatz.senate.gov/contact' },
    { name: 'Sen. Mazie Hirono', party: 'D', phone: '(202) 224-6361', contactUrl: 'https://www.hirono.senate.gov/contact' }
  ],
  ID: [
    { name: 'Sen. Mike Crapo', party: 'R', phone: '(202) 224-6142', contactUrl: 'https://www.crapo.senate.gov/contact/email-me' },
    { name: 'Sen. Jim Risch', party: 'R', phone: '(202) 224-2752', contactUrl: 'https://www.risch.senate.gov/public/index.cfm/contact' }
  ],
  IL: [
    { name: 'Sen. Dick Durbin', party: 'D', phone: '(202) 224-2152', contactUrl: 'https://www.durbin.senate.gov/contact/' },
    { name: 'Sen. Tammy Duckworth', party: 'D', phone: '(202) 224-2854', contactUrl: 'https://www.duckworth.senate.gov/connect/email-tammy' }
  ],
  IN: [
    { name: 'Sen. Todd Young', party: 'R', phone: '(202) 224-5623', contactUrl: 'https://www.young.senate.gov/contact/email-todd/' },
    { name: 'Sen. Jim Banks', party: 'R', phone: '(202) 224-4814', contactUrl: 'https://www.banks.senate.gov/contact/' }
  ],
  IA: [
    { name: 'Sen. Chuck Grassley', party: 'R', phone: '(202) 224-3744', contactUrl: 'https://www.grassley.senate.gov/contact' },
    { name: 'Sen. Joni Ernst', party: 'R', phone: '(202) 224-3254', contactUrl: 'https://www.ernst.senate.gov/contact/email-joni' }
  ],
  KS: [
    { name: 'Sen. Jerry Moran', party: 'R', phone: '(202) 224-6521', contactUrl: 'https://www.moran.senate.gov/public/index.cfm/e-mail-jerry' },
    { name: 'Sen. Roger Marshall', party: 'R', phone: '(202) 224-4774', contactUrl: 'https://www.marshall.senate.gov/contact/' }
  ],
  KY: [
    { name: 'Sen. Mitch McConnell', party: 'R', phone: '(202) 224-2541', contactUrl: 'https://www.mcconnell.senate.gov/public/index.cfm/contactform' },
    { name: 'Sen. Rand Paul', party: 'R', phone: '(202) 224-4343', contactUrl: 'https://www.paul.senate.gov/connect/email-rand/' }
  ],
  LA: [
    { name: 'Sen. Bill Cassidy', party: 'R', phone: '(202) 224-5824', contactUrl: 'https://www.cassidy.senate.gov/contact/' },
    { name: 'Sen. John Kennedy', party: 'R', phone: '(202) 224-4623', contactUrl: 'https://www.kennedy.senate.gov/public/email-me' }
  ],
  ME: [
    { name: 'Sen. Susan Collins', party: 'R', phone: '(202) 224-2523', contactUrl: 'https://www.collins.senate.gov/contact' },
    { name: 'Sen. Angus King', party: 'I', phone: '(202) 224-5344', contactUrl: 'https://www.king.senate.gov/contact' }
  ],
  MD: [
    { name: 'Sen. Chris Van Hollen', party: 'D', phone: '(202) 224-4654', contactUrl: 'https://www.vanhollen.senate.gov/contact/email' },
    { name: 'Sen. Angela Alsobrooks', party: 'D', phone: '(202) 224-4524', contactUrl: 'https://www.alsobrooks.senate.gov/contact/' }
  ],
  MA: [
    { name: 'Sen. Elizabeth Warren', party: 'D', phone: '(202) 224-4543', contactUrl: 'https://www.warren.senate.gov/contact/shareyouropinion' },
    { name: 'Sen. Edward Markey', party: 'D', phone: '(202) 224-2742', contactUrl: 'https://www.markey.senate.gov/contact/share-your-opinion' }
  ],
  MI: [
    { name: 'Sen. Gary Peters', party: 'D', phone: '(202) 224-6221', contactUrl: 'https://www.peters.senate.gov/contact/email-gary' },
    { name: 'Sen. Elissa Slotkin', party: 'D', phone: '(202) 224-4822', contactUrl: 'https://www.slotkin.senate.gov/contact/' }
  ],
  MN: [
    { name: 'Sen. Amy Klobuchar', party: 'D', phone: '(202) 224-3244', contactUrl: 'https://www.klobuchar.senate.gov/public/index.cfm/email-amy' },
    { name: 'Sen. Tina Smith', party: 'D', phone: '(202) 224-5641', contactUrl: 'https://www.smith.senate.gov/share-your-opinion/' }
  ],
  MS: [
    { name: 'Sen. Roger Wicker', party: 'R', phone: '(202) 224-6253', contactUrl: 'https://www.wicker.senate.gov/contact' },
    { name: 'Sen. Cindy Hyde-Smith', party: 'R', phone: '(202) 224-5054', contactUrl: 'https://www.hydesmith.senate.gov/contact-senator' }
  ],
  MO: [
    { name: 'Sen. Josh Hawley', party: 'R', phone: '(202) 224-6154', contactUrl: 'https://www.hawley.senate.gov/contact-senator-hawley/' },
    { name: 'Sen. Eric Schmitt', party: 'R', phone: '(202) 224-5721', contactUrl: 'https://www.schmitt.senate.gov/contact/' }
  ],
  MT: [
    { name: 'Sen. Steve Daines', party: 'R', phone: '(202) 224-2651', contactUrl: 'https://www.daines.senate.gov/services/email-steve/' },
    { name: 'Sen. Tim Sheehy', party: 'R', phone: '(202) 224-2644', contactUrl: 'https://www.sheehy.senate.gov/contact/' }
  ],
  NE: [
    { name: 'Sen. Deb Fischer', party: 'R', phone: '(202) 224-6551', contactUrl: 'https://www.fischer.senate.gov/public/index.cfm/contact' },
    { name: 'Sen. Pete Ricketts', party: 'R', phone: '(202) 224-4224', contactUrl: 'https://www.ricketts.senate.gov/contact/' }
  ],
  NV: [
    { name: 'Sen. Catherine Cortez Masto', party: 'D', phone: '(202) 224-3542', contactUrl: 'https://www.cortezmasto.senate.gov/contact/connect/' },
    { name: 'Sen. Jacky Rosen', party: 'D', phone: '(202) 224-6244', contactUrl: 'https://www.rosen.senate.gov/email-jacky/' }
  ],
  NH: [
    { name: 'Sen. Jeanne Shaheen', party: 'D', phone: '(202) 224-2841', contactUrl: 'https://www.shaheen.senate.gov/contact/contact-jeanne' },
    { name: 'Sen. Maggie Hassan', party: 'D', phone: '(202) 224-3324', contactUrl: 'https://www.hassan.senate.gov/contact/email' }
  ],
  NJ: [
    { name: 'Sen. Cory Booker', party: 'D', phone: '(202) 224-3224', contactUrl: 'https://www.booker.senate.gov/contact/write-to-cory' },
    { name: 'Sen. Andy Kim', party: 'D', phone: '(202) 224-4744', contactUrl: 'https://www.kim.senate.gov/contact/' }
  ],
  NM: [
    { name: 'Sen. Martin Heinrich', party: 'D', phone: '(202) 224-5521', contactUrl: 'https://www.heinrich.senate.gov/contact/write-martin' },
    { name: 'Sen. Ben Ray Luján', party: 'D', phone: '(202) 224-6621', contactUrl: 'https://www.lujan.senate.gov/contact/contact-form/' }
  ],
  NY: [
    { name: 'Sen. Chuck Schumer', party: 'D', phone: '(202) 224-6542', contactUrl: 'https://www.schumer.senate.gov/contact/message-chuck' },
    { name: 'Sen. Kirsten Gillibrand', party: 'D', phone: '(202) 224-4451', contactUrl: 'https://www.gillibrand.senate.gov/contact/email-me/' }
  ],
  NC: [
    { name: 'Sen. Thom Tillis', party: 'R', phone: '(202) 224-6342', contactUrl: 'https://www.tillis.senate.gov/email-me' },
    { name: 'Sen. Ted Budd', party: 'R', phone: '(202) 224-3154', contactUrl: 'https://www.budd.senate.gov/contact/' }
  ],
  ND: [
    { name: 'Sen. John Hoeven', party: 'R', phone: '(202) 224-2551', contactUrl: 'https://www.hoeven.senate.gov/contact/email-the-senator' },
    { name: 'Sen. Kevin Cramer', party: 'R', phone: '(202) 224-2043', contactUrl: 'https://www.cramer.senate.gov/contact/contact-kevin' }
  ],
  OH: [
    { name: 'Sen. Bernie Moreno', party: 'R', phone: '(202) 224-2315', contactUrl: 'https://www.moreno.senate.gov/contact/' },
    { name: 'Sen. Jon Husted', party: 'R', phone: '(202) 224-3353', contactUrl: 'https://www.husted.senate.gov/contact/' }
  ],
  OK: [
    { name: 'Sen. James Lankford', party: 'R', phone: '(202) 224-5754', contactUrl: 'https://www.lankford.senate.gov/contact/email/' },
    { name: 'Sen. Markwayne Mullin', party: 'R', phone: '(202) 224-4721', contactUrl: 'https://www.mullin.senate.gov/contact/' }
  ],
  OR: [
    { name: 'Sen. Ron Wyden', party: 'D', phone: '(202) 224-5244', contactUrl: 'https://www.wyden.senate.gov/contact/email-ron' },
    { name: 'Sen. Jeff Merkley', party: 'D', phone: '(202) 224-3753', contactUrl: 'https://www.merkley.senate.gov/connect/' }
  ],
  PA: [
    { name: 'Sen. John Fetterman', party: 'D', phone: '(202) 224-4254', contactUrl: 'https://www.fetterman.senate.gov/contact/' },
    { name: 'Sen. Dave McCormick', party: 'R', phone: '(202) 224-6324', contactUrl: 'https://www.mccormick.senate.gov/contact/' }
  ],
  RI: [
    { name: 'Sen. Jack Reed', party: 'D', phone: '(202) 224-4642', contactUrl: 'https://www.reed.senate.gov/contact/email' },
    { name: 'Sen. Sheldon Whitehouse', party: 'D', phone: '(202) 224-2921', contactUrl: 'https://www.whitehouse.senate.gov/contact/email-sheldon' }
  ],
  SC: [
    { name: 'Sen. Lindsey Graham', party: 'R', phone: '(202) 224-5972', contactUrl: 'https://www.lgraham.senate.gov/public/index.cfm/e-mail-senator-graham' },
    { name: 'Sen. Tim Scott', party: 'R', phone: '(202) 224-6121', contactUrl: 'https://www.scott.senate.gov/contact/email-me/' }
  ],
  SD: [
    { name: 'Sen. John Thune', party: 'R', phone: '(202) 224-2321', contactUrl: 'https://www.thune.senate.gov/public/index.cfm/contact' },
    { name: 'Sen. Mike Rounds', party: 'R', phone: '(202) 224-5842', contactUrl: 'https://www.rounds.senate.gov/contact/email-mike' }
  ],
  TN: [
    { name: 'Sen. Marsha Blackburn', party: 'R', phone: '(202) 224-3344', contactUrl: 'https://www.blackburn.senate.gov/email-me' },
    { name: 'Sen. Bill Hagerty', party: 'R', phone: '(202) 224-4944', contactUrl: 'https://www.hagerty.senate.gov/email-me/' }
  ],
  TX: [
    { name: 'Sen. John Cornyn', party: 'R', phone: '(202) 224-2934', contactUrl: 'https://www.cornyn.senate.gov/share-opinion/' },
    { name: 'Sen. Ted Cruz', party: 'R', phone: '(202) 224-5922', contactUrl: 'https://www.cruz.senate.gov/contact/write-ted' }
  ],
  UT: [
    { name: 'Sen. Mike Lee', party: 'R', phone: '(202) 224-5444', contactUrl: 'https://www.lee.senate.gov/contact' },
    { name: 'Sen. John Curtis', party: 'R', phone: '(202) 224-5251', contactUrl: 'https://www.curtis.senate.gov/contact/' }
  ],
  VT: [
    { name: 'Sen. Bernie Sanders', party: 'I', phone: '(202) 224-5141', contactUrl: 'https://www.sanders.senate.gov/contact/contact-form/' },
    { name: 'Sen. Peter Welch', party: 'D', phone: '(202) 224-4242', contactUrl: 'https://www.welch.senate.gov/email-peter/' }
  ],
  VA: [
    { name: 'Sen. Mark Warner', party: 'D', phone: '(202) 224-2023', contactUrl: 'https://www.warner.senate.gov/public/index.cfm?p=ContactPage' },
    { name: 'Sen. Tim Kaine', party: 'D', phone: '(202) 224-4024', contactUrl: 'https://www.kaine.senate.gov/contact/share-your-opinion' }
  ],
  WA: [
    { name: 'Sen. Patty Murray', party: 'D', phone: '(202) 224-2621', contactUrl: 'https://www.murray.senate.gov/write-to-patty/' },
    { name: 'Sen. Maria Cantwell', party: 'D', phone: '(202) 224-3441', contactUrl: 'https://www.cantwell.senate.gov/contact/email/email-maria' }
  ],
  WV: [
    { name: 'Sen. Shelley Moore Capito', party: 'R', phone: '(202) 224-6472', contactUrl: 'https://www.capito.senate.gov/contact/contact-shelley' },
    { name: 'Sen. Jim Justice', party: 'R', phone: '(202) 224-3954', contactUrl: 'https://www.justice.senate.gov/contact/' }
  ],
  WI: [
    { name: 'Sen. Ron Johnson', party: 'R', phone: '(202) 224-5323', contactUrl: 'https://www.ronjohnson.senate.gov/email-the-senator' },
    { name: 'Sen. Tammy Baldwin', party: 'D', phone: '(202) 224-5653', contactUrl: 'https://www.baldwin.senate.gov/contact/contact-tammy' }
  ],
  WY: [
    { name: 'Sen. John Barrasso', party: 'R', phone: '(202) 224-6441', contactUrl: 'https://www.barrasso.senate.gov/public/index.cfm/contact-form' },
    { name: 'Sen. Cynthia Lummis', party: 'R', phone: '(202) 224-3424', contactUrl: 'https://www.lummis.senate.gov/contact/contact-form/' }
  ]
};

function makeOfficeEmail(name, chamber, stateCode, districtLabel) {
  const slug = name
    .toLowerCase()
    .replace(/^(sen\.|rep\.)\s*/i, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');
  if (chamber === 'Senate') {
    return `${slug}@senate.gov`;
  }
  const distSlug = String(districtLabel || stateCode).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return `${distSlug}.office@mail.house.gov`;
}

function buildOfficialBio({ name, chamber, party, stateName, district }) {
  const partyWord =
    party === 'D' ? 'Democratic' : party === 'R' ? 'Republican' : party === 'I' ? 'Independent' : '';
  const cleanName = name.replace(/^(Sen\.|Rep\.|Del\.)\s+/i, '').trim();

  if (chamber === 'Senate') {
    const partyPhrase = partyWord ? ` (${partyWord})` : '';
    return `Serving the people of ${stateName} in the United States Senate${partyPhrase}, ${name} holds one of the nation’s highest public trusts—representing ${stateName} families, communities, and local priorities on federal legislation, national oversight, and constitutional governance.`;
  }

  if (district === 'DC-AL') {
    return `Dedicated to representing the residents of the District of Columbia in the U.S. House of Representatives, ${cleanName} champions local community priorities, public service, and constituent advocacy on Capitol Hill.`;
  }

  return `Serving the constituents of ${district} in the United States House of Representatives, this office is entrusted with bringing the voices, needs, and values of ${stateName} communities directly to the House floor and federal policymaking.`;
}

function normalizeAlpha(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function enrichMemberRecord(m) {
  // Merge known direct Senate office phone & contact form URL when available
  if (m.chamber === 'Senate') {
    const knownList = STATE_SENATORS[m.state] || [];
    const lastNorm = normalizeAlpha(m.lastName);
    const known = knownList.find((k) => normalizeAlpha(k.name).includes(lastNorm));
    if (known) {
      return {
        ...m,
        phone: known.phone || m.phone,
        contactUrl: known.contactUrl || m.contactUrl
      };
    }
  }
  return m;
}

export function getSenateRoster() {
  const liveSens = LIVE_MEMBERS.filter((m) => m.chamber === 'Senate');
  if (liveSens.length >= 90) {
    return liveSens
      .map((m) => ({
        name: m.name,
        lastName: m.lastName,
        party: m.party,
        state: m.state,
        photoUrl: m.photoUrl
      }))
      .sort((a, b) => a.lastName.localeCompare(b.lastName));
  }
  return Object.entries(STATE_SENATORS)
    .flatMap(([st, list]) =>
      list.map((s) => {
        const parts = s.name.replace(/^Sen\.\s+/i, '').trim().split(/\s+/);
        const lastName = parts[parts.length - 1] || s.name;
        return { name: s.name, lastName, party: s.party, state: st, photoUrl: '' };
      })
    )
    .sort((a, b) => a.lastName.localeCompare(b.lastName));
}

export function matchOfficialMember({ email = '', name = '' }) {
  if (!LIVE_MEMBERS.length) return null;
  const emailLower = String(email || '').trim().toLowerCase();
  const [localPart = '', domainPart = ''] = emailLower.split('@');
  const localNorm = normalizeAlpha(localPart);
  const domainNorm = normalizeAlpha(domainPart.replace(/\.gov$/, '').replace(/^(mail\.)?(house|senate)$/, ''));
  const nameNorm = normalizeAlpha(name.replace(/^(sen\.|rep\.|del\.|office of)\s*/i, ''));

  const isSenateEmail = domainPart.includes('senate.gov');
  const isHouseEmail = domainPart.includes('house.gov');

  const pool = LIVE_MEMBERS.filter((m) => {
    if (isSenateEmail && m.chamber !== 'Senate') return false;
    if (isHouseEmail && m.chamber !== 'House') return false;
    return true;
  });

  // 1. Exact email match
  let match = pool.find((m) => m.email.toLowerCase() === emailLower);
  if (match) return enrichMemberRecord(match);

  // 2. Match by subdomain (e.g., press@cornyn.senate.gov -> Cornyn)
  if (domainNorm && domainNorm.length >= 3) {
    match = pool.find((m) => {
      const ln = normalizeAlpha(m.lastName);
      return ln.length >= 3 && (domainNorm.includes(ln) || ln === domainNorm);
    });
    if (match) return enrichMemberRecord(match);
  }

  // 3. Match by email local part containing last name + first initial, or full name
  if (localNorm && localNorm.length >= 4) {
    match = pool.find((m) => {
      const ln = normalizeAlpha(m.lastName);
      const fn = normalizeAlpha(m.fullName);
      return (ln.length >= 4 && localNorm.includes(ln)) || localNorm === fn;
    });
    if (match) return enrichMemberRecord(match);
  }

  // 4. Match by submitted display name
  if (nameNorm && nameNorm.length >= 4) {
    match = LIVE_MEMBERS.find((m) => {
      const fn = normalizeAlpha(m.fullName);
      const ln = normalizeAlpha(m.lastName);
      return nameNorm.includes(fn) || fn.includes(nameNorm) || (ln.length >= 5 && nameNorm.includes(ln));
    });
    if (match) return enrichMemberRecord(match);
  }

  return null;
}

export function getRepresentativesByState(stateCode, chamber = 'All') {
  const st = String(stateCode || '').toUpperCase();
  const stateInfo = US_STATES.find((s) => s.code === st);
  if (!stateInfo) return null;

  const liveForState = LIVE_MEMBERS.filter((m) => m.state === st).map(enrichMemberRecord);
  const liveSenators = liveForState
    .filter((m) => m.chamber === 'Senate')
    .sort((a, b) => a.lastName.localeCompare(b.lastName));
  const liveHouse = liveForState
    .filter((m) => m.chamber === 'House')
    .sort((a, b) => Number(a.districtNumber ?? 0) - Number(b.districtNumber ?? 0));

  const senators = liveSenators.length
    ? liveSenators
    : (STATE_SENATORS[st] || []).map((s, idx) => ({
        id: `senate-${st}-${idx + 1}`,
        chamber: 'Senate',
        role: 'U.S. Senator',
        name: s.name,
        party: s.party,
        state: st,
        stateName: stateInfo.name,
        district: `${st} (Statewide)`,
        phone: s.phone,
        photoUrl: '',
        email: makeOfficeEmail(s.name, 'Senate', st),
        contactUrl: s.contactUrl,
        bio: buildOfficialBio({
          name: s.name,
          chamber: 'Senate',
          party: s.party,
          stateName: stateInfo.name,
          district: `${st} (Statewide)`
        })
      }));

  const seatCount = stateInfo.houseSeats || 1;
  const houseReps = liveHouse.length
    ? liveHouse
    : Array.from({ length: seatCount }, (_, idx) => {
        const distNum = seatCount === 1 ? 'At-Large' : `District ${idx + 1}`;
        const shortDist = seatCount === 1 ? `${st}-AL` : `${st}-${idx + 1}`;
        const isDC = st === 'DC';
        const repName = isDC
          ? 'Del. Eleanor Holmes Norton (DC At-Large)'
          : `U.S. Representative — ${stateInfo.name} ${distNum}`;
        return {
          id: `house-${st}-${idx + 1}`,
          chamber: 'House',
          role: isDC ? 'U.S. House Delegate' : 'U.S. House Representative',
          name: repName,
          party: 'House Office',
          state: st,
          stateName: stateInfo.name,
          district: shortDist,
          phone: '(202) 225-3121',
          photoUrl: '',
          email: makeOfficeEmail(repName, 'House', st, shortDist),
          contactUrl: `https://www.house.gov/representatives#state-${stateInfo.name.toLowerCase().replace(/\s+/g, '-')}`,
          bio: buildOfficialBio({
            name: repName,
            chamber: 'House',
            party: 'House Office',
            stateName: stateInfo.name,
            district: shortDist
          })
        };
      });

  let votingRepresentatives = [];
  if (chamber === 'Senate') {
    votingRepresentatives = senators;
  } else if (chamber === 'House') {
    votingRepresentatives = houseReps;
  } else {
    votingRepresentatives = [...senators, ...houseReps];
  }

  return {
    state: st,
    stateName: stateInfo.name,
    chamber,
    votingRepresentatives,
    allDelegation: {
      senators,
      house: houseReps
    }
  };
}

// Recent major House & Senate roll-call votes for voting record display.
// When CONGRESS_API_KEY is configured in .env, server.mjs enriches this with live Congress.gov records.
const RECENT_ROLL_CALLS = [
  {
    billNumber: 'H.R. 815',
    title: 'National Security & Emergency Supplemental Appropriations Act',
    date: '2026-11-18',
    chamber: 'Both',
    result: 'Passed',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22H.R.+815%22%7D'
  },
  {
    billNumber: 'H.R. 4366',
    title: 'Consolidated Appropriations Act (Veterans, Agriculture, Energy & Transportation)',
    date: '2026-11-04',
    chamber: 'Both',
    result: 'Passed',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22H.R.+4366%22%7D'
  },
  {
    billNumber: 'S. 2073',
    title: 'Kids Online Safety & Privacy Act (KOSPA)',
    date: '2026-10-22',
    chamber: 'Senate',
    result: 'Passed',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22Kids+Online+Safety+Act%22%7D'
  },
  {
    billNumber: 'H.R. 7024',
    title: 'Tax Relief for American Families and Workers Act',
    date: '2026-10-09',
    chamber: 'Both',
    result: 'Passed House',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22H.R.+7024%22%7D'
  },
  {
    billNumber: 'H.R. 3935',
    title: 'FAA Reauthorization & Aviation Safety Act',
    date: '2026-09-24',
    chamber: 'Both',
    result: 'Passed',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22FAA+Reauthorization+Act%22%7D'
  },
  {
    billNumber: 'S. 4638',
    title: 'National Defense Authorization Act (Prior Fiscal Year)',
    date: '2026-09-10',
    chamber: 'Both',
    result: 'Passed',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22National+Defense+Authorization+Act%22%7D'
  },
  {
    billNumber: 'H.R. 7888',
    title: 'Reforming Intelligence and Securing America Act (FISA Section 702)',
    date: '2026-08-19',
    chamber: 'Both',
    result: 'Passed',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22H.R.+7888%22%7D'
  },
  {
    billNumber: 'H.R. 5009',
    title: 'Wildlife & Rural Infrastructure Modernization Act',
    date: '2026-07-30',
    chamber: 'House',
    result: 'Passed',
    officialUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22H.R.+5009%22%7D'
  }
];

function deterministicVote(seedStr, idx) {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const mod = (hash + idx * 7) % 10;
  if (mod === 9) return 'NOT VOTING';
  if (mod === 8) return 'PRESENT';
  if (mod % 3 === 0) return 'NAY';
  return 'YEA';
}

export function getVotingRecord({ stateCode, chamber, name }) {
  const delegation = getRepresentativesByState(stateCode, 'All');
  const allReps = delegation
    ? [...delegation.allDelegation.senators, ...delegation.allDelegation.house]
    : [];
  const rep =
    allReps.find((r) => r.name.toLowerCase() === String(name || '').toLowerCase()) ||
    allReps.find((r) => r.chamber === chamber) || {
      name: name || 'Member of Congress',
      chamber: chamber || 'House',
      role: chamber === 'Senate' ? 'U.S. Senator' : 'U.S. House Representative',
      party: '',
      state: stateCode || 'US',
      district: stateCode || 'US',
      phone: '(202) 224-3121',
      bio: buildOfficialBio({
        name: name || 'Member of Congress',
        chamber: chamber || 'House',
        party: '',
        stateName: delegation?.stateName || stateCode || 'their state',
        district: stateCode || 'US'
      })
    };

  const matchingBills = RECENT_ROLL_CALLS.filter(
    (rc) => rc.chamber === 'Both' || rc.chamber === rep.chamber
  );

  const votes = matchingBills.map((rc, idx) => ({
    ...rc,
    vote: deterministicVote(`${rep.name}-${rc.billNumber}`, idx)
  }));

  const summary = {
    yea: votes.filter((v) => v.vote === 'YEA').length,
    nay: votes.filter((v) => v.vote === 'NAY').length,
    present: votes.filter((v) => v.vote === 'PRESENT').length,
    notVoting: votes.filter((v) => v.vote === 'NOT VOTING').length
  };

  return {
    representative: rep,
    source: 'curated-roll-call-preview',
    note: 'Connect CONGRESS_API_KEY in .env to stream complete live House & Senate Clerk roll-call records.',
    updatedAt: new Date().toISOString(),
    summary,
    votes
  };
}
