export const COURSES = [
  {
    id: 'war-powers-defense',
    title: 'War Powers, Defense Budgets & Authorization of Force',
    topic: 'War & Foreign Policy',
    duration: '8 min read',
    contentNotice: 'Includes primary-source discussions of armed conflict, defense spending, and military operations.',
    summary:
      'How Congress exercises (or delegates) its constitutional power to declare war, fund the Department of Defense through the annual NDAA, and oversee overseas military deployments.',
    keyFacts: [
      'Article I, Section 8 of the U.S. Constitution grants Congress the sole power to declare war and raise and support armies.',
      'The National Defense Authorization Act (NDAA) has been enacted every year for over 60 consecutive years to set defense policy and authorize funding levels.',
      'Under the War Powers Resolution of 1973, the President must notify Congress within 48 hours of introducing armed forces into hostilities and withdraw them after 60 days without congressional authorization.'
    ],
    modules: [
      {
        heading: '1. Authorization vs. Appropriations',
        body: 'Congress controls defense through two distinct annual bills: the NDAA (which authorizes policies, troop levels, and weapons programs) and the Defense Appropriations Act (which actually provides the money). Understanding both explains why a policy amendment in the NDAA can reshape operations even before funds are spent.'
      },
      {
        heading: '2. AUMFs and Modern Oversight',
        body: 'Congress has not issued a formal declaration of war since World War II. Instead, recent military actions have relied on Authorizations for Use of Military Force (AUMFs), such as the 2001 and 2002 AUMFs. Lawmakers periodically debate repealing or replacing older AUMFs to restore regular congressional oversight.'
      },
      {
        heading: '3. Reading a Defense Bill',
        body: 'When reviewing a defense bill, focus on Title I (Procurement), Title IV (Military Personnel), Title X (General Provisions), and Title XII (Matters Relating to Foreign Nations). Official Congressional Budget Office (CBO) cost estimates show the 10-year fiscal impact.'
      }
    ],
    primarySources: [
      {
        label: 'U.S. Constitution — Article I, Section 8 (Congress.gov)',
        url: 'https://constitution.congress.gov/browse/article-1/section-8/'
      },
      {
        label: 'War Powers Resolution of 1973 (GovInfo)',
        url: 'https://www.govinfo.gov/content/pkg/STATUTE-87/pdf/STATUTE-87-Pg555.pdf'
      },
      {
        label: 'Congressional Budget Office — Defense Budget Analyses',
        url: 'https://www.cbo.gov/topics/defense-and-national-security'
      }
    ]
  },
  {
    id: 'drug-policy-public-health',
    title: 'Federal Drug Scheduling, Enforcement & Public Health',
    topic: 'Drugs & Public Health',
    duration: '7 min read',
    contentNotice: 'Covers primary-source data on controlled substances, overdose mortality, and federal criminal statutes.',
    summary:
      'How the Controlled Substances Act classifies drugs into Schedules I–V, how Congress sets federal sentencing and enforcement funding, and how public health interventions are authorized.',
    keyFacts: [
      'The Controlled Substances Act (1970) establishes five schedules based on accepted medical use, potential for abuse, and risk of dependence.',
      'Substances can be rescheduled either through an Act of Congress or through administrative rulemaking led by the DEA and HHS/FDA.',
      'Federal overdose response legislation spans both supply-side enforcement (CBP, DEA) and demand-side public health grants (SAMHSA, CDC).'
    ],
    modules: [
      {
        heading: '1. How Scheduling Works',
        body: 'Schedule I substances are legally defined as having no currently accepted medical use and a high potential for abuse. Schedules II through V allow medical prescribing with decreasing tiers of regulatory controls. Temporary class-wide scheduling orders have been used by Congress for synthetic analogues such as fentanyl-related substances.'
      },
      {
        heading: '2. Enforcement vs. Harm Reduction Funding',
        body: 'Congressional bills on controlled substances often pair criminal penalties with public health provisions—such as expanding access to naloxone, medication-assisted treatment (MAT), and state crisis response grants. Reading the bill sections side-by-side clarifies how resources are allocated.'
      },
      {
        heading: '3. Federal vs. State Authority',
        body: 'Even when states legalize or decriminalize a substance under state law, federal scheduling continues to govern interstate commerce, banking access, federal employment, and federal taxation (such as IRS Section 280E).'
      }
    ],
    primarySources: [
      {
        label: 'Controlled Substances Act — 21 U.S.C. Chapter 13 (GovInfo)',
        url: 'https://www.govinfo.gov/app/details/USCODE-2023-title21/USCODE-2023-title21-chap13'
      },
      {
        label: 'CDC National Center for Health Statistics — Drug Overdose Data',
        url: 'https://www.cdc.gov/nchs/nvss/vsrr/drug-overdose-data.htm'
      },
      {
        label: 'DEA Drug Scheduling Overview',
        url: 'https://www.dea.gov/drug-information/drug-scheduling'
      }
    ]
  },
  {
    id: 'reproductive-bodily-autonomy',
    title: 'Healthcare Access, Bodily Autonomy & Federal Standards',
    topic: 'Health & Civil Rights',
    duration: '6 min read',
    contentNotice: 'Discusses federal medical regulations, reproductive healthcare statutes, and constitutional law.',
    summary:
      'A primary-source primer on how federal statutes, FDA drug approvals, Medicaid rules, and federal emergency care laws (EMTALA) interact with state healthcare regulations.',
    keyFacts: [
      'The Emergency Medical Treatment and Labor Act (EMTALA) requires Medicare-participating hospitals to stabilize patients with emergency medical conditions regardless of ability to pay.',
      'The FDA regulates prescription medications nationwide under the Federal Food, Drug, and Cosmetic Act, including REMS safety programs.',
      'Congress regularly votes on appropriations riders (such as the Hyde Amendment) that restrict how federal dollars may be spent.'
    ],
    modules: [
      {
        heading: '1. Federal Floors vs. State Laws',
        body: 'In U.S. healthcare law, Congress can set nationwide statutory standards through its Commerce Clause and Spending Clause powers, or leave policy decisions to individual states. Bills in this area often hinge on whether federal law preempts conflicting state rules.'
      },
      {
        heading: '2. Appropriations Riders',
        body: 'Major policy rules frequently appear not in standalone bills, but as short funding riders inside annual Labor-HHS-Education appropriations bills. Checking the "General Provisions" title of spending bills reveals what agencies are permitted or prohibited from funding.'
      },
      {
        heading: '3. Privacy & Medical Records (HIPAA)',
        body: 'Federal medical privacy protections under HIPAA govern how covered healthcare providers and insurers handle patient records, including disclosures to law enforcement or across state lines.'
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
    title: 'Digital Privacy, Data Brokers & Government Surveillance',
    topic: 'Technology & Privacy',
    duration: '6 min read',
    contentNotice: null,
    summary:
      'How Congress regulates commercial data collection, youth online safety, and federal intelligence authorities like Section 702 of FISA.',
    keyFacts: [
      'The U.S. currently has no single comprehensive federal consumer data privacy law; instead, rules are sectoral (HIPAA for health, GLBA for finance, COPPA for children under 13).',
      'Section 702 of the Foreign Intelligence Surveillance Act (FISA) authorizes targeted collection of foreign intelligence from U.S. electronic service providers and periodically requires congressional reauthorization.',
      'Key legislative debates center on private right of action, federal preemption of state privacy laws, and warrant requirements for U.S. person queries.'
    ],
    modules: [
      {
        heading: '1. Commercial Data Minimization',
        body: 'Modern privacy bills focus on "data minimization"—limiting companies to collecting only the data strictly necessary to provide a requested service—rather than relying solely on lengthy opt-out privacy policies.'
      },
      {
        heading: '2. Preemption & Enforcement',
        body: 'Two clauses determine how much teeth a federal privacy bill has: whether it overrides stronger state laws (preemption) and whether individuals can sue violators directly (private right of action) or must rely on FTC and state Attorney General enforcement.'
      },
      {
        heading: '3. Warrant Protections & FISA',
        body: 'When national security statutes come up for renewal, lawmakers debate whether federal agencies should obtain a probable-cause warrant before searching foreign-collected databases for communications involving U.S. citizens.'
      }
    ],
    primarySources: [
      {
        label: 'FTC — Children’s Online Privacy Protection Rule (COPPA)',
        url: 'https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa'
      },
      {
        label: 'Congressional Research Service — Data Protection & Privacy Law',
        url: 'https://crsreports.congress.gov/'
      }
    ]
  },
  {
    id: 'federal-budget-appropriations',
    title: 'The Federal Budget, Appropriations & Continuing Resolutions',
    topic: 'Economy & Budget',
    duration: '5 min read',
    contentNotice: null,
    summary:
      'How Congress funds the federal government through 12 annual appropriations bills, why continuing resolutions happen, and how to read a CBO score.',
    keyFacts: [
      'The federal fiscal year runs from October 1 through September 30.',
      'Discretionary spending is divided into 12 annual appropriations bills; mandatory spending (Social Security, Medicare) runs automatically under permanent law unless Congress amends it.',
      'A Continuing Resolution (CR) temporarily extends prior-year funding levels to prevent a federal government shutdown.'
    ],
    modules: [
      {
        heading: '1. Mandatory vs. Discretionary Spending',
        body: 'Roughly two-thirds of the federal budget is mandatory spending plus net interest on the national debt. Annual appropriations votes primarily control the remaining discretionary portion—covering defense, veterans’ care, transportation, NIH research, and federal courts.'
      },
      {
        heading: '2. Reading a CBO Cost Estimate',
        body: 'Before a major bill reaches the floor, the non-partisan Congressional Budget Office estimates its 10-year impact on federal deficits. Look at both "direct spending" and "revenues" to see the net projected effect.'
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
