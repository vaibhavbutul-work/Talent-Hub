// In-memory session state only (no localStorage or sessionStorage)
let authToken = null;
let currentUser = null;
let myStudentId = null;

const statusBanner = document.getElementById('statusBanner');
const authSection = document.getElementById('authSection');
const loginCard = document.getElementById('loginCard');
const registerCard = document.getElementById('registerCard');
const studentSection = document.getElementById('studentSection');
const recruiterSection = document.getElementById('recruiterSection');
const userControls = document.getElementById('userControls');
const userBadge = document.getElementById('userBadge');

function showLoginView() {
  loginCard.classList.remove('hidden');
  registerCard.classList.add('hidden');
}

function showRegisterView() {
  loginCard.classList.add('hidden');
  registerCard.classList.remove('hidden');
}

function showBanner(message, type) {
  statusBanner.textContent = message;
  statusBanner.className = `banner ${type}`;
}

function clearBanner() {
  statusBanner.textContent = '';
  statusBanner.className = 'banner hidden';
}

function logout(reasonMessage) {
  authToken = null;
  currentUser = null;
  myStudentId = null;

  authSection.classList.remove('hidden');
  showLoginView();
  studentSection.classList.add('hidden');
  recruiterSection.classList.add('hidden');
  userControls.classList.add('hidden');
  userBadge.textContent = '';

  if (reasonMessage) {
    showBanner(reasonMessage, 'error');
  } else {
    clearBanner();
  }
}

async function apiFetch(url, options = {}) {
  const headers = Object.assign({}, options.headers || {});
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(url, Object.assign({}, options, { headers }));

  if (response.status === 401 && authToken) {
    let errText = 'Session expired. Please sign in again.';
    try {
      const errData = await response.json();
      if (errData && errData.error) errText = errData.error;
    } catch {
      // ignore parse failure
    }
    logout(errText);
    throw new Error(errText);
  }

  return response;
}

async function readErrorMessage(response) {
  let msg = `Request failed (${response.status})`;
  try {
    const data = await response.json();
    if (data && data.error) {
      msg = data.error;
    }
  } catch {
    // ignore parse failure
  }
  if (response.status === 403) {
    return `Not allowed: ${msg}`;
  }
  return msg;
}

function renderProfile(profile) {
  const container = document.getElementById('profileContainer');
  container.replaceChildren();

  const fields = [
    ['Student ID', profile.id],
    ['Name', profile.name],
    ['Email', profile.email],
    ['Roll Number', profile.roll_number],
    ['Branch', profile.branch],
    ['CGPA', profile.cgpa],
    ['Graduation Year', profile.graduation_year],
    ['Phone', profile.phone],
  ];

  for (const [label, value] of fields) {
    const box = document.createElement('div');
    box.className = 'profile-item';

    const titleEl = document.createElement('div');
    titleEl.className = 'item-meta';
    titleEl.textContent = label;

    const valEl = document.createElement('div');
    valEl.textContent = value !== null && value !== undefined ? String(value) : '-';

    box.appendChild(titleEl);
    box.appendChild(valEl);
    container.appendChild(box);
  }
}

async function loadMyProfile() {
  const res = await apiFetch('/api/students/me');
  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }
  const profile = await res.json();
  myStudentId = profile.id;
  renderProfile(profile);
}

