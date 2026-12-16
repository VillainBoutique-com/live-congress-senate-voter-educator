const state = {
  bills: [],
  spotlightBills: [],
  submittedArguments: [],
  courses: [],
  states: [],
  senateRoster: [],
  chamber: 'All',
  topic: 'All',
  query: '',
  currentBillId: null,
  activeBill: null,
  selectedStateCode: '',
  repsList: [],
  repFilter: '',
  selectedRepIds: new Set()
};

const STORAGE_KEY = 'lcv_voter_state_v2';
const SIGNER_STORAGE_KEY = 'lcv_voter_signer_v1';

// DOM refs
const homeView = document.getElementById('homeView');
const billDetailView = document.getElementById('billDetailView');
const spotlightGrid = document.getElementById('spotlightGrid');
const spotlightSourceBadge = document.getElementById('spotlightSourceBadge');
const carouselPrevBtn = document.getElementById('carouselPrevBtn');
const carouselNextBtn = document.getElementById('carouselNextBtn');
const billsContainer = document.getElementById('billsContainer');
const coursesGrid = document.getElementById('coursesGrid');
const topicPills = document.getElementById('topicPills');
const searchInput = document.getElementById('searchInput');
const quickStateSelect = document.getElementById('quickStateSelect');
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
const senderNameInput = document.getElementById('senderNameInput');
const senderCountyInput = document.getElementById('senderCountyInput');
const messageSubject = document.getElementById('messageSubject');
const messageBody = document.getElementById('messageBody');
const formattedBodyPreview = document.getElementById('formattedBodyPreview');
const sendDirectEmailBtn = document.getElementById('sendDirectEmailBtn');
const openMailtoBtn = document.getElementById('openMailtoBtn');
const copyFullEmailBtn = document.getElementById('copyFullEmailBtn');
const officialFormsRow = document.getElementById('officialFormsRow');
const copyToast = document.getElementById('copyToast');

// Guide Modal refs
const courseModal = document.getElementById('courseModal');
const courseModalTopic = document.getElementById('courseModalTopic');
const courseModalTitle = document.getElementById('courseModalTitle');
const courseModalBody = document.getElementById('courseModalBody');

// Voting Record Modal refs
const votingRecordModal = document.getElementById('votingRecordModal');
const votingRecordEyebrow = document.getElementById('votingRecordEyebrow');
const votingRecordTitle = document.getElementById('votingRecordTitle');
const votingRecordBody = document.getElementById('votingRecordBody');

// Live Chamber Video Modal refs
const openVideoBtn = document.getElementById('openVideoBtn');
const videoModal = document.getElementById('videoModal');
const videoModalTitle = document.getElementById('videoModalTitle');
const chamberVideoFrame = document.getElementById('chamberVideoFrame');
const videoDirectLinks = document.getElementById('videoDirectLinks');

// Submit Official Argument Modal refs
const argumentModal = document.getElementById('argumentModal');
const argBillBadge = document.getElementById('argBillBadge');
const argumentModalTitle = document.getElementById('argumentModalTitle');
const argumentForm = document.getElementById('argumentForm');
const argSideSelect = document.getElementById('argSideSelect');
const argRegionInput = document.getElementById('argRegionInput');
const argSubmitterInput = document.getElementById('argSubmitterInput');
const argEmailInput = document.getElementById('argEmailInput');
const argStatementInput = document.getElementById('argStatementInput');
const argCharCount = document.getElementById('argCharCount');
const argPhotoUrlInput = document.getElementById('argPhotoUrlInput');
const argSourceUrlInput = document.getElementById('argSourceUrlInput');
const argFormError = document.getElementById('argFormError');
const argFormSuccess = document.getElementById('argFormSuccess');
const argDirectEmailBtn = document.getElementById('argDirectEmailBtn');
let activeArgumentBill = null;

function updateArgDirectEmailLink() {
  if (!activeArgumentBill || !argDirectEmailBtn) return;
  const label = argSideSelect.value === 'against' ? 'NO Argument' : 'YES Argument';
  const subject = `Official ${label}: ${activeArgumentBill.billNumber}`;
  const body = `Bill: ${activeArgumentBill.billNumber} (${activeArgumentBill.title})\nPosition: ${label}\nRepresentative / Senator Name:\nParty & State / District:\n\nUnfiltered Statement (up to 600 characters):\n`;
  argDirectEmailBtn.href = `mailto:statements@knowwhatyourvotingfor.com?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

const CHAMBER_STREAMS = {
  House: {
    title: 'U.S. House Chamber — Live Floor Video',
    embedUrl: 'https://live.house.gov/',
    links: [
      { label: 'Official House Live (live.house.gov) ↗', url: 'https://live.house.gov/' },
      { label: 'C-SPAN 1 (House Floor) ↗', url: 'https://www.c-span.org/networks/?channel=c-span' }
    ]
  },
  Senate: {
    title: 'U.S. Senate Chamber — Live Floor Video',
    embedUrl: 'https://www.senate.gov/isvp/?comm=floor',
    links: [
      { label: 'Official Senate Floor Webcast ↗', url: 'https://www.senate.gov/legislative/floor_activity_pail.htm' },
      { label: 'C-SPAN 2 (Senate Floor) ↗', url: 'https://www.c-span.org/networks/?channel=c-span-2' }
    ]
  }
};

function setVideoChamber(chamber) {
  const key = chamber === 'Senate' ? 'Senate' : 'House';
  const cfg = CHAMBER_STREAMS[key];
  videoModalTitle.textContent = cfg.title;
  chamberVideoFrame.src = cfg.embedUrl;

  document.querySelectorAll('[data-video-chamber]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-video-chamber') === key);
  });

  videoDirectLinks.innerHTML = cfg.links
    .map(
      (l) =>
        `<a class="source-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`
    )
    .join('');
}

function openVideoModal(chamber = 'House') {
  setVideoChamber(chamber);
  videoModal.classList.remove('hidden');
}

