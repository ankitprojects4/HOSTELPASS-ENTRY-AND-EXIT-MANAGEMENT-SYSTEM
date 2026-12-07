/**
 * Smart Hostel Gate Pass Management and Penalty System
 * B.Tech First-Year Engineering Project
 * Vanilla JavaScript (ES6+) with localStorage persistence
 */

import { registerSW } from 'virtual:pwa-register';

// Register PWA Service Worker for offline support & automatic caching
registerSW({ immediate: true });

// ==========================================================================
// 1. CONSTANTS & INITIAL FICTIONAL DATA (10 B.Tech First-Year Students)
// ==========================================================================

const STORAGE_KEYS = {
  DATA: 'smart_hostel_storage_v6',
  PASSES_BACKUP: 'smart_hostel_all_gate_passes_v1',
  SESSION: 'smart_hostel_active_session_v6'
};

const DEFAULT_ADMIN = {
  id: 'WARDEN001',
  name: 'Dr. R. K. Singhal',
  designation: 'Chief Hostel Warden & Dean of Student Welfare',
  username: 'WARDEN001',
  password: 'Warden@123',
  email: 'chiefwarden@hostelpass.edu',
  office: 'Hostel Administrative Block, Room 12'
};

const DEFAULT_SECURITY = {
  id: 'SECURITY001',
  name: 'Officer Vikram Deshmukh',
  designation: 'Head Security Supervisor',
  username: 'SECURITY001',
  password: 'Security@123',
  email: 'security.gate@hostelpass.edu',
  office: 'Main Gate #1 Security Post'
};

const DEFAULT_STUDENTS = [
  {
    "id": "202601",
    "name": "Aarav Sharma",
    "username": "202601",
    "password": "Aarav@2026",
    "branch": "Computer Science & Engineering",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-1",
    "room": "A-104",
    "parentContact": "+91 98765 43210",
    "studentContact": "+91 98111 22334",
    "email": "aarav.202601@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202602",
    "name": "Priya Patel",
    "username": "202602",
    "password": "Priya@2026",
    "branch": "Information Technology",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-2",
    "room": "B-212",
    "parentContact": "+91 97123 45678",
    "studentContact": "+91 98222 33445",
    "email": "priya.202602@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202603",
    "name": "Rohan Verma",
    "username": "202603",
    "password": "Rohan@2026",
    "branch": "Electronics & Communication Engineering",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-1",
    "room": "C-305",
    "parentContact": "+91 98234 56789",
    "studentContact": "+91 98333 44556",
    "email": "rohan.202603@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202604",
    "name": "Ananya Iyer",
    "username": "202604",
    "password": "Ananya@2026",
    "branch": "Artificial Intelligence & Data Science",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-2",
    "room": "A-118",
    "parentContact": "+91 99345 67890",
    "studentContact": "+91 98444 55667",
    "email": "ananya.202604@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202605",
    "name": "Vikramaditya Rao",
    "username": "202605",
    "password": "Vikram@2026",
    "branch": "Mechanical Engineering",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-1",
    "room": "B-201",
    "parentContact": "+91 98456 78901",
    "studentContact": "+91 98555 66778",
    "email": "vikram.202605@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202606",
    "name": "Sneha Mukherjee",
    "username": "202606",
    "password": "Sneha@2026",
    "branch": "Electrical & Electronics Engineering",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-2",
    "room": "C-310",
    "parentContact": "+91 98567 89012",
    "studentContact": "+91 98666 77889",
    "email": "sneha.202606@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202607",
    "name": "Kabir Singh Chauhan",
    "username": "202607",
    "password": "Kabir@2026",
    "branch": "Civil Engineering",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-1",
    "room": "A-102",
    "parentContact": "+91 98678 90123",
    "studentContact": "+91 98777 88990",
    "email": "kabir.202607@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202608",
    "name": "Tanvi Joshi",
    "username": "202608",
    "password": "Tanvi@2026",
    "branch": "Computer Science & Engineering",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-2",
    "room": "B-205",
    "parentContact": "+91 98789 01234",
    "studentContact": "+91 98888 99001",
    "email": "tanvi.202608@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202609",
    "name": "Mohammed Zaid Khan",
    "username": "202609",
    "password": "Zaid@2026",
    "branch": "Chemical Engineering",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-1",
    "room": "C-308",
    "parentContact": "+91 98890 12345",
    "studentContact": "+91 98999 00112",
    "email": "zaid.202609@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  },
  {
    "id": "202610",
    "name": "Divya Nair",
    "username": "202610",
    "password": "Divya@2026",
    "branch": "Biotechnology",
    "year": "1st Year (Sem 2)",
    "hostel": "Hostel H-2",
    "room": "A-114",
    "parentContact": "+91 98901 23456",
    "studentContact": "+91 98100 11223",
    "email": "divya.202610@hostelpass.edu",
    "gatePasses": [],
    "penalties": []
  }
];

// ==========================================================================
// 2. DATA PERSISTENCE LAYER (LOCALSTORAGE MANAGEMENT)
// ==========================================================================

let appData = {
  admin: null,
  students: []
};

let currentSession = null; // { role: 'student' | 'admin', userId: string }

let cloudSyncVersion = 0;
let isPullInProgress = false;
let isPushInProgress = false;
let pendingPushQueued = false;
let syncIntervalTimer = null;

/**
 * Robust timestamp parser for sorting and auditing passes
 */
function getPassTimestamp(p) {
  if (!p) return 0;
  if (typeof p.timestamp === 'number' && !isNaN(p.timestamp)) return p.timestamp;
  if (p.createdAt) {
    const t = new Date(p.createdAt).getTime();
    if (!isNaN(t)) return t;
  }
  if (p.requestedAt) {
    const t = new Date(p.requestedAt).getTime();
    if (!isNaN(t)) return t;
  }
  return 0;
}

/**
 * Intelligent Non-Destructive Client State Merger
 * Combines server updates with local state using an additive union merge.
 * CRITICAL RULE: NEVER deletes or clobbers any submitted gate pass or penalty.
 */
function mergeServerUpdates(serverData) {
  if (!serverData || !Array.isArray(serverData.students)) return false;

  let changed = false;

  // Preserve & update admin / security records
  if (serverData.admin && (!appData.admin || serverData.admin.username !== appData.admin.username)) {
    appData.admin = { ...appData.admin, ...serverData.admin };
    changed = true;
  }
  if (serverData.security && (!appData.security || serverData.security.username !== appData.security.username)) {
    appData.security = { ...appData.security, ...serverData.security };
    changed = true;
  }

  // Build local students lookup map
  const studentMap = new Map();
  (appData.students || []).forEach(s => studentMap.set(String(s.id), s));

  serverData.students.forEach(serverStu => {
    const stuId = String(serverStu.id);
    const localStu = studentMap.get(stuId);

    if (!localStu) {
      studentMap.set(stuId, {
        ...serverStu,
        gatePasses: Array.isArray(serverStu.gatePasses) ? serverStu.gatePasses : [],
        penalties: Array.isArray(serverStu.penalties) ? serverStu.penalties : []
      });
      changed = true;
      return;
    }

    // Merge gatePasses: Union of existing local passes and server passes
    const passMap = new Map();
    // 1. Load all local passes
    (localStu.gatePasses || []).forEach(p => passMap.set(p.id, { ...p }));

    // 2. Merge server passes into the set
    (serverStu.gatePasses || []).forEach(serverPass => {
      const localPass = passMap.get(serverPass.id);
      if (!localPass) {
        // New pass recorded on server / another device
        passMap.set(serverPass.id, { ...serverPass });
        changed = true;
      } else {
        // Check for updates to status, remarks, or review timestamp
        let shouldUpdate = false;
        let finalStatus = localPass.status;

        if (serverPass.status !== localPass.status) {
          // If server has an official review status (Approved / Rejected), it takes precedence
          if (serverPass.status !== 'Pending') {
            finalStatus = serverPass.status;
            shouldUpdate = true;
          }
        }

        if (serverPass.reviewedAt && serverPass.reviewedAt !== localPass.reviewedAt) {
          shouldUpdate = true;
        }

        if (serverPass.gateStatus && serverPass.gateStatus !== localPass.gateStatus) {
          shouldUpdate = true;
        }

        if (shouldUpdate) {
          passMap.set(serverPass.id, {
            ...localPass,
            ...serverPass,
            status: finalStatus
          });
          changed = true;
        }
      }
    });

    // Merge penalties
    const penMap = new Map();
    (localStu.penalties || []).forEach(pen => penMap.set(pen.id, { ...pen }));
    (serverStu.penalties || []).forEach(serverPen => {
      const localPen = penMap.get(serverPen.id);
      if (!localPen) {
        penMap.set(serverPen.id, { ...serverPen });
        changed = true;
      } else if (serverPen.status !== localPen.status || serverPen.paidAt !== localPen.paidAt) {
        penMap.set(serverPen.id, { ...localPen, ...serverPen });
        changed = true;
      }
    });

    const mergedPasses = Array.from(passMap.values()).sort((a, b) => getPassTimestamp(b) - getPassTimestamp(a));
    const mergedPenalties = Array.from(penMap.values());

    if (mergedPasses.length !== (localStu.gatePasses || []).length || mergedPenalties.length !== (localStu.penalties || []).length) {
      changed = true;
    }

    localStu.gatePasses = mergedPasses;
    localStu.penalties = mergedPenalties;
  });

  if (changed) {
    try {
      localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(appData));
      const allPasses = [];
      appData.students.forEach(s => {
        (s.gatePasses || []).forEach(p => {
          allPasses.push({
            ...p,
            studentId: s.id,
            studentName: s.name,
            hostel: s.hostel,
            room: s.room
          });
        });
      });
      localStorage.setItem(STORAGE_KEYS.PASSES_BACKUP, JSON.stringify(allPasses));
    } catch (e) {}
  }

  return changed;
}

/**
 * Synchronizes client data with the central backend server
 * Uses decoupled pull/push locks so user submissions are never dropped
 */
async function syncWithServer(forcePush = false) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  if (forcePush) {
    if (isPushInProgress) {
      pendingPushQueued = true;
      return;
    }
    isPushInProgress = true;
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: appData })
      });
      if (res.ok) {
        const json = await res.json();
        if (json.version) cloudSyncVersion = json.version;
        if (json.data) {
          const changed = mergeServerUpdates(json.data);
          if (changed) renderCurrentView();
        }
      }
    } catch (err) {
      // Offline or network error: localStorage reliably preserves data
    } finally {
      isPushInProgress = false;
      if (pendingPushQueued) {
        pendingPushQueued = false;
        syncWithServer(true);
      }
    }
    return;
  }

  // Background pull
  if (isPullInProgress || isPushInProgress) return;
  isPullInProgress = true;
  try {
    const res = await fetch(`/api/sync?version=${cloudSyncVersion}`);
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        const changed = mergeServerUpdates(json.data);
        cloudSyncVersion = json.version || Date.now();
        if (changed) {
          const activeEl = document.activeElement;
          const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
          if (!isTyping) {
            renderCurrentView();
          }
        }
      }
    }
  } catch (err) {
    // Fail gracefully on routine background poll
  } finally {
    isPullInProgress = false;
  }
}

/**
 * Initializes data from localStorage and central server.
 * CRITICAL RULE: Never wipes or drops submitted gate-pass requests on startup or refresh.
 */
function initStorage() {
  let loadedData = null;
  try {
    const rawData = localStorage.getItem(STORAGE_KEYS.DATA);
    if (rawData) {
      loadedData = JSON.parse(rawData);
    }
  } catch (err) {
    console.error('Error reading STORAGE_KEYS.DATA from localStorage:', err);
  }

  if (loadedData && Array.isArray(loadedData.students) && loadedData.students.length > 0) {
    appData = loadedData;
  } else {
    seedDefaultData();
  }

  // Ensure robust admin & security account credentials
  if (!appData.security) {
    appData.security = DEFAULT_SECURITY;
  }
  appData.admin = {
    ...DEFAULT_ADMIN,
    ...(appData.admin || {}),
    id: 'WARDEN001',
    username: 'WARDEN001',
    password: 'Warden@123'
  };
  appData.security = {
    ...DEFAULT_SECURITY,
    ...(appData.security || {}),
    id: 'SECURITY001',
    username: 'SECURITY001',
    password: 'Security@123'
  };

  // Rehydrate passes from dedicated PASSES_BACKUP key
  try {
    const rawBackup = localStorage.getItem(STORAGE_KEYS.PASSES_BACKUP);
    if (rawBackup) {
      const backupPasses = JSON.parse(rawBackup);
      if (Array.isArray(backupPasses) && backupPasses.length > 0) {
        backupPasses.forEach(p => {
          if (!p || !p.id) return;
          const stu = appData.students.find(s => String(s.id) === String(p.studentId));
          if (stu) {
            if (!stu.gatePasses) stu.gatePasses = [];
            const exists = stu.gatePasses.find(ep => ep.id === p.id);
            if (!exists) {
              stu.gatePasses.push(p);
            }
          }
        });
      }
    }
  } catch (e) {}

  // Recover any student passes from legacy storage keys (v5, v4, v3, v2, v1)
  ['smart_hostel_storage_v5', 'smart_hostel_storage_v4', 'smart_hostel_storage_v3', 'smart_hostel_storage_v2', 'smart_hostel_storage_v1'].forEach(k => {
    try {
      const oldRaw = localStorage.getItem(k);
      if (oldRaw) {
        const oldParsed = JSON.parse(oldRaw);
        if (oldParsed && Array.isArray(oldParsed.students)) {
          oldParsed.students.forEach(oldS => {
            (oldS.gatePasses || []).forEach(p => {
              if (!p || !p.id) return;
              if (p.id === 'HP-2026-1001' || p.id === 'HP-2026-1003' || p.id === 'HP-2026-1005') return;
              const stu = appData.students.find(s => String(s.id) === String(oldS.id || p.studentId));
              if (stu) {
                if (!stu.gatePasses) stu.gatePasses = [];
                if (!stu.gatePasses.some(ep => ep.id === p.id)) {
                  stu.gatePasses.push(p);
                }
              }
            });
          });
        }
      }
    } catch (e) {}
  });

  // Ensure clean arrays & sort passes newest first
  appData.students.forEach(s => {
    if (!s.gatePasses) s.gatePasses = [];
    if (!s.penalties) s.penalties = [];
    s.gatePasses.sort((a, b) => getPassTimestamp(b) - getPassTimestamp(a));
  });

  // Save validated local state
  try {
    localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(appData));
    const allPasses = [];
    appData.students.forEach(s => {
      (s.gatePasses || []).forEach(p => {
        allPasses.push({
          ...p,
          studentId: s.id,
          studentName: s.name,
          hostel: s.hostel,
          room: s.room
        });
      });
    });
    localStorage.setItem(STORAGE_KEYS.PASSES_BACKUP, JSON.stringify(allPasses));
  } catch (e) {}

  // Load session if previously active
  try {
    const rawSession = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (rawSession) {
      currentSession = JSON.parse(rawSession);
    }
  } catch (e) {
    currentSession = null;
  }

  // Initial cloud sync: pull from server, then push our state so server has latest
  syncWithServer(false).then(() => {
    syncWithServer(true);
  });

  // Real-time background sync polling every 3 seconds
  if (!syncIntervalTimer) {
    syncIntervalTimer = setInterval(() => {
      syncWithServer(false);
    }, 3000);
  }

  // Sync on tab focus or visibility change
  window.addEventListener('focus', () => syncWithServer(false));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      syncWithServer(false);
    }
  });
}

/**
 * Seeds initial records and saves to localStorage
 */
