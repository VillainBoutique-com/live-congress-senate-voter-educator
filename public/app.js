const state = {
  bills: [],
  courses: [],
  states: [],
  chamber: 'All',
  topic: 'All',
  query: '',
  activeBill: null,
  selectedStateCode: '',
  repsList: [],
  repFilter: '',
  selectedRepIds: new Set()
};

const STORAGE_KEY = 'lcv_voter_state_v2';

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
const savedStateLabel = document.getElementById('savedStateLabel');
const openLocationBtn = document.getElementById('openLocationBtn');

// Contact Modal refs
const contactModal = document.getElementById('contactModal');
const contactBillBadge = document.getElementById('contactBillBadge');
const contactModalTitle = document.getElementById('contactModalTitle');
const stateSelect = document.getElementById('stateSelect');
const repFilterWrap = document.getElementById('repFilterWrap');
const repFilterInput = document.getElementById('repFilterInput');
const locationFeedback = document.getElementById('locationFeedback');
const repsSection = document.getElementById('repsSection');
const repsSectionTitle = document.getElementById('repsSectionTitle');
const repsChamberHint = document.getElementById('repsChamberHint');
const selectAllRepsBtn = document.getElementById('selectAllRepsBtn');
const clearRepsBtn = document.getElementById('clearRepsBtn');
const repsGrid = document.getElementById('repsGrid');
const composeSection = document.getElementById('composeSection');
const emailToPreview = document.getElementById('emailToPreview');
const emailCcRow = document.getElementById('emailCcRow');
const emailCcPreview = document.getElementById('emailCcPreview');
const messageSubject = document.getElementById('messageSubject');
const messageBody = document.getElementById('messageBody');
const openMailtoBtn = document.getElementById('openMailtoBtn');
const copyFullEmailBtn = document.getElementById('copyFullEmailBtn');
const officialFormsRow = document.getElementById('officialFormsRow');
const copyToast = document.getElementById('copyToast');

// Guide Modal refs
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

function loadSavedState() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function saveState(code) {
  try {
    if (code) localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // ignore storage errors
  }
  refreshStatePill();
}

function refreshStatePill() {
  const saved = loadSavedState();
  const match = state.states.find((s) => s.code === saved);
  savedStateLabel.textContent = match ? `State: ${match.name}` : 'Select Your State';
}