function closeVideoModal() {
  videoModal.classList.add('hidden');
  chamberVideoFrame.src = 'about:blank';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDurationMs(diffMs) {
  if (diffMs <= 0) return '00m 00s';
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  if (hours > 0) return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  return `${pad(minutes)}m ${pad(seconds)}s`;
}

function formatShortTime(ms) {
  return new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function getRollCallSnapshot(bill) {
  const now = Date.now();
  const startMs = new Date(bill.scheduledVoteAt).getTime();
  const durationMin = bill.rollCallDurationMinutes || (bill.chamber === 'Senate' ? 20 : 15);
  const endMs = startMs + durationMin * 60 * 1000;

  if (Number.isNaN(startMs)) {
    return { phase: 'pending', startMs, endMs, durationMin, progress: 0 };
  }
  if (now < startMs) {
    return { phase: 'scheduled', startMs, endMs, durationMin, remainingToStartMs: startMs - now, progress: 0 };
  }
  if (now >= startMs && now < endMs) {
    const progress = Math.min(1, Math.max(0, (now - startMs) / (endMs - startMs)));
    return { phase: 'voting_now', startMs, endMs, durationMin, remainingToCloseMs: endMs - now, progress };
  }
  return { phase: 'completed', startMs, endMs, durationMin, progress: 1 };
}

function renderWhoIsVotingHtml(bill, snap) {
  if (snap.phase === 'voting_now') {
    if (bill.chamber === 'Senate' && state.senateRoster.length > 0) {
      const total = state.senateRoster.length;
      const currentIdx = Math.min(total - 1, Math.floor(snap.progress * total));
      const activeSlice = state.senateRoster.slice(currentIdx, Math.min(total, currentIdx + 3));
      const currentLetter = activeSlice[0]?.lastName?.[0]?.toUpperCase() || 'A';
      return `
        <p class="rollcall-status-text">
          Senate Roll Call Active: ${currentIdx} / ${total} called • Currently at letter <strong>${escapeHtml(currentLetter)}</strong>
        </p>
        <div class="voting-now-chips">
          ${activeSlice
            .map(
              (s) =>
                `<span class="voter-chip active-voter">Voting Now: ${escapeHtml(s.name)} (${escapeHtml(s.party)}-${escapeHtml(
                  s.state
                )})</span>`
            )
            .join('')}
        </div>
      `;
    }

    const houseRecorded = Math.min(435, Math.floor(snap.progress * 435));
    return `
      <p class="rollcall-status-text">
        House Electronic Vote Open: ~${houseRecorded} / 435 recorded (${snap.durationMin}-min floor window)
      </p>
      <div class="voting-now-chips">
        <span class="voter-chip active-voter">All 435 U.S. House Members Voting Electronically</span>
      </div>
    `;
  }

  if (snap.phase === 'scheduled') {
    if (bill.chamber === 'Senate') {
      const firstThree = state.senateRoster.slice(0, 3);
      return `
        <p class="rollcall-status-text">
          Scheduled: U.S. Senate Alphabetical Roll Call (A–Z, ~${snap.durationMin} min)
        </p>
        <div class="voting-now-chips">
          <span class="voter-chip">Up first: ${firstThree.map((s) => `${escapeHtml(s.name)} (${escapeHtml(s.state)})`).join(', ') || 'A–Z Roll Call'}</span>
        </div>
      `;
    }
    return `
      <p class="rollcall-status-text">
        Scheduled: U.S. House ${snap.durationMin}-Minute Electronic Roll Call (435 Members)
      </p>
      <div class="voting-now-chips">
        <span class="voter-chip">Floor window: ${escapeHtml(formatShortTime(snap.startMs))} – ${escapeHtml(formatShortTime(snap.endMs))}</span>
      </div>
    `;
  }

  return `
    <p class="rollcall-status-text">Floor voting window concluded — awaiting final clerk certification.</p>
  `;
}

function renderYourRepTimingHtml(bill, snap) {
  const stCode = state.selectedStateCode;
  if (!stCode) {
    return `<p class="rep-eta-prompt">Select <strong>Your State</strong> above to see approximately when your specific ${
      bill.chamber === 'Senate' ? 'Senators' : 'House Representative'
    } will cast their vote.</p>`;
  }

  const stInfo = state.states.find((s) => s.code === stCode);
  const now = Date.now();

  if (bill.chamber === 'Senate') {
    const mySenators = state.senateRoster
      .map((s, idx) => ({ ...s, rank: idx + 1 }))
      .filter((s) => s.state === stCode);

    if (!mySenators.length) {
      return `<p class="rep-eta-prompt">${escapeHtml(stInfo?.name || stCode)} does not have voting U.S. Senators on Senate floor roll calls.</p>`;
    }

    const total = state.senateRoster.length || 100;
    return `
      <div class="rep-eta-list">
        ${mySenators
          .map((sen) => {
            const offsetMs = ((sen.rank - 1) / total) * snap.durationMin * 60 * 1000;
            const estMs = snap.startMs + offsetMs;
            let statusText = '';
            let isVoted = false;

            if (now >= estMs + 45000) {
              statusText = `Likely cast (~${formatShortTime(estMs)})`;
              isVoted = true;
            } else if (now >= estMs - 45000 && now < estMs + 45000) {
              statusText = `ON DECK / VOTING NOW`;
              isVoted = true;
            } else if (snap.phase === 'voting_now') {
              statusText = `Up in ~${formatDurationMs(estMs - now)} (~${formatShortTime(estMs)})`;
            } else {
              statusText = `Est. ~${formatShortTime(estMs)} (A–Z #${sen.rank}/100)`;
            }

            return `
              <div class="rep-eta-item">
                <span class="rep-eta-name">${escapeHtml(sen.name)} (${escapeHtml(sen.party)}-${escapeHtml(sen.state)})</span>
                <span class="rep-eta-time ${isVoted ? 'voted' : ''}">${escapeHtml(statusText)}</span>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  // House bill: 15-minute electronic voting window for the user's state delegation
  const seats = stInfo?.houseSeats || 1;
  const label =
    seats === 1
      ? `${stInfo?.name || stCode} At-Large Representative`
      : `${stInfo?.name || stCode} U.S. House Rep (${seats} districts)`;

  let windowText = `Est. ${formatShortTime(snap.startMs)} – ${formatShortTime(snap.endMs)}`;
  let isVoted = false;
  if (snap.phase === 'voting_now') {
    windowText = `Voting window open (${formatDurationMs(snap.remainingToCloseMs)} left)`;
    isVoted = true;
  } else if (snap.phase === 'completed') {
    windowText = `Window closed (${formatShortTime(snap.endMs)})`;
    isVoted = true;
  }

  return `
    <div class="rep-eta-list">
      <div class="rep-eta-item">
        <span class="rep-eta-name">${escapeHtml(label)}</span>
        <span class="rep-eta-time ${isVoted ? 'voted' : ''}">${escapeHtml(windowText)}</span>
      </div>
    </div>
  `;
}

function updateLiveTickers() {
  for (const bill of state.bills) {
    const snap = getRollCallSnapshot(bill);

    const timerEl = document.querySelector(`[data-timer-bill="${bill.id}"]`);
    const labelEl = document.querySelector(`[data-timer-label="${bill.id}"]`);
    if (timerEl && labelEl) {
      if (snap.phase === 'voting_now') {
        labelEl.textContent = 'ROLL CALL CLOSES IN';
        timerEl.textContent = formatDurationMs(snap.remainingToCloseMs);
      } else if (snap.phase === 'scheduled') {
        labelEl.textContent = bill.chamber === 'House' ? 'HOUSE VOTE STARTS IN' : 'SENATE VOTE STARTS IN';
        timerEl.textContent = formatDurationMs(snap.remainingToStartMs);
      } else {
        labelEl.textContent = 'FLOOR VOTE STATUS';
        timerEl.textContent = 'VOTE CONCLUDED';
      }
    }

    const whoEl = document.querySelector(`[data-who-voting="${bill.id}"]`);
    if (whoEl) whoEl.innerHTML = renderWhoIsVotingHtml(bill, snap);

    const repEtaEl = document.querySelector(`[data-rep-eta="${bill.id}"]`);
    if (repEtaEl) repEtaEl.innerHTML = renderYourRepTimingHtml(bill, snap);

    const spotTimerEl = document.querySelector(`[data-spotlight-timer="${bill.id}"]`);
    if (spotTimerEl) {
      if (snap.phase === 'voting_now') {
        spotTimerEl.textContent = `LIVE • ${formatDurationMs(snap.remainingToCloseMs)} left`;
      } else if (snap.phase === 'scheduled') {
        spotTimerEl.textContent = `Vote in ${formatDurationMs(snap.remainingToStartMs)}`;
      } else {
        spotTimerEl.textContent = 'Vote Concluded';
      }
    }
  }
}

function renderSpotlight() {
  if (!state.spotlightBills.length) {
    spotlightGrid.innerHTML = '<div class="empty-state">No media spotlight data available yet.</div>';
    return;
  }

  spotlightGrid.innerHTML = state.spotlightBills
    .map((item, idx) => {
      const fullBill = state.bills.find((b) => b.id === item.billId) || item;
      const snap = getRollCallSnapshot(fullBill);
      const isLiveNow = snap.phase === 'voting_now';
      const isHouse = item.chamber === 'House';
      const timerText = isLiveNow
        ? `LIVE • ${formatDurationMs(snap.remainingToCloseMs)} left`
        : snap.phase === 'scheduled'
          ? `Vote in ${formatDurationMs(snap.remainingToStartMs)}`
          : 'Vote Concluded';

      const outletsHtml = (item.outlets || [])
        .map(
          (o) => `
          <a class="media-outlet-link" href="${escapeHtml(o.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(o.headline)}">
            <span class="outlet-badge">${escapeHtml(o.name)} (${escapeHtml(o.type)})</span>
            <span class="outlet-headline">${escapeHtml(o.headline)}</span>
          </a>
        `
        )
        .join('');

      return `
        <article class="spotlight-card rank-${idx + 1}">
          <div>
            <div class="spotlight-top-row">
              <span class="rank-pill">#${idx + 1} Most Covered</span>
              <span class="spotlight-countdown ${isLiveNow ? 'is-live' : ''}" data-spotlight-timer="${escapeHtml(item.billId)}">
                ${escapeHtml(timerText)}
              </span>
            </div>

            <div class="bill-badges" style="margin-top:8px;margin-bottom:4px;">
              <span class="badge ${isHouse ? 'badge-house' : 'badge-senate'}">${isHouse ? 'U.S. House' : 'U.S. Senate'}</span>
              <span class="badge badge-billnum">${escapeHtml(item.billNumber)}</span>
            </div>

            <h3 class="spotlight-title">${escapeHtml(item.title)}</h3>
            <p class="spotlight-why">${escapeHtml(item.whyInTheNews)}</p>
          </div>

          <div style="display:grid;gap:8px;">
            <div class="media-metrics">
              <span class="media-metric-pill">📺 ${item.broadcastMentions} Broadcast Segments</span>
              <span class="media-metric-pill">📰 ${item.articleCount} Mainstream Articles</span>
            </div>

            <div class="media-outlets">${outletsHtml}</div>

            <div class="spotlight-actions">
              <button type="button" class="btn btn-outline" data-jump-bill="${escapeHtml(item.billId)}">
                Read Brief &amp; Text
              </button>
              <button type="button" class="btn btn-primary" data-contact-bill="${escapeHtml(item.billId)}">
                Contact Rep
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  spotlightGrid.querySelectorAll('[data-jump-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openBillPage(btn.getAttribute('data-jump-bill'));
    });
  });

  spotlightGrid.querySelectorAll('[data-contact-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.getAttribute('data-contact-bill'));
      openContactModal(bill || null);
    });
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
  state.selectedStateCode = code || '';
  try {
    if (code) localStorage.setItem(STORAGE_KEY, code);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  refreshStateSelectors();
  updateLiveTickers();
}