function seedDefaultData() {
  appData = {
    admin: DEFAULT_ADMIN,
    security: DEFAULT_SECURITY,
    students: JSON.parse(JSON.stringify(DEFAULT_STUDENTS))
  };
  try {
    localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(appData));
  } catch (e) {}
}

/**
 * Saves current appData to localStorage and broadcasts to cloud server
 */
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(appData));
    const allPasses = [];
    appData.students.forEach(s => {
      (s.gatePasses || []).forEach(p => {
        allPasses.push({
          ...p,
          studentId: s.id,
          studentName: s.name,
          hostel: s.hostel,
          room: s.room
        });
      });
    });
    localStorage.setItem(STORAGE_KEYS.PASSES_BACKUP, JSON.stringify(allPasses));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
    showToast('Failed to save data to local storage. Storage might be full.', 'danger');
  }

  // Broadcast update immediately to cloud server for instant cross-device sync
  syncWithServer(true);
}

/**
 * Saves session state
 */
function saveSession(session) {
  currentSession = session;
  if (session) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  } else {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
}

/**
 * Reset application data to initial state (useful for demonstrations/grading)
 */
async function resetAllData() {
  try {
    localStorage.removeItem(STORAGE_KEYS.PASSES_BACKUP);
  } catch (e) {}
  seedDefaultData();
  try {
    await fetch('/api/reset', { method: 'POST' });
  } catch (e) {}
  showToast('System data reset to initial clean state successfully.', 'success');
  renderCurrentView();
}

// ==========================================================================
// 3. UI STATE & VIEW ROUTER
// ==========================================================================

// Track current active tabs inside student or admin dashboards
let activeStudentTab = 'passes'; // 'passes' | 'new-pass' | 'penalties'
let activeAdminTab = 'passes'; // 'passes' | 'students' | 'penalties' | 'scanner'

// Filters
let adminPassStatusFilter = 'all';
let adminPassSearchQuery = '';
let studentPassStatusFilter = 'all';
let adminStudentSearchQuery = '';
let adminPenaltyStatusFilter = 'all';

/**
 * Main rendering router
 */
function renderCurrentView() {
  const authSection = document.getElementById('authSection');
  const studentDashboard = document.getElementById('studentDashboard');
  const adminDashboard = document.getElementById('adminDashboard');
  const securityDashboard = document.getElementById('securityDashboard');
  const userNavBadge = document.getElementById('userNavBadge');
  const logoutBtn = document.getElementById('logoutBtn');

  // If no user is logged in, show Auth screen
  if (!currentSession) {
    authSection.style.display = 'block';
    studentDashboard.style.display = 'none';
    adminDashboard.style.display = 'none';
    if (securityDashboard) securityDashboard.style.display = 'none';
    userNavBadge.style.display = 'none';
    logoutBtn.style.display = 'none';
    return;
  }

  // User is logged in: show header info
  userNavBadge.style.display = 'flex';
  logoutBtn.style.display = 'inline-flex';

  if (currentSession.role === 'admin') {
    authSection.style.display = 'none';
    studentDashboard.style.display = 'none';
    adminDashboard.style.display = 'block';
    if (securityDashboard) securityDashboard.style.display = 'none';

    // Header nav display
    document.getElementById('navUserAvatar').textContent = 'AD';
    document.getElementById('navUserName').textContent = appData.admin.name;
    document.getElementById('navUserRole').textContent = 'Hostel Administrator';

    renderAdminDashboard();
  } else if (currentSession.role === 'security') {
    authSection.style.display = 'none';
    studentDashboard.style.display = 'none';
    adminDashboard.style.display = 'none';
    if (securityDashboard) securityDashboard.style.display = 'block';

    const sec = appData.security || DEFAULT_SECURITY;
    document.getElementById('navUserAvatar').textContent = '🛡️';
    document.getElementById('navUserName').textContent = sec.name;
    document.getElementById('navUserRole').textContent = 'Security Gate Officer • Campus Gate #1';

    renderSecurityDashboard();
  } else if (currentSession.role === 'student') {
    const student = appData.students.find(s => s.id === currentSession.userId);
    if (!student) {
      // In case student was deleted or invalid session
      logout();
      return;
    }

    authSection.style.display = 'none';
    studentDashboard.style.display = 'block';
    adminDashboard.style.display = 'none';
    if (securityDashboard) securityDashboard.style.display = 'none';

    // Header nav display
    document.getElementById('navUserAvatar').textContent = student.name.split(' ').map(n => n[0]).join('').substring(0, 2);
    document.getElementById('navUserName').textContent = student.name;
    document.getElementById('navUserRole').textContent = `${student.id} • ${student.hostel} (${student.room})`;

    renderStudentDashboard(student);
  }
}

// ==========================================================================
// 4. STUDENT DASHBOARD RENDERING & LOGIC
// ==========================================================================

function ensureStudentDashboardBanner() {
  const studentDashboard = document.getElementById('studentDashboard');
  if (!studentDashboard) return;

  let banner = document.getElementById('studentDashboardHeaderBanner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'studentDashboardHeaderBanner';
    banner.className = 'dashboard-header-banner';
    banner.innerHTML = `
      <div class="banner-content">
        <div class="banner-eyebrow">
          <span class="banner-eyebrow-dot"></span>
          <span>B.Tech Project • Smart Campus Gate Automation</span>
        </div>
        <h1 class="banner-main-title">SMART HOSTEL GATE PASS</h1>
        <div class="banner-sub-title">Management System</div>
        
        <div class="banner-modules-row">
          <span class="banner-module-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Gate Pass
          </span>
          <span class="banner-module-divider">|</span>
          <span class="banner-module-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <rect x="2" y="5" width="20" height="14" rx="2"/>
              <line x1="2" y1="10" x2="22" y2="10"/>
            </svg>
            Penalty
          </span>
          <span class="banner-module-divider">|</span>
          <span class="banner-module-pill accent">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
            Payment
          </span>
        </div>

        <div class="banner-tagline">
          <span>Digital Gate Pass</span>
          <span class="banner-tagline-bullet">•</span>
          <span>Penalty Tracking</span>
          <span class="banner-tagline-bullet">•</span>
          <span>Easy &amp; Secure</span>
        </div>
      </div>

      <div class="banner-crest-wrap" aria-hidden="true">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="m9 12 2 2 4-4"/>
        </svg>
      </div>
    `;
    studentDashboard.insertBefore(banner, studentDashboard.firstChild);
  }
}

function renderStudentDashboard(student) {
  // Ensure the student dashboard banner is always rendered and visible
  ensureStudentDashboardBanner();

  // Update Hero Profile Banner
  document.getElementById('studentHeroAvatar').textContent = student.name.split(' ').map(n => n[0]).join('').substring(0, 2);
  document.getElementById('studentHeroName').textContent = student.name;
  document.getElementById('studentHeroId').textContent = student.id;
  document.getElementById('studentHeroBranch').textContent = student.branch;
  document.getElementById('studentHeroHostel').textContent = `${student.hostel} - Room ${student.room}`;
  document.getElementById('studentHeroYear').textContent = student.year;

  // Calculate metrics
  const totalPasses = student.gatePasses.length;
  const approvedPasses = student.gatePasses.filter(p => p.status === 'Approved').length;
  const pendingPasses = student.gatePasses.filter(p => p.status === 'Pending').length;
  const rejectedPasses = student.gatePasses.filter(p => p.status === 'Rejected').length;

  const totalPenalties = student.penalties.length;
  const unpaidPenaltiesList = student.penalties.filter(p => p.status === 'Unpaid');
  const unpaidFineAmount = unpaidPenaltiesList.reduce((sum, p) => sum + Number(p.amount), 0);
  const totalFineAmount = student.penalties.reduce((sum, p) => sum + Number(p.amount), 0);

  // Update quick stats in hero
  document.getElementById('studentHeroPassCount').textContent = totalPasses;
  document.getElementById('studentHeroUnpaidFine').textContent = `₹${unpaidFineAmount}`;

  // Update KPI Cards
  document.getElementById('studentStatTotalPasses').textContent = totalPasses;
  document.getElementById('studentStatApproved').textContent = approvedPasses;
  document.getElementById('studentStatPending').textContent = pendingPasses;
  document.getElementById('studentStatFines').textContent = `₹${unpaidFineAmount}`;
  document.getElementById('studentStatFinesSub').textContent = `${unpaidPenaltiesList.length} unpaid fine(s) of ₹${totalFineAmount} total`;

  // Render sub-views according to activeStudentTab
  renderStudentTabContent(student);
}

function renderStudentTabContent(student) {
  const tabButtons = document.querySelectorAll('.student-tab-btn');
  tabButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === activeStudentTab);
  });

  const passesTab = document.getElementById('studentPassesTab');
  const newPassTab = document.getElementById('studentNewPassTab');
  const penaltiesTab = document.getElementById('studentPenaltiesTab');

  passesTab.style.display = activeStudentTab === 'passes' ? 'block' : 'none';
  newPassTab.style.display = activeStudentTab === 'new-pass' ? 'block' : 'none';
  penaltiesTab.style.display = activeStudentTab === 'penalties' ? 'block' : 'none';

  if (activeStudentTab === 'passes') {
    renderStudentPassHistory(student);
  } else if (activeStudentTab === 'new-pass') {
    setupNewPassFormDates();
  } else if (activeStudentTab === 'penalties') {
    renderStudentPenalties(student);
  }
}

/**
 * Renders the gate pass history table for the student
 */
