// Curated, realistic U.S. House & Senate legislation used as an immediate live-ready
// dataset and seamless fallback when Congress.gov API keys are not configured.
// Vote countdown timestamps are anchored dynamically relative to server startup so
// both an active "Voting Now" roll call and upcoming countdowns are live out of the box.

const BASE_TIME_MS = Date.now();

function minutesFromNow(minutes) {
  return new Date(BASE_TIME_MS + minutes * 60 * 1000).toISOString();
}

function hoursFromNow(hours) {
  return new Date(BASE_TIME_MS + hours * 60 * 60 * 1000).toISOString();
}

export const CURATED_BILLS = [
  {
    id: 's-1141-119',
    billNumber: 'S. 1141',
    chamber: 'Senate',
    congress: 119,
    title: 'HALT Fentanyl & Public Health Overdose Response Act',
    policyArea: 'Health & Controlled Substances',
    topicTag: 'Public Health',
    sponsor: 'Sen. Bill Cassidy (R-LA)',
    status: 'Roll Call Vote In Progress on Senate Floor',
    voteStatus: 'Voting Now',
    voteState: 'voting_now',
    voteMethod: 'alphabetical-roll-call',
    rollCallDurationMinutes: 20,
    // Started 6 minutes ago so the alphabetical roll call is actively in progress right now
    scheduledVoteAt: minutesFromNow(-6),
    voteWindowNote: 'Senate Clerk is calling the alphabetical roll (A–Z) over a ~20-minute floor window.',
    plainEnglishBrief:
      'Permanently places fentanyl-related synthetic analogues into Schedule I of the Controlled Substances Act while streamlining federal research registration for scientists studying Schedule I substances and authorizing expanded community naloxone and treatment grants.',
    keyProvisions: [
      'Makes class-wide Schedule I placement for fentanyl-related substances permanent under 21 U.S.C. § 812.',
      'Creates a streamlined DEA registration process for academic and medical researchers studying Schedule I compounds.',
      'Reauthorizes SAMHSA state grants for opioid overdose reversal medications and evidence-based treatment.',
      'Directs HHS and the Attorney General to publish annual impact data on prosecutions and overdose mortality.'
    ],
    fiscalImpact: 'CBO estimates $180M in discretionary grant authorizations over 5 years; minimal net mandatory impact.',
    officialSources: {
      congressUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22HALT+Fentanyl+Act%22%7D',
      fullTextUrl: 'https://www.congress.gov/legislation',
      govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
      crsNote: 'Includes Judiciary and HELP Committee reports.'
    },
    relatedCourseIds: ['drug-policy-public-health']
  },
  {
    id: 'hr-8070-119',
    billNumber: 'H.R. 8070',
    chamber: 'House',
    congress: 119,
    title: 'National Defense Authorization Act & War Powers Oversight Amendments',
    policyArea: 'Armed Forces and National Security',
    topicTag: 'National Defense',
    sponsor: 'Rep. Mike Rogers (R-AL-3)',
    status: 'Rule Adopted — Floor Debate Wrapping Up',
    voteStatus: 'On Floor Today',
    voteState: 'scheduled',
    voteMethod: 'electronic-15min',
    rollCallDurationMinutes: 15,
    scheduledVoteAt: hoursFromNow(1.75),
    voteWindowNote: 'House 15-minute electronic vote series begins immediately after final 10-minute closing remarks.',
    plainEnglishBrief:
      'Authorizes annual Department of Defense funding levels, military pay adjustments, equipment procurement, and overseas security operations. Includes bipartisan floor amendments requiring public reporting on overseas troop deployments and a review of existing Authorizations for Use of Military Force (AUMFs).',
    keyProvisions: [
      'Authorizes FY defense policy ceilings across personnel, operations, procurement, and R&D.',
      'Establishes a 4.5% baseline military pay adjustment and housing allowance updates.',
      'Requires quarterly unclassified reports to Congress on overseas combat deployments and partner-force operations.',
      'Directs the Pentagon Comptroller to complete independent financial audit milestones.'
    ],
    fiscalImpact: 'Authorizes ~$895B in discretionary national defense programs (subject to separate appropriations).',
    officialSources: {
      congressUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22National+Defense+Authorization+Act%22%7D',
      fullTextUrl: 'https://www.congress.gov/legislation',
      govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
      crsNote: 'Official CRS summary & CBO cost estimate linked via Congress.gov.'
    },
    relatedCourseIds: ['war-powers-defense', 'federal-budget-appropriations']
  },
  {
    id: 'hr-8818-119',
    billNumber: 'H.R. 8818',
    chamber: 'House',
    congress: 119,
    title: 'American Privacy Rights & Data Minimization Act',
    policyArea: 'Science, Technology, Communications',
    topicTag: 'Technology & Privacy',
    sponsor: 'Rep. Cathy McMorris Rodgers (R-WA-5)',
    status: 'Reported by Energy & Commerce Committee',
    voteStatus: 'Scheduled This Week',
    voteState: 'scheduled',
    voteMethod: 'electronic-15min',
    rollCallDurationMinutes: 15,
    scheduledVoteAt: hoursFromNow(26.5),
    voteWindowNote: 'Listed on the House Majority Leader weekly floor schedule (15-min electronic vote).',
    plainEnglishBrief:
      'Establishes a unified national consumer data privacy standard requiring companies to limit personal data collection to what is strictly necessary, giving Americans the right to access, correct, and delete data held by platforms and data brokers.',
    keyProvisions: [
      'Creates a strict data minimization rule prohibiting collection or transfer of sensitive data without affirmative opt-in consent.',
      'Requires the FTC to maintain a national "Delete My Data" registry covering registered data brokers.',
      'Grants consumers the right to opt out of targeted advertising and certain automated algorithmic decisions.',
      'Includes heightened protections for minors’ geolocation, biometric, and health data.'
    ],
    fiscalImpact: 'Establishes a new FTC Bureau of Privacy; estimated $420M over 5 years, partially offset by civil penalties.',
    officialSources: {
      congressUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22American+Privacy+Rights+Act%22%7D',
      fullTextUrl: 'https://www.congress.gov/legislation',
      govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
      crsNote: 'Committee markup text and section-by-section summary available on Congress.gov.'
    },
    relatedCourseIds: ['digital-privacy-surveillance']
  },
  {
    id: 's-4381-119',
    billNumber: 'S. 4381',
    chamber: 'Senate',
    congress: 119,
    title: 'Right to Contraception & Emergency Medical Care Standards Act',
    policyArea: 'Health',
    topicTag: 'Healthcare Policy',
    sponsor: 'Sen. Edward Markey (D-MA)',
    status: 'Placed on Senate Legislative Calendar',
    voteStatus: 'Upcoming Floor Vote',
    voteState: 'scheduled',
    voteMethod: 'alphabetical-roll-call',
    rollCallDurationMinutes: 20,
    scheduledVoteAt: hoursFromNow(48.25),
    voteWindowNote: 'Senate alphabetical roll-call vote (A–Z) noticed on the Senate Legislative Calendar.',
    plainEnglishBrief:
      'Codifies a federal statutory right for individuals to obtain and use FDA-approved contraceptives and for healthcare providers to prescribe them, while reaffirming federal hospital stabilization obligations under EMTALA.',
    keyProvisions: [
      'Establishes a statutory right to access FDA-approved contraception without undue state or local restrictions.',
      'Protects healthcare providers who prescribe or provide contraceptive services and evidence-based information.',
      'Clarifies federal enforcement authority for the Department of Justice and private civil remedies.',
      'Reaffirms existing HIPAA privacy protections for reproductive healthcare records.'
    ],
    fiscalImpact: 'CBO estimates no significant direct federal spending impact.',
    officialSources: {
      congressUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22Right+to+Contraception+Act%22%7D',
      fullTextUrl: 'https://www.congress.gov/legislation',
      govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
      crsNote: 'CRS legal sidebar analyzes Commerce Clause and preemption scope.'
    },
    relatedCourseIds: ['reproductive-bodily-autonomy']
  },
  {
    id: 'hr-9747-119',
    billNumber: 'H.R. 9747',
    chamber: 'House',
    congress: 119,
    title: 'Federal Government Appropriations & Transparency Act',
    policyArea: 'Economics and Public Finance',
    topicTag: 'Economy & Budget',
    sponsor: 'Rep. Tom Cole (R-OK-4)',
    status: 'House Rules Committee Hearing Scheduled',
    voteStatus: 'Upcoming Floor Vote',
    voteState: 'scheduled',
    voteMethod: 'electronic-15min',
    rollCallDurationMinutes: 15,
    scheduledVoteAt: hoursFromNow(72.0),
    voteWindowNote: 'Must clear both chambers prior to current funding expiration deadline.',
    plainEnglishBrief:
      'Extends federal agency funding across discretionary departments to prevent a government shutdown while requiring agencies to publish machine-readable grant and contract obligation reports within 30 days.',
    keyProvisions: [
      'Maintains continuity of operations for federal agencies, veterans’ benefits, and disaster relief accounts.',
      'Extends expiring community health center and rural hospital reimbursement authorizations.',
      'Requires public itemized reporting of emergency supplemental outlays on USAspending.gov.',
      'Includes a 72-hour public text-review window rule before final conference votes.'
    ],
    fiscalImpact: 'Continues annualized discretionary funding at ~$1.66T baseline levels.',
    officialSources: {
      congressUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22Continuing+Appropriations%22%7D',
      fullTextUrl: 'https://www.congress.gov/legislation',
      govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
      crsNote: 'Appropriations Committee explanatory statement linked via Congress.gov.'
    },
    relatedCourseIds: ['federal-budget-appropriations']
  },
  {
    id: 's-3960-119',
    billNumber: 'S. 3960',
    chamber: 'Senate',
    congress: 119,
    title: 'Fourth Amendment Is Not For Sale & Warrant Reform Act',
    policyArea: 'Crime and Law Enforcement',
    topicTag: 'Technology & Privacy',
    sponsor: 'Sen. Ron Wyden (D-OR)',
    status: 'Senate Judiciary Floor Manager Agreement',
    voteStatus: 'Upcoming Floor Vote',
    voteState: 'scheduled',
    voteMethod: 'alphabetical-roll-call',
    rollCallDurationMinutes: 20,
    scheduledVoteAt: hoursFromNow(94.5),
    voteWindowNote: 'Senate alphabetical roll-call vote scheduled following appropriations business.',
    plainEnglishBrief:
      'Prohibits federal law enforcement and intelligence agencies from purchasing Americans’ location, browsing, or personal communications records from commercial data brokers without first obtaining a court warrant.',
    keyProvisions: [
      'Closes the "data broker loophole" by requiring a probable-cause warrant or court order to purchase protected records.',
      'Applies to precise geolocation data, web browsing history, and third-party app telemetry.',
      'Establishes narrow emergency exceptions for imminent threats to life or physical safety.',
      'Prohibits unlawfully purchased data from being used as evidence in federal legal proceedings.'
    ],
    fiscalImpact: 'No significant budgetary impact estimated by CBO.',
    officialSources: {
      congressUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22Fourth+Amendment+Is+Not+For+Sale%22%7D',
      fullTextUrl: 'https://www.congress.gov/legislation',
      govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
      crsNote: 'Companion House bill passed with bipartisan support.'
    },
    relatedCourseIds: ['digital-privacy-surveillance']
  }
];