function refreshStateSelectors() {
  const code = state.selectedStateCode;
  const match = state.states.find((s) => s.code === code);
  savedStateLabel.textContent = match ? `State: ${match.name}` : 'Select Your State';
  if (quickStateSelect.value !== code) quickStateSelect.value = code;
  if (stateSelect.value !== code) stateSelect.value = code;
}

function populateStateDropdowns() {
  const optionsHtml = state.states
    .map((s) => `<option value="${escapeHtml(s.code)}">${escapeHtml(s.name)} (${escapeHtml(s.code)})</option>`)
    .join('');

  stateSelect.innerHTML = '<option value="">— Choose your state —</option>' + optionsHtml;
  quickStateSelect.innerHTML = '<option value="">Your State (See When Your Reps Vote)</option>' + optionsHtml;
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

function openBillPage(billId, pushHistory = true) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) {
    closeBillPage(false);
    return;
  }
  state.currentBillId = bill.id;
  homeView.classList.add('hidden');
  billDetailView.classList.remove('hidden');

  if (pushHistory) {
    const url = new URL(window.location.href);
    url.searchParams.set('bill', bill.id);
    window.history.pushState({ billId: bill.id }, '', url.toString());
  }

  renderBillDetailPage(bill);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeBillPage(pushHistory = true) {
  state.currentBillId = null;
  billDetailView.classList.add('hidden');
  homeView.classList.remove('hidden');

  if (pushHistory) {
    const url = new URL(window.location.href);
    url.searchParams.delete('bill');
    window.history.pushState({}, '', url.toString());
  }
  renderBills();
}

