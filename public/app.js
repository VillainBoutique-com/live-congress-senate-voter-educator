const STORAGE_KEY = 'lcv_voter_state_v2';
const SIGNER_STORAGE_KEY = 'lcv_voter_signer_v1';
const THEME_STORAGE_KEY = 'kwyvf_theme';
const SAVED_BILLS_KEY = 'kwyvf_saved_bills_v1';

function loadSavedBillIds() {
  try {
    const raw = localStorage.getItem(SAVED_BILLS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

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
  debateView: 'both',
  currentBillId: null,
  activeBill: null,
  selectedStateCode: '',
  repsList: [],
  repFilter: '',
  selectedRepIds: new Set(),
  savedBillIds: loadSavedBillIds()
};

// DOM refs
const homeLogoLink = document.getElementById('homeLogoLink');
const homeView = document.getElementById('homeView');
const billDetailView = document.getElementById('billDetailView');
const spotlightGrid = document.getElementById('spotlightGrid');
const spotlightSourceBadge = document.getElementById('spotlightSourceBadge');
const carouselPrevBtn = document.getElementById('carouselPrevBtn');
const carouselNextBtn = document.getElementById('carouselNextBtn');
const billsContainer = document.getElementById('billsContainer');
const coursesGrid = document.getElementById('coursesGrid');
const guidesSection = document.getElementById('guidesSection');
const trendingList = document.getElementById('trendingList');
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
const themeToggleBtn = document.getElementById('themeToggleBtn');
const socialToast = document.getElementById('socialToast');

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
const hpWebsiteInput = document.getElementById('hpWebsiteInput');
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
let toastTimer = null;

// Theme Helpers
function applyTheme(theme) {
  const isDark = theme === 'dark';
  if (isDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  if (themeToggleBtn) {
    themeToggleBtn.textContent = isDark ? 'PRINT' : 'NIGHT';
    themeToggleBtn.title = isDark ? 'Switch to Print Edition (Light)' : 'Switch to Night Edition (Dark)';
    themeToggleBtn.setAttribute('aria-label', themeToggleBtn.title);
  }
}

function initTheme() {
  let saved = 'light';
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
  } catch {
    saved = 'light';
  }
  applyTheme(saved);
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  applyTheme(next);
}

initTheme();

// UI Helpers
function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function verifiedBadgeSvg(type = 'gov') {
  const fill = type === 'senate' ? '#0a0a0a' : '#e50914';
  return `<svg class="verified-icon" viewBox="0 0 24 24" aria-label="Verified official .gov office"><circle cx="12" cy="12" r="10" fill="${fill}"/><path d="M9.8 15.8L6.5 12.5l1.4-1.4 1.9 1.9 5.3-5.3 1.4 1.4-6.7 6.7z" fill="#ffffff"/></svg>`;
}

function formatRelativeTime(iso) {
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return 'recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  return new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function showSocialToast(message) {
  if (!socialToast) return;
  socialToast.textContent = message;
  socialToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    socialToast.classList.add('hidden');
  }, 2200);
}

function persistSavedBills() {
  try {
    localStorage.setItem(SAVED_BILLS_KEY, JSON.stringify([...state.savedBillIds]));
  } catch {
    // ignore storage errors
  }
}

function toggleSaveBill(billId) {
  if (!billId) return;
  if (state.savedBillIds.has(billId)) {
    state.savedBillIds.delete(billId);
    showSocialToast('Removed from Saved');
  } else {
    state.savedBillIds.add(billId);
    showSocialToast('Saved to your bookmarks');
  }
  persistSavedBills();

  if (state.currentBillId === billId) {
    const bill = state.bills.find((b) => b.id === billId);
    if (bill) renderBillDetailPage(bill);
  } else {
    renderBills();
  }
}