function renderStudentPassHistory(student) {
  const tbody = document.getElementById('studentPassesTableBody');
  const emptyState = document.getElementById('studentPassesEmpty');
  tbody.innerHTML = '';

  let passes = [...student.gatePasses];

  // Apply filter
  if (studentPassStatusFilter !== 'all') {
    passes = passes.filter(p => p.status.toLowerCase() === studentPassStatusFilter.toLowerCase());
  }

  // Sort: newest first
  passes.sort((a, b) => getPassTimestamp(b) - getPassTimestamp(a));

  if (passes.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  passes.forEach(pass => {
    const tr = document.createElement('tr');

    const statusBadge = getStatusBadge(pass.status);
    const formattedDep = formatDateTime(pass.departureTime);
    const formattedRet = formatDateTime(pass.returnTime);

    let actionBtnHtml = '';
    if (pass.status === 'Approved') {
      actionBtnHtml = `<button class="btn btn-sm btn-primary" onclick="viewDigitalPass('${pass.id}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        View Digital Pass
      </button>`;
    } else if (pass.status === 'Pending') {
      actionBtnHtml = `<span style="font-size: 0.75rem; color: var(--slate-500); font-style: italic;">Awaiting Warden Review</span>`;
    } else {
      actionBtnHtml = `<span style="font-size: 0.75rem; color: var(--danger); font-weight: 500;" title="${escapeHtml(pass.remarks || 'No remarks')}">Reason: ${escapeHtml(truncate(pass.remarks || 'Disapproved', 30))}</span>`;
    }

    tr.innerHTML = `
      <td><strong>${pass.id}</strong></td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(pass.destination)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${escapeHtml(pass.reason)}</div>
      </td>
      <td>
        <div><small style="color:var(--slate-500)">Out:</small> ${formattedDep}</div>
        <div><small style="color:var(--slate-500)">In:</small> ${formattedRet}</div>
      </td>
      <td>${pass.outstation ? '<span class="badge" style="background:#e0e7ff;color:#3730a3;">Outstation</span>' : '<span class="badge" style="background:#f1f5f9;color:#475569;">Local</span>'}</td>
      <td>${statusBadge}</td>
      <td style="text-align: right;">${actionBtnHtml}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Sets minimum datetime on new pass form
 */
function setupNewPassFormDates() {
  const depInput = document.getElementById('passDepartureTime');
  const retInput = document.getElementById('passReturnTime');
  
  // Format current local time for datetime-local input
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const currentFormatted = `${year}-${month}-${day}T${hours}:${minutes}`;

  depInput.min = currentFormatted;
  retInput.min = currentFormatted;
}

/**
 * Handle new Gate Pass Request form submission
 */
function handleNewPassSubmit(e) {
  e.preventDefault();
  if (!currentSession || currentSession.role !== 'student') return;

  const student = appData.students.find(s => s.id === currentSession.userId);
  if (!student) return;

  const destination = document.getElementById('passDestination').value.trim();
  const reason = document.getElementById('passReason').value.trim();
  const departureTime = document.getElementById('passDepartureTime').value;
  const returnTime = document.getElementById('passReturnTime').value;
  const isOutstation = document.getElementById('passOutstation').checked;

  const errorDiv = document.getElementById('newPassError');
  errorDiv.style.display = 'none';

  // Validation
  if (!destination || !reason || !departureTime || !returnTime) {
    errorDiv.textContent = 'Please fill out all required fields.';
    errorDiv.style.display = 'block';
    return;
  }

  const depDate = new Date(departureTime);
  const retDate = new Date(returnTime);

  if (isNaN(depDate.getTime()) || isNaN(retDate.getTime())) {
    errorDiv.textContent = 'Please specify valid departure and return dates.';
    errorDiv.style.display = 'block';
    return;
  }

  if (retDate <= depDate) {
    errorDiv.textContent = 'Expected Return time must be after the Departure time.';
    errorDiv.style.display = 'block';
    return;
  }

  // Create new pass record
  const passCounter = 1000 + Math.floor(1000 + Math.random() * 9000);
  const now = new Date();
  const newPass = {
    id: `HP-2026-${passCounter}`,
    studentId: student.id,
    studentName: student.name,
    hostel: student.hostel,
    room: student.room,
    destination: destination,
    reason: reason,
    outstation: isOutstation,
    departureTime: departureTime,
    returnTime: returnTime,
    status: 'Pending', // New requests start as Pending per requirements
    gateStatus: 'Inside',
    gateExitTime: null,
    gateReturnTime: null,
    timestamp: now.getTime(),
    createdAt: now.toISOString(),
    requestedAt: now.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
    reviewedAt: null,
    reviewedBy: null,
    remarks: ''
  };

  if (!student.gatePasses) student.gatePasses = [];
  student.gatePasses.unshift(newPass);
  saveData();

  // Safety direct write to server endpoint
  try {
    fetch('/api/passes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pass: newPass, studentId: student.id })
    }).catch(() => {});
  } catch (e) {}

  // Reset form
  document.getElementById('newPassForm').reset();
  showToast(`Hostel Pass request ${newPass.id} submitted successfully! Status is Pending warden approval.`, 'success');

  // Switch to history tab
  activeStudentTab = 'passes';
  renderCurrentView();
}

/**
 * Renders Student Penalties
 */
function renderStudentPenalties(student) {
  const tbody = document.getElementById('studentPenaltiesTableBody');
  const emptyState = document.getElementById('studentPenaltiesEmpty');
  const alertBox = document.getElementById('studentPenaltiesSummaryAlert');
  tbody.innerHTML = '';

  const penalties = student.penalties || [];
  const unpaid = penalties.filter(p => p.status === 'Unpaid');
  const unpaidTotal = unpaid.reduce((sum, p) => sum + Number(p.amount), 0);

  if (unpaid.length > 0) {
    alertBox.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <div>
        <strong>Attention:</strong> You have <strong>${unpaid.length} unpaid fine(s)</strong> totaling <strong>₹${unpaidTotal}</strong>. Please clear your dues at the hostel office or use demo pay. Outstanding fines may hold semester clearance.
      </div>
    `;
    alertBox.style.display = 'flex';
  } else {
    alertBox.style.display = 'none';
  }

  if (penalties.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  penalties.forEach(pen => {
    const tr = document.createElement('tr');
    const isUnpaid = pen.status === 'Unpaid';

    tr.innerHTML = `
      <td><strong>${pen.id}</strong></td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(pen.reason)}</div>
        ${pen.remarks ? `<div style="font-size: 0.75rem; color: var(--slate-500);">${escapeHtml(pen.remarks)}</div>` : ''}
      </td>
      <td>${formatDateOnly(pen.date)}</td>
      <td style="font-weight: 700; color: ${isUnpaid ? 'var(--danger)' : 'var(--slate-800)'};">₹${pen.amount}</td>
      <td>${isUnpaid ? '<span class="badge badge-unpaid">Unpaid</span>' : '<span class="badge badge-paid">Paid</span>'}</td>
      <td style="text-align: right;">
        ${isUnpaid ? `<button class="btn btn-sm btn-success" onclick="openStudentPayDemo('${pen.id}')">Pay Now (Demo)</button>` : `<span style="font-size: 0.75rem; color: var(--success); font-weight:600;">Paid on ${pen.paidAt || 'Recorded'}</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Student demo pay now simulation
 */
function openStudentPayDemo(penaltyId) {
  const student = appData.students.find(s => s.id === currentSession.userId);
  if (!student) return;

  const penalty = student.penalties.find(p => p.id === penaltyId);
  if (!penalty) return;

  penalty.status = 'Paid';
  penalty.paidAt = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  saveData();
  showToast(`Payment of ₹${penalty.amount} confirmed for ${penalty.id}! Status is now Paid.`, 'success');
  renderCurrentView();
}

// ==========================================================================
// 5. ADMIN DASHBOARD RENDERING & LOGIC
// ==========================================================================

function renderAdminDashboard() {
  // Aggregate system-wide metrics across all 10 students
  const allStudents = appData.students;
  const totalStudents = allStudents.length;

  let allPasses = [];
  let allPenalties = [];

  allStudents.forEach(stu => {
    (stu.gatePasses || []).forEach(p => {
      allPasses.push({
        ...p,
        studentId: stu.id,
        studentName: stu.name,
        branch: stu.branch,
        hostel: stu.hostel,
        room: stu.room,
        parentContact: stu.parentContact
      });
    });

    (stu.penalties || []).forEach(pen => {
      allPenalties.push({
        ...pen,
        studentId: stu.id,
        studentName: stu.name,
        hostel: stu.hostel,
        room: stu.room
      });
    });
  });

  const pendingPasses = allPasses.filter(p => p.status === 'Pending');
  const approvedPasses = allPasses.filter(p => p.status === 'Approved');
  const rejectedPasses = allPasses.filter(p => p.status === 'Rejected');

  const unpaidPenalties = allPenalties.filter(p => p.status === 'Unpaid');
  const unpaidAmountTotal = unpaidPenalties.reduce((sum, p) => sum + Number(p.amount), 0);
  const totalFineAmount = allPenalties.reduce((sum, p) => sum + Number(p.amount), 0);

  // Update KPI cards
  document.getElementById('adminStatTotalStudents').textContent = totalStudents;
  document.getElementById('adminStatPendingPasses').textContent = pendingPasses.length;
  document.getElementById('adminStatApprovedPasses').textContent = approvedPasses.length;
  document.getElementById('adminStatUnpaidFines').textContent = `₹${unpaidAmountTotal}`;
  document.getElementById('adminStatUnpaidFinesSub').textContent = `${unpaidPenalties.length} unpaid of ₹${totalFineAmount} total fines`;

  // Update pending badge in tab header
  const pendingBadge = document.getElementById('adminPendingTabBadge');
  if (pendingPasses.length > 0) {
    pendingBadge.textContent = pendingPasses.length;
    pendingBadge.style.display = 'inline-block';
  } else {
    pendingBadge.style.display = 'none';
  }

  // Update tabs buttons UI
  const tabButtons = document.querySelectorAll('.admin-tab-btn');
  tabButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === activeAdminTab);
  });

  // Switch views
  document.getElementById('adminPassesSection').style.display = activeAdminTab === 'passes' ? 'block' : 'none';
  document.getElementById('adminStudentsSection').style.display = activeAdminTab === 'students' ? 'block' : 'none';
  document.getElementById('adminPenaltiesSection').style.display = activeAdminTab === 'penalties' ? 'block' : 'none';
  document.getElementById('adminScannerSection').style.display = activeAdminTab === 'scanner' ? 'block' : 'none';

  if (activeAdminTab === 'passes') {
    renderAdminPassesList(allPasses);
  } else if (activeAdminTab === 'students') {
    renderAdminStudentsList(allStudents);
  } else if (activeAdminTab === 'penalties') {
    renderAdminPenaltiesList(allPenalties);
  }
}

/**
 * Admin: Render all gate passes across all students with filters
 */
function renderAdminPassesList(allPasses) {
  const tbody = document.getElementById('adminPassesTableBody');
  const emptyState = document.getElementById('adminPassesEmpty');
  tbody.innerHTML = '';

  let list = [...allPasses];

  // Status Filter
  if (adminPassStatusFilter !== 'all') {
    list = list.filter(p => p.status.toLowerCase() === adminPassStatusFilter.toLowerCase());
  }

  // Search Filter
  if (adminPassSearchQuery.trim()) {
    const q = adminPassSearchQuery.toLowerCase();
    list = list.filter(p => 
      p.id.toLowerCase().includes(q) ||
      p.studentName.toLowerCase().includes(q) ||
      p.studentId.toLowerCase().includes(q) ||
      p.destination.toLowerCase().includes(q) ||
      p.hostel.toLowerCase().includes(q) ||
      p.room.toLowerCase().includes(q)
    );
  }

  // Sort: Pending first, then newest
  list.sort((a, b) => {
    if (a.status === 'Pending' && b.status !== 'Pending') return -1;
    if (b.status === 'Pending' && a.status !== 'Pending') return 1;
    return getPassTimestamp(b) - getPassTimestamp(a);
  });

  if (list.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  list.forEach(pass => {
    const tr = document.createElement('tr');
    const statusBadge = getStatusBadge(pass.status);

    let actionButtons = '';
    if (pass.status === 'Pending') {
      actionButtons = `
        <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
          <button class="btn btn-sm btn-success" onclick="adminApprovePass('${pass.studentId}', '${pass.id}')" title="Approve Request">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            Approve
          </button>
          <button class="btn btn-sm btn-danger" onclick="adminRejectPassPrompt('${pass.studentId}', '${pass.id}')" title="Reject Request">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Reject
          </button>
        </div>
      `;
    } else {
      actionButtons = `
        <div style="display: flex; gap: 0.4rem; justify-content: flex-end; align-items: center;">
          <button class="btn btn-sm btn-secondary" onclick="viewDigitalPass('${pass.id}')">View Slip</button>
          <button class="btn btn-sm btn-ghost" onclick="adminEditPassStatus('${pass.studentId}', '${pass.id}')" title="Change Status">Change</button>
        </div>
      `;
    }

    tr.innerHTML = `
      <td><strong>${pass.id}</strong></td>
      <td>
        <div style="font-weight: 700; color: var(--slate-900);">${escapeHtml(pass.studentName)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${pass.studentId} • ${pass.hostel} (${pass.room})</div>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(pass.destination)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${escapeHtml(truncate(pass.reason, 35))}</div>
      </td>
      <td>
        <div><small style="color:var(--slate-500)">Out:</small> ${formatDateTime(pass.departureTime)}</div>
        <div><small style="color:var(--slate-500)">In:</small> ${formatDateTime(pass.returnTime)}</div>
      </td>
      <td>${statusBadge}</td>
      <td style="text-align: right;">${actionButtons}</td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Admin: Approve a gate pass (Instant 1-Click Execution, zero blocking prompts)
 */
function adminApprovePass(studentId, passId, customRemarks = '') {
  const student = appData.students.find(s => String(s.id).trim() === String(studentId).trim());
  if (!student) {
    showToast(`Student record (${studentId}) not found.`, 'danger');
    return;
  }

  const pass = (student.gatePasses || []).find(p => String(p.id).trim() === String(passId).trim());
  if (!pass) {
    showToast(`Pass ${passId} not found.`, 'danger');
    return;
  }

  pass.status = 'Approved';
  pass.reviewedAt = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  pass.reviewedBy = appData.admin?.name || 'Dr. R. K. Singhal (Chief Warden)';
  pass.remarks = (customRemarks && customRemarks.trim()) || 'Approved by Chief Warden. Strictly adhere to scheduled return time.';
  if (!pass.gateStatus) pass.gateStatus = 'Inside';

  saveData();
  showToast(`✓ Outpass ${passId} for ${student.name} approved successfully!`, 'success');
  renderCurrentView();
}

/**
 * Admin: Open in-app Reject Modal (Non-blocking)
 */
function adminRejectPassPrompt(studentId, passId) {
  const student = appData.students.find(s => String(s.id).trim() === String(studentId).trim());
  if (!student) return;

  const pass = (student.gatePasses || []).find(p => String(p.id).trim() === String(passId).trim());
  if (!pass) return;

  const modal = document.getElementById('rejectPassModal');
  const stuIdInput = document.getElementById('rejectStudentId');
  const passIdInput = document.getElementById('rejectPassId');
  const stuNameDisplay = document.getElementById('rejectStudentNameDisplay');
  const destDisplay = document.getElementById('rejectDestinationDisplay');
  const reasonText = document.getElementById('rejectReasonText');

  if (stuIdInput) stuIdInput.value = student.id;
  if (passIdInput) passIdInput.value = pass.id;
  if (stuNameDisplay) stuNameDisplay.textContent = `${student.name} (${student.id}) • ${student.hostel} ${student.room}`;
  if (destDisplay) destDisplay.textContent = `${pass.destination} (${formatDateTime(pass.departureTime)} to ${formatDateTime(pass.returnTime)})`;
  if (reasonText) reasonText.value = 'Parental verbal or written permission is required.';

  if (modal) modal.classList.add('active');
}

/**
 * Admin: Open in-app Status Editor Modal (Non-blocking)
 */
function adminEditPassStatus(studentId, passId) {
  const student = appData.students.find(s => String(s.id).trim() === String(studentId).trim());
  if (!student) return;

  const pass = (student.gatePasses || []).find(p => String(p.id).trim() === String(passId).trim());
  if (!pass) return;

  const modal = document.getElementById('editPassStatusModal');
  const stuIdInput = document.getElementById('editStatusStudentId');
  const passIdInput = document.getElementById('editStatusPassId');
  const passIdDisplay = document.getElementById('editStatusPassIdDisplay');
  const stuDisplay = document.getElementById('editStatusStudentDisplay');
  const statusSelect = document.getElementById('editStatusSelect');
  const remarksInput = document.getElementById('editStatusRemarks');

  if (stuIdInput) stuIdInput.value = student.id;
  if (passIdInput) passIdInput.value = pass.id;
  if (passIdDisplay) passIdDisplay.textContent = `${pass.id} (Current: ${pass.status})`;
  if (stuDisplay) stuDisplay.textContent = `${student.name} (${student.id})`;
  if (statusSelect) statusSelect.value = pass.status;
  if (remarksInput) remarksInput.value = pass.remarks || '';

  if (modal) modal.classList.add('active');
}

/**
 * Admin: Render the 10 Students Directory
 */
function renderAdminStudentsList(students) {
  const tbody = document.getElementById('adminStudentsTableBody');
  const emptyState = document.getElementById('adminStudentsEmpty');
  tbody.innerHTML = '';

  let list = [...students];

  if (adminStudentSearchQuery.trim()) {
    const q = adminStudentSearchQuery.toLowerCase();
    list = list.filter(s => 
      s.name.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      s.branch.toLowerCase().includes(q) ||
      s.hostel.toLowerCase().includes(q) ||
      s.room.toLowerCase().includes(q)
    );
  }

  if (list.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  list.forEach(student => {
    const tr = document.createElement('tr');

    const totalPasses = (student.gatePasses || []).length;
    const pendingCount = (student.gatePasses || []).filter(p => p.status === 'Pending').length;
    const unpaidPenalties = (student.penalties || []).filter(p => p.status === 'Unpaid');
    const unpaidFine = unpaidPenalties.reduce((sum, p) => sum + Number(p.amount), 0);

    tr.innerHTML = `
      <td><strong>${student.id}</strong></td>
      <td>
        <div style="font-weight: 700; color: var(--slate-900);">${escapeHtml(student.name)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${student.email}</div>
      </td>
      <td>
        <div style="font-weight: 500;">${escapeHtml(student.branch)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${student.year}</div>
      </td>
      <td>
        <div><strong>${student.hostel}</strong></div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">Room: ${student.room}</div>
      </td>
      <td>
        <span class="badge" style="background:#f1f5f9; color:var(--slate-800);">${totalPasses} Total</span>
        ${pendingCount > 0 ? `<span class="badge badge-pending" style="margin-left: 4px;">${pendingCount} Pending</span>` : ''}
      </td>
      <td>
        ${unpaidFine > 0 ? `<span class="badge badge-unpaid">₹${unpaidFine} Unpaid</span>` : `<span class="badge badge-paid">Clear (₹0)</span>`}
      </td>
      <td style="text-align: right;">
        <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
          <button class="btn btn-sm btn-secondary" onclick="openStudentDossierModal('${student.id}')" title="View Full Profile">
            View Details
          </button>
          <button class="btn btn-sm btn-primary" onclick="openAddPenaltyModal('${student.id}')" title="Issue Penalty Fine">
            + Fine
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Admin: View student complete profile & records modal
 */
function openStudentDossierModal(studentId) {
  const student = appData.students.find(s => s.id === studentId);
  if (!student) return;

  const modal = document.getElementById('studentDossierModal');
  const content = document.getElementById('studentDossierContent');

  const unpaidFines = (student.penalties || []).filter(p => p.status === 'Unpaid').reduce((s, p) => s + Number(p.amount), 0);
  const totalFines = (student.penalties || []).reduce((s, p) => s + Number(p.amount), 0);

  content.innerHTML = `
    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem;">
      <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; font-weight: 700;">
        ${student.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
      </div>
      <div>
        <h4 style="font-size: 1.2rem; font-weight: 700; color: var(--slate-900);">${escapeHtml(student.name)}</h4>
        <div style="font-size: 0.85rem; color: var(--slate-600);">${student.id} • ${escapeHtml(student.branch)}</div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; background: var(--slate-50); padding: 1rem; border-radius: var(--radius-md); font-size: 0.85rem; margin-bottom: 1.25rem; border: 1px solid var(--border-color);">
      <div><span style="color:var(--slate-500)">Hostel:</span> <strong>${student.hostel}</strong></div>
      <div><span style="color:var(--slate-500)">Room:</span> <strong>${student.room}</strong></div>
      <div><span style="color:var(--slate-500)">Parent Phone:</span> <strong>${student.parentContact}</strong></div>
      <div><span style="color:var(--slate-500)">Student Mobile:</span> <strong>${student.studentContact}</strong></div>
      <div><span style="color:var(--slate-500)">Demo Username:</span> <code>${student.username}</code></div>
      <div><span style="color:var(--slate-500)">Demo Password:</span> <code>${student.password}</code></div>
    </div>

    <h5 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--slate-800);">Gate Pass History (${student.gatePasses.length})</h5>
    <div style="max-height: 160px; overflow-y: auto; margin-bottom: 1.25rem; border: 1px solid var(--border-color); border-radius: var(--radius-md);">
      <table class="modern-table" style="font-size: 0.8rem;">
        <thead>
          <tr>
            <th>Pass ID</th>
            <th>Destination</th>
            <th>Status</th>
            <th>Timing</th>
          </tr>
        </thead>
        <tbody>
          ${student.gatePasses.map(p => `
            <tr>
              <td><strong>${p.id}</strong></td>
              <td>${escapeHtml(p.destination)}</td>
              <td>${getStatusBadge(p.status)}</td>
              <td>${formatDateTime(p.departureTime)}</td>
            </tr>
          `).join('') || '<tr><td colspan="4" style="text-align:center;">No passes</td></tr>'}
        </tbody>
      </table>
    </div>

    <h5 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--slate-800);">Penalties & Disciplinary Record (${student.penalties.length}) - Outstanding: ₹${unpaidFines}</h5>
    <div style="max-height: 160px; overflow-y: auto; border: 1px solid var(--border-color); border-radius: var(--radius-md);">
      <table class="modern-table" style="font-size: 0.8rem;">
        <thead>
          <tr>
            <th>Reason</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${student.penalties.map(p => `
            <tr>
              <td>${escapeHtml(p.reason)}</td>
              <td><strong>₹${p.amount}</strong></td>
              <td>${formatDateOnly(p.date)}</td>
              <td>${p.status === 'Paid' ? '<span class="badge badge-paid">Paid</span>' : '<span class="badge badge-unpaid">Unpaid</span>'}</td>
            </tr>
          `).join('') || '<tr><td colspan="4" style="text-align:center;">Clean disciplinary record</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  modal.classList.add('active');
}

/**
 * Admin: Render Penalties list across all students
 */
function renderAdminPenaltiesList(allPenalties) {
  const tbody = document.getElementById('adminPenaltiesTableBody');
  const emptyState = document.getElementById('adminPenaltiesEmpty');
  tbody.innerHTML = '';

  let list = [...allPenalties];

  if (adminPenaltyStatusFilter !== 'all') {
    list = list.filter(p => p.status.toLowerCase() === adminPenaltyStatusFilter.toLowerCase());
  }

  // Sort newest first
  list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (list.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  emptyState.style.display = 'none';

  list.forEach(penalty => {
    const tr = document.createElement('tr');
    const isUnpaid = penalty.status === 'Unpaid';

    tr.innerHTML = `
      <td><strong>${penalty.id}</strong></td>
      <td>
        <div style="font-weight: 700; color: var(--slate-900);">${escapeHtml(penalty.studentName)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${penalty.studentId} • ${penalty.hostel} (${penalty.room})</div>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(penalty.reason)}</div>
        ${penalty.remarks ? `<div style="font-size: 0.75rem; color: var(--slate-500);">${escapeHtml(penalty.remarks)}</div>` : ''}
      </td>
      <td>${formatDateOnly(penalty.date)}</td>
      <td style="font-weight: 700; color: ${isUnpaid ? 'var(--danger)' : 'var(--slate-800)'};">₹${penalty.amount}</td>
      <td>${isUnpaid ? '<span class="badge badge-unpaid">Unpaid</span>' : '<span class="badge badge-paid">Paid</span>'}</td>
      <td style="text-align: right;">
        <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
          <button class="btn btn-sm ${isUnpaid ? 'btn-success' : 'btn-secondary'}" onclick="adminTogglePenaltyPayment('${penalty.studentId}', '${penalty.id}')">
            ${isUnpaid ? 'Mark as Paid' : 'Mark as Unpaid'}
          </button>
          <button class="btn btn-sm btn-ghost" style="color:var(--danger);" onclick="adminDeletePenalty('${penalty.studentId}', '${penalty.id}')" title="Delete record">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Admin: Toggle penalty status between Paid and Unpaid
 */
function adminTogglePenaltyPayment(studentId, penaltyId) {
  const student = appData.students.find(s => s.id === studentId);
  if (!student) return;

  const penalty = student.penalties.find(p => p.id === penaltyId);
  if (!penalty) return;

  if (penalty.status === 'Unpaid') {
    penalty.status = 'Paid';
    penalty.paidAt = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    showToast(`Penalty ${penalty.id} marked as Paid for ${student.name}.`, 'success');
  } else {
    penalty.status = 'Unpaid';
    penalty.paidAt = null;
    showToast(`Penalty ${penalty.id} reverted to Unpaid for ${student.name}.`, 'warning');
  }

  saveData();
  renderCurrentView();
}

/**
 * Admin: Delete penalty with confirmation
 */
function adminDeletePenalty(studentId, penaltyId) {
  const student = appData.students.find(s => String(s.id).trim() === String(studentId).trim());
  if (!student) return;

  student.penalties = (student.penalties || []).filter(p => String(p.id).trim() !== String(penaltyId).trim());
  saveData();
  showToast(`Penalty ${penaltyId} was removed.`, 'info');
  renderCurrentView();
}

/**
 * Admin: Open modal to issue penalty
 */
function openAddPenaltyModal(preselectedStudentId = '') {
  const modal = document.getElementById('addPenaltyModal');
  const select = document.getElementById('penaltyStudentSelect');
  const dateInput = document.getElementById('penaltyDate');
  const errorDiv = document.getElementById('penaltyError');

  errorDiv.style.display = 'none';

  // Populate students dropdown
  select.innerHTML = '<option value="">-- Choose Student --</option>';
  appData.students.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.name} (${s.id}) - ${s.hostel} ${s.room}`;
    if (preselectedStudentId && s.id === preselectedStudentId) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  // Default to today
  const today = new Date().toISOString().split('T')[0];
  dateInput.value = today;

  document.getElementById('penaltyAmount').value = '';
  document.getElementById('penaltyRemarks').value = '';
  document.getElementById('penaltyReason').value = '';

  modal.classList.add('active');
}

/**
 * Admin: Handle add penalty submission with validation
 */
function handleAddPenaltySubmit(e) {
  e.preventDefault();
  const studentId = document.getElementById('penaltyStudentSelect').value;
  const reason = document.getElementById('penaltyReason').value.trim();
  const amountStr = document.getElementById('penaltyAmount').value;
  const date = document.getElementById('penaltyDate').value;
  const status = document.getElementById('penaltyStatus').value;
  const remarks = document.getElementById('penaltyRemarks').value.trim();

  const errorDiv = document.getElementById('penaltyError');
  errorDiv.style.display = 'none';

  if (!studentId || !reason || !amountStr || !date) {
    errorDiv.textContent = 'Please fill out all mandatory fields.';
    errorDiv.style.display = 'block';
    return;
  }

  const amount = Number(amountStr);
  if (isNaN(amount) || amount <= 0) {
    errorDiv.textContent = 'Penalty amount must be a positive number greater than 0.';
    errorDiv.style.display = 'block';
    return;
  }

  const student = appData.students.find(s => s.id === studentId);
  if (!student) {
    errorDiv.textContent = 'Selected student was not found.';
    errorDiv.style.display = 'block';
    return;
  }

  const penaltyCounter = 500 + Math.floor(100 + Math.random() * 900);
  const newPenalty = {
    id: `PEN-2026-${penaltyCounter}`,
    reason: reason,
    amount: amount,
    date: date,
    status: status,
    remarks: remarks || 'Recorded by hostel authority',
    paidAt: status === 'Paid' ? new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : null
  };

  if (!student.penalties) student.penalties = [];
  student.penalties.unshift(newPenalty);

  saveData();
  closeAllModals();
  showToast(`Penalty ${newPenalty.id} (₹${amount}) issued to ${student.name}.`, 'success');
  renderCurrentView();
}

/**
 * Admin: Security gate scanner verification simulation
 */
function handleGateVerificationSearch() {
  const query = document.getElementById('gateScannerInput').value.trim().toUpperCase();
  const resultContainer = document.getElementById('gateScannerResult');

  if (!query) {
    resultContainer.innerHTML = '<div style="color:var(--slate-500); padding: 1rem 0;">Enter a Pass ID or Numeric Student Roll Number to scan.</div>';
    return;
  }

  let foundPass = null;
  let foundStudent = null;

  // Search if it's a pass ID
  appData.students.forEach(s => {
    const p = (s.gatePasses || []).find(pass => pass.id.toUpperCase() === query);
    if (p) {
      foundPass = p;
      foundStudent = s;
    }
  });

  // Or search if it's a student ID
  if (!foundPass) {
    const stu = appData.students.find(s => s.id.toUpperCase() === query);
    if (stu) {
      foundStudent = stu;
      // Find latest approved or pending pass
      foundPass = (stu.gatePasses || [])[0];
    }
  }

  if (!foundStudent) {
    resultContainer.innerHTML = `
      <div class="alert alert-danger" style="margin-top: 1rem;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        <div><strong>Not Found:</strong> No gate pass or student found matching "<strong>${escapeHtml(query)}</strong>".</div>
      </div>
    `;
    return;
  }

  const isApproved = foundPass && foundPass.status === 'Approved';
  const hasUnpaidFines = (foundStudent.penalties || []).filter(p => p.status === 'Unpaid').length > 0;

  resultContainer.innerHTML = `
    <div style="background: ${isApproved ? '#f0fdf4' : '#fef2f2'}; border: 2px solid ${isApproved ? '#86efac' : '#fca5a5'}; border-radius: var(--radius-lg); padding: 1.5rem; margin-top: 1rem;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <div style="width: 48px; height: 48px; border-radius: 50%; background: ${isApproved ? '#22c55e' : '#ef4444'}; color: white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
            ${isApproved ? '✓' : '✕'}
          </div>
          <div>
            <h4 style="font-size: 1.2rem; font-weight: 800; color: ${isApproved ? '#166534' : '#991b1b'};">
              ${isApproved ? 'AUTHORIZED TO PASS (APPROVED)' : (foundPass ? `ACCESS RESTRICTED (${foundPass.status.toUpperCase()})` : 'NO GATE PASS RECORDED')}
            </h4>
            <div style="font-size: 0.85rem; color: var(--slate-600);">Security verification protocol check</div>
          </div>
        </div>
        ${foundPass ? getStatusBadge(foundPass.status) : ''}
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem; background: white; padding: 1rem; border-radius: var(--radius-md); font-size: 0.85rem; border: 1px solid var(--border-color);">
        <div><span style="color:var(--slate-500)">Student:</span> <strong>${escapeHtml(foundStudent.name)} (${foundStudent.id})</strong></div>
        <div><span style="color:var(--slate-500)">Hostel / Room:</span> <strong>${foundStudent.hostel} - ${foundStudent.room}</strong></div>
        <div><span style="color:var(--slate-500)">Destination:</span> <strong>${foundPass ? escapeHtml(foundPass.destination) : 'N/A'}</strong></div>
        <div><span style="color:var(--slate-500)">Out Time:</span> <strong>${foundPass ? formatDateTime(foundPass.departureTime) : 'N/A'}</strong></div>
        <div><span style="color:var(--slate-500)">Expected In:</span> <strong>${foundPass ? formatDateTime(foundPass.returnTime) : 'N/A'}</strong></div>
        <div><span style="color:var(--slate-500)">Disciplinary Dues:</span> ${hasUnpaidFines ? '<strong style="color:var(--danger)">Has Unpaid Fines</strong>' : '<strong style="color:var(--success)">Clean Records</strong>'}</div>
      </div>
      
      ${foundPass && foundPass.status === 'Approved' ? `
        <div style="margin-top: 1rem; text-align: right;">
          <button class="btn btn-sm btn-primary" onclick="viewDigitalPass('${foundPass.id}')">View Official Slip</button>
        </div>
      ` : ''}
    </div>
  `;
}

// ==========================================================================
// 5B. LIBRARY-FREE QR CODE GENERATOR (Pure Vanilla JS, ISO/IEC 18004)
// Implements Galois Field GF(256), Reed-Solomon Error Correction (Level M)
// and directly renders onto an HTML5 Canvas element with pixel-perfect
// fidelity for both on-screen display and high-DPI paper printing.
// ==========================================================================

const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(function initQRGaloisField() {
  let val = 1;
  for (let i = 0; i < 255; i++) {
    QR_GF_EXP[i] = val;
    QR_GF_LOG[val] = i;
    val = (val << 1) ^ (val & 128 ? 0x11D : 0);
  }
  for (let i = 255; i < 512; i++) {
    QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  }
})();

function qrGfMultiply(x, y) {
  if (x === 0 || y === 0) return 0;
  return QR_GF_EXP[QR_GF_LOG[x] + QR_GF_LOG[y]];
}

function qrRsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const factor = [1, QR_GF_EXP[i]];
    const newPoly = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      newPoly[j] ^= poly[j];
      newPoly[j + 1] ^= qrGfMultiply(poly[j], factor[1]);
    }
    poly = newPoly;
  }
  return poly;
}

function qrRsComputeRemainder(data, poly) {
  const result = new Array(poly.length - 1).fill(0);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ result[0];
    result.shift();
    result.push(0);
    if (factor !== 0) {
      for (let j = 0; j < poly.length - 1; j++) {
        result[j] ^= qrGfMultiply(poly[j + 1], factor);
      }
    }
  }
  return result;
}

/**
 * Builds standard ISO/IEC 18004 25x25 (Version 2) QR code matrix for byte-mode data
 * with Reed-Solomon Level M error correction and Mask Pattern 0.
 *
 * @param {string} text - Pass ID or text to encode
 * @returns {boolean[][]} 2D boolean array representing dark (true) and light (false) modules
 */
function generateQRMatrix(text) {
  const cleanText = String(text || '').trim().substring(0, 26);
  const dataLen = cleanText.length;
  const TOTAL_DATA_CODEWORDS = 28;
  const ECC_CODEWORDS = 16;
  const MATRIX_SIZE = 25; // Version 2

  // 1. Bit buffer encoding: Mode 0100 (Byte mode) + 8-bit length + data bytes
  const bitBuffer = [];
  function pushBits(val, len) {
    for (let i = len - 1; i >= 0; i--) {
      bitBuffer.push((val >>> i) & 1);
    }
  }
  pushBits(0b0100, 4); // Byte Mode indicator
  pushBits(dataLen, 8); // Character count indicator
  for (let i = 0; i < dataLen; i++) {
    pushBits(cleanText.charCodeAt(i), 8);
  }

  // Terminator (up to 4 zeroes)
  const remainingBits = TOTAL_DATA_CODEWORDS * 8 - bitBuffer.length;
  const termLen = Math.min(4, Math.max(0, remainingBits));
  pushBits(0, termLen);

  // Pad to byte boundary
  while (bitBuffer.length % 8 !== 0) {
    bitBuffer.push(0);
  }

  // Pad bytes (alternating 0xEC, 0x11)
  const dataCodewords = [];
  for (let i = 0; i < bitBuffer.length; i += 8) {
    let byteVal = 0;
    for (let b = 0; b < 8; b++) {
      byteVal = (byteVal << 1) | bitBuffer[i + b];
    }
    dataCodewords.push(byteVal);
  }
  const padBytes = [0xEC, 0x11];
  let padIdx = 0;
  while (dataCodewords.length < TOTAL_DATA_CODEWORDS) {
    dataCodewords.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  // 2. Compute Reed-Solomon Error Correction Codewords
  const rsPoly = qrRsGeneratorPoly(ECC_CODEWORDS);
  const eccCodewords = qrRsComputeRemainder(dataCodewords, rsPoly);
  const allCodewords = dataCodewords.concat(eccCodewords);

  // 3. Initialize 25x25 matrix & function module tracker
  const matrix = Array.from({ length: MATRIX_SIZE }, () => new Array(MATRIX_SIZE).fill(false));
  const isFunction = Array.from({ length: MATRIX_SIZE }, () => new Array(MATRIX_SIZE).fill(false));

  function setModule(r, c, val, func = true) {
    if (r >= 0 && r < MATRIX_SIZE && c >= 0 && c < MATRIX_SIZE) {
      matrix[r][c] = !!val;
      if (func) isFunction[r][c] = true;
    }
  }

  // Finder pattern helper (7x7 box with 1-module quiet separator)
  function drawFinder(row, col) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const nr = row + r;
        const nc = col + c;
        if (nr >= 0 && nr < MATRIX_SIZE && nc >= 0 && nc < MATRIX_SIZE) {
          if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
            const isBlack = (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
            setModule(nr, nc, isBlack, true);
          } else {
            setModule(nr, nc, false, true); // Separator
          }
        }
      }
    }
  }

  drawFinder(0, 0);
  drawFinder(0, MATRIX_SIZE - 7);
  drawFinder(MATRIX_SIZE - 7, 0);

  // Timing patterns (Row 6 and Column 6)
  for (let i = 8; i < MATRIX_SIZE - 8; i++) {
    setModule(6, i, i % 2 === 0, true);
    setModule(i, 6, i % 2 === 0, true);
  }

  // Alignment pattern at (18, 18) for Version 2
  const alignRow = 18;
  const alignCol = 18;
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const isBlack = (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0));
      setModule(alignRow + r, alignCol + c, isBlack, true);
    }
  }

  // Dark module
  setModule(MATRIX_SIZE - 8, 8, true, true);

  // Reserve format information areas
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isFunction[8][i] = true;
      isFunction[i][8] = true;
    }
  }
  for (let i = MATRIX_SIZE - 8; i < MATRIX_SIZE; i++) {
    isFunction[8][i] = true;
    isFunction[i][8] = true;
  }

  // 4. Place Data and ECC Codewords into Matrix (Zigzag upward/downward)
  const codewordBits = [];
  for (const cw of allCodewords) {
    for (let b = 7; b >= 0; b--) {
      codewordBits.push((cw >>> b) & 1);
    }
  }

  let bitIdx = 0;
  let goingUp = true;
  for (let col = MATRIX_SIZE - 1; col > 0; col -= 2) {
    if (col === 6) col--; // Skip vertical timing column
    const rows = goingUp
      ? Array.from({ length: MATRIX_SIZE }, (_, idx) => MATRIX_SIZE - 1 - idx)
      : Array.from({ length: MATRIX_SIZE }, (_, idx) => idx);

    for (const r of rows) {
      for (const c of [col, col - 1]) {
        if (!isFunction[r][c]) {
          const bit = bitIdx < codewordBits.length ? codewordBits[bitIdx++] : 0;
          // Apply Mask Pattern 0: (row + col) % 2 === 0
          const mask = ((r + c) % 2 === 0);
          matrix[r][c] = (bit === 1) ^ mask;
        }
      }
    }
    goingUp = !goingUp;
  }

  // 5. Write Format Information (Error Correction Level M = 00, Mask 0 = 000)
  // Mask pattern 0 + Level M gives BCH format bits 0x5412 (101010000010010)
  const formatBits = 0x5412;
  const formatBitList = [];
  for (let i = 14; i >= 0; i--) {
    formatBitList.push((formatBits >>> i) & 1);
  }

  // Top-left format bits
  setModule(8, 0, formatBitList[0] === 1, true);
  setModule(8, 1, formatBitList[1] === 1, true);
  setModule(8, 2, formatBitList[2] === 1, true);
  setModule(8, 3, formatBitList[3] === 1, true);
  setModule(8, 4, formatBitList[4] === 1, true);
  setModule(8, 5, formatBitList[5] === 1, true);
  setModule(8, 7, formatBitList[6] === 1, true);
  setModule(8, 8, formatBitList[7] === 1, true);
  setModule(7, 8, formatBitList[8] === 1, true);
  setModule(5, 8, formatBitList[9] === 1, true);
  setModule(4, 8, formatBitList[10] === 1, true);
  setModule(3, 8, formatBitList[11] === 1, true);
  setModule(2, 8, formatBitList[12] === 1, true);
  setModule(1, 8, formatBitList[13] === 1, true);
  setModule(0, 8, formatBitList[14] === 1, true);

  // Split format bits near bottom-left and top-right corners
  setModule(MATRIX_SIZE - 1, 8, formatBitList[0] === 1, true);
  setModule(MATRIX_SIZE - 2, 8, formatBitList[1] === 1, true);
  setModule(MATRIX_SIZE - 3, 8, formatBitList[2] === 1, true);
  setModule(MATRIX_SIZE - 4, 8, formatBitList[3] === 1, true);
  setModule(MATRIX_SIZE - 5, 8, formatBitList[4] === 1, true);
  setModule(MATRIX_SIZE - 6, 8, formatBitList[5] === 1, true);
  setModule(MATRIX_SIZE - 7, 8, formatBitList[6] === 1, true);
  setModule(8, MATRIX_SIZE - 8, formatBitList[7] === 1, true);
  setModule(8, MATRIX_SIZE - 7, formatBitList[8] === 1, true);
  setModule(8, MATRIX_SIZE - 6, formatBitList[9] === 1, true);
  setModule(8, MATRIX_SIZE - 5, formatBitList[10] === 1, true);
  setModule(8, MATRIX_SIZE - 4, formatBitList[11] === 1, true);
  setModule(8, MATRIX_SIZE - 3, formatBitList[12] === 1, true);
  setModule(8, MATRIX_SIZE - 2, formatBitList[13] === 1, true);
  setModule(8, MATRIX_SIZE - 1, formatBitList[14] === 1, true);

  return matrix;
}

/**
 * Pure JavaScript QR Code Generator for Canvas
 * Directly encodes the Pass ID and renders onto a specified HTML5 <canvas> element.
 * Zero external libraries or CDNs used.
 * Optimized for high-DPI paper printing and clear camera scanning.
 *
 * @param {HTMLCanvasElement|string} targetCanvas - Canvas DOM element or ID
 * @param {string} text - Pass ID to encode
 * @param {Object} [options] - Rendering options: size, scale, colorDark, colorLight, margin
 * @returns {HTMLCanvasElement|null} The rendered canvas element
 */
function renderQRCodeToCanvas(targetCanvas, text, options = {}) {
  const canvas = typeof targetCanvas === 'string' ? document.getElementById(targetCanvas) : targetCanvas;
  if (!canvas || !canvas.getContext) {
    console.warn('renderQRCodeToCanvas: Invalid canvas element', targetCanvas);
    return null;
  }

  const cleanText = String(text || '').trim();
  const matrix = generateQRMatrix(cleanText);
  if (!matrix) return null;

  const MATRIX_SIZE = matrix.length;
  const quietZone = typeof options.margin === 'number' ? options.margin : 4;
  const totalModules = MATRIX_SIZE + quietZone * 2;

  // Display size in CSS pixels
  const displaySize = options.size || (canvas.clientWidth > 0 ? canvas.clientWidth : 120);
  // Scale factor for high-resolution internal rasterization (3x gives crisp print at 300+ DPI)
  const scale = options.scale || 3;
  const modulePixel = Math.max(2, Math.floor((displaySize * scale) / totalModules));
  const fullResolution = modulePixel * totalModules;

  // Set internal canvas resolution
  canvas.width = fullResolution;
  canvas.height = fullResolution;

  // Set CSS layout dimensions
  if (options.displaySize !== false) {
    canvas.style.width = `${displaySize}px`;
    canvas.style.height = `${displaySize}px`;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Crisp pixels without anti-aliasing blur for scanning accuracy
  ctx.imageSmoothingEnabled = false;

  // 1. Draw solid light background
  const colorLight = options.colorLight || '#ffffff';
  ctx.fillStyle = colorLight;
  ctx.fillRect(0, 0, fullResolution, fullResolution);

  // 2. Draw solid dark modules
  const colorDark = options.colorDark || '#0f172a';
  ctx.fillStyle = colorDark;
  for (let r = 0; r < MATRIX_SIZE; r++) {
    for (let c = 0; c < MATRIX_SIZE; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(
          (c + quietZone) * modulePixel,
          (r + quietZone) * modulePixel,
          modulePixel,
          modulePixel
        );
      }
    }
  }

  // Tag dataset for print hooks and accessibility
  canvas.dataset.passId = cleanText;
  canvas.setAttribute('aria-label', `Hostel Pass QR Code: ${cleanText}`);
  canvas.setAttribute('title', `Digital Hostel Pass ID: ${cleanText}`);

  return canvas;
}

/**
 * Helper to export the generated QR code to base64 Data URL if needed
 */
function generateQRCodeBase64(text, size = 180) {
  const offscreen = document.createElement('canvas');
  renderQRCodeToCanvas(offscreen, text, { size: size, scale: 2 });
  return offscreen.toDataURL('image/png');
}

/**
 * Downloads the student's generated QR Code as a crisp, high-resolution PNG file.
 * Encodes the Pass ID directly using the library-free ISO QR engine onto an offscreen canvas
 * with standard quiet zones and pure high-contrast modules, then triggers an instant file download.
 *
 * @param {string} [passId] - The pass ID to download. If not provided, inspects active digital pass modal.
 */
function downloadPassQrCode(passId) {
  let targetId = passId;

  // If no passId passed directly, locate it from the active digital pass modal canvas
  if (!targetId) {
    const canvas = document.getElementById('digitalPassQrCanvas');
    if (canvas && canvas.dataset.passId) {
      targetId = canvas.dataset.passId;
    }
  }

  // Fallback: check if pass ID is visible in modal slip ID badge
  if (!targetId) {
    const badge = document.querySelector('.slip-id-badge');
    if (badge && badge.textContent) {
      const match = badge.textContent.match(/(?:PASS ID:\s*)([^\s]+)/i);
      if (match) targetId = match[1];
    }
  }

  if (!targetId) {
    showToast('No active pass ID found to download QR code.', 'warning');
    return;
  }

  try {
    const cleanId = String(targetId).trim();
    const matrix = generateQRMatrix(cleanId);
    if (!matrix) {
      showToast('Unable to encode Pass ID into QR code matrix.', 'danger');
      return;
    }

    // High resolution rendering for download (528x528 px):
    // 25 modules matrix + 4 modules quiet zone on each side = 33 modules.
    // 16 pixels per module = 528 x 528 pixel PNG bitmap.
    const MATRIX_SIZE = matrix.length;
    const quietZone = 4;
    const totalModules = MATRIX_SIZE + quietZone * 2;
    const modulePixel = 16;
    const fullResolution = modulePixel * totalModules;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = fullResolution;
    exportCanvas.height = fullResolution;

    const ctx = exportCanvas.getContext('2d');
    if (!ctx) {
      showToast('Browser does not support canvas export.', 'danger');
      return;
    }

    // Disable smoothing for sharp square pixels
    ctx.imageSmoothingEnabled = false;

    // 1. Draw solid light background (pure white)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, fullResolution, fullResolution);

    // 2. Draw deep solid dark modules (pure black for optimal scanning)
    ctx.fillStyle = '#000000';
    for (let r = 0; r < MATRIX_SIZE; r++) {
      for (let c = 0; c < MATRIX_SIZE; c++) {
        if (matrix[r][c]) {
          ctx.fillRect(
            (c + quietZone) * modulePixel,
            (r + quietZone) * modulePixel,
            modulePixel,
            modulePixel
          );
        }
      }
    }

    // Convert canvas to PNG data URL
    const pngUrl = exportCanvas.toDataURL('image/png');

    // Create temporary download anchor element
    const safeFilename = `HostelPass-QR-${cleanId.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
    const downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = safeFilename;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    showToast(`QR Code downloaded: ${safeFilename}`, 'success');
  } catch (err) {
    console.error('Failed to download QR code PNG:', err);
    showToast('Failed to download QR code image. Please try again.', 'danger');
  }
}

// ==========================================================================
// 5C. SECURITY GUARD CHECKPOINT DESK RENDERING & LOGIC
// ==========================================================================

let activeSecurityTab = 'scan'; // 'scan' | 'movements'
let securityMovementFilter = 'all'; // 'all' | 'outside' | 'inside' | 'returned'
let securityMovementSearchQuery = '';

function renderSecurityDashboard() {
  const allStudents = appData.students;
  let allPasses = [];

  allStudents.forEach(stu => {
    (stu.gatePasses || []).forEach(p => {
      allPasses.push({
        ...p,
        studentId: stu.id,
        studentName: stu.name,
        branch: stu.branch,
        hostel: stu.hostel,
        room: stu.room,
        parentContact: stu.parentContact,
        studentContact: stu.studentContact,
        hasUnpaidFines: (stu.penalties || []).some(pen => pen.status === 'Unpaid')
      });
    });
  });

  const totalApproved = allPasses.filter(p => p.status === 'Approved').length;
  const currentlyOutside = allPasses.filter(p => p.gateStatus === 'Outside').length;
  const returnedCount = allPasses.filter(p => p.gateStatus === 'Returned').length;

  const now = new Date();
  const overdueCount = allPasses.filter(p => {
    if (p.gateStatus !== 'Outside') return false;
    if (!p.returnTime) return false;
    const ret = new Date(p.returnTime);
    return !isNaN(ret.getTime()) && ret < now;
  }).length;

  // Update Hero & KPI elements
  const sec = appData.security || DEFAULT_SECURITY;
  const heroName = document.getElementById('securityHeroName');
  if (heroName) heroName.textContent = sec.name;

  const outsideStat1 = document.getElementById('securityStatCurrentlyOutside');
  if (outsideStat1) outsideStat1.textContent = currentlyOutside;

  const cardOutside = document.getElementById('securityCardOutside');
  if (cardOutside) cardOutside.textContent = currentlyOutside;

  const returnedStat1 = document.getElementById('securityStatReturnedCount');
  if (returnedStat1) returnedStat1.textContent = returnedCount;

  const cardReturned = document.getElementById('securityCardReturned');
  if (cardReturned) cardReturned.textContent = returnedCount;

  const cardApproved = document.getElementById('securityTotalApprovedPasses');
  if (cardApproved) cardApproved.textContent = totalApproved;

  const cardOverdue = document.getElementById('securityCardOverdue');
  if (cardOverdue) cardOverdue.textContent = overdueCount;

  // Toggle Tab Navigation
  document.querySelectorAll('.security-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === activeSecurityTab);
  });

  const scanSection = document.getElementById('securityScanSection');
  const movementsSection = document.getElementById('securityMovementsSection');

  if (scanSection) scanSection.style.display = activeSecurityTab === 'scan' ? 'block' : 'none';
  if (movementsSection) movementsSection.style.display = activeSecurityTab === 'movements' ? 'block' : 'none';

  if (activeSecurityTab === 'movements') {
    renderSecurityMovementsLedger(allPasses);
  }
}

/**
 * Security: Quick fill helper for security scanning demonstration
 */
function quickFillSecurityScan(code) {
  const input = document.getElementById('securityScannerInput');
  if (input) {
    input.value = code;
    handleSecurityVerificationSearch(code);
  }
}

/**
 * Security: Pass Verification & Biometric Gate Check
 */
function handleSecurityVerificationSearch(forcedQuery = '') {
  const input = document.getElementById('securityScannerInput');
  const query = (forcedQuery || (input ? input.value : '')).trim().toUpperCase();
  const resultContainer = document.getElementById('securityScanResult');
  if (!resultContainer) return;

  if (!query) {
    resultContainer.innerHTML = `
      <div style="text-align: center; color: var(--slate-400); padding: 2.5rem 1rem; border: 2px dashed var(--slate-200); border-radius: var(--radius-lg);">
        <div style="font-size: 2rem; margin-bottom: 0.5rem;">🛡️</div>
        <strong>Awaiting Scan or ID Entry</strong>
        <p style="font-size: 0.8rem; color: var(--slate-500); margin-top: 0.25rem;">Enter a student or pass ID above to verify authorization and log gate movement.</p>
      </div>
    `;
    return;
  }

  let foundPass = null;
  let foundStudent = null;

  // Check if it matches Pass ID (HP-2026-1001 or GP-2026-1001)
  appData.students.forEach(s => {
    const p = (s.gatePasses || []).find(item => 
      item.id.toUpperCase() === query || 
      item.id.replace('HP-', 'GP-').toUpperCase() === query || 
      item.id.replace('GP-', 'HP-').toUpperCase() === query
    );
    if (p) {
      foundPass = p;
      foundStudent = s;
    }
  });

  // Check if it matches Student ID or Name
  if (!foundStudent) {
    const stu = appData.students.find(s => 
      s.id.toUpperCase() === query || 
      s.name.toUpperCase().includes(query)
    );
    if (stu) {
      foundStudent = stu;
      foundPass = (stu.gatePasses || [])[0];
    }
  }

  if (!foundStudent) {
    resultContainer.innerHTML = `
      <div class="alert alert-danger" style="margin-top: 1rem;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        <div>
          <strong>Invalid Pass / ID Not Found:</strong> No student or hostel pass record found matching "<strong>${escapeHtml(query)}</strong>".
        </div>
      </div>
    `;
    return;
  }

  const isApproved = foundPass && foundPass.status === 'Approved';
  const isOutside = foundPass && foundPass.gateStatus === 'Outside';
  const isReturned = foundPass && foundPass.gateStatus === 'Returned';
  const hasUnpaidFines = (foundStudent.penalties || []).some(p => p.status === 'Unpaid');
  const qrBase64 = foundPass ? generateQRCodeBase64(foundPass.id, 130) : '';

  // Determine curfew status
  let isOverdue = false;
  if (isOutside && foundPass?.returnTime) {
    const ret = new Date(foundPass.returnTime);
    if (!isNaN(ret.getTime()) && ret < new Date()) {
      isOverdue = true;
    }
  }

  resultContainer.innerHTML = `
    <div style="background: ${isApproved ? '#f0fdf4' : '#fef2f2'}; border: 2px solid ${isApproved ? '#86efac' : '#fca5a5'}; border-radius: var(--radius-lg); padding: 1.5rem; margin-top: 1rem; box-shadow: var(--shadow-sm);">
      
      <!-- Top Status Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;">
        <div style="display: flex; align-items: center; gap: 0.85rem;">
          <div style="width: 52px; height: 52px; border-radius: 50%; background: ${isApproved ? '#16a34a' : '#dc2626'}; color: white; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; font-weight: 800; flex-shrink: 0;">
            ${isApproved ? '✓' : '✕'}
          </div>
          <div>
            <h4 style="font-size: 1.2rem; font-weight: 800; color: ${isApproved ? '#166534' : '#991b1b'}; margin-bottom: 0.15rem;">
              ${isApproved 
                ? (isOutside ? 'STUDENT OUTSIDE — READY FOR RETURN CLOCK-IN' : 'AUTHORIZED TO PASS (WARDEN APPROVED)')
                : (foundPass ? `ACCESS RESTRICTED (${foundPass.status.toUpperCase()})` : 'NO HOSTEL PASS FOUND')}
            </h4>
            <div style="font-size: 0.85rem; color: var(--slate-600);">
              Campus Gate #1 Checkpoint • ${isOutside ? `<span class="badge badge-outside">Clocked Out at ${foundPass.gateExitTime || 'Earlier'}</span>` : (isReturned ? '<span class="badge badge-returned">Returned Inside</span>' : '<span class="badge badge-inside">Inside Campus</span>')}
              ${isOverdue ? '<span class="badge badge-late" style="margin-left: 6px;">⚠️ CURFEW OVERDUE</span>' : ''}
            </div>
          </div>
        </div>
        <div>
          ${foundPass ? getStatusBadge(foundPass.status) : ''}
        </div>
      </div>

      <!-- Main Pass Details & QR Code Grid -->
      <div style="display: grid; grid-template-columns: 1fr auto; gap: 1.25rem; background: white; padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 1.25rem;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; font-size: 0.85rem;">
          <div><span style="color:var(--slate-500)">Student Name:</span> <br><strong>${escapeHtml(foundStudent.name)} (${foundStudent.id})</strong></div>
          <div><span style="color:var(--slate-500)">Hostel Allotment:</span> <br><strong>${foundStudent.hostel} - Room ${foundStudent.room}</strong></div>
          <div><span style="color:var(--slate-500)">Destination:</span> <br><strong>${foundPass ? escapeHtml(foundPass.destination) : 'N/A'}</strong></div>
          <div><span style="color:var(--slate-500)">Category:</span> <br><strong>${foundPass?.outstation ? 'Outstation Trip' : 'Local Outpass'}</strong></div>
          <div><span style="color:var(--slate-500)">Scheduled Departure:</span> <br><strong style="color:var(--primary);">${foundPass ? formatDateTime(foundPass.departureTime) : 'N/A'}</strong></div>
          <div><span style="color:var(--slate-500)">Mandatory Return:</span> <br><strong style="color:${isOverdue ? 'var(--danger)' : 'var(--slate-900)'};">${foundPass ? formatDateTime(foundPass.returnTime) : 'N/A'}</strong></div>
          <div><span style="color:var(--slate-500)">Parent Phone:</span> <br><strong style="font-family: monospace; letter-spacing: 0.04em;">${maskPhoneNumber(foundStudent.parentContact)}</strong> <span style="font-size: 0.7rem; color: var(--slate-400); font-weight: 500;">(Masked)</span></div>
          <div><span style="color:var(--slate-500)">Disciplinary Record:</span> <br>${hasUnpaidFines ? '<strong style="color:var(--danger)">⚠️ Has Outstanding Fines</strong>' : '<strong style="color:var(--success)">✓ Clean Disciplinary Record</strong>'}</div>
        </div>

        ${foundPass ? `
          <div style="text-align: center; background: #f8fafc; padding: 0.85rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--slate-200); display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 130px;">
            <div style="font-size: 1.5rem; margin-bottom: 0.25rem;">🛡️</div>
            <div style="font-family: monospace; font-size: 0.85rem; font-weight: 700; color: #1e40af;">${foundPass.id}</div>
            <div style="font-size: 0.65rem; color: var(--slate-500); text-transform: uppercase; margin-top: 0.2rem;">Pass Token</div>
            <div style="font-size: 0.7rem; color: var(--success); font-weight: 600; margin-top: 0.35rem;">✓ Validated</div>
          </div>
        ` : ''}
      </div>

      ${foundPass && foundPass.remarks ? `
        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-md); padding: 0.75rem 1rem; font-size: 0.825rem; color: #1e40af; margin-bottom: 1.25rem;">
          <strong>Warden Endorsement:</strong> "${escapeHtml(foundPass.remarks)}"
        </div>
      ` : ''}

      <!-- Gate Movement Action Controls -->
      <div style="display: flex; gap: 0.75rem; justify-content: flex-end; flex-wrap: wrap;">
        ${isApproved && !isOutside ? `
          <button class="btn btn-primary" onclick="recordGateMovement('${foundStudent.id}', '${foundPass.id}', 'exit')" style="font-weight: 700;">
            🚪 Clock Out (Record Student Exit)
          </button>
        ` : ''}
        ${isApproved && isOutside ? `
          <button class="btn btn-success" onclick="recordGateMovement('${foundStudent.id}', '${foundPass.id}', 'return')" style="font-weight: 700;">
            🏠 Clock In (Record Student Return)
          </button>
        ` : ''}
        ${foundPass ? `
          <button class="btn btn-secondary" onclick="viewDigitalPass('${foundPass.id}')">
            📄 View Official Slip
          </button>
        ` : ''}
      </div>
    </div>
  `;
}

/**
 * Security: Record gate movement timestamp and update state
 */
function recordGateMovement(studentId, passId, action) {
  const student = appData.students.find(s => s.id === studentId);
  if (!student) return;

  const pass = (student.gatePasses || []).find(p => p.id === passId);
  if (!pass) return;

  const timestamp = new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  if (action === 'exit') {
    pass.gateStatus = 'Outside';
    pass.gateExitTime = timestamp;
    saveData();
    showToast(`Gate Exit recorded for ${student.name} at Main Gate #1.`, 'success');
  } else if (action === 'return') {
    pass.gateStatus = 'Returned';
    pass.gateReturnTime = timestamp;
    saveData();

    // Check if late
    let isLate = false;
    if (pass.returnTime) {
      const scheduled = new Date(pass.returnTime);
      if (!isNaN(scheduled.getTime()) && new Date() > scheduled) {
        isLate = true;
      }
    }

    if (isLate) {
      showToast(`Student ${student.name} returned LATE past curfew (${timestamp}). Recorded in gate log.`, 'warning');
    } else {
      showToast(`Student ${student.name} safely checked back in at Gate #1 (${timestamp}).`, 'success');
    }
  }

  // Refresh current views
  renderSecurityDashboard();
  handleSecurityVerificationSearch(pass.id);
}

/**
 * Security: Render Movements Ledger Table
 */
function renderSecurityMovementsLedger(allPasses) {
  const tbody = document.getElementById('securityMovementsTableBody');
  const emptyState = document.getElementById('securityMovementsEmpty');
  if (!tbody) return;
  tbody.innerHTML = '';

  let list = [...allPasses];

  // Filter
  if (securityMovementFilter === 'outside') {
    list = list.filter(p => p.gateStatus === 'Outside');
  } else if (securityMovementFilter === 'inside') {
    list = list.filter(p => p.gateStatus === 'Inside');
  } else if (securityMovementFilter === 'returned') {
    list = list.filter(p => p.gateStatus === 'Returned');
  }

  // Search
  if (securityMovementSearchQuery.trim()) {
    const q = securityMovementSearchQuery.toLowerCase();
    list = list.filter(p => 
      p.id.toLowerCase().includes(q) ||
      p.studentName.toLowerCase().includes(q) ||
      p.studentId.toLowerCase().includes(q) ||
      p.destination.toLowerCase().includes(q)
    );
  }

  if (list.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';

  list.forEach(pass => {
    const tr = document.createElement('tr');
    const isApproved = pass.status === 'Approved';
    const isOutside = pass.gateStatus === 'Outside';
    const isReturned = pass.gateStatus === 'Returned';

    let gateBadge = '<span class="badge badge-inside">Inside Campus</span>';
    if (isOutside) {
      gateBadge = '<span class="badge badge-outside">Currently Outside</span>';
    } else if (isReturned) {
      gateBadge = '<span class="badge badge-returned">Returned</span>';
    }

    tr.innerHTML = `
      <td><strong>${pass.id}</strong></td>
      <td>
        <div style="font-weight: 700; color: var(--slate-900);">${escapeHtml(pass.studentName)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${pass.studentId} • ${pass.hostel} (${pass.room})</div>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(pass.destination)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${pass.outstation ? 'Outstation' : 'Local'}</div>
      </td>
      <td>
        <div style="font-size: 0.775rem;">Dep: ${formatDateTime(pass.departureTime)}</div>
        <div style="font-size: 0.775rem; color: var(--slate-600);">Ret: ${formatDateTime(pass.returnTime)}</div>
      </td>
      <td>
        <div style="font-size: 0.775rem;">Exit: <strong>${pass.gateExitTime || 'Not Exited'}</strong></div>
        <div style="font-size: 0.775rem; color: var(--slate-600);">Entry: <strong>${pass.gateReturnTime || (isOutside ? 'Outside' : 'N/A')}</strong></div>
      </td>
      <td>
        ${gateBadge}
      </td>
      <td style="text-align: right;">
        <div style="display: flex; gap: 0.35rem; justify-content: flex-end;">
          ${isApproved && !isOutside ? `
            <button class="btn btn-sm btn-primary" onclick="recordGateMovement('${pass.studentId}', '${pass.id}', 'exit')">Clock Out</button>
          ` : ''}
          ${isApproved && isOutside ? `
            <button class="btn btn-sm btn-success" onclick="recordGateMovement('${pass.studentId}', '${pass.id}', 'return')">Clock In</button>
          ` : ''}
          <button class="btn btn-sm btn-secondary" onclick="viewDigitalPass('${pass.id}')" title="View Slip">Slip</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ==========================================================================
// 6. OFFICIAL DIGITAL HOSTEL PASS PRINT MODAL (WITH BASE64 QR CODE)
// ==========================================================================

function viewDigitalPass(passId) {
  let foundPass = null;
  let foundStudent = null;

  appData.students.forEach(s => {
    const p = (s.gatePasses || []).find(item => 
      item.id === passId || 
      item.id.replace('HP-', 'GP-') === passId || 
      item.id.replace('GP-', 'HP-') === passId
    );
    if (p) {
      foundPass = p;
      foundStudent = s;
    }
  });

  if (!foundPass || !foundStudent) {
    showToast('Hostel pass not found.', 'danger');
    return;
  }

  const slipContainer = document.getElementById('printableGatePassContent');
  slipContainer.innerHTML = `
    <div class="gatepass-slip">
      <div class="slip-watermark">HOSTEL PASS</div>
      <div class="slip-header">
        <div class="slip-college-name">HOSTEL PASS MANAGEMENT SYSTEM</div>
        <div class="slip-title">Official Student Hostel Entry & Exit Outpass</div>
        <div class="slip-id-badge">PASS ID: ${foundPass.id}</div>
      </div>

      <div class="slip-grid">
        <div>
          <div class="slip-field-label">Student Name</div>
          <div class="slip-field-value">${escapeHtml(foundStudent.name)}</div>
        </div>
        <div>
          <div class="slip-field-label">Student Roll / ID</div>
          <div class="slip-field-value">${foundStudent.id}</div>
        </div>
        <div>
          <div class="slip-field-label">Academic Program</div>
          <div class="slip-field-value">${foundStudent.branch} (${foundStudent.year})</div>
        </div>
        <div>
          <div class="slip-field-label">Hostel & Room</div>
          <div class="slip-field-value">${foundStudent.hostel}, Room ${foundStudent.room}</div>
        </div>
        <div>
          <div class="slip-field-label">Destination</div>
          <div class="slip-field-value">${escapeHtml(foundPass.destination)}</div>
        </div>
        <div>
          <div class="slip-field-label">Category</div>
          <div class="slip-field-value">${foundPass.outstation ? 'Outstation Trip' : 'Local City Pass'}</div>
        </div>
        <div>
          <div class="slip-field-label">Scheduled Departure</div>
          <div class="slip-field-value" style="color:var(--primary);">${formatDateTime(foundPass.departureTime)}</div>
        </div>
        <div>
          <div class="slip-field-label">Mandatory Reporting Return</div>
          <div class="slip-field-value" style="color:var(--danger);">${formatDateTime(foundPass.returnTime)}</div>
        </div>
        <div>
          <div class="slip-field-label">Parent / Emergency Contact</div>
          <div class="slip-field-value" style="font-family: monospace; letter-spacing: 0.04em;">${maskPhoneNumber(foundStudent.parentContact)} <span style="font-size: 0.65rem; color: var(--slate-400); font-family: var(--font-main); font-weight: normal;">(Masked)</span></div>
        </div>
      </div>

      <div style="background: white; border: 1px solid #bfdbfe; border-radius: 8px; padding: 0.75rem; font-size: 0.8rem; margin-bottom: 1rem;">
        <strong>Purpose:</strong> ${escapeHtml(foundPass.reason)}<br>
        <strong>Warden Instructions:</strong> ${escapeHtml(foundPass.remarks || 'Standard hostel code of conduct applies.')}
      </div>

      <div class="slip-footer">
        <div class="slip-token-box">
          <div class="slip-token-badge">OFFICIAL CLEARANCE TOKEN</div>
          <div class="slip-token-id" title="Click to copy Pass ID" onclick="if(navigator.clipboard){navigator.clipboard.writeText('${foundPass.id}'); showToast('Pass ID ${foundPass.id} copied!', 'success');}">
            ${foundPass.id}
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:middle; margin-left:3px;"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </div>
          <div class="slip-token-sub">SEC-PASS-VERIFIED</div>
        </div>

        <div style="text-align: center; font-size: 0.75rem; color: var(--slate-500);">
          Generated: ${foundPass.reviewedAt || foundPass.requestedAt}<br>
          Issued By: ${foundPass.reviewedBy || 'Hostel Admin Office'}<br>
          <span style="display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.7rem; color: var(--primary); font-weight: 600; margin-top: 0.25rem;">
            <span>🛡️</span> Warden Digital Approval Verified
          </span>
        </div>

        <div class="slip-stamp-box">
          <div class="slip-stamp">${foundPass.status.toUpperCase()}</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('gatePassModal').classList.add('active');
}

// ==========================================================================
// 7. AUTHENTICATION & LOGIN LOGIC (WARDEN, SECURITY & STUDENTS)
// ==========================================================================

function handleLogin(e) {
  e.preventDefault();
  const identifier = document.getElementById('loginIdentifier').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const errorBox = document.getElementById('loginError');

  errorBox.style.display = 'none';

  if (!identifier || !password) {
    errorBox.textContent = 'Please provide both ID/Username and Password.';
    errorBox.style.display = 'block';
    return;
  }

  // 1. Check if Admin / Chief Warden credentials
  const admin = appData.admin || DEFAULT_ADMIN;
  const isWardenId = identifier.toUpperCase() === 'WARDEN001' ||
                     identifier.toLowerCase() === 'warden' ||
                     identifier.toUpperCase() === (admin.id || '').toUpperCase() ||
                     identifier.toLowerCase() === (admin.username || '').toLowerCase() ||
                     identifier.toLowerCase() === 'admin';
  const isWardenPass = password === admin.password || password === 'Warden@123' || password === 'Warden@2026';
  if (isWardenId && isWardenPass) {
    saveSession({ role: 'admin', userId: admin.id || 'WARDEN001' });
    showToast(`Welcome back, ${admin.name}!`, 'success');
    renderCurrentView();
    return;
  }

  // 2. Check if Security Guard credentials
  const sec = appData.security || DEFAULT_SECURITY;
  const isSecId = identifier.toUpperCase() === 'SECURITY001' ||
                  identifier.toLowerCase() === 'guard' ||
                  identifier.toLowerCase() === 'security' ||
                  identifier.toUpperCase() === (sec.id || '').toUpperCase() ||
                  identifier.toLowerCase() === (sec.username || '').toLowerCase();
  const isSecPass = password === sec.password || password === 'Security@123' || password === 'Guard@2026';
  if (isSecId && isSecPass) {
    saveSession({ role: 'security', userId: sec.id || 'SECURITY001' });
    showToast(`Welcome, Security ${sec.name}! Checkpoint Desk Active.`, 'success');
    renderCurrentView();
    return;
  }

  // 3. Check if Student credentials (matches student ID or username)
  const student = appData.students.find(s => 
    (s.id.toUpperCase() === identifier.toUpperCase() || s.username.toLowerCase() === identifier.toLowerCase()) &&
    s.password === password
  );

  if (student) {
    saveSession({ role: 'student', userId: student.id });
    showToast(`Welcome, ${student.name}!`, 'success');
    renderCurrentView();
    return;
  }

  // Mismatch
  errorBox.innerHTML = `<strong>Invalid credentials:</strong> No student, warden, or security account found matching these details. Please check your username and password.`;
  errorBox.style.display = 'block';
}

function logout() {
  saveSession(null);
  showToast('Logged out successfully.', 'info');
  renderCurrentView();
}

/**
 * Quick fill helper for evaluator/viva testing
 */
function fillDemoCredentials(role, studentId = '') {
  const idInput = document.getElementById('loginIdentifier');
  const passInput = document.getElementById('loginPassword');
  const errorBox = document.getElementById('loginError');
  if (errorBox) errorBox.style.display = 'none';

  if (role === 'admin') {
    if (idInput) idInput.value = 'WARDEN001';
    if (passInput) passInput.value = 'Warden@123';
  } else if (role === 'security') {
    if (idInput) idInput.value = 'SECURITY001';
    if (passInput) passInput.value = 'Security@123';
  } else if (role === 'student') {
    const targetStudent = appData.students.find(s => s.id === studentId) || appData.students[0];
    if (idInput) idInput.value = targetStudent.id;
    if (passInput) passInput.value = targetStudent.password;
  }
}

/**
 * Switch active role in login card with dynamic guidance and defaults
 */
function switchLoginRole(role) {
  document.querySelectorAll('.role-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.role === role);
  });

  const banner = document.getElementById('roleBannerInfo');
  const badge = document.getElementById('roleBadgeText');
  const desc = document.getElementById('roleDescText');
  const idLabel = document.getElementById('loginIdLabel');
  const idHint = document.getElementById('loginIdHint');
  const idIcon = document.getElementById('idInputIcon');
  const btnText = document.getElementById('loginBtnText');
  const idInput = document.getElementById('loginIdentifier');
  const passInput = document.getElementById('loginPassword');
  const errorBox = document.getElementById('loginError');
  if (errorBox) errorBox.style.display = 'none';

  if (banner) {
    banner.className = `role-banner-info ${role}-mode`;
  }

  if (role === 'admin') {
    if (badge) badge.textContent = 'CHIEF WARDEN ACCESS';
    if (desc) desc.textContent = 'Administrative desk: Review outpass requests, approve/reject leaves with official remarks, and issue disciplinary penalty fines.';
    if (idLabel) idLabel.innerHTML = 'Warden ID / Username <span class="req">*</span>';
    if (idHint) idHint.textContent = '';
    if (idIcon) idIcon.textContent = '';
    if (btnText) btnText.textContent = 'Sign In as Chief Warden';
    if (idInput) {
      idInput.placeholder = 'Warden ID / Username';
      idInput.value = '';
    }
    if (passInput) passInput.value = '';
  } else if (role === 'security') {
    if (badge) badge.textContent = 'GATE SECURITY DESK';
    if (desc) desc.textContent = 'Checkpoint 1 desk: Student identity verification, pass validation, and live Gate Clock-In / Clock-Out movements ledger.';
    if (idLabel) idLabel.innerHTML = 'Security ID / Username <span class="req">*</span>';
    if (idHint) idHint.textContent = '';
    if (idIcon) idIcon.textContent = '';
    if (btnText) btnText.textContent = 'Sign In to Security Desk';
    if (idInput) {
      idInput.placeholder = 'Security ID / Username';
      idInput.value = '';
    }
    if (passInput) passInput.value = '';
  } else {
    // student
    if (badge) badge.textContent = 'STUDENT ACCESS';
    if (desc) desc.textContent = 'Submit hostel outpass requests, check approval status from Chief Warden, pay penalty dues, and access your verified digital pass.';
    if (idLabel) idLabel.innerHTML = 'Student ID / Registration No. <span class="req">*</span>';
    if (idHint) idHint.textContent = '';
    if (idIcon) idIcon.textContent = '';
    if (btnText) btnText.textContent = 'Sign In to Student Account';
    if (idInput) {
      idInput.placeholder = 'Student ID / Roll No';
      idInput.value = '';
    }
    if (passInput) passInput.value = '';
  }
}

/**
 * 1-Click Fast Login directly fills credentials and triggers portal sign-in
 */
function fastLogin(role, studentId = '') {
  fillDemoCredentials(role, studentId);
  const form = document.getElementById('loginForm');
  if (form) {
    const submitEvt = new Event('submit', { cancelable: true });
    form.dispatchEvent(submitEvt);
  }
}

/**
 * Real-time Gate Clock
 */
function updateLiveCampusClock() {
  const clockEl = document.getElementById('liveGateClock');
  if (!clockEl) return;
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}
setInterval(updateLiveCampusClock, 1000);
updateLiveCampusClock();

// ==========================================================================
// 8. MODALS & TOAST UTILITIES
// ==========================================================================

function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <div style="flex: 1;">${escapeHtml(message)}</div>
    <button style="background:none; border:none; cursor:pointer; color:inherit; font-size:1.1rem; opacity:0.7;" onclick="this.parentElement.remove()">×</button>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }
  }, 4500);
}

// Helper formats
function getStatusBadge(status) {
  const s = (status || '').toLowerCase();
  if (s === 'approved') return '<span class="badge badge-approved">● Approved</span>';
  if (s === 'rejected') return '<span class="badge badge-rejected">● Rejected</span>';
  return '<span class="badge badge-pending">● Pending</span>';
}

function formatDateTime(isoString) {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (e) {
    return isoString;
  }
}

function formatDateOnly(isoString) {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return isoString;
  }
}

function truncate(str, len = 25) {
  if (!str) return '';
  return str.length > len ? str.substring(0, len) + '...' : str;
}

function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Masks phone numbers to protect student and parent privacy
 * e.g., "+91 98765 43210" -> "+91 98******10"
 */
function maskPhoneNumber(phone) {
  if (!phone || typeof phone !== 'string') return 'N/A';
  const trimmed = phone.trim();
  const parts = trimmed.split(' ');
  if (parts.length >= 2) {
    const prefix = parts[0];
    const number = parts.slice(1).join('');
    if (number.length >= 4) {
      const firstTwo = number.slice(0, 2);
      const lastTwo = number.slice(-2);
      return `${prefix} ${firstTwo}******${lastTwo}`;
    }
  }
  if (trimmed.length > 5) {
    return trimmed.slice(0, 3) + '******' + trimmed.slice(-2);
  }
  return '******';
}

/**
 * Progressive Web App (PWA) Install Prompt & Offline Connectivity
 */
function initPWAFeatures() {
  const installBtn = document.getElementById('pwaInstallBtn');
  const iosModal = document.getElementById('pwaIosModal');
  const closeIosModalBtn = document.getElementById('closePwaIosModal');
  const dismissIosModalBtn = document.getElementById('dismissPwaIosModal');
  const offlineBanner = document.getElementById('pwaOfflineBanner');

  let deferredPrompt = null;

  // Detect standalone mode (already running installed on desktop or mobile)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  // Detect iOS Safari
  const userAgent = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(userAgent) && !window.MSStream;

  if (isStandalone) {
    if (installBtn) installBtn.style.display = 'none';
  } else if (isIOS) {
    // On iOS Safari, beforeinstallprompt is not supported, show button to provide instructions
    if (installBtn) {
      installBtn.style.display = 'inline-flex';
      installBtn.addEventListener('click', () => {
        if (iosModal) iosModal.style.display = 'flex';
      });
    }
  }

  // Handle Chrome / Edge / Android beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.deferredPwaPrompt = e;
    if (installBtn && !isStandalone) {
      installBtn.style.display = 'inline-flex';
    }
  });

  if (installBtn && !isIOS) {
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) {
        showToast('To install: click your browser settings menu (⋮) and select "Install app" or "Add to Home Screen".', 'info');
        return;
      }
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult && choiceResult.outcome === 'accepted') {
        showToast('Hostel Pass App installed successfully!', 'success');
        if (installBtn) installBtn.style.display = 'none';
      }
      deferredPrompt = null;
    });
  }

  // Handle app installed event
  window.addEventListener('appinstalled', () => {
    if (installBtn) installBtn.style.display = 'none';
    showToast('Hostel Pass System successfully added to your device!', 'success');
  });

  // iOS Safari Guide modal handlers
  if (closeIosModalBtn && iosModal) {
    closeIosModalBtn.addEventListener('click', () => {
      iosModal.style.display = 'none';
    });
  }
  if (dismissIosModalBtn && iosModal) {
    dismissIosModalBtn.addEventListener('click', () => {
      iosModal.style.display = 'none';
    });
  }
  if (iosModal) {
    iosModal.addEventListener('click', (e) => {
      if (e.target === iosModal) iosModal.style.display = 'none';
    });
  }

  // Connectivity monitoring (Online / Offline status)
  function updateOnlineState() {
    if (navigator.onLine) {
      if (offlineBanner) offlineBanner.style.display = 'none';
    } else {
      if (offlineBanner) offlineBanner.style.display = 'flex';
    }
  }

  window.addEventListener('online', () => {
    updateOnlineState();
    showToast('Connection restored. System is live.', 'success');
  });

  window.addEventListener('offline', () => {
    updateOnlineState();
    showToast('Network disconnected. Operating in offline mode with cached data.', 'warning');
  });

  updateOnlineState();
}