function renderBillDetailPage(bill) {
  const isHouse = bill.chamber === 'House';
  const snap = getRollCallSnapshot(bill);
  const isLiveNow = snap.phase === 'voting_now';
  const statusLive = isLiveNow || bill.voteStatus === 'On Floor Today';
  const voteDate = new Date(bill.scheduledVoteAt).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

  const timerLabel = isLiveNow
    ? 'ROLL CALL CLOSES IN'
    : isHouse
      ? 'HOUSE VOTE STARTS IN'
      : 'SENATE VOTE STARTS IN';
  const timerValue = isLiveNow
    ? formatDurationMs(snap.remainingToCloseMs)
    : snap.phase === 'scheduled'
      ? formatDurationMs(snap.remainingToStartMs)
      : 'VOTE CONCLUDED';

  const coursesHtml = (bill.relatedCourses || [])
    .map(
      (c) =>
        `<button type="button" class="course-chip" data-open-course="${escapeHtml(c.id)}">
          📘 ${escapeHtml(c.title)} <span class="muted">(${escapeHtml(c.duration)})</span>
        </button>`
    )
    .join('');

  const submittedYes = state.submittedArguments.filter(
    (a) => a.billId === bill.id && (a.side === 'for' || a.side === 'repYes' || a.side === 'demYes')
  );
  const submittedNo = state.submittedArguments.filter(
    (a) => a.billId === bill.id && (a.side === 'against' || a.side === 'repNo' || a.side === 'demNo')
  );

  const getInitials = (name) => {
    const cleaned = String(name || '')
      .replace(/^(rep\.|sen\.|del\.|office of)\s+/i, '')
      .replace(/\(.*?\)/g, '')
      .trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (!parts.length) return 'US';
    return (parts[0][0] + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
  };

  const renderGovComments = (items, sideLabel) => {
    if (!items.length) {
      return `<p class="gov-comment-empty">No official <code>.gov</code> comments posted for <strong>${sideLabel}</strong> yet. Any U.S. Representative, Senator, or official <code>.gov</code> office can comment unfiltered by emailing <strong>statements@knowwhatyourvotingfor.com</strong> or clicking <strong>+ Comment (.gov Only)</strong> above.</p>`;
    }
    return `<ul class="gov-comment-list">${items
      .map(
        (item) => `
      <li class="submitted-arg-item">
        <div class="gov-avatar-wrap" aria-hidden="true">
          ${
            item.photoUrl
              ? `<img src="${escapeHtml(item.photoUrl)}" alt="${escapeHtml(item.submitterName)}" loading="lazy" />`
              : escapeHtml(getInitials(item.submitterName))
          }
        </div>
        <div class="gov-comment-content">
          <div class="submitted-arg-meta">
            <span>${escapeHtml(item.submitterName)} • ${escapeHtml(item.stateOrRegion)}</span>
            <span class="gov-badge">Official .${escapeHtml(item.verifiedDomain || 'gov')}</span>
          </div>
          <p class="gov-comment-text">${escapeHtml(item.statement)}</p>
          ${
            item.sourceUrl
              ? `<a class="source-link" style="margin-top:6px;padding:3px 8px;font-size:0.75rem;" href="${escapeHtml(
                  item.sourceUrl
                )}" target="_blank" rel="noopener noreferrer">Official Source ↗</a>`
              : ''
          }
        </div>
      </li>`
      )
      .join('')}</ul>`;
  };

  billDetailView.innerHTML = `
    <div class="detail-topbar">
      <button type="button" class="btn btn-outline" id="backToBillsBtn">← Back to All Bills</button>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" id="copyBillLinkBtn">🔗 Copy Shareable Link</button>
        <button type="button" class="btn btn-primary" data-contact-bill="${escapeHtml(bill.id)}">
          Contact Your Representative About This Bill
        </button>
      </div>
    </div>

    <article class="detail-card">
      <div class="bill-top">
        <div>
          <div class="bill-badges">
            <span class="badge ${isHouse ? 'badge-house' : 'badge-senate'}">${isHouse ? 'U.S. House' : 'U.S. Senate'}</span>
            <span class="badge badge-billnum">${escapeHtml(bill.billNumber)}</span>
            <span class="badge ${statusLive ? 'badge-status-live' : 'badge-status-soon'}">${escapeHtml(
              isLiveNow ? 'LIVE — VOTING NOW' : bill.voteStatus
            )}</span>
            <span class="badge badge-topic">${escapeHtml(bill.topicTag || bill.policyArea)}</span>
          </div>
          <h2 class="bill-title" style="font-size:1.45rem;">${escapeHtml(bill.title)}</h2>
          <div class="bill-meta">
            <strong>Sponsor:</strong> ${escapeHtml(bill.sponsor)} &nbsp;•&nbsp;
            <strong>Status:</strong> ${escapeHtml(bill.status)}
          </div>
        </div>

        <div class="countdown-box ${isLiveNow ? 'is-live' : ''}" aria-label="Vote countdown">
          <span class="countdown-label" data-timer-label="${escapeHtml(bill.id)}">${escapeHtml(timerLabel)}</span>
          <div class="countdown-timer" data-timer-bill="${escapeHtml(bill.id)}">${escapeHtml(timerValue)}</div>
          <span class="countdown-sub">${isLiveNow ? 'Opened' : 'Target'}: ${escapeHtml(voteDate)}</span>
        </div>
      </div>

      <div class="rollcall-panel ${isLiveNow ? 'is-live' : ''}">
        <div class="rollcall-col">
          <h4>${isLiveNow ? '<span class="live-dot-inline"></span> Who Is Currently Voting' : 'Floor Roll-Call Schedule'}</h4>
          <div data-who-voting="${escapeHtml(bill.id)}">${renderWhoIsVotingHtml(bill, snap)}</div>
          <button type="button" class="watch-floor-btn" data-watch-chamber="${escapeHtml(bill.chamber)}">
            📺 Watch Live ${isHouse ? 'House' : 'Senate'} Chamber Floor
          </button>
        </div>
        <div class="rollcall-col">
          <h4>Approx. When Your Representative Votes</h4>
          <div data-rep-eta="${escapeHtml(bill.id)}">${renderYourRepTimingHtml(bill, snap)}</div>
        </div>
      </div>
    </article>

    <!-- Prominent Official .gov Comment Section -->
    <section class="detail-comments-hero" aria-label="Official .gov comment section">
      <div class="both-sides-header">
        <div>
          <h4 style="font-size:0.95rem;">Official .gov Lawmaker Debate — Left: YES | Right: NO</h4>
          <span class="neutral-tag">Unfiltered statements from verified .gov offices — zero spin, you decide</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-submit-arg="${escapeHtml(bill.id)}">
          + Comment (.gov Only)
        </button>
      </div>
      <div class="both-sides-grid">
        <div class="side-col">
          <div class="quad-header">
            <h5>YES Comments (${submittedYes.length})</h5>
            <span class="quad-pill quad-yes">YES</span>
          </div>
          ${renderGovComments(submittedYes, 'YES')}
        </div>
        <div class="side-col">
          <div class="quad-header">
            <h5>NO Comments (${submittedNo.length})</h5>
            <span class="quad-pill quad-no">NO</span>
          </div>
          ${renderGovComments(submittedNo, 'NO')}
        </div>
      </div>
    </section>

    <!-- Plain-English Bill Breakdown & Primary Sources -->
    <article class="detail-card">
      <div class="detail-section-pad">
        <div class="brief-box">
          <h4>Plain-English Summary (Non-Partisan)</h4>
          <p>${escapeHtml(bill.plainEnglishBrief)}</p>
        </div>

        ${
          bill.currentLaw
            ? `<div class="current-law-box"><strong>What Current Law Does:</strong> ${escapeHtml(bill.currentLaw)}</div>`
            : ''
        }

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
          <strong>Would you like to share your opinion on ${escapeHtml(bill.billNumber)}?</strong>
          <span>Pick your state, choose one or all representatives voting on this bill, and send with the subject pre-filled.</span>
        </div>
        <button type="button" class="btn btn-primary" data-contact-bill="${escapeHtml(bill.id)}">
          Contact Your Representative About This Bill
        </button>
      </div>
    </article>
  `;

  document.getElementById('backToBillsBtn')?.addEventListener('click', () => closeBillPage(true));
  document.getElementById('copyBillLinkBtn')?.addEventListener('click', async (e) => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      e.target.textContent = '✓ Link Copied!';
      setTimeout(() => {
        e.target.textContent = '🔗 Copy Shareable Link';
      }, 2000);
    } catch {
      // ignore clipboard errors
    }
  });

  billDetailView.querySelectorAll('[data-open-course]').forEach((btn) => {
    btn.addEventListener('click', () => openCourseModal(btn.getAttribute('data-open-course')));
  });
  billDetailView.querySelectorAll('[data-contact-bill]').forEach((btn) => {
    btn.addEventListener('click', () => openContactModal(bill));
  });
  billDetailView.querySelectorAll('[data-watch-chamber]').forEach((btn) => {
    btn.addEventListener('click', () => openVideoModal(btn.getAttribute('data-watch-chamber')));
  });
  billDetailView.querySelectorAll('[data-submit-arg]').forEach((btn) => {
    btn.addEventListener('click', () => openArgumentModal(bill));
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
      const snap = getRollCallSnapshot(bill);
      const isLiveNow = snap.phase === 'voting_now';
      const statusLive = isLiveNow || bill.voteStatus === 'On Floor Today';
      const voteDate = new Date(bill.scheduledVoteAt).toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });

      const timerLabel = isLiveNow
        ? 'ROLL CALL CLOSES IN'
        : isHouse
          ? 'HOUSE VOTE STARTS IN'
          : 'SENATE VOTE STARTS IN';
      const timerValue = isLiveNow
        ? formatDurationMs(snap.remainingToCloseMs)
        : snap.phase === 'scheduled'
          ? formatDurationMs(snap.remainingToStartMs)
          : 'VOTE CONCLUDED';

      const commentCount = state.submittedArguments.filter((a) => a.billId === bill.id).length;

      return `
        <article class="bill-card-compact" id="bill-card-${escapeHtml(bill.id)}">
          <div class="bill-top">
            <div>
              <div class="bill-badges">
                <span class="badge ${isHouse ? 'badge-house' : 'badge-senate'}">${isHouse ? 'U.S. House' : 'U.S. Senate'}</span>
                <span class="badge badge-billnum">${escapeHtml(bill.billNumber)}</span>
                <span class="badge ${statusLive ? 'badge-status-live' : 'badge-status-soon'}">${escapeHtml(
                  isLiveNow ? 'LIVE — VOTING NOW' : bill.voteStatus
                )}</span>
                <span class="badge badge-topic">${escapeHtml(bill.topicTag || bill.policyArea)}</span>
              </div>
              <button type="button" class="bill-title-link" data-open-bill="${escapeHtml(bill.id)}">
                ${escapeHtml(bill.title)}
              </button>
              <div class="bill-meta">
                <strong>Sponsor:</strong> ${escapeHtml(bill.sponsor)} &nbsp;•&nbsp;
                <strong>Status:</strong> ${escapeHtml(bill.status)}
              </div>
            </div>

            <div class="countdown-box ${isLiveNow ? 'is-live' : ''}" aria-label="Vote countdown">
              <span class="countdown-label" data-timer-label="${escapeHtml(bill.id)}">${escapeHtml(timerLabel)}</span>
              <div class="countdown-timer" data-timer-bill="${escapeHtml(bill.id)}">${escapeHtml(timerValue)}</div>
              <span class="countdown-sub">${isLiveNow ? 'Opened' : 'Target'}: ${escapeHtml(voteDate)}</span>
            </div>
          </div>

          <p class="compact-summary">${escapeHtml(bill.plainEnglishBrief)}</p>

          <div class="compact-footer">
            <div class="compact-pills">
              <span>💬 ${commentCount} Official .gov Comment${commentCount === 1 ? '' : 's'}</span>
              <span>•</span>
              <span>📄 Full Text &amp; Summary</span>
            </div>
            <div class="compact-actions">
              <button type="button" class="btn btn-outline btn-sm" data-contact-bill="${escapeHtml(bill.id)}">
                Contact Rep
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-open-bill="${escapeHtml(bill.id)}">
                Open Bill Page &amp; .gov Comments →
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  billsContainer.querySelectorAll('[data-open-bill]').forEach((btn) => {
    btn.addEventListener('click', () => openBillPage(btn.getAttribute('data-open-bill')));
  });

  billsContainer.querySelectorAll('[data-contact-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.getAttribute('data-contact-bill'));
      openContactModal(bill || null);
    });
  });
}

function openArgumentModal(bill) {
  activeArgumentBill = bill;
  argBillBadge.textContent = `${bill.chamber.toUpperCase()} • ${bill.billNumber}`;
  argumentModalTitle.textContent = `Submit an Official Argument on ${bill.billNumber}`;
  argFormError.classList.add('hidden');
  argFormSuccess.classList.add('hidden');
  argumentForm.reset();
  argCharCount.textContent = '0 / 600 characters';
  updateArgDirectEmailLink();
  argumentModal.classList.remove('hidden');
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

  const saved = state.selectedStateCode || loadSavedState();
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

    saveState(stateCode);

    const reps = data.votingRepresentatives || [];
    state.repsList = reps;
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
    const initialsForRep = (name) => {
      const cleaned = String(name || '')
        .replace(/^(sen\.|rep\.|del\.|u\.s\.\s+representative\s+—)\s+/i, '')
        .replace(/\(.*?\)/g, '')
        .trim();
      const parts = cleaned.split(/\s+/).filter(Boolean);
      if (!parts.length) return 'US';
      return (parts[0][0] + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
    };

    repsGrid.innerHTML = visible
      .map((rep) => {
        const checked = state.selectedRepIds.has(rep.id);
        return `
          <label class="rep-card ${checked ? 'selected' : ''}" data-rep-card="${escapeHtml(rep.id)}">
            <input type="checkbox" class="rep-checkbox" data-toggle-rep="${escapeHtml(rep.id)}" ${checked ? 'checked' : ''} />
            <div class="rep-info">
              <div class="rep-card-head">
                <span class="rep-mini-avatar" aria-hidden="true">${escapeHtml(initialsForRep(rep.name))}</span>
                <div>
                  <span class="rep-name" style="display:block;">${escapeHtml(rep.name)}</span>
                  <span class="rep-sub">${escapeHtml(rep.role)} • ${escapeHtml(rep.party)} • ${escapeHtml(rep.district)}</span>
                </div>
              </div>
              ${rep.bio ? `<p class="rep-bio">${escapeHtml(rep.bio)}</p>` : ''}
              <span class="rep-sub">Office: ${escapeHtml(rep.phone)}</span>
              <button
                type="button"
                class="rep-record-link"
                data-view-record-name="${escapeHtml(rep.name)}"
                data-view-record-state="${escapeHtml(rep.state)}"
                data-view-record-chamber="${escapeHtml(rep.chamber)}"
              >
                📋 View Full Voting Record
              </button>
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

    repsGrid.querySelectorAll('[data-view-record-name]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openVotingRecordModal({
          name: btn.getAttribute('data-view-record-name'),
          stateCode: btn.getAttribute('data-view-record-state'),
          chamber: btn.getAttribute('data-view-record-chamber')
        });
      });
    });
  }

  updateEmailPreview();
}