async function shareBillUrl(bill) {
  const urlObj = new URL(window.location.href);
  urlObj.searchParams.set('bill', bill.id);
  const shareUrl = urlObj.toString();

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${bill.billNumber}: ${bill.title}`,
        text: `Check out the live vote countdown and official .gov YES/NO debate for ${bill.billNumber}.`,
        url: shareUrl
      });
      return;
    } catch {
      // Fall through to clipboard copy if cancelled or unsupported
    }
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    showSocialToast('Link copied to clipboard');
  } catch {
    showSocialToast('Share URL ready in your address bar');
  }
}

function getInitials(name) {
  const cleaned = String(name || '')
    .replace(/^(rep\.|sen\.|del\.|office of|u\.s\.\s+representative\s+—)\s+/i, '')
    .replace(/\(.*?\)/g, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'US';
  return (parts[0][0] + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
}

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

// Congress.gov publishes no floor vote times, so a bill without one shows its real latest action date.
function noVoteText(bill) {
  return bill.latestActionDate ? `ACTION ${bill.latestActionDate}` : 'NO VOTE SET';
}

function getRollCallSnapshot(bill) {
  const now = Date.now();
  const startMs = new Date(bill.scheduledVoteAt).getTime();
  const durationMin = bill.rollCallDurationMinutes || (bill.chamber === 'Senate' ? 20 : 15);
  const endMs = startMs + durationMin * 60 * 1000;

  if (!bill.scheduledVoteAt || Number.isNaN(startMs)) {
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
  if (snap.phase === 'pending') {
    return '<p class="rollcall-status-text">No roll call is scheduled for this bill yet.</p>';
  }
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

  return `<p class="rollcall-status-text">Floor voting window concluded — awaiting final clerk certification.</p>`;
}

function getRepTimingSummary(bill, snap) {
  const stCode = state.selectedStateCode;
  if (!stCode || snap.phase === 'pending') return '';
  const stInfo = state.states.find((s) => s.code === stCode);
  const now = Date.now();

  if (bill.chamber === 'Senate') {
    const mySenators = state.senateRoster
      .map((s, idx) => ({ ...s, rank: idx + 1 }))
      .filter((s) => s.state === stCode);
    if (!mySenators.length) return '';
    const total = state.senateRoster.length || 100;
    const parts = mySenators.map((sen) => {
      const offsetMs = ((sen.rank - 1) / total) * snap.durationMin * 60 * 1000;
      const estMs = snap.startMs + offsetMs;
      if (now >= estMs - 45000 && now < estMs + 45000) return `${sen.name} ON DECK`;
      if (now >= estMs + 45000) return `${sen.name} cast (~${formatShortTime(estMs)})`;
      return `${sen.name} ~${formatShortTime(estMs)}`;
    });
    return `⏱️ Your ${stInfo?.name || stCode} Senators: ${parts.join(' • ')}`;
  }

  if (snap.phase === 'voting_now') {
    return `⏱️ Your ${stInfo?.name || stCode} House Rep window is open (${formatDurationMs(snap.remainingToCloseMs)} left)`;
  }
  return `⏱️ Your ${stInfo?.name || stCode} House Rep window: ${formatShortTime(snap.startMs)} – ${formatShortTime(snap.endMs)}`;
}

function renderYourRepTimingHtml(bill, snap) {
  if (snap.phase === 'pending') {
    return '<p class="rep-eta-prompt">No floor vote is scheduled for this bill yet, so there is no voting time to show.</p>';
  }
  const stCode = state.selectedStateCode;
  if (!stCode) {
    return `<p class="rep-eta-prompt">Pick <strong>Your State</strong> on the left to see approximately when your ${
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
              statusText = 'ON DECK / VOTING NOW';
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
    if (timerEl) {
      if (snap.phase === 'voting_now') {
        if (labelEl) labelEl.textContent = 'LIVE FLOOR SESSION • CLOSES IN';
        timerEl.textContent = labelEl
          ? formatDurationMs(snap.remainingToCloseMs)
          : `LIVE • ${formatDurationMs(snap.remainingToCloseMs)}`;
        timerEl.classList.add('is-live');
      } else if (snap.phase === 'scheduled') {
        if (labelEl) labelEl.textContent = bill.chamber === 'House' ? 'HOUSE VOTE STARTS IN' : 'SENATE VOTE STARTS IN';
        timerEl.textContent = labelEl
          ? formatDurationMs(snap.remainingToStartMs)
          : `IN ${formatDurationMs(snap.remainingToStartMs)}`;
        timerEl.classList.remove('is-live');
      } else if (snap.phase === 'pending') {
        if (labelEl) labelEl.textContent = 'LATEST ACTION';
        timerEl.textContent = labelEl ? bill.latestActionDate || 'NOT SCHEDULED' : noVoteText(bill);
        timerEl.classList.remove('is-live');
      } else {
        if (labelEl) labelEl.textContent = 'FLOOR STATUS';
        timerEl.textContent = 'CONCLUDED';
        timerEl.classList.remove('is-live');
      }
    }

    const whoEl = document.querySelector(`[data-who-voting="${bill.id}"]`);
    if (whoEl) whoEl.innerHTML = renderWhoIsVotingHtml(bill, snap);

    const repEtaEl = document.querySelector(`[data-rep-eta="${bill.id}"]`);
    if (repEtaEl) repEtaEl.innerHTML = renderYourRepTimingHtml(bill, snap);

    const compactEtaEl = document.querySelector(`[data-compact-eta="${bill.id}"]`);
    if (compactEtaEl) {
      const etaText = getRepTimingSummary(bill, snap);
      compactEtaEl.textContent = etaText;
      compactEtaEl.classList.toggle('hidden', !etaText);
    }

    const spotTimerEl = document.querySelector(`[data-spotlight-timer="${bill.id}"]`);
    if (spotTimerEl) {
      if (snap.phase === 'voting_now') {
        spotTimerEl.textContent = `LIVE • ${formatDurationMs(snap.remainingToCloseMs)}`;
        spotTimerEl.classList.add('is-live');
      } else if (snap.phase === 'scheduled') {
        spotTimerEl.textContent = `IN ${formatDurationMs(snap.remainingToStartMs)}`;
        spotTimerEl.classList.remove('is-live');
      } else {
        spotTimerEl.textContent = snap.phase === 'pending' ? noVoteText(bill) : 'CONCLUDED';
        spotTimerEl.classList.remove('is-live');
      }
    }
  }
}