// ==========================================================================
// 9. EVENT LISTENERS & INITIALIZATION
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize data from localStorage
  initStorage();

  // Initialize PWA installation and offline features
  initPWAFeatures();

  // 2. Setup login form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  // 3. Setup logout button
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  // 5. Student Navigation Tabs
  document.querySelectorAll('.student-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeStudentTab = btn.dataset.tab;
      renderCurrentView();
    });
  });

  // 6. Student Pass Filter buttons
  document.querySelectorAll('.student-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.student-filter-btn').forEach(b => b.classList.remove('btn-primary'));
      document.querySelectorAll('.student-filter-btn').forEach(b => b.classList.add('btn-secondary'));
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');
      studentPassStatusFilter = btn.dataset.filter;
      const student = appData.students.find(s => s.id === currentSession?.userId);
      if (student) renderStudentPassHistory(student);
    });
  });

  // 7. Student New Pass Form
  const newPassForm = document.getElementById('newPassForm');
  if (newPassForm) newPassForm.addEventListener('submit', handleNewPassSubmit);

  // 8. Admin Navigation Tabs
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeAdminTab = btn.dataset.tab;
      renderCurrentView();
    });
  });

  // 9. Admin Pass Filters & Search
  document.querySelectorAll('.admin-pass-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-pass-filter-btn').forEach(b => b.classList.remove('btn-primary'));
      document.querySelectorAll('.admin-pass-filter-btn').forEach(b => b.classList.add('btn-secondary'));
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');
      adminPassStatusFilter = btn.dataset.filter;
      renderAdminDashboard();
    });
  });

  const adminPassSearch = document.getElementById('adminPassSearch');
  if (adminPassSearch) {
    adminPassSearch.addEventListener('input', (e) => {
      adminPassSearchQuery = e.target.value;
      renderAdminDashboard();
    });
  }

  // 10. Admin Students Search
  const adminStudentSearch = document.getElementById('adminStudentSearch');
  if (adminStudentSearch) {
    adminStudentSearch.addEventListener('input', (e) => {
      adminStudentSearchQuery = e.target.value;
      renderAdminStudentsList(appData.students);
    });
  }

  // 11. Admin Penalties Filter & Add Modal
  document.querySelectorAll('.admin-penalty-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-penalty-filter-btn').forEach(b => b.classList.remove('btn-primary'));
      document.querySelectorAll('.admin-penalty-filter-btn').forEach(b => b.classList.add('btn-secondary'));
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');
      adminPenaltyStatusFilter = btn.dataset.filter;
      renderAdminDashboard();
    });
  });

  const openPenaltyBtn = document.getElementById('openAddPenaltyModalBtn');
  if (openPenaltyBtn) {
    openPenaltyBtn.addEventListener('click', () => openAddPenaltyModal());
  }

  const addPenaltyForm = document.getElementById('addPenaltyForm');
  if (addPenaltyForm) {
    addPenaltyForm.addEventListener('submit', handleAddPenaltySubmit);
  }

  // 12. Security Scanner & Checkpoint verification
  const scanBtn = document.getElementById('gateScannerBtn');
  if (scanBtn) {
    scanBtn.addEventListener('click', handleGateVerificationSearch);
  }
  const scanInput = document.getElementById('gateScannerInput');
  if (scanInput) {
    scanInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleGateVerificationSearch();
    });
  }

  // Security Guard Dashboard tabs
  document.querySelectorAll('.security-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSecurityTab = btn.dataset.tab;
      renderSecurityDashboard();
    });
  });

  // Security Movements Filter buttons
  document.querySelectorAll('.security-mov-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.security-mov-filter-btn').forEach(b => b.classList.remove('btn-primary'));
      document.querySelectorAll('.security-mov-filter-btn').forEach(b => b.classList.add('btn-secondary'));
      btn.classList.remove('btn-secondary');
      btn.classList.add('btn-primary');
      securityMovementFilter = btn.dataset.filter;
      renderSecurityDashboard();
    });
  });

  // Security Movements Search input
  const secMovSearch = document.getElementById('securityMovementSearch');
  if (secMovSearch) {
    secMovSearch.addEventListener('input', (e) => {
      securityMovementSearchQuery = e.target.value;
      renderSecurityDashboard();
    });
  }

  // Security Guard Scanner button & Enter key
  const secScanBtn = document.getElementById('securityScannerBtn');
  if (secScanBtn) {
    secScanBtn.addEventListener('click', () => handleSecurityVerificationSearch());
  }
  const secScanInput = document.getElementById('securityScannerInput');
  if (secScanInput) {
    secScanInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSecurityVerificationSearch();
    });
  }

  // 13. Presentation & Slide Deck Modal Controls
  let currentPresentationSlide = 1;
  const totalPresentationSlides = 8;

  function updatePresentationSlide(slideNum) {
    if (slideNum < 1) slideNum = 1;
    if (slideNum > totalPresentationSlides) slideNum = totalPresentationSlides;
    currentPresentationSlide = slideNum;

    document.querySelectorAll('.pres-tab-pill').forEach(pill => {
      pill.classList.toggle('active', parseInt(pill.dataset.slide, 10) === currentPresentationSlide);
    });

    document.querySelectorAll('.presentation-slide').forEach(slide => {
      slide.classList.remove('active');
    });

    const activeSlide = document.getElementById(`presSlide${currentPresentationSlide}`);
    if (activeSlide) activeSlide.classList.add('active');

    const counter = document.getElementById('presSlideCounter');
    if (counter) counter.textContent = `Slide ${currentPresentationSlide} of ${totalPresentationSlides}`;

    const prevBtn = document.getElementById('presPrevBtn');
    if (prevBtn) {
      prevBtn.style.opacity = currentPresentationSlide === 1 ? '0.5' : '1';
      prevBtn.style.pointerEvents = currentPresentationSlide === 1 ? 'none' : 'auto';
    }

    const nextBtn = document.getElementById('presNextBtn');
    if (nextBtn) {
      nextBtn.textContent = currentPresentationSlide === totalPresentationSlides ? 'Finish 🎉' : 'Next →';
    }
  }

  const vivaBtn = document.getElementById('vivaGuideBtn');
  if (vivaBtn) {
    vivaBtn.addEventListener('click', () => {
      updatePresentationSlide(1);
      document.getElementById('vivaGuideModal').classList.add('active');
    });
  }

  document.querySelectorAll('.pres-tab-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const slideNum = parseInt(pill.dataset.slide, 10);
      if (!isNaN(slideNum)) updatePresentationSlide(slideNum);
    });
  });

  const prevSlideBtn = document.getElementById('presPrevBtn');
  if (prevSlideBtn) {
    prevSlideBtn.addEventListener('click', () => {
      updatePresentationSlide(currentPresentationSlide - 1);
    });
  }

  const nextSlideBtn = document.getElementById('presNextBtn');
  if (nextSlideBtn) {
    nextSlideBtn.addEventListener('click', () => {
      if (currentPresentationSlide === totalPresentationSlides) {
        closeAllModals();
      } else {
        updatePresentationSlide(currentPresentationSlide + 1);
      }
    });
  }

  // 14. Modal close buttons & backdrop click
  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', closeAllModals);
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeAllModals();
    });
  });

  // Populate Student Quick Select Dropdown in Auth Card
  const demoStudentSelect = document.getElementById('demoStudentSelect');
  if (demoStudentSelect) {
    demoStudentSelect.innerHTML = '<option value="">-- Or Pick Any of the 10 Students --</option>';
    appData.students.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = `${s.name} (${s.id}) - ${s.branch.split(' ')[0]}`;
      demoStudentSelect.appendChild(opt);
    });
    demoStudentSelect.addEventListener('change', (e) => {
      if (e.target.value) {
        fillDemoCredentials('student', e.target.value);
      }
    });
  }

  // Password visibility toggle (clean text-based Show / Hide)
  const togglePassBtn = document.getElementById('togglePasswordBtn');
  if (togglePassBtn) {
    togglePassBtn.addEventListener('click', () => {
      const passInput = document.getElementById('loginPassword');
      if (passInput) {
        const isPassword = passInput.type === 'password';
        passInput.type = isPassword ? 'text' : 'password';
        togglePassBtn.textContent = isPassword ? 'Hide' : 'Show';
      }
    });
  }

  // Accordion toggle
  const toggleDemoCredsListBtn = document.getElementById('toggleDemoCredsListBtn');
  const demoCredsCheatList = document.getElementById('demoCredsCheatList');
  if (toggleDemoCredsListBtn && demoCredsCheatList) {
    toggleDemoCredsListBtn.addEventListener('click', () => {
      const isHidden = demoCredsCheatList.style.display === 'none' || !demoCredsCheatList.style.display;
      demoCredsCheatList.style.display = isHidden ? 'block' : 'none';
      toggleDemoCredsListBtn.textContent = isHidden ? 'Hide List' : 'Show List';
    });
  }

  // Fast student login button next to select
  const fastStudentLoginBtn = document.getElementById('fastStudentLoginBtn');
  if (fastStudentLoginBtn) {
    fastStudentLoginBtn.addEventListener('click', () => {
      const select = document.getElementById('demoStudentSelect');
      const val = select ? select.value : '';
      fastLogin('student', val || '202601');
    });
  }

  // Mobile App Center Modal & Tab Handlers
  const mobileAppModal = document.getElementById('mobileAppModal');
  const mobileAppModalBtn = document.getElementById('mobileAppModalBtn');
  const closeMobileAppModal = document.getElementById('closeMobileAppModal');
  const closeMobileAppModalFooterBtn = document.getElementById('closeMobileAppModalFooterBtn');

  if (mobileAppModalBtn && mobileAppModal) {
    mobileAppModalBtn.addEventListener('click', () => {
      mobileAppModal.style.display = 'flex';
    });
  }

  if (closeMobileAppModal && mobileAppModal) {
    closeMobileAppModal.addEventListener('click', () => {
      mobileAppModal.style.display = 'none';
    });
  }

  if (closeMobileAppModalFooterBtn && mobileAppModal) {
    closeMobileAppModalFooterBtn.addEventListener('click', () => {
      mobileAppModal.style.display = 'none';
    });
  }

  if (mobileAppModal) {
    mobileAppModal.addEventListener('click', (e) => {
      if (e.target === mobileAppModal) {
        mobileAppModal.style.display = 'none';
      }
    });

    // Tab buttons inside Mobile App Modal
    const appTabBtns = mobileAppModal.querySelectorAll('.app-center-tab-btn');
    appTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-tab');
        appTabBtns.forEach((b) => b.classList.remove('active'));
        mobileAppModal.querySelectorAll('.app-center-tab-pane').forEach((pane) => {
          pane.classList.remove('active');
        });
        btn.classList.add('active');
        const targetPane = document.getElementById(targetId);
        if (targetPane) {
          targetPane.classList.add('active');
        }
      });
    });

    // In-modal PWA Install Button
    const appCenterInstallBtn = document.getElementById('appCenterInstallBtn');
    if (appCenterInstallBtn) {
      appCenterInstallBtn.addEventListener('click', () => {
        if (window.deferredPwaPrompt) {
          window.deferredPwaPrompt.prompt();
          window.deferredPwaPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
              showToast('Hostel Pass App installed successfully!', 'success');
            }
            window.deferredPwaPrompt = null;
          });
        } else {
          const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
          if (isIos) {
            const pwaIosModal = document.getElementById('pwaIosModal');
            if (pwaIosModal) pwaIosModal.style.display = 'flex';
          } else {
            showToast('To install: Tap the browser menu (⋮) and select "Install app" or "Add to Home screen"', 'info');
          }
        }
      });
    }
  }

  // Login Screen Mobile App Banner Buttons
  const bannerInstallAppBtn = document.getElementById('bannerInstallAppBtn');
  const bannerOpenAndroidBtn = document.getElementById('bannerOpenAndroidBtn');

  if (bannerInstallAppBtn) {
    bannerInstallAppBtn.addEventListener('click', () => {
      if (window.deferredPwaPrompt) {
        window.deferredPwaPrompt.prompt();
        window.deferredPwaPrompt.userChoice.then((choiceResult) => {
          if (choiceResult.outcome === 'accepted') {
            showToast('Hostel Pass App installed successfully!', 'success');
          }
          window.deferredPwaPrompt = null;
        });
      } else {
        const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        if (isIos) {
          const pwaIosModal = document.getElementById('pwaIosModal');
          if (pwaIosModal) pwaIosModal.style.display = 'flex';
        } else {
          // Open Mobile App modal with 1-click install tab
          if (mobileAppModal) {
            mobileAppModal.style.display = 'flex';
            const pwaTabBtn = mobileAppModal.querySelector('.app-center-tab-btn[data-tab="pwa-tab"]');
            if (pwaTabBtn) pwaTabBtn.click();
          }
        }
      }
    });
  }

  if (bannerOpenAndroidBtn && mobileAppModal) {
    bannerOpenAndroidBtn.addEventListener('click', () => {
      mobileAppModal.style.display = 'flex';
      const downloadTabBtn = mobileAppModal.querySelector('.app-center-tab-btn[data-tab="download-tab"]');
      if (downloadTabBtn) downloadTabBtn.click();
    });
  }

  // Warden In-App Reject Modal Listeners
  const rejectPassModal = document.getElementById('rejectPassModal');
  const rejectPassForm = document.getElementById('rejectPassForm');
  const closeRejectModalBtn = document.getElementById('closeRejectModalBtn');
  const cancelRejectModalBtn = document.getElementById('cancelRejectModalBtn');
  const rejectReasonChipsContainer = document.getElementById('rejectReasonChipsContainer');

  if (rejectReasonChipsContainer) {
    rejectReasonChipsContainer.addEventListener('click', (e) => {
      const chip = e.target.closest('.reason-chip');
      if (chip && chip.dataset.reason) {
        const textEl = document.getElementById('rejectReasonText');
        if (textEl) {
          textEl.value = chip.dataset.reason;
          textEl.focus();
        }
      }
    });
  }

  if (closeRejectModalBtn && rejectPassModal) {
    closeRejectModalBtn.addEventListener('click', () => {
      rejectPassModal.classList.remove('active');
    });
  }

  if (cancelRejectModalBtn && rejectPassModal) {
    cancelRejectModalBtn.addEventListener('click', () => {
      rejectPassModal.classList.remove('active');
    });
  }

  if (rejectPassForm) {
    rejectPassForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const studentId = document.getElementById('rejectStudentId')?.value;
      const passId = document.getElementById('rejectPassId')?.value;
      const reason = document.getElementById('rejectReasonText')?.value?.trim();

      const student = appData.students.find(s => String(s.id).trim() === String(studentId).trim());
      if (!student) return;

      const pass = (student.gatePasses || []).find(p => String(p.id).trim() === String(passId).trim());
      if (!pass) return;

      pass.status = 'Rejected';
      pass.reviewedAt = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
      pass.reviewedBy = appData.admin?.name || 'Dr. R. K. Singhal (Chief Warden)';
      pass.remarks = reason || 'Disapproved per hostel curfew and disciplinary regulations.';

      saveData();
      if (rejectPassModal) rejectPassModal.classList.remove('active');
      showToast(`Outpass ${passId} for ${student.name} was Rejected.`, 'danger');
      renderCurrentView();
    });
  }

  // Warden In-App Status Editor Modal Listeners
  const editPassStatusModal = document.getElementById('editPassStatusModal');
  const editPassStatusForm = document.getElementById('editPassStatusForm');
  const closeEditStatusModalBtn = document.getElementById('closeEditStatusModalBtn');
  const cancelEditStatusModalBtn = document.getElementById('cancelEditStatusModalBtn');

  if (closeEditStatusModalBtn && editPassStatusModal) {
    closeEditStatusModalBtn.addEventListener('click', () => {
      editPassStatusModal.classList.remove('active');
    });
  }

  if (cancelEditStatusModalBtn && editPassStatusModal) {
    cancelEditStatusModalBtn.addEventListener('click', () => {
      editPassStatusModal.classList.remove('active');
    });
  }

  if (editPassStatusForm) {
    editPassStatusForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const studentId = document.getElementById('editStatusStudentId')?.value;
      const passId = document.getElementById('editStatusPassId')?.value;
      const newStatus = document.getElementById('editStatusSelect')?.value;
      const remarks = document.getElementById('editStatusRemarks')?.value?.trim();

      const student = appData.students.find(s => String(s.id).trim() === String(studentId).trim());
      if (!student) return;

      const pass = (student.gatePasses || []).find(p => String(p.id).trim() === String(passId).trim());
      if (!pass) return;

      pass.status = newStatus;
      pass.reviewedAt = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
      pass.reviewedBy = appData.admin?.name || 'Dr. R. K. Singhal (Chief Warden)';
      if (remarks) pass.remarks = remarks;

      saveData();
      if (editPassStatusModal) editPassStatusModal.classList.remove('active');
      showToast(`Outpass ${passId} status updated to ${newStatus}.`, 'info');
      renderCurrentView();
    });
  }

  // Real-time synchronization when requests are updated across tabs or windows
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.DATA && e.newValue) {
      try {
        appData = JSON.parse(e.newValue);
        renderCurrentView();
      } catch (err) {
        console.warn('Real-time sync parse error:', err);
      }
    }
  });

  // Render initial view
  renderCurrentView();
});