async function openVotingRecordModal({ name, stateCode, chamber }) {
  votingRecordEyebrow.textContent = `${(chamber || 'CONGRESS').toUpperCase()} • ${stateCode || 'US'} PUBLIC SERVICE PROFILE`;
  votingRecordTitle.textContent = `${name} — Voting Record`;
  votingRecordBody.innerHTML = '<div class="loading-state">Loading live voting record…</div>';
  votingRecordModal.classList.remove('hidden');

  try {
    const params = new URLSearchParams({ name, state: stateCode, chamber });
    const res = await fetch(`/api/voting-record?${params.toString()}`);
    const data = await res.json();
    const rep = data.representative || {};
    const votes = data.votes || [];
    const s = data.summary || { yea: 0, nay: 0, present: 0, notVoting: 0 };

    const initials = String(rep.name || 'US')
      .replace(/^(sen\.|rep\.|del\.|u\.s\.\s+representative\s+—)\s+/i, '')
      .replace(/\(.*?\)/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const mon = initials.length ? (initials[0][0] + (initials[initials.length - 1]?.[0] || '')).toUpperCase() : 'US';

    const voteBadgeClass = (v) => {
      if (v === 'YEA') return 'vote-yea';
      if (v === 'NAY') return 'vote-nay';
      if (v === 'PRESENT') return 'vote-present';
      return 'vote-notvoting';
    };

    votingRecordBody.innerHTML = `
      <div class="vr-profile-card">
        <div class="gov-avatar-wrap" aria-hidden="true">${escapeHtml(mon)}</div>
        <div>
          <strong style="font-size:1.02rem;color:var(--navy);">${escapeHtml(rep.name)}</strong>
          <div class="muted">${escapeHtml(rep.role || '')} ${rep.party ? `• ${escapeHtml(rep.party)}` : ''} • ${escapeHtml(rep.district || stateCode)}</div>
          <p class="rep-bio" style="font-size:0.86rem;margin-top:6px;">${escapeHtml(rep.bio || '')}</p>
        </div>
      </div>

      <div class="vr-summary-row">
        <div class="vr-stat"><strong style="color:#166534;">${s.yea}</strong><span>Voted YEA</span></div>
        <div class="vr-stat"><strong style="color:#991b1b;">${s.nay}</strong><span>Voted NAY</span></div>
        <div class="vr-stat"><strong style="color:#92400e;">${s.present}</strong><span>Present</span></div>
        <div class="vr-stat"><strong style="color:#475569;">${s.notVoting}</strong><span>Not Voting</span></div>
      </div>

      <div class="vr-list">
        ${votes
          .map(
            (v) => `
          <div class="vr-row">
            <div class="vr-bill-info">
              <div class="vr-bill-title">${escapeHtml(v.billNumber)} — ${escapeHtml(v.title)}</div>
              <div class="vr-bill-meta">Date: ${escapeHtml(v.date)} • Outcome: ${escapeHtml(v.result)} • <a href="${escapeHtml(
                v.officialUrl
              )}" target="_blank" rel="noopener noreferrer">Official Record ↗</a></div>
            </div>
            <span class="vote-pill ${voteBadgeClass(v.vote)}">${escapeHtml(v.vote)}</span>
          </div>
        `
          )
          .join('')}
      </div>

      <p class="delivery-note">${escapeHtml(data.note || '')} Last synced: ${escapeHtml(
        new Date(data.updatedAt).toLocaleTimeString()
      )}</p>
    `;
  } catch (err) {
    votingRecordBody.innerHTML = `<div class="empty-state">Failed to load voting record: ${escapeHtml(err.message)}</div>`;
  }
}