function populateStateDropdown() {
  stateSelect.innerHTML =
    '<option value="">— Choose your state —</option>' +
    state.states
      .map((s) => `<option value="${escapeHtml(s.code)}">${escapeHtml(s.name)} (${escapeHtml(s.code)})</option>`)
      .join('');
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
              <h4>Key Provisions &amp; What This Vote Changes</h4>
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
                <h4>Education on This Vote</h4>
                <div class="course-chips">${coursesHtml || '<span class="muted">General legislative guide</span>'}</div>
              </div>
            </div>
          </div>

          <div class="bill-contact-bar">
            <div class="contact-prompt">
              <strong>Would you like to share your opinion on this vote?</strong>
              <span>Pick your state, choose one or all representatives voting on <strong>${escapeHtml(bill.billNumber)}</strong>, and send with the subject pre-filled.</span>
            </div>
            <button type="button" class="btn btn-primary" data-contact-bill="${escapeHtml(bill.id)}">
              Contact Your Representative About This Bill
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
          Read Vote Guide &amp; Sources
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
    <p style="margin:0;font-size:0.96rem;">${escapeHtml(course.summary)}</p>
    <div class="modal-section">
      <h4 style="margin:0 0 8px;">Key Verified Facts</h4>
      <ul class="provisions-list">
        ${course.keyFacts.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
      </ul>
    </div>
    <div class="modal-section">
      <h4 style="margin:0 0 12px;">Background Breakdown</h4>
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
  state.repFilter = '';
  repFilterInput.value = '';
  copyToast.classList.add('hidden');
  locationFeedback.classList.add('hidden');

  if (bill) {
    contactBillBadge.textContent = `${bill.chamber.toUpperCase()} VOTE • ${bill.billNumber}`;
    contactModalTitle.textContent = `Contact Your Representative About ${bill.billNumber}`;
    messageSubject.value = `${bill.billNumber} — ${bill.title}`;
  } else {
    contactBillBadge.textContent = 'CONGRESSIONAL DELEGATION';
    contactModalTitle.textContent = 'Contact Your Representatives';
    messageSubject.value = 'Constituent Message Regarding Upcoming Congressional Vote';
  }

  const saved = loadSavedState();
  stateSelect.value = saved || '';

  if (saved) {
    fetchRepresentativesForState(saved);
  } else {
    state.repsList = [];
    state.selectedRepIds = new Set();
    repsSection.classList.add('hidden');
    composeSection.classList.add('hidden');
    repFilterWrap.classList.add('hidden');
  }

  contactModal.classList.remove('hidden');
}

async function fetchRepresentativesForState(stateCode) {
  locationFeedback.classList.add('hidden');
  if (!stateCode) {
    repsSection.classList.add('hidden');
    composeSection.classList.add('hidden');
    repFilterWrap.classList.add('hidden');
    return;
  }

  const chamber = state.activeBill?.chamber || 'All';
  try {
    const params = new URLSearchParams({ state: stateCode, chamber });
    const res = await fetch(`/api/representatives?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      locationFeedback.textContent = data.error || 'Could not load representatives for that state.';
      locationFeedback.classList.remove('hidden');
      return;
    }

    state.selectedStateCode = stateCode;
    saveState(stateCode);

    const reps = data.votingRepresentatives || [];
    state.repsList = reps;

    // Default selection: for Senate (2 reps) select both or first; for House select first
    state.selectedRepIds = new Set(reps.length > 0 ? [reps[0].id] : []);

    if (chamber === 'Senate') {
      repsSectionTitle.textContent = `${data.stateName} U.S. Senators voting on this bill`;
      repsChamberHint.textContent =
        reps.length === 0
          ? `${data.stateName} does not have voting U.S. Senators.`
          : 'Select one Senator or click "Select All (CC)" to email both Senators at once.';
    } else if (chamber === 'House') {
      repsSectionTitle.textContent = `${data.stateName} U.S. House Representatives voting on this bill`;
      repsChamberHint.textContent =
        'Select your district representative, or select multiple / all to CC them on the email.';
    } else {
      repsSectionTitle.textContent = `${data.stateName} Congressional Delegation`;
      repsChamberHint.textContent = 'Select one or multiple representatives (additional recipients are CC’d).';
    }

    repFilterWrap.classList.toggle('hidden', reps.length <= 6);
    renderRepresentatives();
    repsSection.classList.remove('hidden');
    composeSection.classList.remove('hidden');
  } catch (err) {
    locationFeedback.textContent = `Lookup error: ${err.message}`;
    locationFeedback.classList.remove('hidden');
  }
}

function getVisibleReps() {
  const q = state.repFilter.trim().toLowerCase();
  if (!q) return state.repsList;
  return state.repsList.filter((r) =>
    `${r.name} ${r.district} ${r.role} ${r.party}`.toLowerCase().includes(q)
  );
}

function getSelectedReps() {
  return state.repsList.filter((r) => state.selectedRepIds.has(r.id));
}

function renderRepresentatives() {
  const visible = getVisibleReps();

  if (!visible.length) {
    repsGrid.innerHTML = '<div class="muted">No matching representatives found for this selection.</div>';
  } else {
    repsGrid.innerHTML = visible
      .map((rep) => {
        const checked = state.selectedRepIds.has(rep.id);
        return `
          <label class="rep-card ${checked ? 'selected' : ''}" data-rep-card="${escapeHtml(rep.id)}">
            <input type="checkbox" class="rep-checkbox" data-toggle-rep="${escapeHtml(rep.id)}" ${checked ? 'checked' : ''} />
            <div class="rep-info">
              <span class="rep-name">${escapeHtml(rep.name)}</span>
              <span class="rep-sub">${escapeHtml(rep.role)} • ${escapeHtml(rep.party)} • ${escapeHtml(rep.district)}</span>
              <span class="rep-sub">${escapeHtml(rep.phone)}</span>
            </div>
          </label>
        `;
      })
      .join('');

    repsGrid.querySelectorAll('[data-toggle-rep]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.getAttribute('data-toggle-rep');
        if (cb.checked) state.selectedRepIds.add(id);
        else state.selectedRepIds.delete(id);
        renderRepresentatives();
      });
    });
  }

  updateEmailPreview();
}

function buildMailtoHref(selected) {
  if (!selected.length) return '#';
  const primary = selected[0];
  const ccList = selected.slice(1).map((r) => r.email);
  const subject = messageSubject.value.trim();
  const body = messageBody.value.trim();

  const params = [];
  if (ccList.length) params.push(`cc=${encodeURIComponent(ccList.join(','))}`);
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);

  return `mailto:${encodeURIComponent(primary.email)}${params.length ? '?' + params.join('&') : ''}`;
}

function updateEmailPreview() {
  const selected = getSelectedReps();

  if (!selected.length) {
    emailToPreview.textContent = 'Select at least one representative above';
    emailCcRow.classList.add('hidden');
    openMailtoBtn.href = '#';
    openMailtoBtn.classList.add('disabled');
    officialFormsRow.innerHTML = '';
    return;
  }

  const primary = selected[0];
  const ccReps = selected.slice(1);

  emailToPreview.textContent = `${primary.name} <${primary.email}>`;

  if (ccReps.length > 0) {
    emailCcRow.classList.remove('hidden');
    emailCcPreview.textContent = ccReps.map((r) => `${r.name} <${r.email}>`).join(', ');
  } else {
    emailCcRow.classList.add('hidden');
    emailCcPreview.textContent = '';
  }

  openMailtoBtn.href = buildMailtoHref(selected);
  openMailtoBtn.classList.remove('disabled');

  const uniqueForms = [];
  const seenUrls = new Set();
  for (const rep of selected.slice(0, 4)) {
    if (rep.contactUrl && !seenUrls.has(rep.contactUrl)) {
      seenUrls.add(rep.contactUrl);
      uniqueForms.push(rep);
    }
  }

  officialFormsRow.innerHTML =
    '<span class="muted" style="font-size:0.8rem;font-weight:600;">Official Web Forms:</span>' +
    uniqueForms
      .map(
        (r) =>
          `<a class="source-link" href="${escapeHtml(r.contactUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.name)} Form ↗</a>`
      )
      .join('');
}

async function copyFullEmail() {
  const selected = getSelectedReps();
  const primary = selected[0];
  const ccReps = selected.slice(1);
  const lines = [
    `To: ${primary ? `${primary.name} <${primary.email}>` : ''}`,
    ...(ccReps.length ? [`CC: ${ccReps.map((r) => `${r.name} <${r.email}>`).join(', ')}`] : []),
    `Subject: ${messageSubject.value.trim()}`,
    '',
    messageBody.value.trim() || '[Write your message here]'
  ];

  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    copyToast.textContent = 'Copied To, CC, Subject, and Message to your clipboard!';
    copyToast.classList.remove('hidden');
  } catch {
    copyToast.textContent = 'Copy ready — select and copy your message from the fields above.';
    copyToast.classList.remove('hidden');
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

stateSelect.addEventListener('change', (e) => {
  fetchRepresentativesForState(e.target.value);
});

repFilterInput.addEventListener('input', (e) => {
  state.repFilter = e.target.value;
  renderRepresentatives();
});

selectAllRepsBtn.addEventListener('click', () => {
  getVisibleReps().forEach((r) => state.selectedRepIds.add(r.id));
  renderRepresentatives();
});

clearRepsBtn.addEventListener('click', () => {
  state.selectedRepIds.clear();
  renderRepresentatives();
});

messageSubject.addEventListener('input', updateEmailPreview);
messageBody.addEventListener('input', updateEmailPreview);
copyFullEmailBtn.addEventListener('click', copyFullEmail);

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
  try {
    const [billsRes, coursesRes, statesRes] = await Promise.all([
      fetch('/api/bills'),
      fetch('/api/courses'),
      fetch('/api/states')
    ]);
    const billsData = await billsRes.json();
    const coursesData = await coursesRes.json();
    const statesData = await statesRes.json();

    state.bills = billsData.bills || [];
    state.courses = coursesData.courses || [];
    state.states = statesData.states || [];

    populateStateDropdown();
    refreshStatePill();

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
