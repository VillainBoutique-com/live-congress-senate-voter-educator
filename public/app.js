const state = {
  bills: [],
  courses: [],
  chamber: 'All',
  topic: 'All',
  query: '',
  activeBill: null,
  representativesData: null,
  selectedRepId: null
};

const STORAGE_KEY = 'lcv_voter_location_v1';

// DOM refs
const billsContainer = document.getElementById('billsContainer');
const coursesGrid = document.getElementById('coursesGrid');
const topicPills = document.getElementById('topicPills');
const searchInput = document.getElementById('searchInput');
const syncStatus = document.getElementById('syncStatus');
const lastUpdatedMeta = document.getElementById('lastUpdatedMeta');
const statTotal = document.getElementById('statTotal');
const statHouse = document.getElementById('statHouse');
const statSenate = document.getElementById('statSenate');
const savedLocationLabel = document.getElementById('savedLocationLabel');
const openLocationBtn = document.getElementById('openLocationBtn');

// Contact Modal refs
const contactModal = document.getElementById('contactModal');
const contactBillBadge = document.getElementById('contactBillBadge');
const contactModalTitle = document.getElementById('contactModalTitle');
const locationForm = document.getElementById('locationForm');
const streetInput = document.getElementById('streetInput');
const zipInput = document.getElementById('zipInput');
const locationFeedback = document.getElementById('locationFeedback');
const repsSection = document.getElementById('repsSection');
const repsChamberHint = document.getElementById('repsChamberHint');
const repsGrid = document.getElementById('repsGrid');
const composeSection = document.getElementById('composeSection');
const selectedRepDisplay = document.getElementById('selectedRepDisplay');
const selectedRepPhoneDisplay = document.getElementById('selectedRepPhoneDisplay');
const messageSubject = document.getElementById('messageSubject');
const messageBody = document.getElementById('messageBody');
const copyAndOpenBtn = document.getElementById('copyAndOpenBtn');
const copyOnlyBtn = document.getElementById('copyOnlyBtn');
const callRepBtn = document.getElementById('callRepBtn');
const copyToast = document.getElementById('copyToast');

// Course Modal refs
const courseModal = document.getElementById('courseModal');
const courseModalTopic = document.getElementById('courseModalTopic');
const courseModalTitle = document.getElementById('courseModalTitle');
const courseModalBody = document.getElementById('courseModalBody');

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatCountdown(isoString) {
  const diffMs = new Date(isoString).getTime() - Date.now();
  if (Number.isNaN(diffMs)) return 'Schedule Pending';
  if (diffMs <= 0) return 'FLOOR SESSION ACTIVE';

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');
  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

function updateAllCountdowns() {
  document.querySelectorAll('[data-countdown-iso]').forEach((el) => {
    const iso = el.getAttribute('data-countdown-iso');
    el.textContent = formatCountdown(iso);
  });
}

function loadSavedLocation() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveLocation(loc) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // ignore storage errors
  }
  refreshLocationPill();
}

function refreshLocationPill() {
  const saved = loadSavedLocation();
  if (saved?.zip) {
    savedLocationLabel.textContent = `District ZIP: ${saved.zip} (Change)`;
  } else {
    savedLocationLabel.textContent = 'Set Your Address / ZIP';
  }
}

function renderTopicPills() {
  const topics = ['All', ...new Set(state.bills.map((b) => b.topicTag).filter(Boolean))];
  topicPills.innerHTML = topics
    .map(
      (t) =>
        `<button type="button" class="topic-pill ${state.topic === t ? 'active' : ''}" data-topic="${escapeHtml(t)}">${escapeHtml(
          t === 'All' ? 'All Subjects' : t
        )}</button>`
    )
    .join('');

  topicPills.querySelectorAll('[data-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.topic = btn.getAttribute('data-topic');
      renderTopicPills();
      renderBills();
    });
  });
}

