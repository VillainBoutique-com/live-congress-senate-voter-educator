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
    currentLaw:
      'Under existing federal law, class-wide Schedule I placement for fentanyl-related analogues has relied on temporary extensions by Congress that periodically expire unless renewed.',
    argumentsFor: [
      'Law enforcement and sponsors argue permanent scheduling prevents illicit manufacturers from tweaking chemical formulas to evade federal prosecution.',
      'Medical researchers support the streamlined DEA registration provisions to speed up studies on overdose treatments and antidotes.',
      'Public health advocates back the reauthorized SAMHSA grants for naloxone distribution and community treatment.'
    ],
    argumentsAgainst: [
      'Criminal justice reform groups and opposing lawmakers argue permanent class-wide scheduling triggers strict mandatory minimum sentences even for minor or non-violent offenses.',
      'Some scientists warn that blanket Schedule I placement could inadvertently restrict future medicinal analogues before they are studied.',
      'Critics contend federal funding should prioritize addiction treatment and harm reduction over expanded criminal penalties.'
    ],
    fourWayArguments: {
      repYes: [
        'Closes legal loopholes that allow traffickers to alter chemical formulas to evade federal prosecution.',
        'Gives Border Patrol, DEA, and prosecutors permanent enforcement certainty instead of temporary extensions.'
      ],
      repNo: [
        'Libertarian-leaning Republicans oppose expanding federal mandatory minimum sentences and federal criminal statutes over state-level enforcement.',
        'Some fiscal conservatives question authorizing $180M in new federal grant spending without offsetting cuts.'
      ],
      demYes: [
        'Pairs permanent scheduling with streamlined medical research registration and reauthorized SAMHSA naloxone & treatment grants.',
        'Responds directly to overdose deaths affecting both rural and urban communities across their states.'
      ],
      demNo: [
        'Argue blanket Schedule I mandatory minimums risk repeating harsh sentencing disparities for low-level, non-violent offenses.',
        'Want stronger statutory carve-outs for public health testing and future medicinal analogues.'
      ]
    },
    keyProvisions: [
      'Makes class-wide Schedule I placement for fentanyl-related substances permanent under 21 U.S.C. § 812.',
      'Creates a streamlined DEA registration process for academic and medical researchers studying Schedule I compounds.',
      'Reauthorizes SAMHSA state grants for opioid overdose reversal medications and evidence-based treatment.',
      'Directs HHS and the Attorney General to publish annual impact data on prosecutions and overdose mortality.'
    ],
    fiscalImpact: 'CBO estimates $180M in discretionary grant authorizations over 5 years; minimal net mandatory impact.',
    newsQuery: '"HALT Fentanyl" OR "fentanyl" Senate bill vote',
    mediaCoverage: {
      articleCount: 46,
      broadcastMentions: 14,
      whyInTheNews:
        'Broadcast networks and national newspapers have focused on the bipartisan push to make synthetic fentanyl scheduling permanent, alongside debate over mandatory minimum sentencing versus public health treatment funding.',
      outlets: [
        { name: 'AP News', type: 'Print/Wire', headline: 'Senate advances permanent fentanyl scheduling bill amid debate over sentencing and treatment', url: 'https://apnews.com/search?q=HALT+Fentanyl+Act' },
        { name: 'PBS NewsHour', type: 'Broadcast', headline: 'Floor Watch: How Congress is weighing enforcement and overdose prevention in S. 1141', url: 'https://www.pbs.org/newshour/search-results?q=fentanyl+bill+congress' },
        { name: 'NPR', type: 'Broadcast', headline: 'Lawmakers debate permanent Schedule I status for fentanyl-related substances', url: 'https://www.npr.org/search/?query=HALT%20Fentanyl%20Act' }
      ]
    },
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
    currentLaw:
      'Congress authorizes defense policy annually through the NDAA; prior-year authorization expires at the end of the fiscal year, while older 2001 and 2002 AUMFs remain on the books.',
    argumentsFor: [
      'Supporters emphasize military pay raises, housing support for service members, and modernization to maintain deterrence.',
      'Bipartisan oversight advocates highlight new public reporting on overseas deployments and Pentagon audit milestones.',
      'Committee leaders note the NDAA has been enacted every year for over 60 years to provide stable defense planning.'
    ],
    argumentsAgainst: [
      'Fiscal hawks and peace-advocacy critics argue the ~$895B authorization is unsustainably high while the Department of Defense has yet to pass a full clean audit.',
      'Some lawmakers oppose specific social or foreign-policy riders attached to the must-pass defense bill.',
      'Critics of existing AUMFs argue the bill should fully repeal outdated war authorizations rather than only studying them.'
    ],
    fourWayArguments: {
      repYes: [
        'Delivers a 4.5% military pay raise, modernizes defense capabilities, and protects defense-industrial jobs in their states.',
        'Adds Pentagon financial audit milestones and quarterly deployment reporting to strengthen congressional oversight.'
      ],
      repNo: [
        'Budget hawks argue ~$895B adds to the national debt while the Pentagon still has not passed a clean audit.',
        'Non-interventionist Republicans oppose continuing overseas deployments without formally repealing outdated AUMFs.'
      ],
      demYes: [
        'Supports service members’ pay and housing allowances while preserving over 60 years of bipartisan defense stability.',
        'Backs bipartisan oversight amendments requiring public reporting on overseas operations.'
      ],
      demNo: [
        'Progressive Democrats argue the ~$895B defense ceiling crowds out domestic healthcare, housing, and education priorities.',
        'Object to conservative policy riders attached to the must-pass authorization package.'
      ]
    },
    keyProvisions: [
      'Authorizes FY defense policy ceilings across personnel, operations, procurement, and R&D.',
      'Establishes a 4.5% baseline military pay adjustment and housing allowance updates.',
      'Requires quarterly unclassified reports to Congress on overseas combat deployments and partner-force operations.',
      'Directs the Pentagon Comptroller to complete independent financial audit milestones.'
    ],
    fiscalImpact: 'Authorizes ~$895B in discretionary national defense programs (subject to separate appropriations).',
    newsQuery: '"NDAA" OR "National Defense Authorization Act" House vote',
    mediaCoverage: {
      articleCount: 68,
      broadcastMentions: 22,
      whyInTheNews:
        'Major evening news broadcasts and national outlets have highlighted the nearly $900B defense package, military pay raises, and contested floor amendments over overseas deployments and defense spending oversight.',
      outlets: [
        { name: 'Reuters', type: 'Print/Wire', headline: 'U.S. House set for floor vote on annual $895 billion defense authorization bill', url: 'https://www.reuters.com/site-search/?query=National+Defense+Authorization+Act' },
        { name: 'CBS News', type: 'Broadcast', headline: 'Inside the key amendments shaping this year’s National Defense Authorization Act vote', url: 'https://www.cbsnews.com/search/?q=National+Defense+Authorization+Act' },
        { name: 'ABC News', type: 'Broadcast', headline: 'House prepares roll-call vote on military pay, procurement, and oversight measures', url: 'https://abcnews.go.com/search?searchtext=National+Defense+Authorization+Act' }
      ]
    },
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
    currentLaw:
      'The U.S. has no single nationwide consumer data privacy law; instead, protections are a patchwork of state laws (such as California’s CCPA) and narrow federal rules like HIPAA and COPPA.',
    argumentsFor: [
      'Supporters argue every American deserves baseline data minimization, opt-out rights, and a national "Delete My Data" registry regardless of which state they live in.',
      'Small and mid-sized businesses favor one uniform federal standard over complying with dozens of conflicting state privacy statutes.',
      'Child-safety advocates back stricter protections for minors’ geolocation, biometric, and health data.'
    ],
    argumentsAgainst: [
      'Several state attorneys general and consumer groups argue federal preemption would weaken stronger existing state laws in states like California and Illinois.',
      'Business groups warn that allowing private individual lawsuits could trigger costly class-action litigation against smaller firms.',
      'Some privacy advocates argue the bill’s enforcement funding for the FTC is too small to police major data brokers effectively.'
    ],
    fourWayArguments: {
      repYes: [
        'Replaces a confusing patchwork of state privacy rules with one uniform national standard for American businesses.',
        'Reins in Big Tech data brokers and adds strict opt-in protections for children’s data.'
      ],
      repNo: [
        'Warn that allowing private individual lawsuits could flood small and mid-sized businesses with costly class-action litigation.',
        'Oppose expanding FTC regulatory bureaucracy with a new $420M privacy bureau.'
      ],
      demYes: [
        'Establishes strict nationwide data minimization and a national "Delete My Data" broker registry for all 50 states.',
        'Gives consumers enforceable rights to opt out of targeted tracking and algorithmic profiling.'
      ],
      demNo: [
        'Lawmakers from states with strong privacy laws (like CA and IL) oppose federal preemption that could weaken state protections.',
        'Argue the bill needs stronger enforcement authority and broader individual legal remedies.'
      ]
    },
    keyProvisions: [
      'Creates a strict data minimization rule prohibiting collection or transfer of sensitive data without affirmative opt-in consent.',
      'Requires the FTC to maintain a national "Delete My Data" registry covering registered data brokers.',
      'Grants consumers the right to opt out of targeted advertising and certain automated algorithmic decisions.',
      'Includes heightened protections for minors’ geolocation, biometric, and health data.'
    ],
    fiscalImpact: 'Establishes a new FTC Bureau of Privacy; estimated $420M over 5 years, partially offset by civil penalties.',
    newsQuery: '"American Privacy Rights Act" Congress vote',
    mediaCoverage: {
      articleCount: 52,
      broadcastMentions: 16,
      whyInTheNews:
        'Mainstream tech and evening business broadcasts have closely tracked the rare bipartisan effort to pass a national data privacy law, focusing on whether it should override stricter state privacy laws and allow individual lawsuits.',
      outlets: [
        { name: 'Wall Street Journal', type: 'Print/Wire', headline: 'Tech platforms and lawmakers clash over federal preemption in data privacy bill', url: 'https://www.wsj.com/search?query=American+Privacy+Rights+Act' },
        { name: 'NBC News', type: 'Broadcast', headline: 'What the proposed national privacy bill would mean for data brokers and consumers', url: 'https://www.nbcnews.com/search/?q=American+Privacy+Rights+Act' },
        { name: 'AP News', type: 'Print/Wire', headline: 'Congress weighs sweeping consumer data minimization and deletion rules', url: 'https://apnews.com/search?q=American+Privacy+Rights+Act' }
      ]
    },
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
    currentLaw:
      'Contraception access currently relies on Supreme Court precedent (Griswold v. Connecticut) and state laws rather than an explicit federal statute, while EMTALA governs emergency hospital stabilization.',
    argumentsFor: [
      'Supporters argue codifying contraception access in federal statute guarantees uniform nationwide access regardless of future court rulings or state-level restrictions.',
      'Healthcare provider associations say the bill gives doctors and pharmacists legal clarity when prescribing FDA-approved methods.',
      'Privacy advocates highlight reaffirmed HIPAA protections for patient medical records.'
    ],
    argumentsAgainst: [
      'Opponents argue contraception is already legal in every state and contend the bill is an unnecessary federal mandate over state healthcare regulation.',
      'Religious-liberty groups express concern that the bill does not include broad enough conscience exemptions for religious hospitals or employers.',
      'Some lawmakers disagree with the bill’s definitions and scope regarding emergency contraceptives and federal enforcement.'
    ],
    fourWayArguments: {
      repYes: [
        'Moderate Republicans support guaranteeing access to FDA-approved birth control and providing clear legal certainty for patients and doctors.',
        'Note broad public support among voters across their states for protecting contraception access.'
      ],
      repNo: [
        'Argue contraception is already legal in all 50 states and say the bill lacks sufficient religious-conscience protections for hospitals and employers.',
        'Oppose federal preemption over state healthcare standards and object to the bill’s broad statutory definitions.'
      ],
      demYes: [
        'Codifies a federal statutory right to FDA-approved contraception so access does not depend solely on court precedent.',
        'Protects healthcare providers and reaffirms HIPAA privacy for reproductive medical records.'
      ],
      demNo: [
        'Most Democrats support the measure, though a small number of lawmakers occasionally push for narrower bipartisan compromise language to secure 60 Senate votes.'
      ]
    },
    keyProvisions: [
      'Establishes a statutory right to access FDA-approved contraception without undue state or local restrictions.',
      'Protects healthcare providers who prescribe or provide contraceptive services and evidence-based information.',
      'Clarifies federal enforcement authority for the Department of Justice and private civil remedies.',
      'Reaffirms existing HIPAA privacy protections for reproductive healthcare records.'
    ],
    fiscalImpact: 'CBO estimates no significant direct federal spending impact.',
    newsQuery: '"Right to Contraception" Senate vote',
    mediaCoverage: {
      articleCount: 41,
      broadcastMentions: 15,
      whyInTheNews:
        'National television and print outlets have covered the Senate floor test vote extensively, citing supporters who seek federal statutory protections and opponents who argue contraception access is already protected and object to federal mandates.',
      outlets: [
        { name: 'NPR', type: 'Broadcast', headline: 'Senate schedules floor vote on federal contraception access legislation', url: 'https://www.npr.org/search/?query=Right%20to%20Contraception%20Act' },
        { name: 'Fox News', type: 'Broadcast', headline: 'Senators spar ahead of floor vote on federal contraception bill', url: 'https://www.foxnews.com/search-results/search?q=Right+to+Contraception+Act' },
        { name: 'AP News', type: 'Print/Wire', headline: 'What is in the Senate’s Right to Contraception bill ahead of floor consideration', url: 'https://apnews.com/search?q=Right+to+Contraception+Act' }
      ]
    },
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
    currentLaw:
      'Federal discretionary agencies operate under temporary funding authority that expires at the end of the current funding period unless Congress passes full-year appropriations or a continuing resolution.',
    argumentsFor: [
      'Supporters emphasize preventing a disruptive government shutdown that would furlough federal workers and delay veterans’ and disaster services.',
      'Transparency advocates back the new 30-day public grant/contract reporting and 72-hour text review rule.',
      'Healthcare providers support extending expiring rural hospital and community health center authorizations.'
    ],
    argumentsAgainst: [
      'Fiscal conservatives argue continuing prior-year baseline spending (~$1.66T) locks in high deficits without meaningful spending reductions.',
      'Appropriations reformers contend short-term funding bills prevent agencies from planning effectively and bypass regular-order debate on all 12 individual spending bills.',
      'Some lawmakers argue emergency supplemental spending should be offset by cuts elsewhere in the budget.'
    ],
    fourWayArguments: {
      repYes: [
        'Prevents a government shutdown while adding a 72-hour public text-review rule and 30-day USAspending.gov transparency reporting.',
        'Protects rural hospitals, veterans’ services, and disaster relief accounts in their districts.'
      ],
      repNo: [
        'Fiscal conservatives refuse to vote for continuing ~$1.66T baseline spending without concrete spending cuts.',
        'Demand passing all 12 individual appropriations bills separately rather than using continuing resolutions.'
      ],
      demYes: [
        'Keeps federal agencies open, avoids furloughing federal workers, and extends community health center funding.',
        'Supports bipartisan spending transparency and predictable agency operations.'
      ],
      demNo: [
        'Argue flat baseline funding fails to keep pace with inflation for nutrition, housing, and public health programs.',
        'Oppose emergency spending caps or policy restrictions negotiated into the package.'
      ]
    },
    keyProvisions: [
      'Maintains continuity of operations for federal agencies, veterans’ benefits, and disaster relief accounts.',
      'Extends expiring community health center and rural hospital reimbursement authorizations.',
      'Requires public itemized reporting of emergency supplemental outlays on USAspending.gov.',
      'Includes a 72-hour public text-review window rule before final conference votes.'
    ],
    fiscalImpact: 'Continues annualized discretionary funding at ~$1.66T baseline levels.',
    newsQuery: 'Congress government funding appropriations vote',
    mediaCoverage: {
      articleCount: 59,
      broadcastMentions: 25,
      whyInTheNews:
        'Government funding deadlines consistently dominate evening network broadcasts and Capitol Hill coverage due to the immediate impact on federal agencies, veterans’ services, and potential shutdown risks.',
      outlets: [
        { name: 'PBS NewsHour', type: 'Broadcast', headline: 'Lawmakers race funding deadline with new appropriations and transparency package', url: 'https://www.pbs.org/newshour/search-results?q=congress+appropriations+funding+bill' },
        { name: 'Reuters', type: 'Print/Wire', headline: 'House Rules Committee sets stage for federal funding vote ahead of deadline', url: 'https://www.reuters.com/site-search/?query=Congress+funding+bill' },
        { name: 'CBS News', type: 'Broadcast', headline: 'What’s inside the federal spending bill Congress is voting on this week', url: 'https://www.cbsnews.com/search/?q=Congress+spending+bill' }
      ]
    },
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
    currentLaw:
      'While the Fourth Amendment requires a warrant for many direct government searches, current law allows federal agencies to buy commercially available location and browsing data from third-party data brokers without a warrant.',
    argumentsFor: [
      'Bipartisan civil-liberties supporters argue the government should not be able to buy around the Fourth Amendment by purchasing private data it would otherwise need a warrant to collect.',
      'Privacy researchers note commercial location telemetry can reveal sensitive personal details including medical visits, religious attendance, and political activity.',
      'Legal scholars support barring unlawfully purchased broker data from being used as evidence in federal court.'
    ],
    argumentsAgainst: [
      'Intelligence and law-enforcement officials argue restricting access to commercially available data could slow time-sensitive national security, counterterrorism, and human-trafficking investigations.',
      'Critics contend foreign adversaries can purchase the same commercial datasets while U.S. agencies would face new legal hurdles.',
      'Some lawmakers want narrower definitions to ensure publicly available open-source intelligence (OSINT) is not restricted.'
    ],
    fourWayArguments: {
      repYes: [
        'Constitutional conservatives argue federal agencies must not bypass Fourth Amendment warrant requirements by buying citizens’ data from brokers.',
        'Protects Americans’ private location, church, and political activity records from warrantless federal surveillance.'
      ],
      repNo: [
        'National security hawks warn restricting commercial data access could slow counterterrorism, border, and foreign-threat investigations.',
        'Argue U.S. intelligence shouldn’t be barred from datasets that foreign adversaries can legally buy.'
      ],
      demYes: [
        'Civil-liberties Democrats back closing the commercial data-broker loophole and barring warrantless broker data as court evidence.',
        'Protects vulnerable communities and everyday citizens from unchecked location and browsing tracking.'
      ],
      demNo: [
        'Lawmakers on intelligence and law-enforcement committees want narrower exemptions for human-trafficking, cybercrime, and open-source intelligence (OSINT).'
      ]
    },
    keyProvisions: [
      'Closes the "data broker loophole" by requiring a probable-cause warrant or court order to purchase protected records.',
      'Applies to precise geolocation data, web browsing history, and third-party app telemetry.',
      'Establishes narrow emergency exceptions for imminent threats to life or physical safety.',
      'Prohibits unlawfully purchased data from being used as evidence in federal legal proceedings.'
    ],
    fiscalImpact: 'No significant budgetary impact estimated by CBO.',
    newsQuery: '"Fourth Amendment Is Not For Sale" Congress vote',
    mediaCoverage: {
      articleCount: 28,
      broadcastMentions: 8,
      whyInTheNews:
        'Civil liberties reporters and national outlets have highlighted the bipartisan push to close the commercial data-broker loophole alongside national security agencies’ concerns over investigative timelines.',
      outlets: [
        { name: 'AP News', type: 'Print/Wire', headline: 'Bipartisan Senate bill would bar federal agencies from buying personal data without a warrant', url: 'https://apnews.com/search?q=Fourth+Amendment+Is+Not+For+Sale' },
        { name: 'NPR', type: 'Broadcast', headline: 'Should police and intelligence agencies need a warrant to buy location data?', url: 'https://www.npr.org/search/?query=Fourth%20Amendment%20Is%20Not%20For%20Sale' }
      ]
    },
    officialSources: {
      congressUrl: 'https://www.congress.gov/search?q=%7B%22source%22%3A%22legislation%22%2C%22search%22%3A%22Fourth+Amendment+Is+Not+For+Sale%22%7D',
      fullTextUrl: 'https://www.congress.gov/legislation',
      govInfoPdfUrl: 'https://www.govinfo.gov/app/collection/bills',
      crsNote: 'Companion House bill passed with bipartisan support.'
    },
    relatedCourseIds: ['digital-privacy-surveillance']
  }
];
