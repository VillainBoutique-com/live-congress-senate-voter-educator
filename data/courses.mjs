// Concise, non-partisan civic education guides explaining the legislative background
// behind each upcoming House & Senate vote.

export const COURSES = [
  {
    id: 'war-powers-defense',
    title: 'How Defense Authorization & Oversight Bills Work',
    topic: 'National Defense',
    duration: '6 min read',
    summary:
      'How Congress exercises its Article I power to fund the Department of Defense through the annual NDAA, oversee deployments, and audit defense spending.',
    keyFacts: [
      'Article I, Section 8 of the U.S. Constitution grants Congress the power to declare war and raise and support armies.',
      'The National Defense Authorization Act (NDAA) sets defense policy and funding ceilings each year, while a separate Defense Appropriations bill provides the actual funds.',
      'Congressional Budget Office (CBO) cost estimates project the 10-year fiscal impact before final floor votes.'
    ],
    modules: [
      {
        heading: '1. Authorization vs. Appropriations',
        body: 'Congress oversees defense through two annual bills: the NDAA (policy, troop levels, procurement ceilings) and the Defense Appropriations Act (actual spending authority). Floor amendments in the NDAA often set oversight and reporting rules.'
      },
      {
        heading: '2. Oversight & Reporting',
        body: 'Lawmakers use statutory reporting requirements and sunset clauses to maintain oversight of overseas deployments, partner-force operations, and Pentagon financial audits.'
      },
      {
        heading: '3. Reading a Defense Bill',
        body: 'Focus on Title I (Procurement), Title IV (Military Personnel), Title X (General Provisions), and Title XII (Foreign Nations) alongside the official CBO score.'
      }
    ],
    primarySources: [
      {
        label: 'U.S. Constitution — Article I, Section 8 (Congress.gov)',
        url: 'https://constitution.congress.gov/browse/article-1/section-8/'
      },
      {
        label: 'Congressional Budget Office — Defense Budget Analyses',
        url: 'https://www.cbo.gov/topics/defense-and-national-security'
      }
    ]
  },
  {
    id: 'drug-policy-public-health',
    title: 'Federal Controlled Substances & Public Health Legislation',
    topic: 'Public Health',
    duration: '6 min read',
    summary:
      'How the Controlled Substances Act classifies substances into Schedules I–V, how Congress pairs enforcement with treatment grants, and how federal rules interact with state laws.',
    keyFacts: [
      'The Controlled Substances Act establishes five schedules based on accepted medical use, abuse potential, and dependence risk.',
      'Substances can be scheduled or rescheduled either by an Act of Congress or through DEA and HHS/FDA rulemaking.',
      'Federal public health bills often combine enforcement authorities with SAMHSA and CDC state grant authorizations.'
    ],
    modules: [
      {
        heading: '1. Statutory vs. Administrative Scheduling',
        body: 'Congress can permanently place classes of synthetic substances into a schedule by statute, or delegate scheduling decisions to federal health and enforcement agencies.'
      },
      {
        heading: '2. Research & Treatment Provisions',
        body: 'Bills in this area frequently include provisions for medical research registration, overdose-reversal access, and state public health grants alongside criminal provisions.'
      }
    ],
    primarySources: [
      {
        label: 'Controlled Substances Act — 21 U.S.C. Chapter 13 (GovInfo)',
        url: 'https://www.govinfo.gov/app/details/USCODE-2023-title21/USCODE-2023-title21-chap13'
      },
      {
        label: 'CDC National Center for Health Statistics — Public Health Data',
        url: 'https://www.cdc.gov/nchs/nvss/vsrr/drug-overdose-data.htm'
      }
    ]
  },
  {
    id: 'reproductive-bodily-autonomy',
    title: 'Federal Healthcare Standards, FDA Authority & State Law',
    topic: 'Healthcare Policy',
    duration: '5 min read',
    summary:
      'How federal statutes, FDA drug approvals, HIPAA privacy rules, and hospital emergency care laws (EMTALA) interact with state healthcare regulations.',
    keyFacts: [
      'EMTALA requires Medicare-participating hospitals to stabilize patients with emergency medical conditions.',
      'The FDA regulates prescription drugs nationwide under the Federal Food, Drug, and Cosmetic Act.',
      'Healthcare votes frequently hinge on federal preemption—whether a national statutory standard overrides differing state rules.'
    ],
    modules: [
      {
        heading: '1. Federal Floors vs. State Authority',
        body: 'Congress can establish nationwide statutory standards through its Commerce Clause and Spending Clause powers, or leave policy standards to individual states.'
      },
      {
        heading: '2. Medical Privacy (HIPAA)',
        body: 'Federal medical privacy rules under HIPAA govern how covered healthcare providers and insurers protect and disclose patient records.'
      }
    ],
    primarySources: [
      {
        label: 'EMTALA Statute — 42 U.S.C. § 1395dd (GovInfo)',
        url: 'https://www.govinfo.gov/content/pkg/USCODE-2023-title42/pdf/USCODE-2023-title42-chap7-subchapXVIII-partE-sec1395dd.pdf'
      },
      {
        label: 'HHS Summary of the HIPAA Privacy Rule',
        url: 'https://www.hhs.gov/hipaa/for-professionals/privacy/laws-regulations/index.html'
      }
    ]
  },
  {
    id: 'digital-privacy-surveillance',
    title: 'Digital Privacy, Data Brokers & Federal Warrant Rules',
    topic: 'Technology & Privacy',
    duration: '5 min read',
    summary:
      'How Congress regulates commercial data collection, data brokers, and government access to personal electronic records.',
    keyFacts: [
      'Federal consumer privacy law is currently sectoral (HIPAA for health, GLBA for finance, COPPA for children under 13) rather than one comprehensive statute.',
      'Key legislative debates focus on data minimization, federal preemption of state privacy laws, and warrant requirements for purchasing data from commercial brokers.'
    ],
    modules: [
      {
        heading: '1. Data Minimization & Deletion Rights',
        body: 'Modern privacy bills focus on limiting data collection to what is strictly necessary to deliver a service and giving consumers a centralized way to delete broker-held data.'
      },
      {
        heading: '2. Enforcement & Warrant Standards',
        body: 'Check who enforces a bill (FTC, state Attorneys General, or individual lawsuits) and whether government agencies need a court warrant to obtain third-party location or browsing records.'
      }
    ],
    primarySources: [
      {
        label: 'FTC — Consumer Privacy & Data Security',
        url: 'https://www.ftc.gov/business-guidance/privacy-security'
      },
      {
        label: 'Congressional Research Service Reports',
        url: 'https://crsreports.congress.gov/'
      }
    ]
  },
  {
    id: 'federal-budget-appropriations',
    title: 'Federal Appropriations, Continuing Resolutions & CBO Scores',
    topic: 'Economy & Budget',
    duration: '5 min read',
    summary:
      'How Congress funds federal agencies through 12 annual appropriations bills, why continuing resolutions occur, and how to read a CBO cost estimate.',
    keyFacts: [
      'The federal fiscal year runs from October 1 through September 30.',
      'Discretionary spending is set by 12 annual appropriations bills; mandatory programs (Social Security, Medicare) run under permanent law.',
      'A Continuing Resolution (CR) temporarily extends funding levels to keep federal agencies operating while full-year bills are negotiated.'
    ],
    modules: [
      {
        heading: '1. Mandatory vs. Discretionary Spending',
        body: 'Annual appropriations votes control discretionary spending—defense, veterans’ care, transportation, scientific research, and federal courts.'
      },
      {
        heading: '2. Reading a CBO Score',
        body: 'The non-partisan Congressional Budget Office estimates each major bill’s 10-year impact on spending, revenues, and the federal deficit.'
      }
    ],
    primarySources: [
      {
        label: 'Congressional Budget Office (CBO) — Budget & Economic Outlook',
        url: 'https://www.cbo.gov/topics/budget'
      },
      {
        label: 'USAspending.gov — Official Federal Spending Data',
        url: 'https://www.usaspending.gov/'
      }
    ]
  }
];

export function getCourseById(id) {
  return COURSES.find((c) => c.id === id) || null;
}