function loadSavedSigner() {
  try {
    const raw = localStorage.getItem(SIGNER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { name: '', county: '' };
  } catch {
    return { name: '', county: '' };
  }
}

function saveSigner() {
  try {
    localStorage.setItem(
      SIGNER_STORAGE_KEY,
      JSON.stringify({
        name: senderNameInput.value.trim(),
        county: senderCountyInput.value.trim()
      })
    );
  } catch {
    // ignore storage errors
  }
}

function buildFormattedMessageBody() {
  const name = senderNameInput.value.trim();
  const county = senderCountyInput.value.trim();
  const stInfo = state.states.find((s) => s.code === state.selectedStateCode);
  const stateName = stInfo?.name || state.selectedStateCode || '';
  const billRef = state.activeBill ? state.activeBill.billNumber : 'this upcoming vote';
  const rawMessage = messageBody.value.trim() || '[Your message will appear here]';

  const locationParts = [county, stateName].filter(Boolean);
  const locationText = locationParts.length ? ` from ${locationParts.join(', ')}` : '';
  const speaker = name || 'A constituent';
  const introLine = `${speaker}${locationText} says regarding ${billRef}:`;
  const signParts = [name || 'Constituent', county, state.selectedStateCode].filter(Boolean);
  const signature = `— ${signParts.join(' • ')}`;

  return `${introLine}\n\n"${rawMessage}"\n\n${signature}`;
}

function buildMailtoHref(selected) {
  if (!selected.length) return '#';
  const primary = selected[0];
  const ccList = selected.slice(1).map((r) => r.email);
  const subject = messageSubject.value.trim();
  const body = buildFormattedMessageBody();

  const params = [];
  if (ccList.length) params.push(`cc=${encodeURIComponent(ccList.join(','))}`);
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);

  return `mailto:${encodeURIComponent(primary.email)}${params.length ? '?' + params.join('&') : ''}`;
}

