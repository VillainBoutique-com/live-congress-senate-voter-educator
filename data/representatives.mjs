// Official U.S. Senate directory by state + ZIP prefix mapper so representative
// lookup works immediately offline/locally and enhances live Census Geocoder results.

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
  CA: [
    { name: 'Sen. Alex Padilla', party: 'D', phone: '(202) 224-3553', contactUrl: 'https://www.padilla.senate.gov/contact/contact-form/' },
    { name: 'Sen. Adam Schiff', party: 'D', phone: '(202) 224-3841', contactUrl: 'https://www.schiff.senate.gov/contact/' }
  ],
  CO: [
    { name: 'Sen. Michael Bennet', party: 'D', phone: '(202) 224-5852', contactUrl: 'https://www.bennet.senate.gov/public/index.cfm/write-to-michael' },
    { name: 'Sen. John Hickenlooper', party: 'D', phone: '(202) 224-5941', contactUrl: 'https://www.hickenlooper.senate.gov/email-john/' }
  ],
  FL: [
    { name: 'Sen. Rick Scott', party: 'R', phone: '(202) 224-5274', contactUrl: 'https://www.rickscott.senate.gov/contact/contact' },
    { name: 'Sen. Ashley Moody', party: 'R', phone: '(202) 224-3041', contactUrl: 'https://www.senate.gov/senators/senators-contact.htm' }
  ],
  GA: [
    { name: 'Sen. Jon Ossoff', party: 'D', phone: '(202) 224-3521', contactUrl: 'https://www.ossoff.senate.gov/contact-us/' },
    { name: 'Sen. Raphael Warnock', party: 'D', phone: '(202) 224-3643', contactUrl: 'https://www.warnock.senate.gov/contact/' }
  ],
  IL: [
    { name: 'Sen. Dick Durbin', party: 'D', phone: '(202) 224-2152', contactUrl: 'https://www.durbin.senate.gov/contact/' },
    { name: 'Sen. Tammy Duckworth', party: 'D', phone: '(202) 224-2854', contactUrl: 'https://www.duckworth.senate.gov/connect/email-tammy' }
  ],
  MA: [
    { name: 'Sen. Elizabeth Warren', party: 'D', phone: '(202) 224-4543', contactUrl: 'https://www.warren.senate.gov/contact/shareyouropinion' },
    { name: 'Sen. Edward Markey', party: 'D', phone: '(202) 224-2742', contactUrl: 'https://www.markey.senate.gov/contact/share-your-opinion' }
  ],
  MI: [
    { name: 'Sen. Gary Peters', party: 'D', phone: '(202) 224-6221', contactUrl: 'https://www.peters.senate.gov/contact/email-gary' },
    { name: 'Sen. Elissa Slotkin', party: 'D', phone: '(202) 224-4822', contactUrl: 'https://www.slotkin.senate.gov/contact/' }
  ],
  NY: [
    { name: 'Sen. Chuck Schumer', party: 'D', phone: '(202) 224-6542', contactUrl: 'https://www.schumer.senate.gov/contact/message-chuck' },
    { name: 'Sen. Kirsten Gillibrand', party: 'D', phone: '(202) 224-4451', contactUrl: 'https://www.gillibrand.senate.gov/contact/email-me/' }
  ],
  NC: [
    { name: 'Sen. Thom Tillis', party: 'R', phone: '(202) 224-6342', contactUrl: 'https://www.tillis.senate.gov/email-me' },
    { name: 'Sen. Ted Budd', party: 'R', phone: '(202) 224-3154', contactUrl: 'https://www.budd.senate.gov/contact/' }
  ],
  OH: [
    { name: 'Sen. Bernie Moreno', party: 'R', phone: '(202) 224-2315', contactUrl: 'https://www.moreno.senate.gov/contact/' },
    { name: 'Sen. Jon Husted', party: 'R', phone: '(202) 224-3353', contactUrl: 'https://www.senate.gov/senators/senators-contact.htm' }
  ],
  OR: [
    { name: 'Sen. Ron Wyden', party: 'D', phone: '(202) 224-5244', contactUrl: 'https://www.wyden.senate.gov/contact/email-ron' },
    { name: 'Sen. Jeff Merkley', party: 'D', phone: '(202) 224-3753', contactUrl: 'https://www.merkley.senate.gov/connect/' }
  ],
  PA: [
    { name: 'Sen. John Fetterman', party: 'D', phone: '(202) 224-4254', contactUrl: 'https://www.fetterman.senate.gov/contact/' },
    { name: 'Sen. Dave McCormick', party: 'R', phone: '(202) 224-6324', contactUrl: 'https://www.mccormick.senate.gov/contact/' }
  ],
  TX: [
    { name: 'Sen. John Cornyn', party: 'R', phone: '(202) 224-2934', contactUrl: 'https://www.cornyn.senate.gov/share-opinion/' },
    { name: 'Sen. Ted Cruz', party: 'R', phone: '(202) 224-5922', contactUrl: 'https://www.cruz.senate.gov/contact/write-ted' }
  ],
  VA: [
    { name: 'Sen. Mark Warner', party: 'D', phone: '(202) 224-2023', contactUrl: 'https://www.warner.senate.gov/public/index.cfm?p=ContactPage' },
    { name: 'Sen. Tim Kaine', party: 'D', phone: '(202) 224-4024', contactUrl: 'https://www.kaine.senate.gov/contact/share-your-opinion' }
  ],
  WA: [
    { name: 'Sen. Patty Murray', party: 'D', phone: '(202) 224-2621', contactUrl: 'https://www.murray.senate.gov/write-to-patty/' },
    { name: 'Sen. Maria Cantwell', party: 'D', phone: '(202) 224-3441', contactUrl: 'https://www.cantwell.senate.gov/contact/email/email-maria' }
  ]
};