function renderSpotlight() {
  if (!state.spotlightBills.length) {
    spotlightGrid.innerHTML = '<div class="empty-state">No cover stories available yet.</div>';
    return;
  }

  spotlightGrid.innerHTML = state.spotlightBills
    .map((item, idx) => {
      const fullBill = state.bills.find((b) => b.id === item.billId) || item;
      const snap = getRollCallSnapshot(fullBill);
      const isLiveNow = snap.phase === 'voting_now';
      const numLabel = String(idx + 1).padStart(2, '0');
      const commentCount = state.submittedArguments.filter((a) => a.billId === item.billId).length;
      const timerText = isLiveNow
        ? `LIVE • ${formatDurationMs(snap.remainingToCloseMs)}`
        : snap.phase === 'scheduled'
          ? `IN ${formatDurationMs(snap.remainingToStartMs)}`
          : snap.phase === 'pending'
            ? noVoteText(fullBill)
            : 'CONCLUDED';

      return `
        <article class="spotlight-card" data-open-spotlight="${escapeHtml(item.billId)}">
          <div>
            <div class="spot-band">
              <span class="spot-num">${numLabel}</span>
              <div class="spot-band-meta">
                <span class="spot-chamber">${escapeHtml(item.chamber)} • ${escapeHtml(item.billNumber)}</span>
                <span class="spotlight-countdown ${isLiveNow ? 'is-live' : ''}" data-spotlight-timer="${escapeHtml(item.billId)}">
                  ${escapeHtml(timerText)}
                </span>
              </div>
            </div>
            <div class="spot-body">
              <span class="mag-kicker">${escapeHtml(item.topicTag || 'CONGRESS')}</span>
              <h3 class="spotlight-title">${escapeHtml(item.title)}</h3>
              <p class="spotlight-why">${escapeHtml(item.whyInTheNews || '')}</p>
            </div>
          </div>

          <div>
            <div class="spotlight-meta">
              ${item.articleCount} NEWS STORIES · ${commentCount} .GOV REPLIES
            </div>
            <div class="spotlight-actions">
              <button type="button" class="btn btn-outline btn-sm" data-jump-bill="${escapeHtml(item.billId)}">
                READ FEATURE →
              </button>
              <button type="button" class="btn btn-primary btn-sm" data-contact-bill="${escapeHtml(item.billId)}">
                WRITE REP
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  spotlightGrid.querySelectorAll('[data-open-spotlight]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) return;
      openBillPage(card.getAttribute('data-open-spotlight'));
    });
  });

  spotlightGrid.querySelectorAll('[data-jump-bill]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openBillPage(btn.getAttribute('data-jump-bill'));
    });
  });

  spotlightGrid.querySelectorAll('[data-contact-bill]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bill = state.bills.find((b) => b.id === btn.getAttribute('data-contact-bill'));
      openContactModal(bill || null);
    });
  });
}

function renderTrendingRail() {
  if (!trendingList) return;
  if (!state.spotlightBills.length) {
    trendingList.innerHTML = '<p class="muted">No trending dispatches yet.</p>';
    return;
  }

  trendingList.innerHTML = state.spotlightBills
    .slice(0, 5)
    .map((item, idx) => {
      const numLabel = String(idx + 1).padStart(2, '0');
      const commentCount = state.submittedArguments.filter((a) => a.billId === item.billId).length;
      const isLive = item.voteState === 'voting_now';
      return `
        <button type="button" class="trending-row" data-trending-bill="${escapeHtml(item.billId)}">
          <span class="trending-rank">${numLabel}</span>
          <span>
            <span class="trending-name">${escapeHtml(item.billNumber)} — ${escapeHtml(item.title)}</span>
            <span class="trending-stats">${escapeHtml(item.chamber)}${isLive ? ' • LIVE NOW' : ''} · ${item.articleCount} news · ${commentCount} .GOV</span>
          </span>
        </button>
      `;
    })
    .join('');

  trendingList.querySelectorAll('[data-trending-bill]').forEach((btn) => {
    btn.addEventListener('click', () => openBillPage(btn.getAttribute('data-trending-bill')));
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
  savedStateLabel.textContent = match ? `${match.code} REPS` : 'YOUR REPS';
  if (quickStateSelect.value !== code) quickStateSelect.value = code;
  if (stateSelect.value !== code) stateSelect.value = code;
}

function populateStateDropdowns() {
  const optionsHtml = state.states
    .map((s) => `<option value="${escapeHtml(s.code)}">${escapeHtml(s.name)} (${escapeHtml(s.code)})</option>`)
    .join('');

  stateSelect.innerHTML = '<option value="">— Choose your state —</option>' + optionsHtml;
  quickStateSelect.innerHTML = '<option value="">ALL STATES</option>' + optionsHtml;
}

function renderTopicPills() {
  const topics = ['All', ...new Set(state.bills.map((b) => b.topicTag).filter(Boolean))];
  topicPills.innerHTML = topics
    .map(
      (t) =>
        `<button type="button" class="topic-pill ${state.topic === t ? 'active' : ''}" data-topic="${escapeHtml(t)}">${escapeHtml(
          t === 'All' ? 'All Topics' : t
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
    if (state.chamber === 'Saved') {
      if (!state.savedBillIds.has(bill.id)) return false;
    } else if (state.chamber !== 'All' && bill.chamber !== state.chamber) {
      return false;
    }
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

function syncChamberTabs() {
  document.querySelectorAll('.feed-tabs [data-chamber]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-chamber') === state.chamber);
  });
}

function setActiveNav(navKey) {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-nav') === navKey);
  });
}