function updateEmailPreview() {
  const selected = getSelectedReps();
  formattedBodyPreview.textContent = buildFormattedMessageBody();

  if (!selected.length) {
    emailToPreview.textContent = 'Select at least one representative above';
    emailCcRow.classList.add('hidden');
    openMailtoBtn.href = '#';
    openMailtoBtn.classList.add('disabled');
    if (sendDirectEmailBtn) sendDirectEmailBtn.disabled = true;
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
  if (sendDirectEmailBtn) sendDirectEmailBtn.disabled = false;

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
    buildFormattedMessageBody()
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

quickStateSelect.addEventListener('change', (e) => {
  saveState(e.target.value);
});

openLocationBtn.addEventListener('click', () => openContactModal(null));
openVideoBtn.addEventListener('click', () => openVideoModal('Senate'));

document.querySelectorAll('[data-video-chamber]').forEach((btn) => {
  btn.addEventListener('click', () => setVideoChamber(btn.getAttribute('data-video-chamber')));
});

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

senderNameInput.addEventListener('input', () => {
  saveSigner();
  updateEmailPreview();
});
senderCountyInput.addEventListener('input', () => {
  saveSigner();
  updateEmailPreview();
});
async function sendDirectConstituentEmail() {
  const selected = getSelectedReps();
  if (!selected.length) return;
  const rawMsg = messageBody.value.trim();
  if (!rawMsg) {
    copyToast.textContent = 'Please write your message before sending.';
    copyToast.classList.remove('hidden');
    return;
  }

  const primary = selected[0];
  const ccList = selected.slice(1).map((r) => r.email);
  sendDirectEmailBtn.disabled = true;
  sendDirectEmailBtn.textContent = 'Sending…';
  copyToast.classList.add('hidden');

  try {
    const res = await fetch('/api/send-constituent-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: [primary.email],
        cc: ccList,
        subject: messageSubject.value.trim(),
        text: buildFormattedMessageBody()
      })
    });
    const data = await res.json();
    if (!res.ok) {
      copyToast.textContent = data.error || 'Could not send directly — try Open in Email App or Copy.';
      copyToast.classList.remove('hidden');
    } else {
      copyToast.textContent = `✓ ${data.message || 'Email sent!'}`;
      copyToast.classList.remove('hidden');
    }
  } catch (err) {
    copyToast.textContent = `Send error: ${err.message}`;
    copyToast.classList.remove('hidden');
  } finally {
    sendDirectEmailBtn.disabled = false;
    sendDirectEmailBtn.textContent = '✉ Send Email Directly (To / CC Pre-filled)';
  }
}

messageSubject.addEventListener('input', updateEmailPreview);
messageBody.addEventListener('input', updateEmailPreview);
sendDirectEmailBtn?.addEventListener('click', sendDirectConstituentEmail);
copyFullEmailBtn.addEventListener('click', copyFullEmail);

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-close-modal');
    if (id === 'videoModal') closeVideoModal();
    else document.getElementById(id)?.classList.add('hidden');
  });
});

argSideSelect.addEventListener('change', updateArgDirectEmailLink);