function renderJobs(jobs, containerId, allowEligibilityCheck) {
  const container = document.getElementById(containerId);
  container.replaceChildren();

  if (!Array.isArray(jobs) || jobs.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'item-meta';
    empty.textContent = 'No job openings available.';
    container.appendChild(empty);
    return;
  }

  for (const job of jobs) {
    const card = document.createElement('div');
    card.className = 'item-card';

    const info = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${job.title} — ${job.company}`;
    info.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'item-meta';
    const branches = Array.isArray(job.eligible_branches) ? job.eligible_branches.join(', ') : '';
    const deadlineStr = job.deadline ? String(job.deadline).slice(0, 10) : '-';
    meta.textContent = `Min CGPA: ${job.min_cgpa} | Branches: ${branches} | Deadline: ${deadlineStr}`;
    info.appendChild(meta);

    if (job.description) {
      const desc = document.createElement('div');
      desc.className = 'item-meta';
      desc.textContent = job.description;
      info.appendChild(desc);
    }

    const resultBox = document.createElement('div');
    resultBox.className = 'elig-result';
    info.appendChild(resultBox);

    card.appendChild(info);

    if (allowEligibilityCheck) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Check eligibility';
      btn.addEventListener('click', async () => {
        if (!myStudentId) {
          showBanner('Student profile is not loaded yet.', 'error');
          return;
        }
        const res = await apiFetch(`/api/eligibility/${myStudentId}/${job.id}`);
        if (!res.ok) {
          showBanner(await readErrorMessage(res), 'error');
          return;
        }
        const data = await res.json();
        if (data.eligible) {
          resultBox.textContent = 'Eligible';
        } else {
          const reasonsText = Array.isArray(data.reasons) ? data.reasons.join('; ') : '';
          resultBox.textContent = `Not eligible: ${reasonsText}`;
        }
      });
      card.appendChild(btn);
    }

    container.appendChild(card);
  }
}

async function loadJobs(containerId, allowEligibilityCheck) {
  const res = await apiFetch('/api/jobs');
  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }
  const data = await res.json();
  renderJobs(data.jobs, containerId, allowEligibilityCheck);
}

async function downloadOffer(offer) {
  const res = await apiFetch(`/api/offers/${offer.id}/download`);
  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = offer.filename || `offer-${offer.id}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

async function loadMyOffers() {
  const res = await apiFetch('/api/offers/mine');
  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }
  const data = await res.json();
  const container = document.getElementById('offersList');
  container.replaceChildren();

  if (!Array.isArray(data.offers) || data.offers.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'item-meta';
    empty.textContent = 'No offer letters issued yet.';
    container.appendChild(empty);
    return;
  }

  for (const offer of data.offers) {
    const card = document.createElement('div');
    card.className = 'item-card';

    const info = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${offer.job_title} — ${offer.company}`;
    info.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'item-meta';
    meta.textContent = `File: ${offer.filename}`;
    info.appendChild(meta);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Download';
    btn.addEventListener('click', () => downloadOffer(offer));

    card.appendChild(info);
    card.appendChild(btn);
    container.appendChild(card);
  }
}

async function searchStudents() {
  const branch = document.getElementById('searchBranch').value;
  const minCgpa = document.getElementById('searchMinCgpa').value;
  const params = new URLSearchParams();
  if (branch) params.set('branch', branch);
  if (minCgpa !== '') params.set('minCgpa', minCgpa);

  const query = params.toString();
  const res = await apiFetch(`/api/students/search${query ? `?${query}` : ''}`);
  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }
  const data = await res.json();
  const tbody = document.getElementById('studentsTableBody');
  tbody.replaceChildren();

  for (const s of data.students || []) {
    const row = document.createElement('tr');
    const cells = [s.id, s.name, s.email, s.roll_number, s.branch, s.cgpa, s.graduation_year];
    for (const val of cells) {
      const td = document.createElement('td');
      td.textContent = val !== null && val !== undefined ? String(val) : '';
      row.appendChild(td);
    }
    tbody.appendChild(row);
  }
}

async function enterDashboard() {
  authSection.classList.add('hidden');
  userControls.classList.remove('hidden');
  userBadge.textContent = `${currentUser.name} (${currentUser.role})`;

  if (currentUser.role === 'student') {
    studentSection.classList.remove('hidden');
    recruiterSection.classList.add('hidden');
    await loadMyProfile();
    await loadJobs('studentJobsList', true);
    await loadMyOffers();
  } else {
    recruiterSection.classList.remove('hidden');
    studentSection.classList.add('hidden');
    await loadJobs('recruiterJobsList', false);
    await searchStudents();
  }
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBanner();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }

  const data = await res.json();
  authToken = data.token;
  currentUser = data.user;
  document.getElementById('loginPassword').value = '';
  showBanner(`Signed in as ${currentUser.role}.`, 'success');
  await enterDashboard();
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBanner();

  const payload = {
    name: document.getElementById('regName').value,
    email: document.getElementById('regEmail').value,
    password: document.getElementById('regPassword').value,
    rollNumber: document.getElementById('regRoll').value,
    branch: document.getElementById('regBranch').value,
    cgpa: Number(document.getElementById('regCgpa').value),
    graduationYear: Number(document.getElementById('regGradYear').value),
    phone: document.getElementById('regPhone').value,
  };

  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }

  document.getElementById('registerForm').reset();
  showLoginView();
  showBanner('Student registered successfully. You can now sign in.', 'success');
});

document.getElementById('createJobForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBanner();

  const branchesSelect = document.getElementById('jobBranches');
  const eligible_branches = Array.from(branchesSelect.selectedOptions).map((opt) => opt.value);

  const payload = {
    title: document.getElementById('jobTitle').value,
    company: document.getElementById('jobCompany').value,
    description: document.getElementById('jobDescription').value,
    min_cgpa: Number(document.getElementById('jobMinCgpa').value),
    eligible_branches,
    deadline: document.getElementById('jobDeadline').value,
  };

  const res = await apiFetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    showBanner(await readErrorMessage(res), 'error');
    return;
  }

  document.getElementById('createJobForm').reset();
  showBanner('Job opening created.', 'success');
  await loadJobs('recruiterJobsList', false);
});

document.getElementById('searchStudentsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBanner();
  await searchStudents();
});

document.getElementById('showRegisterBtn').addEventListener('click', () => {
  clearBanner();
  showRegisterView();
});
document.getElementById('showLoginBtn').addEventListener('click', () => {
  clearBanner();
  showLoginView();
});
document.getElementById('logoutBtn').addEventListener('click', () => logout('Signed out.'));
document.getElementById('refreshProfileBtn').addEventListener('click', () => loadMyProfile());
document.getElementById('refreshStudentJobsBtn').addEventListener('click', () => loadJobs('studentJobsList', true));
document.getElementById('refreshOffersBtn').addEventListener('click', () => loadMyOffers());
document.getElementById('refreshRecruiterJobsBtn').addEventListener('click', () => loadJobs('recruiterJobsList', false));