function getFilteredBills() {
  const q = state.query.trim().toLowerCase();
  return state.bills.filter((bill) => {
    if (state.chamber !== 'All' && bill.chamber !== state.chamber) return false;
    if (state.topic !== 'All' && bill.topicTag !== state.topic) return false;
    if (q) {
      const hay = [
        bill.billNumber,
        bill.title,
        bill.policyArea,
        bill.topicTag,
        bill.sponsor,
        bill.plainEnglishBrief,
        ...(bill.keyProvisions || [])
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderBills() {
  const filtered = getFilteredBills();

  if (!filtered.length) {
    billsContainer.innerHTML =
      '<div class="empty-state">No upcoming bills match your current filter. Try clearing your search or selecting All Chambers.</div>';
    return;
  }

  billsContainer.innerHTML = filtered
    .map((bill) => {
      const isHouse = bill.chamber === 'House';
      const statusLive = bill.voteStatus === 'On Floor Today';
      const voteDate = new Date(bill.scheduledVoteAt).toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });

      const coursesHtml = (bill.relatedCourses || [])
        .map(
          (c) =>
            `<button type="button" class="course-chip" data-open-course="${escapeHtml(c.id)}">
              📘 ${escapeHtml(c.title)} <span class="muted">(${escapeHtml(c.duration)})</span>
            </button>`
        )
        .join('');

      return `
        <article class="bill-card">
          <div class="bill-top">
            <div>
              <div class="bill-badges">
                <span class="badge ${isHouse ? 'badge-house' : 'badge-senate'}">${isHouse ? 'U.S. House' : 'U.S. Senate'}</span>
                <span class="badge badge-billnum">${escapeHtml(bill.billNumber)}</span>
                <span class="badge ${statusLive ? 'badge-status-live' : 'badge-status-soon'}">${escapeHtml(bill.voteStatus)}</span>
                <span class="badge badge-topic">${escapeHtml(bill.topicTag || bill.policyArea)}</span>
              </div>
              <h3 class="bill-title">${escapeHtml(bill.title)}</h3>
              <div class="bill-meta">
                <strong>Sponsor:</strong> ${escapeHtml(bill.sponsor)} &nbsp;•&nbsp;
                <strong>Status:</strong> ${escapeHtml(bill.status)}
              </div>
            </div>

            <div class="countdown-box" aria-label="Vote countdown">
              <span class="countdown-label">${isHouse ? 'House Floor Countdown' : 'Senate Floor Countdown'}</span>
              <div class="countdown-timer" data-countdown-iso="${escapeHtml(bill.scheduledVoteAt)}">
                ${escapeHtml(formatCountdown(bill.scheduledVoteAt))}
              </div>
              <span class="countdown-sub">Target: ${escapeHtml(voteDate)}</span>
            </div>
          </div>

          <div class="bill-body">
            <div class="brief-box">
              <h4>Plain-English Summary (Non-Partisan)</h4>
              <p>${escapeHtml(bill.plainEnglishBrief)}</p>
            </div>

            <div class="provisions-box">
              <h4>Key Provisions &amp; Real-World Scope</h4>
              <ul class="provisions-list">
                ${(bill.keyProvisions || []).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
              </ul>
              ${bill.fiscalImpact ? `<div class="fiscal-note"><strong>Estimated Fiscal Impact:</strong> ${escapeHtml(bill.fiscalImpact)}</div>` : ''}
            </div>

            <div class="two-col-meta">
              <div class="sources-box">
                <h4>Official Source Documents</h4>
                <div class="source-links">
                  <a class="source-link" href="${escapeHtml(bill.officialSources.congressUrl)}" target="_blank" rel="noopener noreferrer">Congress.gov Record ↗</a>
                  <a class="source-link" href="${escapeHtml(bill.officialSources.fullTextUrl)}" target="_blank" rel="noopener noreferrer">Full Bill Text ↗</a>
                  <a class="source-link" href="${escapeHtml(bill.officialSources.govInfoPdfUrl)}" target="_blank" rel="noopener noreferrer">GovInfo PDFs ↗</a>
                </div>
                <p class="muted" style="margin-top:6px;">${escapeHtml(bill.voteWindowNote || bill.officialSources.crsNote || '')}</p>
              </div>

              <div class="courses-box">
                <h4>Related Short Courses &amp; Context</h4>
                <div class="course-chips">${coursesHtml || '<span class="muted">General civic primer</span>'}</div>
              </div>
            </div>
          </div>

          <div class="bill-contact-bar">
            <div class="contact-prompt">
              <strong>Would you like to share your opinion on this subject?</strong>
              <span>Look up your ${isHouse ? 'U.S. Representative' : 'U.S. Senators'} &amp; send a message with <strong>${escapeHtml(bill.billNumber)}</strong> pre-filled in the subject.</span>
            </div>
            <button type="button" class="btn btn-primary" data-contact-bill="${escapeHtml(bill.id)}">
              Contact Your Representative
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  billsContainer.querySelectorAll('[data-open-course]').forEach((btn) => {
    btn.addEventListener('click', () => openCourseModal(btn.getAttribute('data-open-course')));
  });

  billsContainer.querySelectorAll('[data-contact-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.getAttribute('data-contact-bill'));
      openContactModal(bill || null);
    });
  });
}

function renderCoursesDirectory() {
  coursesGrid.innerHTML = state.courses
    .map(
      (course) => `
      <article class="course-card">
        <div>
          <span class="badge badge-topic">${escapeHtml(course.topic)} • ${escapeHtml(course.duration)}</span>
          <h4>${escapeHtml(course.title)}</h4>
          <p>${escapeHtml(course.summary)}</p>
        </div>
        <button type="button" class="btn btn-outline" data-open-course="${escapeHtml(course.id)}">
          Read Short Course &amp; Sources
        </button>
      </article>
    `
    )
    .join('');

  coursesGrid.querySelectorAll('[data-open-course]').forEach((btn) => {
    btn.addEventListener('click', () => openCourseModal(btn.getAttribute('data-open-course')));
  });
}

function openCourseModal(courseId) {
  const course = state.courses.find((c) => c.id === courseId);
  if (!course) return;

  courseModalTopic.textContent = `${course.topic} • ${course.duration}`;
  courseModalTitle.textContent = course.title;

  courseModalBody.innerHTML = `
    ${course.contentNotice ? `<div class="content-notice"><strong>Content Context Notice:</strong> ${escapeHtml(course.contentNotice)}</div>` : ''}
    <p style="margin:0;font-size:0.96rem;">${escapeHtml(course.summary)}</p>
    <div class="modal-section">
      <h4 style="margin:0 0 8px;">Key Verified Facts</h4>
      <ul class="provisions-list">
        ${course.keyFacts.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
      </ul>
    </div>
    <div class="modal-section">
      <h4 style="margin:0 0 12px;">Course Modules</h4>
      ${course.modules
        .map(
          (m) => `
        <div class="course-module">
          <h4>${escapeHtml(m.heading)}</h4>
          <p>${escapeHtml(m.body)}</p>
        </div>
      `
        )
        .join('')}
    </div>
    <div class="modal-section">
      <h4 style="margin:0 0 8px;">Primary Sources &amp; Official Documents</h4>
      <div class="source-links">
        ${course.primarySources
          .map(
            (s) =>
              `<a class="source-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)} ↗</a>`
          )
          .join('')}
      </div>
    </div>
  `;

  courseModal.classList.remove('hidden');
}

function openContactModal(bill) {
  state.activeBill = bill;
  copyToast.classList.add('hidden');
  locationFeedback.classList.add('hidden');

  if (bill) {
    contactBillBadge.textContent = `${bill.chamber.toUpperCase()} VOTE • ${bill.billNumber}`;
    contactModalTitle.textContent = `Would you like to share your opinion on ${bill.billNumber}?`;
    messageSubject.value = `Constituent Opinion on ${bill.billNumber}: ${bill.title}`;
    repsChamberHint.textContent = `This bill is scheduled in the U.S. ${bill.chamber}. We highlighted your ${
      bill.chamber === 'House' ? 'U.S. Representative' : 'U.S. Senators'
    }, or you can pick any of your representatives below.`;
  } else {
    contactBillBadge.textContent = 'YOUR CONGRESSIONAL DELEGATION';
    contactModalTitle.textContent = 'Find & Contact Your U.S. Representatives';
    messageSubject.value = 'Constituent Opinion on Upcoming Congressional Legislation';
    repsChamberHint.textContent = 'Enter your address & ZIP to look up your U.S. House Representative and 2 U.S. Senators.';
  }

  const saved = loadSavedLocation();
  if (saved?.zip) {
    streetInput.value = saved.address || '';
    zipInput.value = saved.zip || '';
    fetchRepresentatives(saved.address || '', saved.zip);
  } else {
    repsSection.classList.add('hidden');
    composeSection.classList.add('hidden');
  }

  contactModal.classList.remove('hidden');
}

async function fetchRepresentatives(address, zip) {
  locationFeedback.classList.add('hidden');
  try {
    const params = new URLSearchParams({ address, zip });
    const res = await fetch(`/api/representatives?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      locationFeedback.textContent = data.error || 'Could not look up representatives.';
      locationFeedback.classList.remove('hidden');
      return;
    }

    state.representativesData = data;
    saveLocation({ address, zip });

    // Pre-select the representative matching the active bill's chamber
    const targetChamber = state.activeBill?.chamber || 'House';
    const defaultRep =
      data.representatives.find((r) => r.chamber === targetChamber) || data.representatives[0];
    state.selectedRepId = defaultRep?.id || null;

    renderRepresentatives();
    repsSection.classList.remove('hidden');
    composeSection.classList.remove('hidden');
  } catch (err) {
    locationFeedback.textContent = `Lookup error: ${err.message}`;
    locationFeedback.classList.remove('hidden');
  }
}

function renderRepresentatives() {
  const reps = state.representativesData?.representatives || [];
  const billChamber = state.activeBill?.chamber;

  repsGrid.innerHTML = reps
    .map((rep) => {
      const isSelected = rep.id === state.selectedRepId;
      const isVotingChamber = billChamber && rep.chamber === billChamber;
      return `
        <button type="button" class="rep-card ${isSelected ? 'selected' : ''}" data-select-rep="${escapeHtml(rep.id)}">
          ${isVotingChamber ? `<span class="rep-voting-tag">Voting on this bill in the ${escapeHtml(rep.chamber)}</span>` : ''}
          <span class="rep-name">${escapeHtml(rep.name)}</span>
          <span class="rep-sub">${escapeHtml(rep.role)} • ${escapeHtml(rep.party)} • ${escapeHtml(rep.district)}</span>
          <span class="rep-sub">Office: ${escapeHtml(rep.phone)}</span>
        </button>
      `;
    })
    .join('');

  repsGrid.querySelectorAll('[data-select-rep]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedRepId = btn.getAttribute('data-select-rep');
      renderRepresentatives();
    });
  });

  const selected = reps.find((r) => r.id === state.selectedRepId);
  if (selected) {
    selectedRepDisplay.textContent = `${selected.name} (${selected.role}, ${selected.district})`;
    selectedRepPhoneDisplay.textContent = `Phone: ${selected.phone}`;
    const telDigits = selected.phone.replace(/\D/g, '');
    callRepBtn.href = `tel:+1${telDigits}`;
    callRepBtn.textContent = `Call ${selected.phone}`;
  }
}

function buildFormattedClipboardText() {
  const subject = messageSubject.value.trim();
  const body = messageBody.value.trim();
  return `Subject: ${subject}\n\n${body || '[Write your message here]'}`;
}

async function copyMessageToClipboard(openForm) {
  const reps = state.representativesData?.representatives || [];
  const selected = reps.find((r) => r.id === state.selectedRepId);
  const text = buildFormattedClipboardText();

  try {
    await navigator.clipboard.writeText(text);
    copyToast.textContent = openForm
      ? `Copied subject & message! Opening ${selected?.name || 'official'} contact form…`
      : 'Copied subject & message to your clipboard.';
    copyToast.classList.remove('hidden');
  } catch {
    copyToast.textContent = 'Ready to paste — copy the subject and message from the fields above.';
    copyToast.classList.remove('hidden');
  }

  if (openForm && selected?.contactUrl) {
    window.open(selected.contactUrl, '_blank', 'noopener,noreferrer');
  }
}

// Event Listeners
document.querySelectorAll('[data-chamber]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-chamber]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.chamber = btn.getAttribute('data-chamber');
    renderBills();
  });
});