// Map 3-digit ZIP prefixes to U.S. state abbreviations
const ZIP_RANGES = [
  [10, 27, 'MA'],
  [28, 29, 'RI'],
  [30, 38, 'NH'],
  [39, 49, 'ME'],
  [50, 59, 'VT'],
  [60, 69, 'CT'],
  [70, 89, 'NJ'],
  [100, 149, 'NY'],
  [150, 196, 'PA'],
  [197, 199, 'DE'],
  [200, 205, 'DC'],
  [206, 219, 'MD'],
  [220, 246, 'VA'],
  [247, 268, 'WV'],
  [270, 289, 'NC'],
  [290, 299, 'SC'],
  [300, 319, 'GA'],
  [320, 349, 'FL'],
  [350, 369, 'AL'],
  [370, 385, 'TN'],
  [386, 397, 'MS'],
  [400, 427, 'KY'],
  [430, 459, 'OH'],
  [460, 479, 'IN'],
  [480, 499, 'MI'],
  [500, 528, 'IA'],
  [530, 549, 'WI'],
  [550, 567, 'MN'],
  [570, 577, 'SD'],
  [580, 588, 'ND'],
  [590, 599, 'MT'],
  [600, 629, 'IL'],
  [630, 658, 'MO'],
  [660, 679, 'KS'],
  [680, 693, 'NE'],
  [700, 714, 'LA'],
  [716, 729, 'AR'],
  [730, 749, 'OK'],
  [750, 799, 'TX'],
  [800, 816, 'CO'],
  [820, 831, 'WY'],
  [832, 838, 'ID'],
  [840, 847, 'UT'],
  [850, 865, 'AZ'],
  [870, 884, 'NM'],
  [889, 898, 'NV'],
  [900, 961, 'CA'],
  [967, 968, 'HI'],
  [970, 979, 'OR'],
  [980, 994, 'WA'],
  [995, 999, 'AK']
];

export function stateFromZip(zip) {
  const cleaned = String(zip || '').replace(/\D/g, '');
  if (cleaned.length < 5) return null;
  const prefix = parseInt(cleaned.slice(0, 3), 10);
  for (const [min, max, st] of ZIP_RANGES) {
    if (prefix >= min && prefix <= max) return st;
  }
  return null;
}

export function buildFallbackRepresentatives({ state, district, zip }) {
  const st = state || stateFromZip(zip) || 'US';
  const distLabel = district ? `${st}-${district}` : `ZIP ${zip || st}`;

  const houseRep = {
    id: `house-${st}-${district || 'zip'}`,
    chamber: 'House',
    role: 'U.S. House Representative',
    name: district ? `Your U.S. Representative (${st}-${district})` : `Your U.S. Representative (${st})`,
    party: 'District Office',
    district: distLabel,
    state: st,
    phone: '(202) 225-3121',
    contactUrl: `https://www.house.gov/representatives/find-your-representative?zip=${encodeURIComponent(zip || '')}`,
    note: 'Connect a free CONGRESS_API_KEY in .env to auto-fill your exact House member name & direct web form.'
  };

  const knownSenators = STATE_SENATORS[st];
  const senators = knownSenators
    ? knownSenators.map((s, i) => ({
        id: `senate-${st}-${i + 1}`,
        chamber: 'Senate',
        role: 'U.S. Senator',
        name: s.name,
        party: s.party,
        district: `${st} (Statewide)`,
        state: st,
        phone: s.phone,
        contactUrl: s.contactUrl
      }))
    : [
        {
          id: `senate-${st}-1`,
          chamber: 'Senate',
          role: 'U.S. Senator',
          name: `U.S. Senator — ${st} (Seat 1)`,
          party: 'Statewide',
          district: `${st} (Statewide)`,
          state: st,
          phone: '(202) 224-3121',
          contactUrl: 'https://www.senate.gov/senators/senators-contact.htm'
        },
        {
          id: `senate-${st}-2`,
          chamber: 'Senate',
          role: 'U.S. Senator',
          name: `U.S. Senator — ${st} (Seat 2)`,
          party: 'Statewide',
          district: `${st} (Statewide)`,
          state: st,
          phone: '(202) 224-3121',
          contactUrl: 'https://www.senate.gov/senators/senators-contact.htm'
        }
      ];

  return {
    state: st,
    district: district || null,
    zip: zip || null,
    representatives: [houseRep, ...senators]
  };
}