argStatementInput.addEventListener('input', () => {
  argCharCount.textContent = `${argStatementInput.value.length} / 600 characters`;
});

argumentForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeArgumentBill) return;
  argFormError.classList.add('hidden');
  argFormSuccess.classList.add('hidden');

  try {
    const res = await fetch('/api/arguments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        billId: activeArgumentBill.id,
        billNumber: activeArgumentBill.billNumber,
        side: argSideSelect.value,
        submitterName: argSubmitterInput.value.trim(),
        stateOrRegion: argRegionInput.value.trim(),
        contactEmail: argEmailInput.value.trim(),
        statement: argStatementInput.value.trim(),
        photoUrl: argPhotoUrlInput.value.trim(),
        sourceUrl: argSourceUrlInput.value.trim()
      })
    });
    const data = await res.json();
    if (!res.ok) {
      argFormError.textContent = data.error || 'Could not submit argument.';
      argFormError.classList.remove('hidden');
      return;
    }

    if (data.argument) {
      state.submittedArguments.unshift(data.argument);
      if (state.currentBillId) {
        const current = state.bills.find((b) => b.id === state.currentBillId);
        if (current) renderBillDetailPage(current);
      } else {
        renderBills();
      }
    }
    argFormSuccess.textContent = data.message || 'Official argument submitted!';
    argFormSuccess.classList.remove('hidden');
    argumentForm.reset();
    argCharCount.textContent = '0 / 600 characters';
  } catch (err) {
    argFormError.textContent = `Submission error: ${err.message}`;
    argFormError.classList.remove('hidden');
  }
});

[contactModal, courseModal, videoModal, argumentModal, votingRecordModal].forEach((backdrop) => {
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      if (backdrop === videoModal) closeVideoModal();
      else backdrop.classList.add('hidden');
    }
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    contactModal.classList.add('hidden');
    courseModal.classList.add('hidden');
    argumentModal.classList.add('hidden');
    votingRecordModal.classList.add('hidden');
    closeVideoModal();
  }
});

function setupSpotlightCarouselDrag() {
  let isDown = false;
  let startX = 0;
  let startScrollLeft = 0;
  let didDrag = false;

  spotlightGrid.addEventListener('mousedown', (e) => {
    // Allow clicking buttons/links normally, still track drag if moved
    isDown = true;
    didDrag = false;
    startX = e.pageX - spotlightGrid.offsetLeft;
    startScrollLeft = spotlightGrid.scrollLeft;
    spotlightGrid.classList.add('is-dragging');
  });

  window.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    spotlightGrid.classList.remove('is-dragging');
  });

  spotlightGrid.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const x = e.pageX - spotlightGrid.offsetLeft;
    const walk = x - startX;
    if (Math.abs(walk) > 6) {
      didDrag = true;
      e.preventDefault();
      spotlightGrid.scrollLeft = startScrollLeft - walk * 1.25;
    }
  });

  // Prevent accidental link/button click right after dragging
  spotlightGrid.addEventListener(
    'click',
    (e) => {
      if (didDrag) {
        e.preventDefault();
        e.stopPropagation();
        didDrag = false;
      }
    },
    true
  );

  // Prevent native image/link ghost-drag inside carousel
  spotlightGrid.addEventListener('dragstart', (e) => e.preventDefault());

  const scrollAmount = () => Math.max(320, spotlightGrid.clientWidth * 0.72);
  carouselPrevBtn?.addEventListener('click', () => {
    spotlightGrid.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
  });
  carouselNextBtn?.addEventListener('click', () => {
    spotlightGrid.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
  });
}

setupSpotlightCarouselDrag();

// Boot
async function init() {
  try {
    const [billsRes, coursesRes, statesRes, spotlightRes, argsRes] = await Promise.all([
      fetch('/api/bills'),
      fetch('/api/courses'),
      fetch('/api/states'),
      fetch('/api/spotlight'),
      fetch('/api/arguments')
    ]);
    const billsData = await billsRes.json();
    const coursesData = await coursesRes.json();
    const statesData = await statesRes.json();
    const spotlightData = await spotlightRes.json();
    const argsData = await argsRes.json();

    state.bills = billsData.bills || [];
    state.spotlightBills = spotlightData.topBills || [];
    state.submittedArguments = argsData.arguments || [];
    state.courses = coursesData.courses || [];
    state.states = statesData.states || [];
    state.senateRoster = statesData.senateRoster || [];
    state.selectedStateCode = loadSavedState();

    spotlightSourceBadge.textContent =
      spotlightData.source === 'live-rss+curated'
        ? 'Live Mainstream News & Broadcasts'
        : 'Mainstream News & Broadcasts';

    const savedSigner = loadSavedSigner();
    senderNameInput.value = savedSigner.name || '';
    senderCountyInput.value = savedSigner.county || '';

    populateStateDropdowns();
    refreshStateSelectors();

    const houseCount = state.bills.filter((b) => b.chamber === 'House').length;
    const senateCount = state.bills.filter((b) => b.chamber === 'Senate').length;
    statTotal.textContent = String(state.bills.length);
    statHouse.textContent = String(houseCount);
    statSenate.textContent = String(senateCount);

    const isLive = billsData.source === 'congress.gov-live';
    syncStatus.innerHTML = `<span class="pulse-dot"></span><span>${
      isLive ? 'Live Congress.gov Sync' : 'Live Roll Call Ready'
    }</span>`;
    lastUpdatedMeta.textContent = `Last updated: ${new Date(billsData.updatedAt).toLocaleTimeString()}`;

    renderSpotlight();
    renderTopicPills();
    renderBills();
    renderCoursesDirectory();

    // Support direct shareable links like /?bill=hr-8070-119
    const initialBillId = new URLSearchParams(window.location.search).get('bill');
    if (initialBillId) {
      openBillPage(initialBillId, false);
    }

    window.addEventListener('popstate', () => {
      const billId = new URLSearchParams(window.location.search).get('bill');
      if (billId) openBillPage(billId, false);
      else closeBillPage(false);
    });

    setInterval(updateLiveTickers, 1000);
  } catch (err) {
    billsContainer.innerHTML = `<div class="empty-state">Failed to load legislative data: ${escapeHtml(err.message)}</div>`;
  }
}

init();