function openBillPage(billId, pushHistory = true) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) {
    closeBillPage(false);
    return;
  }
  state.currentBillId = bill.id;
  state.debateView = 'both';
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

function renderPortraitHtml(photoUrl, name, sizeClass = 'gov-avatar-wrap') {
  const initials = escapeHtml(getInitials(name));
  if (photoUrl) {
    return `<span class="${sizeClass}" aria-hidden="true"><img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(
      name
    )}" loading="lazy" onerror="this.remove();" /></span>`;
  }
  return `<span class="${sizeClass}" aria-hidden="true">${initials}</span>`;
}

function renderReplyCardHtml(item, side) {
  const isYes = side === 'for';
  return `
    <article class="reply-card">
      ${renderPortraitHtml(item.photoUrl, item.submitterName, 'gov-avatar-wrap')}
      <div class="reply-main">
        <div class="reply-meta">
          <button
            type="button"
            class="reply-author reply-author-btn"
            data-open-member-name="${escapeHtml(item.submitterName)}"
            data-open-member-state="${escapeHtml(item.memberState || '')}"
            data-open-member-chamber="${escapeHtml(item.memberChamber || '')}"
          >
            ${escapeHtml(item.submitterName)}
            ${verifiedBadgeSvg(item.verifiedDomain?.includes('senate') ? 'senate' : 'gov')}
          </button>
          <span class="quad-pill ${isYes ? 'quad-yes' : 'quad-no'}">${isYes ? 'VOTING YES' : 'VOTING NO'}</span>
        </div>
        <div class="reply-sub">
          ${escapeHtml(item.stateOrRegion)} · @${escapeHtml(item.verifiedDomain || 'gov')} · ${escapeHtml(
    formatRelativeTime(item.submittedAt)
  )}
        </div>
        <p class="reply-text">“${escapeHtml(item.statement)}”</p>
        <div class="reply-footer">
          <span class="muted">Verified .gov Statement (Posted Unfiltered)</span>
          ${
            item.sourceUrl
              ? `<a class="source-link" href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official Profile / Source ↗</a>`
              : ''
          }
        </div>
      </div>
    </article>
  `;
}