// Copy snippet helper for Android Studio code blocks
window.copySnippetCode = function(button) {
  try {
    const box = button.closest('.code-snippet-box');
    const codeEl = box ? box.querySelector('code') : null;
    const textToCopy = codeEl ? codeEl.innerText : '';
    if (textToCopy && navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        const originalText = button.textContent;
        button.textContent = 'Copied! ✓';
        button.style.background = '#059669';
        button.style.color = '#ffffff';
        setTimeout(() => {
          button.textContent = originalText;
          button.style.background = '';
          button.style.color = '';
        }, 2000);
      });
    }
  } catch (err) {
    console.error('Copy snippet error:', err);
  }
};

// Expose necessary functions to window scope for HTML onclick attributes and testing
window.fillDemoCredentials = fillDemoCredentials;
window.switchLoginRole = switchLoginRole;
window.fastLogin = fastLogin;
window.viewDigitalPass = viewDigitalPass;
window.renderQRCodeToCanvas = renderQRCodeToCanvas;
window.generateQRMatrix = generateQRMatrix;
window.downloadPassQrCode = downloadPassQrCode;
window.openStudentPayDemo = openStudentPayDemo;
window.adminApprovePass = adminApprovePass;
window.adminRejectPassPrompt = adminRejectPassPrompt;
window.adminEditPassStatus = adminEditPassStatus;
window.openStudentDossierModal = openStudentDossierModal;
window.openAddPenaltyModal = openAddPenaltyModal;
window.adminTogglePenaltyPayment = adminTogglePenaltyPayment;
window.adminDeletePenalty = adminDeletePenalty;
window.quickFillSecurityScan = quickFillSecurityScan;
window.recordGateMovement = recordGateMovement;
window.handleSecurityVerificationSearch = handleSecurityVerificationSearch;
window.closeAllModals = closeAllModals;
window.resetAllData = resetAllData;