searchInput.addEventListener('input', (e) => {
  state.query = e.target.value;
  renderBills();
});

openLocationBtn.addEventListener('click', () => openContactModal(null));

locationForm.addEventListener('submit', (e) => {
  e.preventDefault();
  fetchRepresentatives(streetInput.value.trim(), zipInput.value.trim());
});

copyAndOpenBtn.addEventListener('click', () => copyMessageToClipboard(true));
copyOnlyBtn.addEventListener('click', () => copyMessageToClipboard(false));

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.getAttribute('data-close-modal'))?.classList.add('hidden');
  });
});

[contactModal, courseModal].forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.classList.add('hidden');
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    contactModal.classList.add('hidden');
    courseModal.classList.add('hidden');
  }
});

// Boot
async function init() {
  refreshLocationPill();
  try {
    const [billsRes, coursesRes] = await Promise.all([fetch('/api/bills'), fetch('/api/courses')]);
    const billsData = await billsRes.json();
    const coursesData = await coursesRes.json();

    state.bills = billsData.bills || [];
    state.courses = coursesData.courses || [];

    const houseCount = state.bills.filter((b) => b.chamber === 'House').length;
    const senateCount = state.bills.filter((b) => b.chamber === 'Senate').length;
    statTotal.textContent = String(state.bills.length);
    statHouse.textContent = String(houseCount);
    statSenate.textContent = String(senateCount);

    const isLive = billsData.source === 'congress.gov-live';
    syncStatus.innerHTML = `<span class="pulse-dot"></span><span>${
      isLive ? 'Live Congress.gov Sync' : 'Live Countdown Ready'
    }</span>`;
    lastUpdatedMeta.textContent = `Last updated: ${new Date(billsData.updatedAt).toLocaleTimeString()}`;

    renderTopicPills();
    renderBills();
    renderCoursesDirectory();

    setInterval(updateAllCountdowns, 1000);
  } catch (err) {
    billsContainer.innerHTML = `<div class="empty-state">Failed to load legislative data: ${escapeHtml(err.message)}</div>`;
  }
}

init();