function renderBillDetailPage(bill) {
  const isHouse = bill.chamber === 'House';
  const snap = getRollCallSnapshot(bill);
  const isLiveNow = snap.phase === 'voting_now';
  const statusLive = isLiveNow || bill.voteStatus === 'On Floor Today';
  const isSaved = state.savedBillIds.has(bill.id);
  const voteDate = new Date(bill.scheduledVoteAt).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

  const timerLabel = isLiveNow
    ? 'LIVE FLOOR SESSION • CLOSES IN'
    : snap.phase === 'pending'
      ? 'LATEST ACTION'
      : isHouse
      ? 'HOUSE VOTE STARTS IN'
      : 'SENATE VOTE STARTS IN';
  const timerValue = isLiveNow
    ? formatDurationMs(snap.remainingToCloseMs)
    : snap.phase === 'scheduled'
      ? formatDurationMs(snap.remainingToStartMs)
      : snap.phase === 'pending'
        ? bill.latestActionDate || 'NOT SCHEDULED'
        : 'CONCLUDED';

  const coursesHtml = (bill.relatedCourses || [])
    .map(
      (c) =>
        `<button type="button" class="course-chip" data-open-course="${escapeHtml(c.id)}">
          ${escapeHtml(c.title)} (${escapeHtml(c.duration)})
        </button>`
    )
    .join('');

  const submittedYes = state.submittedArguments.filter(
    (a) => a.billId === bill.id && (a.side === 'for' || a.side === 'repYes' || a.side === 'demYes')
  );
  const submittedNo = state.submittedArguments.filter(
    (a) => a.billId === bill.id && (a.side === 'against' || a.side === 'repNo' || a.side === 'demNo')
  );

  const showYes = state.debateView === 'both' || state.debateView === 'yes';
  const showNo = state.debateView === 'both' || state.debateView === 'no';
  const singleCol = state.debateView !== 'both';

  const yesContext = bill.argumentsFor || [];
  const noContext = bill.argumentsAgainst || [];

  billDetailView.innerHTML = `
    <div class="feature-topbar">
      <button type="button" class="btn btn-outline btn-sm" id="backToBillsBtn">← FRONT PAGE</button>
      <span class="mag-kicker">FEATURE DISPATCH // ${escapeHtml(bill.billNumber)}</span>
      <div style="display:flex;gap:8px;align-items:center;">
        <button type="button" class="btn btn-outline btn-sm" data-save-bill="${escapeHtml(bill.id)}">
          ${isSaved ? 'SAVED ✓' : 'SAVE'}
        </button>
        <button type="button" class="btn btn-outline btn-sm" id="copyBillLinkBtn">SHARE LINK</button>
      </div>
    </div>

    <header class="feature-header">
      <div class="feature-meta-line">
        <span class="badge ${isHouse ? 'badge-house' : 'badge-senate'}">${isHouse ? 'U.S. HOUSE' : 'U.S. SENATE'}</span>
        <span class="badge badge-billnum">${escapeHtml(bill.billNumber)}</span>
        <span class="badge ${statusLive ? 'badge-status-live' : 'badge-status-soon'}">${escapeHtml(
          isLiveNow ? 'LIVE ON FLOOR' : bill.voteStatus
        )}</span>
        <span class="mag-kicker">${escapeHtml(bill.topicTag || bill.policyArea)}</span>
      </div>

      <h1 class="feature-title">${escapeHtml(bill.title)}</h1>
      <p class="feature-deck">${escapeHtml(bill.plainEnglishBrief)}</p>

      <div class="feature-byline">
        <span>SPONSOR: ${escapeHtml(bill.sponsor)}</span>
        <span>•</span>
        <span>STATUS: ${escapeHtml(bill.status)}</span>
      </div>
    </header>

    <!-- Framed Live Floor Dispatch Box -->
    <section class="feature-dispatch-box ${isLiveNow ? 'is-live' : ''}" aria-label="Live floor roll-call schedule">
      <div class="dispatch-top">
        <div>
          <span class="mag-kicker" data-timer-label="${escapeHtml(bill.id)}">${escapeHtml(timerLabel)}</span>
          <div class="countdown-timer ${isLiveNow ? 'is-live' : ''}" data-timer-bill="${escapeHtml(bill.id)}">${escapeHtml(timerValue)}</div>
          <span class="muted">${
            snap.phase === 'pending'
              ? 'No floor vote time is published yet. Check Congress.gov for scheduling.'
              : `${isLiveNow ? 'Opened' : 'Target'}: ${escapeHtml(voteDate)}`
          }</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="watch-floor-btn" data-watch-chamber="${escapeHtml(bill.chamber)}">
            WATCH LIVE ${isHouse ? 'HOUSE' : 'SENATE'} FLOOR
          </button>
          <button type="button" class="btn btn-primary btn-sm" data-contact-bill="${escapeHtml(bill.id)}">
            WRITE YOUR REP →
          </button>
        </div>
      </div>

      <div class="dispatch-grid">
        <div>
          <span class="floor-context-label">WHO IS CURRENTLY VOTING</span>
          <div data-who-voting="${escapeHtml(bill.id)}">${renderWhoIsVotingHtml(bill, snap)}</div>
        </div>
        <div>
          <span class="floor-context-label">WHEN YOUR REPRESENTATIVE VOTES</span>
          <div data-rep-eta="${escapeHtml(bill.id)}">${renderYourRepTimingHtml(bill, snap)}</div>
        </div>
      </div>
    </section>

    <!-- Point / Counterpoint Spread ("ON THE RECORD") -->
    <section class="on-record-spread" aria-label="On the record .gov lawmaker debate">
      <div class="on-record-band">
        <div>
          <span class="mag-kicker">ON THE RECORD // VERIFIED .GOV STATEMENTS</span>
          <h3>Senators &amp; Representatives in the Comments</h3>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" data-submit-arg="${escapeHtml(bill.id)}">
          + SUBMIT .GOV STATEMENT
        </button>
      </div>

      <div class="debate-filter-bar" role="tablist" aria-label="Filter debate columns">
        <button type="button" class="topic-pill ${state.debateView === 'both' ? 'active' : ''}" data-debate-view="both">SIDE-BY-SIDE SPREAD</button>
        <button type="button" class="topic-pill ${state.debateView === 'yes' ? 'active' : ''}" data-debate-view="yes">YES COLUMN (${submittedYes.length})</button>
        <button type="button" class="topic-pill ${state.debateView === 'no' ? 'active' : ''}" data-debate-view="no">NO COLUMN (${submittedNo.length})</button>
      </div>

      <div class="both-sides-grid ${singleCol ? 'single-col' : ''}">
        ${
          showYes
            ? `
          <div class="side-col">
            <div class="side-col-header is-yes">
              <span>THE CASE FOR YES (${submittedYes.length} ON THE RECORD)</span>
              <span class="quad-pill quad-yes">YES</span>
            </div>
            ${
              submittedYes.length
                ? `<div class="reply-list">${submittedYes.map((item) => renderReplyCardHtml(item, 'for')).join('')}</div>`
                : `<p class="gov-comment-empty">No direct <code>.gov</code> YES statements yet. Any Member of Congress can email <strong>statements@knowwhatyourvotingfor.com</strong> or click <strong>+ SUBMIT .GOV STATEMENT</strong> to go on the record unfiltered.</p>`
            }
            ${
              yesContext.length
                ? `<div class="floor-context-block">
                    <span class="floor-context-label">FROM THE FLOOR &amp; COMMITTEE RECORD (SUPPORTERS)</span>
                    <ul class="floor-context-list">${yesContext.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
                  </div>`
                : ''
            }
          </div>
        `
            : ''
        }

        ${
          showNo
            ? `
          <div class="side-col">
            <div class="side-col-header is-no">
              <span>THE CASE FOR NO (${submittedNo.length} ON THE RECORD)</span>
              <span class="quad-pill quad-no">NO</span>
            </div>
            ${
              submittedNo.length
                ? `<div class="reply-list">${submittedNo.map((item) => renderReplyCardHtml(item, 'against')).join('')}</div>`
                : `<p class="gov-comment-empty">No direct <code>.gov</code> NO statements yet. Any Member of Congress can email <strong>statements@knowwhatyourvotingfor.com</strong> or click <strong>+ SUBMIT .GOV STATEMENT</strong> to go on the record unfiltered.</p>`
            }
            ${
              noContext.length
                ? `<div class="floor-context-block">
                    <span class="floor-context-label">FROM THE FLOOR &amp; COMMITTEE RECORD (OPPONENTS)</span>
                    <ul class="floor-context-list">${noContext.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
                  </div>`
                : ''
            }
          </div>
        `
            : ''
        }
      </div>
    </section>

    <!-- The Fine Print, Decoded -->
    <section class="fine-print-section" aria-label="Legislative breakdown and primary sources">
      <div>
        <span class="mag-kicker">THE FINE PRINT, DECODED</span>
        <h2 style="margin:2px 0 0;font-family:var(--font-serif);font-size:1.6rem;font-weight:900;">Primary Sources &amp; Legislative Text</h2>
      </div>

      ${
        bill.currentLaw
          ? `<div class="receipt-box"><h4>What Current Federal Law Does</h4><p>${escapeHtml(bill.currentLaw)}</p></div>`
          : ''
      }

      <div class="receipt-box">
        <h4>Key Provisions &amp; Statutory Changes</h4>
        <ul class="provisions-list">
          ${(bill.keyProvisions || []).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
        </ul>
        ${bill.fiscalImpact ? `<p style="margin-top:10px;"><strong>CBO / Fiscal Impact:</strong> ${escapeHtml(bill.fiscalImpact)}</p>` : ''}
      </div>

      <div class="fine-print-grid">
        <div class="receipt-box">
          <h4>Official Government Texts</h4>
          <div class="source-links">
            <a class="source-link" href="${escapeHtml(bill.officialSources.congressUrl)}" target="_blank" rel="noopener noreferrer">CONGRESS.GOV ↗</a>
            <a class="source-link" href="${escapeHtml(bill.officialSources.fullTextUrl)}" target="_blank" rel="noopener noreferrer">FULL BILL TEXT ↗</a>
            <a class="source-link" href="${escapeHtml(bill.officialSources.govInfoPdfUrl)}" target="_blank" rel="noopener noreferrer">GOVINFO PDF ↗</a>
          </div>
          <p class="muted" style="margin-top:10px;font-size:0.8rem;">${escapeHtml(bill.voteWindowNote || bill.officialSources.crsNote || '')}</p>
        </div>

        <div class="receipt-box">
          <h4>Primer Guides on This Subject</h4>
          <div class="course-chips">${coursesHtml || '<span class="muted">General civic guide</span>'}</div>
        </div>
      </div>

      <div class="bill-contact-bar">
        <div>
          <span class="mag-kicker">CONSTITUENT VOICE</span>
          <strong style="display:block;font-family:var(--font-serif);font-size:1.25rem;margin-top:2px;">Write Your Delegation on ${escapeHtml(bill.billNumber)}</strong>
          <span class="muted">Pick your state, select one or all representatives to CC, and send with the bill in the subject line.</span>
        </div>
        <button type="button" class="btn btn-inverted" style="width:auto;" data-contact-bill="${escapeHtml(bill.id)}">
          WRITE YOUR DELEGATION →
        </button>
      </div>
    </section>
  `;

  document.getElementById('backToBillsBtn')?.addEventListener('click', () => closeBillPage(true));
  document.getElementById('copyBillLinkBtn')?.addEventListener('click', () => shareBillUrl(bill));

  billDetailView.querySelectorAll('[data-debate-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.debateView = btn.getAttribute('data-debate-view');
      renderBillDetailPage(bill);
    });
  });

  billDetailView.querySelectorAll('[data-save-bill]').forEach((btn) => {
    btn.addEventListener('click', () => toggleSaveBill(bill.id));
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
  billDetailView.querySelectorAll('[data-open-member-name]').forEach((btn) => {
    btn.addEventListener('click', () =>
      openVotingRecordModal({
        name: btn.getAttribute('data-open-member-name'),
        stateCode: btn.getAttribute('data-open-member-state') || state.selectedStateCode || 'US',
        chamber: btn.getAttribute('data-open-member-chamber') || bill.chamber
      })
    );
  });
}

function renderBills() {
  const filtered = getFilteredBills();

  if (!filtered.length) {
    billsContainer.innerHTML =
      state.chamber === 'Saved'
        ? '<div class="empty-state">No saved dispatches yet. Click SAVE on any bill to bookmark it here.</div>'
        : '<div class="empty-state">No active bills match this filter. Try clearing your search or selecting ALL DESKS.</div>';
    return;
  }

  billsContainer.innerHTML = filtered
    .map((bill) => {
      const isHouse = bill.chamber === 'House';
      const snap = getRollCallSnapshot(bill);
      const isLiveNow = snap.phase === 'voting_now';
      const isSaved = state.savedBillIds.has(bill.id);
      const timerValue = isLiveNow
        ? `LIVE • ${formatDurationMs(snap.remainingToCloseMs)}`
        : snap.phase === 'scheduled'
          ? `IN ${formatDurationMs(snap.remainingToStartMs)}`
          : snap.phase === 'pending'
            ? noVoteText(bill)
            : 'CONCLUDED';

      const billArgs = state.submittedArguments.filter((a) => a.billId === bill.id);
      const latestArg = billArgs[0];
      const yesArgCount = billArgs.filter((a) => a.side === 'for' || a.side === 'repYes' || a.side === 'demYes').length;
      const noArgCount = billArgs.filter((a) => a.side === 'against' || a.side === 'repNo' || a.side === 'demNo').length;
      const etaText = getRepTimingSummary(bill, snap);

      const pullQuoteHtml = latestArg
        ? `
          <blockquote class="story-pullquote">
            <span class="story-pullquote-meta">ON THE RECORD // ${escapeHtml(latestArg.submitterName)} (${escapeHtml(
            latestArg.side === 'against' || latestArg.side === 'repNo' || latestArg.side === 'demNo' ? 'NO' : 'YES'
          )})</span>
            “${escapeHtml(latestArg.statement)}”
          </blockquote>
        `
        : bill.argumentsFor?.[0]
          ? `
          <blockquote class="story-pullquote">
            <span class="story-pullquote-meta">FROM THE FLOOR DEBATE // YES VS. NO</span>
            “${escapeHtml(bill.argumentsFor[0])}”
          </blockquote>
        `
          : '';

      return `
        <article class="story-card" id="bill-card-${escapeHtml(bill.id)}" data-open-bill="${escapeHtml(bill.id)}">
          <div class="story-plate ${isHouse ? 'is-house' : 'is-senate'}">
            <span class="plate-chamber">${isHouse ? 'U.S. HOUSE' : 'U.S. SENATE'}</span>
            <div class="plate-billnum">${escapeHtml(bill.billNumber)}</div>
            <div class="plate-clock ${isLiveNow ? 'is-live' : ''}" data-timer-bill="${escapeHtml(bill.id)}">
              ${escapeHtml(timerValue)}
            </div>
          </div>

          <div class="story-body">
            <span class="story-kicker">${escapeHtml(bill.topicTag || bill.policyArea)} // ${escapeHtml(bill.sponsor)}</span>
            <h3 class="story-headline">${escapeHtml(bill.title)}</h3>
            <p class="story-deck">${escapeHtml(bill.plainEnglishBrief)}</p>
            ${pullQuoteHtml}
            <div class="story-eta-line ${etaText ? '' : 'hidden'}" data-compact-eta="${escapeHtml(bill.id)}">
              ${escapeHtml(etaText)}
            </div>
            <div class="story-actions">
              <button type="button" class="story-action-btn is-primary-link" data-open-bill="${escapeHtml(bill.id)}">
                READ FEATURE &amp; .GOV DEBATE (${billArgs.length}) →
              </button>
              <button type="button" class="story-action-btn" data-contact-bill="${escapeHtml(bill.id)}">
                WRITE REP
              </button>
              <button type="button" class="story-action-btn ${isSaved ? 'is-saved' : ''}" data-save-bill="${escapeHtml(bill.id)}">
                ${isSaved ? 'SAVED ✓' : 'SAVE'}
              </button>
              <button type="button" class="story-action-btn" data-share-bill="${escapeHtml(bill.id)}">
                SHARE
              </button>
              <span class="story-action-btn" style="cursor:default;">YES ${yesArgCount} · NO ${noArgCount}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  billsContainer.querySelectorAll('.story-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) return;
      openBillPage(card.getAttribute('data-open-bill'));
    });
  });

  billsContainer.querySelectorAll('button[data-open-bill]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openBillPage(btn.getAttribute('data-open-bill'));
    });
  });

  billsContainer.querySelectorAll('[data-contact-bill]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bill = state.bills.find((b) => b.id === btn.getAttribute('data-contact-bill'));
      openContactModal(bill || null);
    });
  });

  billsContainer.querySelectorAll('[data-save-bill]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSaveBill(btn.getAttribute('data-save-bill'));
    });
  });

  billsContainer.querySelectorAll('[data-share-bill]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bill = state.bills.find((b) => b.id === btn.getAttribute('data-share-bill'));
      if (bill) shareBillUrl(bill);
    });
  });
}

function openArgumentModal(bill) {
  activeArgumentBill = bill;
  argBillBadge.textContent = `${bill.chamber.toUpperCase()} • ${bill.billNumber}`;
  argumentModalTitle.textContent = `Post an Unfiltered .gov Reply on ${bill.billNumber}`;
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
        <button type="button" class="btn btn-outline btn-sm" data-open-course="${escapeHtml(course.id)}">
          Read Guide &amp; Sources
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
    <p style="margin:0;font-size:0.95rem;">${escapeHtml(course.summary)}</p>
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
          <h4 style="margin:0 0 4px;">${escapeHtml(m.heading)}</h4>
          <p style="margin:0;font-size:0.9rem;">${escapeHtml(m.body)}</p>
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
    contactModalTitle.textContent = `Message Your Representative About ${bill.billNumber}`;
    messageSubject.value = `${bill.billNumber} — ${bill.title}`;
  } else {
    contactBillBadge.textContent = 'CONGRESSIONAL DELEGATION';
    contactModalTitle.textContent = 'Your Representatives & Voting Records';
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
    repsGrid.innerHTML = visible
      .map((rep) => {
        const checked = state.selectedRepIds.has(rep.id);
        return `
          <label class="rep-card ${checked ? 'selected' : ''}" data-rep-card="${escapeHtml(rep.id)}">
            <input type="checkbox" class="rep-checkbox" data-toggle-rep="${escapeHtml(rep.id)}" ${checked ? 'checked' : ''} />
            <div class="rep-info">
              <div class="rep-card-head">
                ${renderPortraitHtml(rep.photoUrl, rep.name, 'rep-mini-avatar')}
                <div>
                  <span class="rep-name" style="display:block;">${escapeHtml(rep.name)}</span>
                  <span class="rep-sub">${escapeHtml(rep.role)} • ${escapeHtml(rep.party)} • ${escapeHtml(rep.district)}${
          rep.startYear ? ` • Since ${escapeHtml(rep.startYear)}` : ''
        }</span>
                </div>
              </div>
              ${rep.bio ? `<p class="rep-bio">${escapeHtml(rep.bio)}</p>` : ''}
              <span class="rep-sub">Official .gov: ${escapeHtml(rep.email)} • ${escapeHtml(rep.phone)}</span>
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

    const voteBadgeClass = (v) => {
      if (v === 'YEA') return 'vote-yea';
      if (v === 'NAY') return 'vote-nay';
      if (v === 'PRESENT') return 'vote-present';
      return 'vote-notvoting';
    };

    votingRecordBody.innerHTML = `
      <div class="vr-profile-card">
        ${renderPortraitHtml(rep.photoUrl, rep.name, 'vr-portrait-wrap')}
        <div>
          <strong style="font-size:1.12rem;font-family:var(--font-serif);">${escapeHtml(rep.name)}</strong>
          <div class="muted">${escapeHtml(rep.role || '')} ${rep.party ? `• ${escapeHtml(rep.party)}` : ''} • ${escapeHtml(
      rep.district || stateCode
    )}${rep.startYear ? ` • Serving since ${escapeHtml(rep.startYear)}` : ''}</div>
          <p class="rep-bio" style="font-size:0.88rem;margin-top:8px;color:var(--ink);">${escapeHtml(rep.bio || '')}</p>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            ${
              rep.congressProfileUrl
                ? `<a class="source-link" href="${escapeHtml(rep.congressProfileUrl)}" target="_blank" rel="noopener noreferrer">Official Congress.gov Profile ↗</a>`
                : ''
            }
            ${rep.email ? `<span class="muted" style="font-size:0.78rem;">Official .gov: ${escapeHtml(rep.email)}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="vr-summary-row">
        <div class="vr-stat"><strong style="color:var(--yes);">${s.yea}</strong><span>Voted YEA</span></div>
        <div class="vr-stat"><strong style="color:var(--no);">${s.nay}</strong><span>Voted NAY</span></div>
        <div class="vr-stat"><strong style="color:var(--warn);">${s.present}</strong><span>Present</span></div>
        <div class="vr-stat"><strong style="color:var(--muted);">${s.notVoting}</strong><span>Not Voting</span></div>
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
    '<span class="muted" style="font-size:0.78rem;font-weight:600;">Official Web Forms:</span>' +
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
        billId: state.activeBill?.id || '',
        to: [primary.email],
        cc: ccList,
        subject: messageSubject.value.trim(),
        text: buildFormattedMessageBody(),
        website_url: hpWebsiteInput?.value || ''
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

// Navigation & Event Listeners
homeLogoLink?.addEventListener('click', (e) => {
  e.preventDefault();
  setActiveNav('home');
  state.chamber = 'All';
  syncChamberTabs();
  closeBillPage(true);
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

themeToggleBtn?.addEventListener('click', toggleTheme);

document.querySelectorAll('[data-nav]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-nav');
    if (target === 'live') {
      const liveBill = state.bills.find((b) => getRollCallSnapshot(b).phase === 'voting_now') || state.bills[0];
      openVideoModal(liveBill?.chamber || 'Senate');
      return;
    }
    if (target === 'reps') {
      openContactModal(null);
      return;
    }
    if (target === 'contact') {
      const active = state.currentBillId ? state.bills.find((b) => b.id === state.currentBillId) : null;
      openContactModal(active || null);
      return;
    }

    setActiveNav(target);
    if (target === 'home') {
      state.chamber = 'All';
      syncChamberTabs();
      closeBillPage(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (target === 'House' || target === 'Senate') {
      state.chamber = target;
      syncChamberTabs();
      closeBillPage(true);
      billsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (target === 'guides') {
      closeBillPage(true);
      guidesSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

document.querySelectorAll('.feed-tabs [data-chamber]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.chamber = btn.getAttribute('data-chamber');
    syncChamberTabs();
    renderBills();
  });
});

searchInput.addEventListener('input', (e) => {
  state.query = e.target.value;
  if (state.currentBillId) closeBillPage(true);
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
      renderSpotlight();
      renderTrendingRail();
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

  spotlightGrid.addEventListener('dragstart', (e) => e.preventDefault());

  const scrollAmount = () => Math.max(290, spotlightGrid.clientWidth * 0.72);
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
      spotlightData.source === 'live-news'
        ? 'Ranked by live news coverage'
        : 'Most recent action on Congress.gov';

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
      isLive ? 'LIVE CONGRESS.GOV' : 'CONGRESS.GOV OFFLINE'
    }</span>`;
    lastUpdatedMeta.textContent = `Updated ${new Date(billsData.updatedAt).toLocaleTimeString()}`;

    renderSpotlight();
    renderTrendingRail();
    renderTopicPills();
    renderBills();
    renderCoursesDirectory();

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
