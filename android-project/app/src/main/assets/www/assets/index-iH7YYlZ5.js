// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		seen[href] = void 0;
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				if ((isCss ? preloadedHrefs.styles : preloadedHrefs.all).has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					link.addEventListener("load", res);
					link.addEventListener("error", () => rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`)));
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// ../../@vite-plugin-pwa/virtual:pwa-register
var autoUpdateMode = "true";
var selfDestroying = "false";
var auto = autoUpdateMode === "true";
var autoDestroy = selfDestroying === "true";
function registerSW(options = {}) {
	const { immediate = false, onNeedReload, onNeedRefresh, onOfflineReady, onRegistered, onRegisteredSW, onRegisterError } = options;
	let wb;
	let registerPromise;
	let sendSkipWaitingMessage;
	const updateServiceWorker = async (_reloadPage = true) => {
		await registerPromise;
		if (!auto) sendSkipWaitingMessage?.();
	};
	async function register() {
		if ("serviceWorker" in navigator) {
			wb = await __vitePreload(async () => {
				const { Workbox } = await import("./workbox-window.prod.es5-CzJxx9q2.js");
				return { Workbox };
			}, []).then(({ Workbox }) => {
				return new Workbox("/sw.js", {
					scope: "/",
					type: "classic"
				});
			}).catch((e) => {
				onRegisterError?.(e);
			});
			if (!wb) return;
			sendSkipWaitingMessage = () => {
				wb?.messageSkipWaiting();
			};
			if (!autoDestroy) {
				if (auto) {
					wb.addEventListener("activated", (event) => {
						if (event.isUpdate || event.isExternal) {
							if (onNeedReload) onNeedReload();
							else window.location.reload();
						}
					});
					wb.addEventListener("installed", (event) => {
						if (!event.isUpdate) onOfflineReady?.();
					});
				} else {
					let onNeedRefreshCalled = false;
					const showSkipWaitingPrompt = () => {
						onNeedRefreshCalled = true;
						wb?.addEventListener("controlling", (event) => {
							if (event.isUpdate) {
								if (onNeedReload) onNeedReload();
								else window.location.reload();
							}
						});
						onNeedRefresh?.();
					};
					wb.addEventListener("installed", (event) => {
						if (typeof event.isUpdate === "undefined") {
							if (typeof event.isExternal !== "undefined") {
								if (event.isExternal) showSkipWaitingPrompt();
								else !onNeedRefreshCalled && onOfflineReady?.();
							} else !onNeedRefreshCalled && onOfflineReady?.();
						} else if (!event.isUpdate) onOfflineReady?.();
					});
					wb.addEventListener("waiting", showSkipWaitingPrompt);
				}
			}
			wb.register({ immediate }).then((r) => {
				if (onRegisteredSW) onRegisteredSW("/sw.js", r);
				else onRegistered?.(r);
			}).catch((e) => {
				onRegisterError?.(e);
			});
		}
	}
	registerPromise = register();
	return updateServiceWorker;
}
// script.js
/**
* Smart Hostel Gate Pass Management and Penalty System
* B.Tech First-Year Engineering Project
* Vanilla JavaScript (ES6+) with localStorage persistence
*/
registerSW({ immediate: true });
var STORAGE_KEYS = {
	DATA: "smart_hostel_storage_v6",
	SESSION: "smart_hostel_active_session_v6"
};
var DEFAULT_ADMIN = {
	id: "WARDEN001",
	name: "Dr. R. K. Singhal",
	designation: "Chief Hostel Warden & Dean of Student Welfare",
	username: "WARDEN001",
	password: "Warden@123",
	email: "chiefwarden@hostelpass.edu",
	office: "Hostel Administrative Block, Room 12"
};
var DEFAULT_SECURITY = {
	id: "SECURITY001",
	name: "Officer Vikram Deshmukh",
	designation: "Head Security Supervisor",
	username: "SECURITY001",
	password: "Security@123",
	email: "security.gate@hostelpass.edu",
	office: "Main Gate #1 Security Post"
};
var DEFAULT_STUDENTS = [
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
var appData = {
	admin: null,
	students: []
};
var currentSession = null;
/**
* Initializes data from localStorage.
* Critical rule: Does NOT overwrite existing records on page refresh.
* Only writes default data if no prior data is found in localStorage.
*/
function initStorage() {
	try {
		[
			"smart_hostel_storage_v1",
			"smart_hostel_storage_v2",
			"smart_hostel_storage_v3",
			"smart_hostel_storage_v4",
			"smart_hostel_storage_v5"
		].forEach((k) => {
			try {
				localStorage.removeItem(k);
			} catch (e) {}
		});
		const rawData = localStorage.getItem(STORAGE_KEYS.DATA);
		if (rawData) {
			const parsed = JSON.parse(rawData);
			const hasLegacyAlpha = parsed?.students?.some((s) => typeof s.id === "string" && s.id.startsWith("STU"));
			if (parsed && Array.isArray(parsed.students) && parsed.students.length > 0 && !hasLegacyAlpha) {
				appData = parsed;
				if (!appData.security) appData.security = DEFAULT_SECURITY;
				appData.admin = {
					...DEFAULT_ADMIN,
					...appData.admin || {},
					id: "WARDEN001",
					username: "WARDEN001",
					password: "Warden@123"
				};
				appData.security = {
					...DEFAULT_SECURITY,
					...appData.security || {},
					id: "SECURITY001",
					username: "SECURITY001",
					password: "Security@123"
				};
				saveData();
			} else seedDefaultData();
		} else seedDefaultData();
	} catch (err) {
		console.error("Error loading data from localStorage, reseeding default data:", err);
		seedDefaultData();
	}
	try {
		const rawSession = localStorage.getItem(STORAGE_KEYS.SESSION);
		if (rawSession) currentSession = JSON.parse(rawSession);
	} catch (e) {
		currentSession = null;
	}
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
	saveData();
}
/**
* Saves current appData to localStorage
*/
function saveData() {
	try {
		localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(appData));
	} catch (e) {
		console.error("Failed to save to localStorage:", e);
		showToast("Failed to save data to local storage. Storage might be full.", "danger");
	}
}
/**
* Saves session state
*/
function saveSession(session) {
	currentSession = session;
	if (session) localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
	else localStorage.removeItem(STORAGE_KEYS.SESSION);
}
/**
* Reset application data to initial state (useful for demonstrations/grading)
*/
function resetAllData() {
	seedDefaultData();
	showToast("System data reset to initial clean state successfully.", "success");
	renderCurrentView();
}
var activeStudentTab = "passes";
var activeAdminTab = "passes";
var adminPassStatusFilter = "all";
var adminPassSearchQuery = "";
var studentPassStatusFilter = "all";
var adminStudentSearchQuery = "";
var adminPenaltyStatusFilter = "all";
/**
* Main rendering router
*/
function renderCurrentView() {
	const authSection = document.getElementById("authSection");
	const studentDashboard = document.getElementById("studentDashboard");
	const adminDashboard = document.getElementById("adminDashboard");
	const securityDashboard = document.getElementById("securityDashboard");
	const userNavBadge = document.getElementById("userNavBadge");
	const logoutBtn = document.getElementById("logoutBtn");
	if (!currentSession) {
		authSection.style.display = "block";
		studentDashboard.style.display = "none";
		adminDashboard.style.display = "none";
		if (securityDashboard) securityDashboard.style.display = "none";
		userNavBadge.style.display = "none";
		logoutBtn.style.display = "none";
		return;
	}
	userNavBadge.style.display = "flex";
	logoutBtn.style.display = "inline-flex";
	if (currentSession.role === "admin") {
		authSection.style.display = "none";
		studentDashboard.style.display = "none";
		adminDashboard.style.display = "block";
		if (securityDashboard) securityDashboard.style.display = "none";
		document.getElementById("navUserAvatar").textContent = "AD";
		document.getElementById("navUserName").textContent = appData.admin.name;
		document.getElementById("navUserRole").textContent = "Hostel Administrator";
		renderAdminDashboard();
	} else if (currentSession.role === "security") {
		authSection.style.display = "none";
		studentDashboard.style.display = "none";
		adminDashboard.style.display = "none";
		if (securityDashboard) securityDashboard.style.display = "block";
		const sec = appData.security || DEFAULT_SECURITY;
		document.getElementById("navUserAvatar").textContent = "🛡️";
		document.getElementById("navUserName").textContent = sec.name;
		document.getElementById("navUserRole").textContent = "Security Gate Officer • Campus Gate #1";
		renderSecurityDashboard();
	} else if (currentSession.role === "student") {
		const student = appData.students.find((s) => s.id === currentSession.userId);
		if (!student) {
			logout();
			return;
		}
		authSection.style.display = "none";
		studentDashboard.style.display = "block";
		adminDashboard.style.display = "none";
		if (securityDashboard) securityDashboard.style.display = "none";
		document.getElementById("navUserAvatar").textContent = student.name.split(" ").map((n) => n[0]).join("").substring(0, 2);
		document.getElementById("navUserName").textContent = student.name;
		document.getElementById("navUserRole").textContent = `${student.id} • ${student.hostel} (${student.room})`;
		renderStudentDashboard(student);
	}
}
function ensureStudentDashboardBanner() {
	const studentDashboard = document.getElementById("studentDashboard");
	if (!studentDashboard) return;
	let banner = document.getElementById("studentDashboardHeaderBanner");
	if (!banner) {
		banner = document.createElement("div");
		banner.id = "studentDashboardHeaderBanner";
		banner.className = "dashboard-header-banner";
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
	ensureStudentDashboardBanner();
	document.getElementById("studentHeroAvatar").textContent = student.name.split(" ").map((n) => n[0]).join("").substring(0, 2);
	document.getElementById("studentHeroName").textContent = student.name;
	document.getElementById("studentHeroId").textContent = student.id;
	document.getElementById("studentHeroBranch").textContent = student.branch;
	document.getElementById("studentHeroHostel").textContent = `${student.hostel} - Room ${student.room}`;
	document.getElementById("studentHeroYear").textContent = student.year;
	const totalPasses = student.gatePasses.length;
	const approvedPasses = student.gatePasses.filter((p) => p.status === "Approved").length;
	const pendingPasses = student.gatePasses.filter((p) => p.status === "Pending").length;
	student.gatePasses.filter((p) => p.status === "Rejected").length;
	student.penalties.length;
	const unpaidPenaltiesList = student.penalties.filter((p) => p.status === "Unpaid");
	const unpaidFineAmount = unpaidPenaltiesList.reduce((sum, p) => sum + Number(p.amount), 0);
	const totalFineAmount = student.penalties.reduce((sum, p) => sum + Number(p.amount), 0);
	document.getElementById("studentHeroPassCount").textContent = totalPasses;
	document.getElementById("studentHeroUnpaidFine").textContent = `₹${unpaidFineAmount}`;
	document.getElementById("studentStatTotalPasses").textContent = totalPasses;
	document.getElementById("studentStatApproved").textContent = approvedPasses;
	document.getElementById("studentStatPending").textContent = pendingPasses;
	document.getElementById("studentStatFines").textContent = `₹${unpaidFineAmount}`;
	document.getElementById("studentStatFinesSub").textContent = `${unpaidPenaltiesList.length} unpaid fine(s) of ₹${totalFineAmount} total`;
	renderStudentTabContent(student);
}
function renderStudentTabContent(student) {
	document.querySelectorAll(".student-tab-btn").forEach((btn) => {
		btn.classList.toggle("active", btn.dataset.tab === activeStudentTab);
	});
	const passesTab = document.getElementById("studentPassesTab");
	const newPassTab = document.getElementById("studentNewPassTab");
	const penaltiesTab = document.getElementById("studentPenaltiesTab");
	passesTab.style.display = activeStudentTab === "passes" ? "block" : "none";
	newPassTab.style.display = activeStudentTab === "new-pass" ? "block" : "none";
	penaltiesTab.style.display = activeStudentTab === "penalties" ? "block" : "none";
	if (activeStudentTab === "passes") renderStudentPassHistory(student);
	else if (activeStudentTab === "new-pass") setupNewPassFormDates();
	else if (activeStudentTab === "penalties") renderStudentPenalties(student);
}
/**
* Renders the gate pass history table for the student
*/
function renderStudentPassHistory(student) {
	const tbody = document.getElementById("studentPassesTableBody");
	const emptyState = document.getElementById("studentPassesEmpty");
	tbody.innerHTML = "";
	let passes = [...student.gatePasses];
	if (studentPassStatusFilter !== "all") passes = passes.filter((p) => p.status.toLowerCase() === studentPassStatusFilter.toLowerCase());
	passes.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
	if (passes.length === 0) {
		emptyState.style.display = "block";
		return;
	}
	emptyState.style.display = "none";
	passes.forEach((pass) => {
		const tr = document.createElement("tr");
		const statusBadge = getStatusBadge(pass.status);
		const formattedDep = formatDateTime(pass.departureTime);
		const formattedRet = formatDateTime(pass.returnTime);
		let actionBtnHtml = "";
		if (pass.status === "Approved") actionBtnHtml = `<button class="btn btn-sm btn-primary" onclick="viewDigitalPass('${pass.id}')">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        View Digital Pass
      </button>`;
		else if (pass.status === "Pending") actionBtnHtml = `<span style="font-size: 0.75rem; color: var(--slate-500); font-style: italic;">Awaiting Warden Review</span>`;
		else actionBtnHtml = `<span style="font-size: 0.75rem; color: var(--danger); font-weight: 500;" title="${escapeHtml(pass.remarks || "No remarks")}">Reason: ${escapeHtml(truncate(pass.remarks || "Disapproved", 30))}</span>`;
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
      <td>${pass.outstation ? "<span class=\"badge\" style=\"background:#e0e7ff;color:#3730a3;\">Outstation</span>" : "<span class=\"badge\" style=\"background:#f1f5f9;color:#475569;\">Local</span>"}</td>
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
	const depInput = document.getElementById("passDepartureTime");
	const retInput = document.getElementById("passReturnTime");
	const now = /* @__PURE__ */ new Date();
	const currentFormatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
	depInput.min = currentFormatted;
	retInput.min = currentFormatted;
}
/**
* Handle new Gate Pass Request form submission
*/
function handleNewPassSubmit(e) {
	e.preventDefault();
	if (!currentSession || currentSession.role !== "student") return;
	const student = appData.students.find((s) => s.id === currentSession.userId);
	if (!student) return;
	const destination = document.getElementById("passDestination").value.trim();
	const reason = document.getElementById("passReason").value.trim();
	const departureTime = document.getElementById("passDepartureTime").value;
	const returnTime = document.getElementById("passReturnTime").value;
	const isOutstation = document.getElementById("passOutstation").checked;
	const errorDiv = document.getElementById("newPassError");
	errorDiv.style.display = "none";
	if (!destination || !reason || !departureTime || !returnTime) {
		errorDiv.textContent = "Please fill out all required fields.";
		errorDiv.style.display = "block";
		return;
	}
	const depDate = new Date(departureTime);
	const retDate = new Date(returnTime);
	if (isNaN(depDate.getTime()) || isNaN(retDate.getTime())) {
		errorDiv.textContent = "Please specify valid departure and return dates.";
		errorDiv.style.display = "block";
		return;
	}
	if (retDate <= depDate) {
		errorDiv.textContent = "Expected Return time must be after the Departure time.";
		errorDiv.style.display = "block";
		return;
	}
	const newPass = {
		id: `HP-2026-${1e3 + Math.floor(1e3 + Math.random() * 9e3)}`,
		destination,
		reason,
		outstation: isOutstation,
		departureTime,
		returnTime,
		status: "Pending",
		gateStatus: "Inside",
		gateExitTime: null,
		gateReturnTime: null,
		requestedAt: (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
			dateStyle: "medium",
			timeStyle: "short"
		}),
		reviewedAt: null,
		reviewedBy: null,
		remarks: ""
	};
	student.gatePasses.unshift(newPass);
	saveData();
	document.getElementById("newPassForm").reset();
	showToast(`Hostel Pass request ${newPass.id} submitted successfully! Status is Pending warden approval.`, "success");
	activeStudentTab = "passes";
	renderCurrentView();
}
/**
* Renders Student Penalties
*/
function renderStudentPenalties(student) {
	const tbody = document.getElementById("studentPenaltiesTableBody");
	const emptyState = document.getElementById("studentPenaltiesEmpty");
	const alertBox = document.getElementById("studentPenaltiesSummaryAlert");
	tbody.innerHTML = "";
	const penalties = student.penalties || [];
	const unpaid = penalties.filter((p) => p.status === "Unpaid");
	const unpaidTotal = unpaid.reduce((sum, p) => sum + Number(p.amount), 0);
	if (unpaid.length > 0) {
		alertBox.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <div>
        <strong>Attention:</strong> You have <strong>${unpaid.length} unpaid fine(s)</strong> totaling <strong>₹${unpaidTotal}</strong>. Please clear your dues at the hostel office or use demo pay. Outstanding fines may hold semester clearance.
      </div>
    `;
		alertBox.style.display = "flex";
	} else alertBox.style.display = "none";
	if (penalties.length === 0) {
		emptyState.style.display = "block";
		return;
	}
	emptyState.style.display = "none";
	penalties.forEach((pen) => {
		const tr = document.createElement("tr");
		const isUnpaid = pen.status === "Unpaid";
		tr.innerHTML = `
      <td><strong>${pen.id}</strong></td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(pen.reason)}</div>
        ${pen.remarks ? `<div style="font-size: 0.75rem; color: var(--slate-500);">${escapeHtml(pen.remarks)}</div>` : ""}
      </td>
      <td>${formatDateOnly(pen.date)}</td>
      <td style="font-weight: 700; color: ${isUnpaid ? "var(--danger)" : "var(--slate-800)"};">₹${pen.amount}</td>
      <td>${isUnpaid ? "<span class=\"badge badge-unpaid\">Unpaid</span>" : "<span class=\"badge badge-paid\">Paid</span>"}</td>
      <td style="text-align: right;">
        ${isUnpaid ? `<button class="btn btn-sm btn-success" onclick="openStudentPayDemo('${pen.id}')">Pay Now (Demo)</button>` : `<span style="font-size: 0.75rem; color: var(--success); font-weight:600;">Paid on ${pen.paidAt || "Recorded"}</span>`}
      </td>
    `;
		tbody.appendChild(tr);
	});
}
/**
* Student demo pay now simulation
*/
function openStudentPayDemo(penaltyId) {
	const student = appData.students.find((s) => s.id === currentSession.userId);
	if (!student) return;
	const penalty = student.penalties.find((p) => p.id === penaltyId);
	if (!penalty) return;
	penalty.status = "Paid";
	penalty.paidAt = (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
		dateStyle: "medium",
		timeStyle: "short"
	});
	saveData();
	showToast(`Payment of ₹${penalty.amount} confirmed for ${penalty.id}! Status is now Paid.`, "success");
	renderCurrentView();
}
function renderAdminDashboard() {
	const allStudents = appData.students;
	const totalStudents = allStudents.length;
	let allPasses = [];
	let allPenalties = [];
	allStudents.forEach((stu) => {
		(stu.gatePasses || []).forEach((p) => {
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
		(stu.penalties || []).forEach((pen) => {
			allPenalties.push({
				...pen,
				studentId: stu.id,
				studentName: stu.name,
				hostel: stu.hostel,
				room: stu.room
			});
		});
	});
	const pendingPasses = allPasses.filter((p) => p.status === "Pending");
	const approvedPasses = allPasses.filter((p) => p.status === "Approved");
	allPasses.filter((p) => p.status === "Rejected");
	const unpaidPenalties = allPenalties.filter((p) => p.status === "Unpaid");
	const unpaidAmountTotal = unpaidPenalties.reduce((sum, p) => sum + Number(p.amount), 0);
	const totalFineAmount = allPenalties.reduce((sum, p) => sum + Number(p.amount), 0);
	document.getElementById("adminStatTotalStudents").textContent = totalStudents;
	document.getElementById("adminStatPendingPasses").textContent = pendingPasses.length;
	document.getElementById("adminStatApprovedPasses").textContent = approvedPasses.length;
	document.getElementById("adminStatUnpaidFines").textContent = `₹${unpaidAmountTotal}`;
	document.getElementById("adminStatUnpaidFinesSub").textContent = `${unpaidPenalties.length} unpaid of ₹${totalFineAmount} total fines`;
	const pendingBadge = document.getElementById("adminPendingTabBadge");
	if (pendingPasses.length > 0) {
		pendingBadge.textContent = pendingPasses.length;
		pendingBadge.style.display = "inline-block";
	} else pendingBadge.style.display = "none";
	document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
		btn.classList.toggle("active", btn.dataset.tab === activeAdminTab);
	});
	document.getElementById("adminPassesSection").style.display = activeAdminTab === "passes" ? "block" : "none";
	document.getElementById("adminStudentsSection").style.display = activeAdminTab === "students" ? "block" : "none";
	document.getElementById("adminPenaltiesSection").style.display = activeAdminTab === "penalties" ? "block" : "none";
	document.getElementById("adminScannerSection").style.display = activeAdminTab === "scanner" ? "block" : "none";
	if (activeAdminTab === "passes") renderAdminPassesList(allPasses);
	else if (activeAdminTab === "students") renderAdminStudentsList(allStudents);
	else if (activeAdminTab === "penalties") renderAdminPenaltiesList(allPenalties);
}
/**
* Admin: Render all gate passes across all students with filters
*/
function renderAdminPassesList(allPasses) {
	const tbody = document.getElementById("adminPassesTableBody");
	const emptyState = document.getElementById("adminPassesEmpty");
	tbody.innerHTML = "";
	let list = [...allPasses];
	if (adminPassStatusFilter !== "all") list = list.filter((p) => p.status.toLowerCase() === adminPassStatusFilter.toLowerCase());
	if (adminPassSearchQuery.trim()) {
		const q = adminPassSearchQuery.toLowerCase();
		list = list.filter((p) => p.id.toLowerCase().includes(q) || p.studentName.toLowerCase().includes(q) || p.studentId.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q) || p.hostel.toLowerCase().includes(q) || p.room.toLowerCase().includes(q));
	}
	list.sort((a, b) => {
		if (a.status === "Pending" && b.status !== "Pending") return -1;
		if (b.status === "Pending" && a.status !== "Pending") return 1;
		return new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime();
	});
	if (list.length === 0) {
		emptyState.style.display = "block";
		return;
	}
	emptyState.style.display = "none";
	list.forEach((pass) => {
		const tr = document.createElement("tr");
		const statusBadge = getStatusBadge(pass.status);
		let actionButtons = "";
		if (pass.status === "Pending") actionButtons = `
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
		else actionButtons = `
        <div style="display: flex; gap: 0.4rem; justify-content: flex-end; align-items: center;">
          <button class="btn btn-sm btn-secondary" onclick="viewDigitalPass('${pass.id}')">View Slip</button>
          <button class="btn btn-sm btn-ghost" onclick="adminEditPassStatus('${pass.studentId}', '${pass.id}')" title="Change Status">Change</button>
        </div>
      `;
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
function adminApprovePass(studentId, passId, customRemarks = "") {
	const student = appData.students.find((s) => String(s.id).trim() === String(studentId).trim());
	if (!student) {
		showToast(`Student record (${studentId}) not found.`, "danger");
		return;
	}
	const pass = (student.gatePasses || []).find((p) => String(p.id).trim() === String(passId).trim());
	if (!pass) {
		showToast(`Pass ${passId} not found.`, "danger");
		return;
	}
	pass.status = "Approved";
	pass.reviewedAt = (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
		dateStyle: "medium",
		timeStyle: "short"
	});
	pass.reviewedBy = appData.admin?.name || "Dr. R. K. Singhal (Chief Warden)";
	pass.remarks = customRemarks && customRemarks.trim() || "Approved by Chief Warden. Strictly adhere to scheduled return time.";
	if (!pass.gateStatus) pass.gateStatus = "Inside";
	saveData();
	showToast(`✓ Outpass ${passId} for ${student.name} approved successfully!`, "success");
	renderCurrentView();
}
/**
* Admin: Open in-app Reject Modal (Non-blocking)
*/
function adminRejectPassPrompt(studentId, passId) {
	const student = appData.students.find((s) => String(s.id).trim() === String(studentId).trim());
	if (!student) return;
	const pass = (student.gatePasses || []).find((p) => String(p.id).trim() === String(passId).trim());
	if (!pass) return;
	const modal = document.getElementById("rejectPassModal");
	const stuIdInput = document.getElementById("rejectStudentId");
	const passIdInput = document.getElementById("rejectPassId");
	const stuNameDisplay = document.getElementById("rejectStudentNameDisplay");
	const destDisplay = document.getElementById("rejectDestinationDisplay");
	const reasonText = document.getElementById("rejectReasonText");
	if (stuIdInput) stuIdInput.value = student.id;
	if (passIdInput) passIdInput.value = pass.id;
	if (stuNameDisplay) stuNameDisplay.textContent = `${student.name} (${student.id}) • ${student.hostel} ${student.room}`;
	if (destDisplay) destDisplay.textContent = `${pass.destination} (${formatDateTime(pass.departureTime)} to ${formatDateTime(pass.returnTime)})`;
	if (reasonText) reasonText.value = "Parental verbal or written permission is required.";
	if (modal) modal.classList.add("active");
}
/**
* Admin: Open in-app Status Editor Modal (Non-blocking)
*/
function adminEditPassStatus(studentId, passId) {
	const student = appData.students.find((s) => String(s.id).trim() === String(studentId).trim());
	if (!student) return;
	const pass = (student.gatePasses || []).find((p) => String(p.id).trim() === String(passId).trim());
	if (!pass) return;
	const modal = document.getElementById("editPassStatusModal");
	const stuIdInput = document.getElementById("editStatusStudentId");
	const passIdInput = document.getElementById("editStatusPassId");
	const passIdDisplay = document.getElementById("editStatusPassIdDisplay");
	const stuDisplay = document.getElementById("editStatusStudentDisplay");
	const statusSelect = document.getElementById("editStatusSelect");
	const remarksInput = document.getElementById("editStatusRemarks");
	if (stuIdInput) stuIdInput.value = student.id;
	if (passIdInput) passIdInput.value = pass.id;
	if (passIdDisplay) passIdDisplay.textContent = `${pass.id} (Current: ${pass.status})`;
	if (stuDisplay) stuDisplay.textContent = `${student.name} (${student.id})`;
	if (statusSelect) statusSelect.value = pass.status;
	if (remarksInput) remarksInput.value = pass.remarks || "";
	if (modal) modal.classList.add("active");
}
/**
* Admin: Render the 10 Students Directory
*/
function renderAdminStudentsList(students) {
	const tbody = document.getElementById("adminStudentsTableBody");
	const emptyState = document.getElementById("adminStudentsEmpty");
	tbody.innerHTML = "";
	let list = [...students];
	if (adminStudentSearchQuery.trim()) {
		const q = adminStudentSearchQuery.toLowerCase();
		list = list.filter((s) => s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.branch.toLowerCase().includes(q) || s.hostel.toLowerCase().includes(q) || s.room.toLowerCase().includes(q));
	}
	if (list.length === 0) {
		emptyState.style.display = "block";
		return;
	}
	emptyState.style.display = "none";
	list.forEach((student) => {
		const tr = document.createElement("tr");
		const totalPasses = (student.gatePasses || []).length;
		const pendingCount = (student.gatePasses || []).filter((p) => p.status === "Pending").length;
		const unpaidFine = (student.penalties || []).filter((p) => p.status === "Unpaid").reduce((sum, p) => sum + Number(p.amount), 0);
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
        ${pendingCount > 0 ? `<span class="badge badge-pending" style="margin-left: 4px;">${pendingCount} Pending</span>` : ""}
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
	const student = appData.students.find((s) => s.id === studentId);
	if (!student) return;
	const modal = document.getElementById("studentDossierModal");
	const content = document.getElementById("studentDossierContent");
	const unpaidFines = (student.penalties || []).filter((p) => p.status === "Unpaid").reduce((s, p) => s + Number(p.amount), 0);
	(student.penalties || []).reduce((s, p) => s + Number(p.amount), 0);
	content.innerHTML = `
    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem;">
      <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; font-weight: 700;">
        ${student.name.split(" ").map((n) => n[0]).join("").substring(0, 2)}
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
          ${student.gatePasses.map((p) => `
            <tr>
              <td><strong>${p.id}</strong></td>
              <td>${escapeHtml(p.destination)}</td>
              <td>${getStatusBadge(p.status)}</td>
              <td>${formatDateTime(p.departureTime)}</td>
            </tr>
          `).join("") || "<tr><td colspan=\"4\" style=\"text-align:center;\">No passes</td></tr>"}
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
          ${student.penalties.map((p) => `
            <tr>
              <td>${escapeHtml(p.reason)}</td>
              <td><strong>₹${p.amount}</strong></td>
              <td>${formatDateOnly(p.date)}</td>
              <td>${p.status === "Paid" ? "<span class=\"badge badge-paid\">Paid</span>" : "<span class=\"badge badge-unpaid\">Unpaid</span>"}</td>
            </tr>
          `).join("") || "<tr><td colspan=\"4\" style=\"text-align:center;\">Clean disciplinary record</td></tr>"}
        </tbody>
      </table>
    </div>
  `;
	modal.classList.add("active");
}
/**
* Admin: Render Penalties list across all students
*/
function renderAdminPenaltiesList(allPenalties) {
	const tbody = document.getElementById("adminPenaltiesTableBody");
	const emptyState = document.getElementById("adminPenaltiesEmpty");
	tbody.innerHTML = "";
	let list = [...allPenalties];
	if (adminPenaltyStatusFilter !== "all") list = list.filter((p) => p.status.toLowerCase() === adminPenaltyStatusFilter.toLowerCase());
	list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
	if (list.length === 0) {
		emptyState.style.display = "block";
		return;
	}
	emptyState.style.display = "none";
	list.forEach((penalty) => {
		const tr = document.createElement("tr");
		const isUnpaid = penalty.status === "Unpaid";
		tr.innerHTML = `
      <td><strong>${penalty.id}</strong></td>
      <td>
        <div style="font-weight: 700; color: var(--slate-900);">${escapeHtml(penalty.studentName)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${penalty.studentId} • ${penalty.hostel} (${penalty.room})</div>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(penalty.reason)}</div>
        ${penalty.remarks ? `<div style="font-size: 0.75rem; color: var(--slate-500);">${escapeHtml(penalty.remarks)}</div>` : ""}
      </td>
      <td>${formatDateOnly(penalty.date)}</td>
      <td style="font-weight: 700; color: ${isUnpaid ? "var(--danger)" : "var(--slate-800)"};">₹${penalty.amount}</td>
      <td>${isUnpaid ? "<span class=\"badge badge-unpaid\">Unpaid</span>" : "<span class=\"badge badge-paid\">Paid</span>"}</td>
      <td style="text-align: right;">
        <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
          <button class="btn btn-sm ${isUnpaid ? "btn-success" : "btn-secondary"}" onclick="adminTogglePenaltyPayment('${penalty.studentId}', '${penalty.id}')">
            ${isUnpaid ? "Mark as Paid" : "Mark as Unpaid"}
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
	const student = appData.students.find((s) => s.id === studentId);
	if (!student) return;
	const penalty = student.penalties.find((p) => p.id === penaltyId);
	if (!penalty) return;
	if (penalty.status === "Unpaid") {
		penalty.status = "Paid";
		penalty.paidAt = (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
			dateStyle: "medium",
			timeStyle: "short"
		});
		showToast(`Penalty ${penalty.id} marked as Paid for ${student.name}.`, "success");
	} else {
		penalty.status = "Unpaid";
		penalty.paidAt = null;
		showToast(`Penalty ${penalty.id} reverted to Unpaid for ${student.name}.`, "warning");
	}
	saveData();
	renderCurrentView();
}
/**
* Admin: Delete penalty with confirmation
*/
function adminDeletePenalty(studentId, penaltyId) {
	const student = appData.students.find((s) => String(s.id).trim() === String(studentId).trim());
	if (!student) return;
	student.penalties = (student.penalties || []).filter((p) => String(p.id).trim() !== String(penaltyId).trim());
	saveData();
	showToast(`Penalty ${penaltyId} was removed.`, "info");
	renderCurrentView();
}
/**
* Admin: Open modal to issue penalty
*/
function openAddPenaltyModal(preselectedStudentId = "") {
	const modal = document.getElementById("addPenaltyModal");
	const select = document.getElementById("penaltyStudentSelect");
	const dateInput = document.getElementById("penaltyDate");
	const errorDiv = document.getElementById("penaltyError");
	errorDiv.style.display = "none";
	select.innerHTML = "<option value=\"\">-- Choose Student --</option>";
	appData.students.forEach((s) => {
		const opt = document.createElement("option");
		opt.value = s.id;
		opt.textContent = `${s.name} (${s.id}) - ${s.hostel} ${s.room}`;
		if (preselectedStudentId && s.id === preselectedStudentId) opt.selected = true;
		select.appendChild(opt);
	});
	dateInput.value = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
	document.getElementById("penaltyAmount").value = "";
	document.getElementById("penaltyRemarks").value = "";
	document.getElementById("penaltyReason").value = "";
	modal.classList.add("active");
}
/**
* Admin: Handle add penalty submission with validation
*/
function handleAddPenaltySubmit(e) {
	e.preventDefault();
	const studentId = document.getElementById("penaltyStudentSelect").value;
	const reason = document.getElementById("penaltyReason").value.trim();
	const amountStr = document.getElementById("penaltyAmount").value;
	const date = document.getElementById("penaltyDate").value;
	const status = document.getElementById("penaltyStatus").value;
	const remarks = document.getElementById("penaltyRemarks").value.trim();
	const errorDiv = document.getElementById("penaltyError");
	errorDiv.style.display = "none";
	if (!studentId || !reason || !amountStr || !date) {
		errorDiv.textContent = "Please fill out all mandatory fields.";
		errorDiv.style.display = "block";
		return;
	}
	const amount = Number(amountStr);
	if (isNaN(amount) || amount <= 0) {
		errorDiv.textContent = "Penalty amount must be a positive number greater than 0.";
		errorDiv.style.display = "block";
		return;
	}
	const student = appData.students.find((s) => s.id === studentId);
	if (!student) {
		errorDiv.textContent = "Selected student was not found.";
		errorDiv.style.display = "block";
		return;
	}
	const newPenalty = {
		id: `PEN-2026-${500 + Math.floor(100 + Math.random() * 900)}`,
		reason,
		amount,
		date,
		status,
		remarks: remarks || "Recorded by hostel authority",
		paidAt: status === "Paid" ? (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
			dateStyle: "medium",
			timeStyle: "short"
		}) : null
	};
	if (!student.penalties) student.penalties = [];
	student.penalties.unshift(newPenalty);
	saveData();
	closeAllModals();
	showToast(`Penalty ${newPenalty.id} (₹${amount}) issued to ${student.name}.`, "success");
	renderCurrentView();
}
/**
* Admin: Security gate scanner verification simulation
*/
function handleGateVerificationSearch() {
	const query = document.getElementById("gateScannerInput").value.trim().toUpperCase();
	const resultContainer = document.getElementById("gateScannerResult");
	if (!query) {
		resultContainer.innerHTML = "<div style=\"color:var(--slate-500); padding: 1rem 0;\">Enter a Pass ID (e.g. HP-2026-1001) or Numeric Student ID (e.g. 202601) to scan.</div>";
		return;
	}
	let foundPass = null;
	let foundStudent = null;
	appData.students.forEach((s) => {
		const p = (s.gatePasses || []).find((pass) => pass.id.toUpperCase() === query);
		if (p) {
			foundPass = p;
			foundStudent = s;
		}
	});
	if (!foundPass) {
		const stu = appData.students.find((s) => s.id.toUpperCase() === query);
		if (stu) {
			foundStudent = stu;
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
	const isApproved = foundPass && foundPass.status === "Approved";
	const hasUnpaidFines = (foundStudent.penalties || []).filter((p) => p.status === "Unpaid").length > 0;
	resultContainer.innerHTML = `
    <div style="background: ${isApproved ? "#f0fdf4" : "#fef2f2"}; border: 2px solid ${isApproved ? "#86efac" : "#fca5a5"}; border-radius: var(--radius-lg); padding: 1.5rem; margin-top: 1rem;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem;">
          <div style="width: 48px; height: 48px; border-radius: 50%; background: ${isApproved ? "#22c55e" : "#ef4444"}; color: white; display: flex; align-items: center; justify-content: center; font-size: 1.5rem;">
            ${isApproved ? "✓" : "✕"}
          </div>
          <div>
            <h4 style="font-size: 1.2rem; font-weight: 800; color: ${isApproved ? "#166534" : "#991b1b"};">
              ${isApproved ? "AUTHORIZED TO PASS (APPROVED)" : foundPass ? `ACCESS RESTRICTED (${foundPass.status.toUpperCase()})` : "NO GATE PASS RECORDED"}
            </h4>
            <div style="font-size: 0.85rem; color: var(--slate-600);">Security verification protocol check</div>
          </div>
        </div>
        ${foundPass ? getStatusBadge(foundPass.status) : ""}
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem; background: white; padding: 1rem; border-radius: var(--radius-md); font-size: 0.85rem; border: 1px solid var(--border-color);">
        <div><span style="color:var(--slate-500)">Student:</span> <strong>${escapeHtml(foundStudent.name)} (${foundStudent.id})</strong></div>
        <div><span style="color:var(--slate-500)">Hostel / Room:</span> <strong>${foundStudent.hostel} - ${foundStudent.room}</strong></div>
        <div><span style="color:var(--slate-500)">Destination:</span> <strong>${foundPass ? escapeHtml(foundPass.destination) : "N/A"}</strong></div>
        <div><span style="color:var(--slate-500)">Out Time:</span> <strong>${foundPass ? formatDateTime(foundPass.departureTime) : "N/A"}</strong></div>
        <div><span style="color:var(--slate-500)">Expected In:</span> <strong>${foundPass ? formatDateTime(foundPass.returnTime) : "N/A"}</strong></div>
        <div><span style="color:var(--slate-500)">Disciplinary Dues:</span> ${hasUnpaidFines ? "<strong style=\"color:var(--danger)\">Has Unpaid Fines</strong>" : "<strong style=\"color:var(--success)\">Clean Records</strong>"}</div>
      </div>
      
      ${foundPass && foundPass.status === "Approved" ? `
        <div style="margin-top: 1rem; text-align: right;">
          <button class="btn btn-sm btn-primary" onclick="viewDigitalPass('${foundPass.id}')">View Official Slip</button>
        </div>
      ` : ""}
    </div>
  `;
}
var QR_GF_EXP = /* @__PURE__ */ new Uint8Array(512);
var QR_GF_LOG = /* @__PURE__ */ new Uint8Array(256);
(function initQRGaloisField() {
	let val = 1;
	for (let i = 0; i < 255; i++) {
		QR_GF_EXP[i] = val;
		QR_GF_LOG[val] = i;
		val = val << 1 ^ (val & 128 ? 285 : 0);
	}
	for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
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
		if (factor !== 0) for (let j = 0; j < poly.length - 1; j++) result[j] ^= qrGfMultiply(poly[j + 1], factor);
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
	const cleanText = String(text || "").trim().substring(0, 26);
	const dataLen = cleanText.length;
	const TOTAL_DATA_CODEWORDS = 28;
	const ECC_CODEWORDS = 16;
	const MATRIX_SIZE = 25;
	const bitBuffer = [];
	function pushBits(val, len) {
		for (let i = len - 1; i >= 0; i--) bitBuffer.push(val >>> i & 1);
	}
	pushBits(4, 4);
	pushBits(dataLen, 8);
	for (let i = 0; i < dataLen; i++) pushBits(cleanText.charCodeAt(i), 8);
	const remainingBits = 224 - bitBuffer.length;
	pushBits(0, Math.min(4, Math.max(0, remainingBits)));
	while (bitBuffer.length % 8 !== 0) bitBuffer.push(0);
	const dataCodewords = [];
	for (let i = 0; i < bitBuffer.length; i += 8) {
		let byteVal = 0;
		for (let b = 0; b < 8; b++) byteVal = byteVal << 1 | bitBuffer[i + b];
		dataCodewords.push(byteVal);
	}
	const padBytes = [236, 17];
	let padIdx = 0;
	while (dataCodewords.length < TOTAL_DATA_CODEWORDS) {
		dataCodewords.push(padBytes[padIdx % 2]);
		padIdx++;
	}
	const eccCodewords = qrRsComputeRemainder(dataCodewords, qrRsGeneratorPoly(ECC_CODEWORDS));
	const allCodewords = dataCodewords.concat(eccCodewords);
	const matrix = Array.from({ length: MATRIX_SIZE }, () => new Array(MATRIX_SIZE).fill(false));
	const isFunction = Array.from({ length: MATRIX_SIZE }, () => new Array(MATRIX_SIZE).fill(false));
	function setModule(r, c, val, func = true) {
		if (r >= 0 && r < MATRIX_SIZE && c >= 0 && c < MATRIX_SIZE) {
			matrix[r][c] = !!val;
			if (func) isFunction[r][c] = true;
		}
	}
	function drawFinder(row, col) {
		for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
			const nr = row + r;
			const nc = col + c;
			if (nr >= 0 && nr < MATRIX_SIZE && nc >= 0 && nc < MATRIX_SIZE) {
				if (r >= 0 && r <= 6 && c >= 0 && c <= 6) setModule(nr, nc, r === 0 || r === 6 || c === 0 || c === 6 || r >= 2 && r <= 4 && c >= 2 && c <= 4, true);
				else setModule(nr, nc, false, true);
			}
		}
	}
	drawFinder(0, 0);
	drawFinder(0, 18);
	drawFinder(18, 0);
	for (let i = 8; i < 17; i++) {
		setModule(6, i, i % 2 === 0, true);
		setModule(i, 6, i % 2 === 0, true);
	}
	const alignRow = 18;
	const alignCol = 18;
	for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
		const isBlack = Math.abs(r) === 2 || Math.abs(c) === 2 || r === 0 && c === 0;
		setModule(alignRow + r, alignCol + c, isBlack, true);
	}
	setModule(17, 8, true, true);
	for (let i = 0; i < 9; i++) if (i !== 6) {
		isFunction[8][i] = true;
		isFunction[i][8] = true;
	}
	for (let i = 17; i < MATRIX_SIZE; i++) {
		isFunction[8][i] = true;
		isFunction[i][8] = true;
	}
	const codewordBits = [];
	for (const cw of allCodewords) for (let b = 7; b >= 0; b--) codewordBits.push(cw >>> b & 1);
	let bitIdx = 0;
	let goingUp = true;
	for (let col = 24; col > 0; col -= 2) {
		if (col === 6) col--;
		const rows = goingUp ? Array.from({ length: MATRIX_SIZE }, (_, idx) => 24 - idx) : Array.from({ length: MATRIX_SIZE }, (_, idx) => idx);
		for (const r of rows) for (const c of [col, col - 1]) if (!isFunction[r][c]) {
			const bit = bitIdx < codewordBits.length ? codewordBits[bitIdx++] : 0;
			const mask = (r + c) % 2 === 0;
			matrix[r][c] = bit === 1 ^ mask;
		}
		goingUp = !goingUp;
	}
	const formatBits = 21522;
	const formatBitList = [];
	for (let i = 14; i >= 0; i--) formatBitList.push(formatBits >>> i & 1);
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
	setModule(24, 8, formatBitList[0] === 1, true);
	setModule(23, 8, formatBitList[1] === 1, true);
	setModule(22, 8, formatBitList[2] === 1, true);
	setModule(21, 8, formatBitList[3] === 1, true);
	setModule(20, 8, formatBitList[4] === 1, true);
	setModule(19, 8, formatBitList[5] === 1, true);
	setModule(18, 8, formatBitList[6] === 1, true);
	setModule(8, 17, formatBitList[7] === 1, true);
	setModule(8, 18, formatBitList[8] === 1, true);
	setModule(8, 19, formatBitList[9] === 1, true);
	setModule(8, 20, formatBitList[10] === 1, true);
	setModule(8, 21, formatBitList[11] === 1, true);
	setModule(8, 22, formatBitList[12] === 1, true);
	setModule(8, 23, formatBitList[13] === 1, true);
	setModule(8, 24, formatBitList[14] === 1, true);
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
	const canvas = typeof targetCanvas === "string" ? document.getElementById(targetCanvas) : targetCanvas;
	if (!canvas || !canvas.getContext) {
		console.warn("renderQRCodeToCanvas: Invalid canvas element", targetCanvas);
		return null;
	}
	const cleanText = String(text || "").trim();
	const matrix = generateQRMatrix(cleanText);
	if (!matrix) return null;
	const MATRIX_SIZE = matrix.length;
	const quietZone = typeof options.margin === "number" ? options.margin : 4;
	const totalModules = MATRIX_SIZE + quietZone * 2;
	const displaySize = options.size || (canvas.clientWidth > 0 ? canvas.clientWidth : 120);
	const scale = options.scale || 3;
	const modulePixel = Math.max(2, Math.floor(displaySize * scale / totalModules));
	const fullResolution = modulePixel * totalModules;
	canvas.width = fullResolution;
	canvas.height = fullResolution;
	if (options.displaySize !== false) {
		canvas.style.width = `${displaySize}px`;
		canvas.style.height = `${displaySize}px`;
	}
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	ctx.imageSmoothingEnabled = false;
	ctx.fillStyle = options.colorLight || "#ffffff";
	ctx.fillRect(0, 0, fullResolution, fullResolution);
	ctx.fillStyle = options.colorDark || "#0f172a";
	for (let r = 0; r < MATRIX_SIZE; r++) for (let c = 0; c < MATRIX_SIZE; c++) if (matrix[r][c]) ctx.fillRect((c + quietZone) * modulePixel, (r + quietZone) * modulePixel, modulePixel, modulePixel);
	canvas.dataset.passId = cleanText;
	canvas.setAttribute("aria-label", `Hostel Pass QR Code: ${cleanText}`);
	canvas.setAttribute("title", `Digital Hostel Pass ID: ${cleanText}`);
	return canvas;
}
/**
* Helper to export the generated QR code to base64 Data URL if needed
*/
function generateQRCodeBase64(text, size = 180) {
	const offscreen = document.createElement("canvas");
	renderQRCodeToCanvas(offscreen, text, {
		size,
		scale: 2
	});
	return offscreen.toDataURL("image/png");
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
	if (!targetId) {
		const canvas = document.getElementById("digitalPassQrCanvas");
		if (canvas && canvas.dataset.passId) targetId = canvas.dataset.passId;
	}
	if (!targetId) {
		const badge = document.querySelector(".slip-id-badge");
		if (badge && badge.textContent) {
			const match = badge.textContent.match(/(?:PASS ID:\s*)([^\s]+)/i);
			if (match) targetId = match[1];
		}
	}
	if (!targetId) {
		showToast("No active pass ID found to download QR code.", "warning");
		return;
	}
	try {
		const cleanId = String(targetId).trim();
		const matrix = generateQRMatrix(cleanId);
		if (!matrix) {
			showToast("Unable to encode Pass ID into QR code matrix.", "danger");
			return;
		}
		const MATRIX_SIZE = matrix.length;
		const quietZone = 4;
		const totalModules = MATRIX_SIZE + 8;
		const modulePixel = 16;
		const fullResolution = modulePixel * totalModules;
		const exportCanvas = document.createElement("canvas");
		exportCanvas.width = fullResolution;
		exportCanvas.height = fullResolution;
		const ctx = exportCanvas.getContext("2d");
		if (!ctx) {
			showToast("Browser does not support canvas export.", "danger");
			return;
		}
		ctx.imageSmoothingEnabled = false;
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, fullResolution, fullResolution);
		ctx.fillStyle = "#000000";
		for (let r = 0; r < MATRIX_SIZE; r++) for (let c = 0; c < MATRIX_SIZE; c++) if (matrix[r][c]) ctx.fillRect((c + quietZone) * modulePixel, (r + quietZone) * modulePixel, modulePixel, modulePixel);
		const pngUrl = exportCanvas.toDataURL("image/png");
		const safeFilename = `HostelPass-QR-${cleanId.replace(/[^a-zA-Z0-9_-]/g, "_")}.png`;
		const downloadLink = document.createElement("a");
		downloadLink.href = pngUrl;
		downloadLink.download = safeFilename;
		document.body.appendChild(downloadLink);
		downloadLink.click();
		document.body.removeChild(downloadLink);
		showToast(`QR Code downloaded: ${safeFilename}`, "success");
	} catch (err) {
		console.error("Failed to download QR code PNG:", err);
		showToast("Failed to download QR code image. Please try again.", "danger");
	}
}
var activeSecurityTab = "scan";
var securityMovementFilter = "all";
var securityMovementSearchQuery = "";
function renderSecurityDashboard() {
	const allStudents = appData.students;
	let allPasses = [];
	allStudents.forEach((stu) => {
		(stu.gatePasses || []).forEach((p) => {
			allPasses.push({
				...p,
				studentId: stu.id,
				studentName: stu.name,
				branch: stu.branch,
				hostel: stu.hostel,
				room: stu.room,
				parentContact: stu.parentContact,
				studentContact: stu.studentContact,
				hasUnpaidFines: (stu.penalties || []).some((pen) => pen.status === "Unpaid")
			});
		});
	});
	const totalApproved = allPasses.filter((p) => p.status === "Approved").length;
	const currentlyOutside = allPasses.filter((p) => p.gateStatus === "Outside").length;
	const returnedCount = allPasses.filter((p) => p.gateStatus === "Returned").length;
	const now = /* @__PURE__ */ new Date();
	const overdueCount = allPasses.filter((p) => {
		if (p.gateStatus !== "Outside") return false;
		if (!p.returnTime) return false;
		const ret = new Date(p.returnTime);
		return !isNaN(ret.getTime()) && ret < now;
	}).length;
	const sec = appData.security || DEFAULT_SECURITY;
	const heroName = document.getElementById("securityHeroName");
	if (heroName) heroName.textContent = sec.name;
	const outsideStat1 = document.getElementById("securityStatCurrentlyOutside");
	if (outsideStat1) outsideStat1.textContent = currentlyOutside;
	const cardOutside = document.getElementById("securityCardOutside");
	if (cardOutside) cardOutside.textContent = currentlyOutside;
	const returnedStat1 = document.getElementById("securityStatReturnedCount");
	if (returnedStat1) returnedStat1.textContent = returnedCount;
	const cardReturned = document.getElementById("securityCardReturned");
	if (cardReturned) cardReturned.textContent = returnedCount;
	const cardApproved = document.getElementById("securityTotalApprovedPasses");
	if (cardApproved) cardApproved.textContent = totalApproved;
	const cardOverdue = document.getElementById("securityCardOverdue");
	if (cardOverdue) cardOverdue.textContent = overdueCount;
	document.querySelectorAll(".security-tab-btn").forEach((btn) => {
		btn.classList.toggle("active", btn.dataset.tab === activeSecurityTab);
	});
	const scanSection = document.getElementById("securityScanSection");
	const movementsSection = document.getElementById("securityMovementsSection");
	if (scanSection) scanSection.style.display = activeSecurityTab === "scan" ? "block" : "none";
	if (movementsSection) movementsSection.style.display = activeSecurityTab === "movements" ? "block" : "none";
	if (activeSecurityTab === "movements") renderSecurityMovementsLedger(allPasses);
}
/**
* Security: Quick fill helper for security scanning demonstration
*/
function quickFillSecurityScan(code) {
	const input = document.getElementById("securityScannerInput");
	if (input) {
		input.value = code;
		handleSecurityVerificationSearch(code);
	}
}
/**
* Security: Pass Verification & Biometric Gate Check
*/
function handleSecurityVerificationSearch(forcedQuery = "") {
	const input = document.getElementById("securityScannerInput");
	const query = (forcedQuery || (input ? input.value : "")).trim().toUpperCase();
	const resultContainer = document.getElementById("securityScanResult");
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
	appData.students.forEach((s) => {
		const p = (s.gatePasses || []).find((item) => item.id.toUpperCase() === query || item.id.replace("HP-", "GP-").toUpperCase() === query || item.id.replace("GP-", "HP-").toUpperCase() === query);
		if (p) {
			foundPass = p;
			foundStudent = s;
		}
	});
	if (!foundStudent) {
		const stu = appData.students.find((s) => s.id.toUpperCase() === query || s.name.toUpperCase().includes(query));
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
	const isApproved = foundPass && foundPass.status === "Approved";
	const isOutside = foundPass && foundPass.gateStatus === "Outside";
	const isReturned = foundPass && foundPass.gateStatus === "Returned";
	const hasUnpaidFines = (foundStudent.penalties || []).some((p) => p.status === "Unpaid");
	foundPass && generateQRCodeBase64(foundPass.id, 130);
	let isOverdue = false;
	if (isOutside && foundPass?.returnTime) {
		const ret = new Date(foundPass.returnTime);
		if (!isNaN(ret.getTime()) && ret < /* @__PURE__ */ new Date()) isOverdue = true;
	}
	resultContainer.innerHTML = `
    <div style="background: ${isApproved ? "#f0fdf4" : "#fef2f2"}; border: 2px solid ${isApproved ? "#86efac" : "#fca5a5"}; border-radius: var(--radius-lg); padding: 1.5rem; margin-top: 1rem; box-shadow: var(--shadow-sm);">
      
      <!-- Top Status Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.25rem;">
        <div style="display: flex; align-items: center; gap: 0.85rem;">
          <div style="width: 52px; height: 52px; border-radius: 50%; background: ${isApproved ? "#16a34a" : "#dc2626"}; color: white; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; font-weight: 800; flex-shrink: 0;">
            ${isApproved ? "✓" : "✕"}
          </div>
          <div>
            <h4 style="font-size: 1.2rem; font-weight: 800; color: ${isApproved ? "#166534" : "#991b1b"}; margin-bottom: 0.15rem;">
              ${isApproved ? isOutside ? "STUDENT OUTSIDE — READY FOR RETURN CLOCK-IN" : "AUTHORIZED TO PASS (WARDEN APPROVED)" : foundPass ? `ACCESS RESTRICTED (${foundPass.status.toUpperCase()})` : "NO HOSTEL PASS FOUND"}
            </h4>
            <div style="font-size: 0.85rem; color: var(--slate-600);">
              Campus Gate #1 Checkpoint • ${isOutside ? `<span class="badge badge-outside">Clocked Out at ${foundPass.gateExitTime || "Earlier"}</span>` : isReturned ? "<span class=\"badge badge-returned\">Returned Inside</span>" : "<span class=\"badge badge-inside\">Inside Campus</span>"}
              ${isOverdue ? "<span class=\"badge badge-late\" style=\"margin-left: 6px;\">⚠️ CURFEW OVERDUE</span>" : ""}
            </div>
          </div>
        </div>
        <div>
          ${foundPass ? getStatusBadge(foundPass.status) : ""}
        </div>
      </div>

      <!-- Main Pass Details & QR Code Grid -->
      <div style="display: grid; grid-template-columns: 1fr auto; gap: 1.25rem; background: white; padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--border-color); margin-bottom: 1.25rem;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.85rem; font-size: 0.85rem;">
          <div><span style="color:var(--slate-500)">Student Name:</span> <br><strong>${escapeHtml(foundStudent.name)} (${foundStudent.id})</strong></div>
          <div><span style="color:var(--slate-500)">Hostel Allotment:</span> <br><strong>${foundStudent.hostel} - Room ${foundStudent.room}</strong></div>
          <div><span style="color:var(--slate-500)">Destination:</span> <br><strong>${foundPass ? escapeHtml(foundPass.destination) : "N/A"}</strong></div>
          <div><span style="color:var(--slate-500)">Category:</span> <br><strong>${foundPass?.outstation ? "Outstation Trip" : "Local Outpass"}</strong></div>
          <div><span style="color:var(--slate-500)">Scheduled Departure:</span> <br><strong style="color:var(--primary);">${foundPass ? formatDateTime(foundPass.departureTime) : "N/A"}</strong></div>
          <div><span style="color:var(--slate-500)">Mandatory Return:</span> <br><strong style="color:${isOverdue ? "var(--danger)" : "var(--slate-900)"};">${foundPass ? formatDateTime(foundPass.returnTime) : "N/A"}</strong></div>
          <div><span style="color:var(--slate-500)">Parent Phone:</span> <br><strong>${foundStudent.parentContact}</strong></div>
          <div><span style="color:var(--slate-500)">Disciplinary Record:</span> <br>${hasUnpaidFines ? "<strong style=\"color:var(--danger)\">⚠️ Has Outstanding Fines</strong>" : "<strong style=\"color:var(--success)\">✓ Clean Disciplinary Record</strong>"}</div>
        </div>

        ${foundPass ? `
          <div style="text-align: center; background: #f8fafc; padding: 0.85rem 1rem; border-radius: var(--radius-md); border: 1px solid var(--slate-200); display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 130px;">
            <div style="font-size: 1.5rem; margin-bottom: 0.25rem;">🛡️</div>
            <div style="font-family: monospace; font-size: 0.85rem; font-weight: 700; color: #1e40af;">${foundPass.id}</div>
            <div style="font-size: 0.65rem; color: var(--slate-500); text-transform: uppercase; margin-top: 0.2rem;">Pass Token</div>
            <div style="font-size: 0.7rem; color: var(--success); font-weight: 600; margin-top: 0.35rem;">✓ Validated</div>
          </div>
        ` : ""}
      </div>

      ${foundPass && foundPass.remarks ? `
        <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-md); padding: 0.75rem 1rem; font-size: 0.825rem; color: #1e40af; margin-bottom: 1.25rem;">
          <strong>Warden Endorsement:</strong> "${escapeHtml(foundPass.remarks)}"
        </div>
      ` : ""}

      <!-- Gate Movement Action Controls -->
      <div style="display: flex; gap: 0.75rem; justify-content: flex-end; flex-wrap: wrap;">
        ${isApproved && !isOutside ? `
          <button class="btn btn-primary" onclick="recordGateMovement('${foundStudent.id}', '${foundPass.id}', 'exit')" style="font-weight: 700;">
            🚪 Clock Out (Record Student Exit)
          </button>
        ` : ""}
        ${isApproved && isOutside ? `
          <button class="btn btn-success" onclick="recordGateMovement('${foundStudent.id}', '${foundPass.id}', 'return')" style="font-weight: 700;">
            🏠 Clock In (Record Student Return)
          </button>
        ` : ""}
        ${foundPass ? `
          <button class="btn btn-secondary" onclick="viewDigitalPass('${foundPass.id}')">
            📄 View Official Slip
          </button>
        ` : ""}
      </div>
    </div>
  `;
}
/**
* Security: Record gate movement timestamp and update state
*/
function recordGateMovement(studentId, passId, action) {
	const student = appData.students.find((s) => s.id === studentId);
	if (!student) return;
	const pass = (student.gatePasses || []).find((p) => p.id === passId);
	if (!pass) return;
	const timestamp = (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		hour12: true
	});
	if (action === "exit") {
		pass.gateStatus = "Outside";
		pass.gateExitTime = timestamp;
		saveData();
		showToast(`Gate Exit recorded for ${student.name} at Main Gate #1.`, "success");
	} else if (action === "return") {
		pass.gateStatus = "Returned";
		pass.gateReturnTime = timestamp;
		saveData();
		let isLate = false;
		if (pass.returnTime) {
			const scheduled = new Date(pass.returnTime);
			if (!isNaN(scheduled.getTime()) && /* @__PURE__ */ new Date() > scheduled) isLate = true;
		}
		if (isLate) showToast(`Student ${student.name} returned LATE past curfew (${timestamp}). Recorded in gate log.`, "warning");
		else showToast(`Student ${student.name} safely checked back in at Gate #1 (${timestamp}).`, "success");
	}
	renderSecurityDashboard();
	handleSecurityVerificationSearch(pass.id);
}
/**
* Security: Render Movements Ledger Table
*/
function renderSecurityMovementsLedger(allPasses) {
	const tbody = document.getElementById("securityMovementsTableBody");
	const emptyState = document.getElementById("securityMovementsEmpty");
	if (!tbody) return;
	tbody.innerHTML = "";
	let list = [...allPasses];
	if (securityMovementFilter === "outside") list = list.filter((p) => p.gateStatus === "Outside");
	else if (securityMovementFilter === "inside") list = list.filter((p) => p.gateStatus === "Inside");
	else if (securityMovementFilter === "returned") list = list.filter((p) => p.gateStatus === "Returned");
	if (securityMovementSearchQuery.trim()) {
		const q = securityMovementSearchQuery.toLowerCase();
		list = list.filter((p) => p.id.toLowerCase().includes(q) || p.studentName.toLowerCase().includes(q) || p.studentId.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q));
	}
	if (list.length === 0) {
		if (emptyState) emptyState.style.display = "block";
		return;
	}
	if (emptyState) emptyState.style.display = "none";
	list.forEach((pass) => {
		const tr = document.createElement("tr");
		const isApproved = pass.status === "Approved";
		const isOutside = pass.gateStatus === "Outside";
		const isReturned = pass.gateStatus === "Returned";
		let gateBadge = "<span class=\"badge badge-inside\">Inside Campus</span>";
		if (isOutside) gateBadge = "<span class=\"badge badge-outside\">Currently Outside</span>";
		else if (isReturned) gateBadge = "<span class=\"badge badge-returned\">Returned</span>";
		tr.innerHTML = `
      <td><strong>${pass.id}</strong></td>
      <td>
        <div style="font-weight: 700; color: var(--slate-900);">${escapeHtml(pass.studentName)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${pass.studentId} • ${pass.hostel} (${pass.room})</div>
      </td>
      <td>
        <div style="font-weight: 600;">${escapeHtml(pass.destination)}</div>
        <div style="font-size: 0.75rem; color: var(--slate-500);">${pass.outstation ? "Outstation" : "Local"}</div>
      </td>
      <td>
        <div style="font-size: 0.775rem;">Dep: ${formatDateTime(pass.departureTime)}</div>
        <div style="font-size: 0.775rem; color: var(--slate-600);">Ret: ${formatDateTime(pass.returnTime)}</div>
      </td>
      <td>
        <div style="font-size: 0.775rem;">Exit: <strong>${pass.gateExitTime || "Not Exited"}</strong></div>
        <div style="font-size: 0.775rem; color: var(--slate-600);">Entry: <strong>${pass.gateReturnTime || (isOutside ? "Outside" : "N/A")}</strong></div>
      </td>
      <td>
        ${gateBadge}
      </td>
      <td style="text-align: right;">
        <div style="display: flex; gap: 0.35rem; justify-content: flex-end;">
          ${isApproved && !isOutside ? `
            <button class="btn btn-sm btn-primary" onclick="recordGateMovement('${pass.studentId}', '${pass.id}', 'exit')">Clock Out</button>
          ` : ""}
          ${isApproved && isOutside ? `
            <button class="btn btn-sm btn-success" onclick="recordGateMovement('${pass.studentId}', '${pass.id}', 'return')">Clock In</button>
          ` : ""}
          <button class="btn btn-sm btn-secondary" onclick="viewDigitalPass('${pass.id}')" title="View Slip">Slip</button>
        </div>
      </td>
    `;
		tbody.appendChild(tr);
	});
}
function viewDigitalPass(passId) {
	let foundPass = null;
	let foundStudent = null;
	appData.students.forEach((s) => {
		const p = (s.gatePasses || []).find((item) => item.id === passId || item.id.replace("HP-", "GP-") === passId || item.id.replace("GP-", "HP-") === passId);
		if (p) {
			foundPass = p;
			foundStudent = s;
		}
	});
	if (!foundPass || !foundStudent) {
		showToast("Hostel pass not found.", "danger");
		return;
	}
	const slipContainer = document.getElementById("printableGatePassContent");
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
          <div class="slip-field-value">${foundPass.outstation ? "Outstation Trip" : "Local City Pass"}</div>
        </div>
        <div>
          <div class="slip-field-label">Scheduled Departure</div>
          <div class="slip-field-value" style="color:var(--primary);">${formatDateTime(foundPass.departureTime)}</div>
        </div>
        <div>
          <div class="slip-field-label">Mandatory Reporting Return</div>
          <div class="slip-field-value" style="color:var(--danger);">${formatDateTime(foundPass.returnTime)}</div>
        </div>
      </div>

      <div style="background: white; border: 1px solid #bfdbfe; border-radius: 8px; padding: 0.75rem; font-size: 0.8rem; margin-bottom: 1rem;">
        <strong>Purpose:</strong> ${escapeHtml(foundPass.reason)}<br>
        <strong>Warden Instructions:</strong> ${escapeHtml(foundPass.remarks || "Standard hostel code of conduct applies.")}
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
          Issued By: ${foundPass.reviewedBy || "Hostel Admin Office"}<br>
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
	document.getElementById("gatePassModal").classList.add("active");
}
function handleLogin(e) {
	e.preventDefault();
	const identifier = document.getElementById("loginIdentifier").value.trim();
	const password = document.getElementById("loginPassword").value.trim();
	const errorBox = document.getElementById("loginError");
	errorBox.style.display = "none";
	if (!identifier || !password) {
		errorBox.textContent = "Please provide both ID/Username and Password.";
		errorBox.style.display = "block";
		return;
	}
	const admin = appData.admin || DEFAULT_ADMIN;
	const isWardenId = identifier.toUpperCase() === "WARDEN001" || identifier.toLowerCase() === "warden" || identifier.toUpperCase() === (admin.id || "").toUpperCase() || identifier.toLowerCase() === (admin.username || "").toLowerCase() || identifier.toLowerCase() === "admin";
	const isWardenPass = password === admin.password || password === "Warden@123" || password === "Warden@2026";
	if (isWardenId && isWardenPass) {
		saveSession({
			role: "admin",
			userId: admin.id || "WARDEN001"
		});
		showToast(`Welcome back, ${admin.name}!`, "success");
		renderCurrentView();
		return;
	}
	const sec = appData.security || DEFAULT_SECURITY;
	const isSecId = identifier.toUpperCase() === "SECURITY001" || identifier.toLowerCase() === "guard" || identifier.toLowerCase() === "security" || identifier.toUpperCase() === (sec.id || "").toUpperCase() || identifier.toLowerCase() === (sec.username || "").toLowerCase();
	const isSecPass = password === sec.password || password === "Security@123" || password === "Guard@2026";
	if (isSecId && isSecPass) {
		saveSession({
			role: "security",
			userId: sec.id || "SECURITY001"
		});
		showToast(`Welcome, Security ${sec.name}! Checkpoint Desk Active.`, "success");
		renderCurrentView();
		return;
	}
	const student = appData.students.find((s) => (s.id.toUpperCase() === identifier.toUpperCase() || s.username.toLowerCase() === identifier.toLowerCase()) && s.password === password);
	if (student) {
		saveSession({
			role: "student",
			userId: student.id
		});
		showToast(`Welcome, ${student.name}!`, "success");
		renderCurrentView();
		return;
	}
	errorBox.innerHTML = `<strong>Invalid credentials:</strong> No student, warden, or security account found matching these details. Please check your username and password.`;
	errorBox.style.display = "block";
}
function logout() {
	saveSession(null);
	showToast("Logged out successfully.", "info");
	renderCurrentView();
}
/**
* Quick fill helper for evaluator/viva testing
*/
function fillDemoCredentials(role, studentId = "") {
	const idInput = document.getElementById("loginIdentifier");
	const passInput = document.getElementById("loginPassword");
	const errorBox = document.getElementById("loginError");
	if (errorBox) errorBox.style.display = "none";
	if (role === "admin") {
		if (idInput) idInput.value = "WARDEN001";
		if (passInput) passInput.value = "Warden@123";
	} else if (role === "security") {
		if (idInput) idInput.value = "SECURITY001";
		if (passInput) passInput.value = "Security@123";
	} else if (role === "student") {
		const targetStudent = appData.students.find((s) => s.id === studentId) || appData.students[0];
		if (idInput) idInput.value = targetStudent.id;
		if (passInput) passInput.value = targetStudent.password;
	}
}
/**
* Switch active role in login card with dynamic guidance and defaults
*/
function switchLoginRole(role) {
	document.querySelectorAll(".role-tab-btn").forEach((btn) => {
		btn.classList.toggle("active", btn.dataset.role === role);
	});
	const banner = document.getElementById("roleBannerInfo");
	const badge = document.getElementById("roleBadgeText");
	const desc = document.getElementById("roleDescText");
	const idLabel = document.getElementById("loginIdLabel");
	const idHint = document.getElementById("loginIdHint");
	const idIcon = document.getElementById("idInputIcon");
	const btnText = document.getElementById("loginBtnText");
	const idInput = document.getElementById("loginIdentifier");
	const passInput = document.getElementById("loginPassword");
	const errorBox = document.getElementById("loginError");
	if (errorBox) errorBox.style.display = "none";
	if (banner) banner.className = `role-banner-info ${role}-mode`;
	if (role === "admin") {
		if (badge) badge.textContent = "CHIEF WARDEN ACCESS";
		if (desc) desc.textContent = "Administrative desk: Review outpass requests, approve/reject leaves with official remarks, and issue disciplinary penalty fines.";
		if (idLabel) idLabel.innerHTML = "Warden ID / Username <span class=\"req\">*</span>";
		if (idHint) idHint.textContent = "Enter Warden ID (WARDEN001) or username";
		if (idIcon) idIcon.textContent = "";
		if (btnText) btnText.textContent = "Sign In as Chief Warden";
		if (idInput) {
			idInput.placeholder = "e.g. WARDEN001";
			idInput.value = "";
		}
		if (passInput) passInput.value = "";
	} else if (role === "security") {
		if (badge) badge.textContent = "GATE SECURITY DESK";
		if (desc) desc.textContent = "Checkpoint 1 desk: Student identity verification, pass validation, and live Gate Clock-In / Clock-Out movements ledger.";
		if (idLabel) idLabel.innerHTML = "Security ID / Username <span class=\"req\">*</span>";
		if (idHint) idHint.textContent = "Enter Security ID (SECURITY001) or username";
		if (idIcon) idIcon.textContent = "";
		if (btnText) btnText.textContent = "Sign In to Security Desk";
		if (idInput) {
			idInput.placeholder = "e.g. SECURITY001";
			idInput.value = "";
		}
		if (passInput) passInput.value = "";
	} else {
		if (badge) badge.textContent = "STUDENT ACCESS";
		if (desc) desc.textContent = "Submit hostel outpass requests, check approval status from Chief Warden, pay penalty dues, and access your verified digital pass.";
		if (idLabel) idLabel.innerHTML = "Student ID / Registration No. <span class=\"req\">*</span>";
		if (idHint) idHint.textContent = "Enter student numeric roll number (e.g., 202601) or username";
		if (idIcon) idIcon.textContent = "";
		if (btnText) btnText.textContent = "Sign In to Student Account";
		if (idInput) {
			idInput.placeholder = "e.g. 202601";
			idInput.value = "";
		}
		if (passInput) passInput.value = "";
	}
}
/**
* 1-Click Fast Login directly fills credentials and triggers portal sign-in
*/
function fastLogin(role, studentId = "") {
	fillDemoCredentials(role, studentId);
	const form = document.getElementById("loginForm");
	if (form) {
		const submitEvt = new Event("submit", { cancelable: true });
		form.dispatchEvent(submitEvt);
	}
}
/**
* Real-time Gate Clock
*/
function updateLiveCampusClock() {
	const clockEl = document.getElementById("liveGateClock");
	if (!clockEl) return;
	clockEl.textContent = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: true
	});
}
setInterval(updateLiveCampusClock, 1e3);
updateLiveCampusClock();
function closeAllModals() {
	document.querySelectorAll(".modal-overlay").forEach((m) => m.classList.remove("active"));
}
function showToast(message, type = "info") {
	const container = document.getElementById("toastContainer");
	if (!container) return;
	const toast = document.createElement("div");
	toast.className = `toast toast-${type}`;
	toast.innerHTML = `
    <div style="flex: 1;">${escapeHtml(message)}</div>
    <button style="background:none; border:none; cursor:pointer; color:inherit; font-size:1.1rem; opacity:0.7;" onclick="this.parentElement.remove()">×</button>
  `;
	container.appendChild(toast);
	setTimeout(() => {
		if (toast.parentElement) {
			toast.style.opacity = "0";
			toast.style.transform = "translateX(100%)";
			toast.style.transition = "all 0.3s ease";
			setTimeout(() => toast.remove(), 300);
		}
	}, 4500);
}
function getStatusBadge(status) {
	const s = (status || "").toLowerCase();
	if (s === "approved") return "<span class=\"badge badge-approved\">● Approved</span>";
	if (s === "rejected") return "<span class=\"badge badge-rejected\">● Rejected</span>";
	return "<span class=\"badge badge-pending\">● Pending</span>";
}
function formatDateTime(isoString) {
	if (!isoString) return "N/A";
	try {
		const d = new Date(isoString);
		if (isNaN(d.getTime())) return isoString;
		return d.toLocaleString("en-US", {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true
		});
	} catch (e) {
		return isoString;
	}
}
function formatDateOnly(isoString) {
	if (!isoString) return "N/A";
	try {
		const d = new Date(isoString);
		if (isNaN(d.getTime())) return isoString;
		return d.toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric"
		});
	} catch (e) {
		return isoString;
	}
}
function truncate(str, len = 25) {
	if (!str) return "";
	return str.length > len ? str.substring(0, len) + "..." : str;
}
function escapeHtml(str) {
	if (typeof str !== "string") return str;
	return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
/**
* Progressive Web App (PWA) Install Prompt & Offline Connectivity
*/
function initPWAFeatures() {
	const installBtn = document.getElementById("pwaInstallBtn");
	const iosModal = document.getElementById("pwaIosModal");
	const closeIosModalBtn = document.getElementById("closePwaIosModal");
	const dismissIosModalBtn = document.getElementById("dismissPwaIosModal");
	const offlineBanner = document.getElementById("pwaOfflineBanner");
	let deferredPrompt = null;
	const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
	const userAgent = window.navigator.userAgent.toLowerCase();
	const isIOS = /iphone|ipad|ipod/.test(userAgent) && !window.MSStream;
	if (isStandalone) {
		if (installBtn) installBtn.style.display = "none";
	} else if (isIOS) {
		if (installBtn) {
			installBtn.style.display = "inline-flex";
			installBtn.addEventListener("click", () => {
				if (iosModal) iosModal.style.display = "flex";
			});
		}
	}
	window.addEventListener("beforeinstallprompt", (e) => {
		e.preventDefault();
		deferredPrompt = e;
		window.deferredPwaPrompt = e;
		if (installBtn && !isStandalone) installBtn.style.display = "inline-flex";
	});
	if (installBtn && !isIOS) installBtn.addEventListener("click", async () => {
		if (!deferredPrompt) {
			showToast("To install: click your browser settings menu (⋮) and select \"Install app\" or \"Add to Home Screen\".", "info");
			return;
		}
		deferredPrompt.prompt();
		const choiceResult = await deferredPrompt.userChoice;
		if (choiceResult && choiceResult.outcome === "accepted") {
			showToast("Hostel Pass App installed successfully!", "success");
			if (installBtn) installBtn.style.display = "none";
		}
		deferredPrompt = null;
	});
	window.addEventListener("appinstalled", () => {
		if (installBtn) installBtn.style.display = "none";
		showToast("Hostel Pass System successfully added to your device!", "success");
	});
	if (closeIosModalBtn && iosModal) closeIosModalBtn.addEventListener("click", () => {
		iosModal.style.display = "none";
	});
	if (dismissIosModalBtn && iosModal) dismissIosModalBtn.addEventListener("click", () => {
		iosModal.style.display = "none";
	});
	if (iosModal) iosModal.addEventListener("click", (e) => {
		if (e.target === iosModal) iosModal.style.display = "none";
	});
	function updateOnlineState() {
		if (navigator.onLine) {
			if (offlineBanner) offlineBanner.style.display = "none";
		} else if (offlineBanner) offlineBanner.style.display = "flex";
	}
	window.addEventListener("online", () => {
		updateOnlineState();
		showToast("Connection restored. System is live.", "success");
	});
	window.addEventListener("offline", () => {
		updateOnlineState();
		showToast("Network disconnected. Operating in offline mode with cached data.", "warning");
	});
	updateOnlineState();
}
document.addEventListener("DOMContentLoaded", () => {
	initStorage();
	initPWAFeatures();
	const loginForm = document.getElementById("loginForm");
	if (loginForm) loginForm.addEventListener("submit", handleLogin);
	const logoutBtn = document.getElementById("logoutBtn");
	if (logoutBtn) logoutBtn.addEventListener("click", logout);
	document.querySelectorAll(".student-tab-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			activeStudentTab = btn.dataset.tab;
			renderCurrentView();
		});
	});
	document.querySelectorAll(".student-filter-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			document.querySelectorAll(".student-filter-btn").forEach((b) => b.classList.remove("btn-primary"));
			document.querySelectorAll(".student-filter-btn").forEach((b) => b.classList.add("btn-secondary"));
			btn.classList.remove("btn-secondary");
			btn.classList.add("btn-primary");
			studentPassStatusFilter = btn.dataset.filter;
			const student = appData.students.find((s) => s.id === currentSession?.userId);
			if (student) renderStudentPassHistory(student);
		});
	});
	const newPassForm = document.getElementById("newPassForm");
	if (newPassForm) newPassForm.addEventListener("submit", handleNewPassSubmit);
	document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			activeAdminTab = btn.dataset.tab;
			renderCurrentView();
		});
	});
	document.querySelectorAll(".admin-pass-filter-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			document.querySelectorAll(".admin-pass-filter-btn").forEach((b) => b.classList.remove("btn-primary"));
			document.querySelectorAll(".admin-pass-filter-btn").forEach((b) => b.classList.add("btn-secondary"));
			btn.classList.remove("btn-secondary");
			btn.classList.add("btn-primary");
			adminPassStatusFilter = btn.dataset.filter;
			renderAdminDashboard();
		});
	});
	const adminPassSearch = document.getElementById("adminPassSearch");
	if (adminPassSearch) adminPassSearch.addEventListener("input", (e) => {
		adminPassSearchQuery = e.target.value;
		renderAdminDashboard();
	});
	const adminStudentSearch = document.getElementById("adminStudentSearch");
	if (adminStudentSearch) adminStudentSearch.addEventListener("input", (e) => {
		adminStudentSearchQuery = e.target.value;
		renderAdminStudentsList(appData.students);
	});
	document.querySelectorAll(".admin-penalty-filter-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			document.querySelectorAll(".admin-penalty-filter-btn").forEach((b) => b.classList.remove("btn-primary"));
			document.querySelectorAll(".admin-penalty-filter-btn").forEach((b) => b.classList.add("btn-secondary"));
			btn.classList.remove("btn-secondary");
			btn.classList.add("btn-primary");
			adminPenaltyStatusFilter = btn.dataset.filter;
			renderAdminDashboard();
		});
	});
	const openPenaltyBtn = document.getElementById("openAddPenaltyModalBtn");
	if (openPenaltyBtn) openPenaltyBtn.addEventListener("click", () => openAddPenaltyModal());
	const addPenaltyForm = document.getElementById("addPenaltyForm");
	if (addPenaltyForm) addPenaltyForm.addEventListener("submit", handleAddPenaltySubmit);
	const scanBtn = document.getElementById("gateScannerBtn");
	if (scanBtn) scanBtn.addEventListener("click", handleGateVerificationSearch);
	const scanInput = document.getElementById("gateScannerInput");
	if (scanInput) scanInput.addEventListener("keypress", (e) => {
		if (e.key === "Enter") handleGateVerificationSearch();
	});
	document.querySelectorAll(".security-tab-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			activeSecurityTab = btn.dataset.tab;
			renderSecurityDashboard();
		});
	});
	document.querySelectorAll(".security-mov-filter-btn").forEach((btn) => {
		btn.addEventListener("click", () => {
			document.querySelectorAll(".security-mov-filter-btn").forEach((b) => b.classList.remove("btn-primary"));
			document.querySelectorAll(".security-mov-filter-btn").forEach((b) => b.classList.add("btn-secondary"));
			btn.classList.remove("btn-secondary");
			btn.classList.add("btn-primary");
			securityMovementFilter = btn.dataset.filter;
			renderSecurityDashboard();
		});
	});
	const secMovSearch = document.getElementById("securityMovementSearch");
	if (secMovSearch) secMovSearch.addEventListener("input", (e) => {
		securityMovementSearchQuery = e.target.value;
		renderSecurityDashboard();
	});
	const secScanBtn = document.getElementById("securityScannerBtn");
	if (secScanBtn) secScanBtn.addEventListener("click", () => handleSecurityVerificationSearch());
	const secScanInput = document.getElementById("securityScannerInput");
	if (secScanInput) secScanInput.addEventListener("keypress", (e) => {
		if (e.key === "Enter") handleSecurityVerificationSearch();
	});
	let currentPresentationSlide = 1;
	const totalPresentationSlides = 8;
	function updatePresentationSlide(slideNum) {
		if (slideNum < 1) slideNum = 1;
		if (slideNum > totalPresentationSlides) slideNum = totalPresentationSlides;
		currentPresentationSlide = slideNum;
		document.querySelectorAll(".pres-tab-pill").forEach((pill) => {
			pill.classList.toggle("active", parseInt(pill.dataset.slide, 10) === currentPresentationSlide);
		});
		document.querySelectorAll(".presentation-slide").forEach((slide) => {
			slide.classList.remove("active");
		});
		const activeSlide = document.getElementById(`presSlide${currentPresentationSlide}`);
		if (activeSlide) activeSlide.classList.add("active");
		const counter = document.getElementById("presSlideCounter");
		if (counter) counter.textContent = `Slide ${currentPresentationSlide} of ${totalPresentationSlides}`;
		const prevBtn = document.getElementById("presPrevBtn");
		if (prevBtn) {
			prevBtn.style.opacity = currentPresentationSlide === 1 ? "0.5" : "1";
			prevBtn.style.pointerEvents = currentPresentationSlide === 1 ? "none" : "auto";
		}
		const nextBtn = document.getElementById("presNextBtn");
		if (nextBtn) nextBtn.textContent = currentPresentationSlide === totalPresentationSlides ? "Finish 🎉" : "Next →";
	}
	const vivaBtn = document.getElementById("vivaGuideBtn");
	if (vivaBtn) vivaBtn.addEventListener("click", () => {
		updatePresentationSlide(1);
		document.getElementById("vivaGuideModal").classList.add("active");
	});
	document.querySelectorAll(".pres-tab-pill").forEach((pill) => {
		pill.addEventListener("click", () => {
			const slideNum = parseInt(pill.dataset.slide, 10);
			if (!isNaN(slideNum)) updatePresentationSlide(slideNum);
		});
	});
	const prevSlideBtn = document.getElementById("presPrevBtn");
	if (prevSlideBtn) prevSlideBtn.addEventListener("click", () => {
		updatePresentationSlide(currentPresentationSlide - 1);
	});
	const nextSlideBtn = document.getElementById("presNextBtn");
	if (nextSlideBtn) nextSlideBtn.addEventListener("click", () => {
		if (currentPresentationSlide === totalPresentationSlides) closeAllModals();
		else updatePresentationSlide(currentPresentationSlide + 1);
	});
	document.querySelectorAll(".modal-close-btn").forEach((btn) => {
		btn.addEventListener("click", closeAllModals);
	});
	document.querySelectorAll(".modal-overlay").forEach((overlay) => {
		overlay.addEventListener("click", (e) => {
			if (e.target === overlay) closeAllModals();
		});
	});
	const demoStudentSelect = document.getElementById("demoStudentSelect");
	if (demoStudentSelect) {
		demoStudentSelect.innerHTML = "<option value=\"\">-- Or Pick Any of the 10 Students --</option>";
		appData.students.forEach((s) => {
			const opt = document.createElement("option");
			opt.value = s.id;
			opt.textContent = `${s.name} (${s.id}) - ${s.branch.split(" ")[0]}`;
			demoStudentSelect.appendChild(opt);
		});
		demoStudentSelect.addEventListener("change", (e) => {
			if (e.target.value) fillDemoCredentials("student", e.target.value);
		});
	}
	const togglePassBtn = document.getElementById("togglePasswordBtn");
	if (togglePassBtn) togglePassBtn.addEventListener("click", () => {
		const passInput = document.getElementById("loginPassword");
		if (passInput) {
			const isPassword = passInput.type === "password";
			passInput.type = isPassword ? "text" : "password";
			togglePassBtn.textContent = isPassword ? "Hide" : "Show";
		}
	});
	const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
	const forgotPasswordModal = document.getElementById("forgotPasswordModal");
	const closeForgotModalBtn = document.getElementById("closeForgotModalBtn");
	const cancelForgotModalBtn = document.getElementById("cancelForgotModalBtn");
	const cancelStep3ModalBtn = document.getElementById("cancelStep3ModalBtn");
	const backToStep1Btn = document.getElementById("backToStep1Btn");
	const stepIndicator1 = document.getElementById("stepIndicator1");
	const stepIndicator2 = document.getElementById("stepIndicator2");
	const stepIndicator3 = document.getElementById("stepIndicator3");
	const forgotModalAlert = document.getElementById("forgotModalAlert");
	const forgotRoleSelect = document.getElementById("forgotRoleSelect");
	const forgotIdLabel = document.getElementById("forgotIdLabel");
	const forgotIdHint = document.getElementById("forgotIdHint");
	const forgotUserIdentifier = document.getElementById("forgotUserIdentifier");
	const forgotUserEmail = document.getElementById("forgotUserEmail");
	const autoDetectEmailBtn = document.getElementById("autoDetectEmailBtn");
	const usePersonalEmailChip = document.getElementById("usePersonalEmailChip");
	const forgotStep1Form = document.getElementById("forgotStep1Form");
	const forgotStep2Form = document.getElementById("forgotStep2Form");
	const forgotStep3Form = document.getElementById("forgotStep3Form");
	const forgotTargetEmailDisplay = document.getElementById("forgotTargetEmailDisplay");
	const dispatchTimestamp = document.getElementById("dispatchTimestamp");
	const forgotLiveOtpCode = document.getElementById("forgotLiveOtpCode");
	const copyOtpBtn = document.getElementById("copyOtpBtn");
	const autoFillOtpBtn = document.getElementById("autoFillOtpBtn");
	const forgotOtpInput = document.getElementById("forgotOtpInput");
	const forgotResendCountdown = document.getElementById("forgotResendCountdown");
	const resendSeconds = document.getElementById("resendSeconds");
	const resendOtpBtn = document.getElementById("resendOtpBtn");
	const verifiedIdentityDisplay = document.getElementById("verifiedIdentityDisplay");
	const verifiedEmailDisplay = document.getElementById("verifiedEmailDisplay");
	const forgotNewPassword = document.getElementById("forgotNewPassword");
	const forgotConfirmPassword = document.getElementById("forgotConfirmPassword");
	const toggleDemoCredsListBtn = document.getElementById("toggleDemoCredsListBtn");
	const demoCredsCheatList = document.getElementById("demoCredsCheatList");
	let resetState = {
		role: "student",
		identifier: "",
		email: "",
		targetUser: null,
		otp: "",
		expiresAt: 0,
		timerInterval: null
	};
	function updateForgotRoleUI(role) {
		if (!forgotIdLabel || !forgotIdHint || !forgotUserIdentifier) return;
		if (role === "admin") {
			forgotIdLabel.innerHTML = "Warden ID / Username <span class=\"req\">*</span>";
			forgotIdHint.textContent = "Default administrator ID is \"WARDEN001\" (or \"warden\").";
			forgotUserIdentifier.placeholder = "e.g. WARDEN001";
		} else if (role === "security") {
			forgotIdLabel.innerHTML = "Security Guard ID / Username <span class=\"req\">*</span>";
			forgotIdHint.textContent = "Default checkpoint ID is \"SECURITY001\" (or \"guard\").";
			forgotUserIdentifier.placeholder = "e.g. SECURITY001";
		} else {
			forgotIdLabel.innerHTML = "Student ID or Username <span class=\"req\">*</span>";
			forgotIdHint.textContent = "Enter your registered numeric roll number (e.g., 202601) or username.";
			forgotUserIdentifier.placeholder = "e.g. 202601 or aarav.sharma";
		}
	}
	function setForgotStep(step) {
		if (stepIndicator1 && stepIndicator2 && stepIndicator3) {
			stepIndicator1.className = "forgot-step-item" + (step === 1 ? " active" : " completed");
			stepIndicator2.className = "forgot-step-item" + (step === 2 ? " active" : step > 2 ? " completed" : "");
			stepIndicator3.className = "forgot-step-item" + (step === 3 ? " active" : "");
		}
		if (forgotStep1Form) forgotStep1Form.style.display = step === 1 ? "block" : "none";
		if (forgotStep2Form) forgotStep2Form.style.display = step === 2 ? "block" : "none";
		if (forgotStep3Form) forgotStep3Form.style.display = step === 3 ? "block" : "none";
		if (step === 1) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-info";
				forgotModalAlert.textContent = "Enter your account details and registered email ID to verify your identity.";
			}
		} else if (step === 2) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-success";
				forgotModalAlert.textContent = `Verification email dispatched! Check the simulated mailbox or your inbox for your 6-digit OTP.`;
			}
			if (forgotOtpInput) {
				forgotOtpInput.value = "";
				setTimeout(() => forgotOtpInput.focus(), 150);
			}
		} else if (step === 3) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-info";
				forgotModalAlert.textContent = "Email identity verified. Please enter and confirm your new password.";
			}
			if (forgotNewPassword) {
				forgotNewPassword.value = "";
				setTimeout(() => forgotNewPassword.focus(), 150);
			}
			if (forgotConfirmPassword) forgotConfirmPassword.value = "";
		}
	}
	function findAccountForReset(role, identifier) {
		const term = identifier.trim().toLowerCase();
		if (!term) return null;
		if (role === "admin") {
			const admin = appData.admin || DEFAULT_ADMIN;
			if (term === "warden001" || term === "warden" || term === admin.username.toLowerCase() || term === admin.id.toLowerCase() || term === "admin" || term === admin.email.toLowerCase()) return {
				role: "admin",
				user: admin,
				defaultEmail: admin.email,
				name: admin.name,
				id: admin.id
			};
		} else if (role === "security") {
			const sec = appData.security || DEFAULT_SECURITY;
			if (term === "security001" || term === "guard" || term === "security" || term === sec.username.toLowerCase() || term === sec.id.toLowerCase() || term === sec.email.toLowerCase()) return {
				role: "security",
				user: sec,
				defaultEmail: sec.email,
				name: sec.name,
				id: sec.id
			};
		} else {
			const student = appData.students.find((s) => s.id.toLowerCase() === term || s.username.toLowerCase() === term || s.email.toLowerCase() === term);
			if (student) return {
				role: "student",
				user: student,
				defaultEmail: student.email,
				name: student.name,
				id: student.id
			};
		}
		return null;
	}
	function startResendCountdown() {
		if (resetState.timerInterval) clearInterval(resetState.timerInterval);
		let seconds = 60;
		if (resendSeconds) resendSeconds.textContent = seconds;
		if (forgotResendCountdown) forgotResendCountdown.style.display = "inline";
		if (resendOtpBtn) resendOtpBtn.style.display = "none";
		resetState.timerInterval = setInterval(() => {
			seconds -= 1;
			if (resendSeconds) resendSeconds.textContent = seconds;
			if (seconds <= 0) {
				clearInterval(resetState.timerInterval);
				resetState.timerInterval = null;
				if (forgotResendCountdown) forgotResendCountdown.style.display = "none";
				if (resendOtpBtn) resendOtpBtn.style.display = "inline";
			}
		}, 1e3);
	}
	if (forgotPasswordBtn && forgotPasswordModal) forgotPasswordBtn.addEventListener("click", () => {
		forgotPasswordModal.classList.add("active");
		const activeRoleTab = document.querySelector(".role-tab-btn.active");
		const initialRole = activeRoleTab ? activeRoleTab.dataset.role || "student" : "student";
		if (forgotRoleSelect) {
			forgotRoleSelect.value = initialRole;
			updateForgotRoleUI(initialRole);
		}
		setForgotStep(1);
	});
	if (forgotRoleSelect) forgotRoleSelect.addEventListener("change", (e) => {
		updateForgotRoleUI(e.target.value);
	});
	if (autoDetectEmailBtn) autoDetectEmailBtn.addEventListener("click", () => {
		const role = forgotRoleSelect ? forgotRoleSelect.value : "student";
		const idVal = forgotUserIdentifier ? forgotUserIdentifier.value.trim() : "";
		if (!idVal) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Please enter your ID or Username first to auto-detect registered email.";
			}
			return;
		}
		const acc = findAccountForReset(role, idVal);
		if (acc && acc.defaultEmail && forgotUserEmail) {
			forgotUserEmail.value = acc.defaultEmail;
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-success";
				forgotModalAlert.textContent = `Found registered email for ${acc.name} (${acc.id}).`;
			}
		} else if (forgotModalAlert) {
			forgotModalAlert.className = "alert alert-danger";
			forgotModalAlert.textContent = `No account found for "${idVal}". Check your roll number or username.`;
		}
	});
	if (usePersonalEmailChip) usePersonalEmailChip.addEventListener("click", (e) => {
		const targetEmail = e.currentTarget.dataset.email || "ankitsinghbhandari234@gmail.com";
		if (forgotUserEmail) {
			forgotUserEmail.value = targetEmail;
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-info";
				forgotModalAlert.textContent = `Selected real email: ${targetEmail}`;
			}
		}
	});
	if (forgotStep1Form) forgotStep1Form.addEventListener("submit", (e) => {
		e.preventDefault();
		const role = forgotRoleSelect ? forgotRoleSelect.value : "student";
		const identifier = (forgotUserIdentifier ? forgotUserIdentifier.value : "").trim();
		const email = (forgotUserEmail ? forgotUserEmail.value : "").trim().toLowerCase();
		if (!identifier || !email) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Please provide both your Account ID and Email Address.";
			}
			return;
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Please enter a valid email address format (e.g. name@domain.com).";
			}
			return;
		}
		const acc = findAccountForReset(role, identifier);
		if (!acc) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = `No ${role} account found matching "${identifier}". Please verify your credentials.`;
			}
			return;
		}
		const generatedOtp = Math.floor(1e5 + Math.random() * 9e5).toString();
		const now = Date.now();
		resetState = {
			role,
			identifier: acc.id,
			email,
			targetUser: acc.user,
			accountName: acc.name,
			otp: generatedOtp,
			expiresAt: now + 6e5,
			timerInterval: null
		};
		if (forgotTargetEmailDisplay) forgotTargetEmailDisplay.textContent = email;
		if (dispatchTimestamp) dispatchTimestamp.textContent = (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit"
		});
		if (forgotLiveOtpCode) forgotLiveOtpCode.textContent = generatedOtp;
		startResendCountdown();
		setForgotStep(2);
		showToast(`Verification code dispatched to ${email}!`, "success");
	});
	if (copyOtpBtn) copyOtpBtn.addEventListener("click", () => {
		if (!resetState.otp) return;
		navigator.clipboard.writeText(resetState.otp).then(() => {
			showToast("OTP copied to clipboard!", "info");
		}).catch(() => {
			showToast(`OTP Code: ${resetState.otp}`, "info");
		});
	});
	if (autoFillOtpBtn) autoFillOtpBtn.addEventListener("click", () => {
		if (forgotOtpInput && resetState.otp) {
			forgotOtpInput.value = resetState.otp;
			forgotOtpInput.focus();
			showToast("Code auto-filled into verification box.", "info");
		}
	});
	if (resendOtpBtn) resendOtpBtn.addEventListener("click", () => {
		const newOtp = Math.floor(1e5 + Math.random() * 9e5).toString();
		resetState.otp = newOtp;
		resetState.expiresAt = Date.now() + 6e5;
		if (forgotLiveOtpCode) forgotLiveOtpCode.textContent = newOtp;
		if (dispatchTimestamp) dispatchTimestamp.textContent = (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
			hour: "2-digit",
			minute: "2-digit"
		});
		startResendCountdown();
		showToast(`New verification code sent to ${resetState.email}!`, "info");
	});
	if (backToStep1Btn) backToStep1Btn.addEventListener("click", () => {
		if (resetState.timerInterval) clearInterval(resetState.timerInterval);
		setForgotStep(1);
	});
	if (forgotStep2Form) forgotStep2Form.addEventListener("submit", (e) => {
		e.preventDefault();
		const enteredCode = (forgotOtpInput ? forgotOtpInput.value : "").trim();
		if (!enteredCode) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Please enter the 6-digit verification code.";
			}
			return;
		}
		if (Date.now() > resetState.expiresAt) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "The verification code has expired. Please click \"Resend Code\".";
			}
			return;
		}
		if (enteredCode !== resetState.otp) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Invalid verification code. Please check your email or copy from the notification box.";
			}
			return;
		}
		if (resetState.timerInterval) clearInterval(resetState.timerInterval);
		if (verifiedIdentityDisplay) verifiedIdentityDisplay.textContent = `${resetState.accountName} (${resetState.identifier})`;
		if (verifiedEmailDisplay) verifiedEmailDisplay.textContent = resetState.email;
		setForgotStep(3);
		showToast("Email verified successfully! You may now set your new password.", "success");
	});
	if (forgotStep3Form) forgotStep3Form.addEventListener("submit", (e) => {
		e.preventDefault();
		const newPassword = (forgotNewPassword ? forgotNewPassword.value : "").trim();
		const confirmPassword = (forgotConfirmPassword ? forgotConfirmPassword.value : "").trim();
		if (!newPassword || !confirmPassword) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Please enter and confirm your new password.";
			}
			return;
		}
		if (newPassword !== confirmPassword) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "New passwords do not match. Please verify and re-enter.";
			}
			return;
		}
		if (newPassword.length < 4) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Password must be at least 4 characters long.";
			}
			return;
		}
		if (!resetState.targetUser) {
			if (forgotModalAlert) {
				forgotModalAlert.className = "alert alert-danger";
				forgotModalAlert.textContent = "Session lost. Please restart password recovery.";
			}
			return;
		}
		resetState.targetUser.password = newPassword;
		if (resetState.email) {
			resetState.targetUser.email = resetState.email;
			resetState.targetUser.verifiedRealEmail = resetState.email;
		}
		saveStorage();
		if (forgotPasswordModal) forgotPasswordModal.classList.remove("active");
		showToast(`Password updated successfully! Please sign in with your new password.`, "success");
		switchLoginRole(resetState.role);
		const idInput = document.getElementById("loginIdentifier");
		const passInput = document.getElementById("loginPassword");
		if (idInput) idInput.value = resetState.role === "student" ? resetState.identifier : resetState.targetUser.username || resetState.identifier;
		if (passInput) passInput.value = newPassword;
		resetState = {
			role: "student",
			identifier: "",
			email: "",
			targetUser: null,
			otp: "",
			expiresAt: 0,
			timerInterval: null
		};
	});
	if (closeForgotModalBtn && forgotPasswordModal) closeForgotModalBtn.addEventListener("click", () => {
		if (resetState.timerInterval) clearInterval(resetState.timerInterval);
		forgotPasswordModal.classList.remove("active");
	});
	if (cancelForgotModalBtn && forgotPasswordModal) cancelForgotModalBtn.addEventListener("click", () => {
		if (resetState.timerInterval) clearInterval(resetState.timerInterval);
		forgotPasswordModal.classList.remove("active");
	});
	if (cancelStep3ModalBtn && forgotPasswordModal) cancelStep3ModalBtn.addEventListener("click", () => {
		if (resetState.timerInterval) clearInterval(resetState.timerInterval);
		forgotPasswordModal.classList.remove("active");
	});
	if (toggleDemoCredsListBtn && demoCredsCheatList) toggleDemoCredsListBtn.addEventListener("click", () => {
		const isHidden = demoCredsCheatList.style.display === "none" || !demoCredsCheatList.style.display;
		demoCredsCheatList.style.display = isHidden ? "block" : "none";
		toggleDemoCredsListBtn.textContent = isHidden ? "Hide List" : "Show List";
	});
	const fastStudentLoginBtn = document.getElementById("fastStudentLoginBtn");
	if (fastStudentLoginBtn) fastStudentLoginBtn.addEventListener("click", () => {
		const select = document.getElementById("demoStudentSelect");
		fastLogin("student", (select ? select.value : "") || "202601");
	});
	const mobileAppModal = document.getElementById("mobileAppModal");
	const mobileAppModalBtn = document.getElementById("mobileAppModalBtn");
	const closeMobileAppModal = document.getElementById("closeMobileAppModal");
	const closeMobileAppModalFooterBtn = document.getElementById("closeMobileAppModalFooterBtn");
	if (mobileAppModalBtn && mobileAppModal) mobileAppModalBtn.addEventListener("click", () => {
		mobileAppModal.style.display = "flex";
	});
	if (closeMobileAppModal && mobileAppModal) closeMobileAppModal.addEventListener("click", () => {
		mobileAppModal.style.display = "none";
	});
	if (closeMobileAppModalFooterBtn && mobileAppModal) closeMobileAppModalFooterBtn.addEventListener("click", () => {
		mobileAppModal.style.display = "none";
	});
	if (mobileAppModal) {
		mobileAppModal.addEventListener("click", (e) => {
			if (e.target === mobileAppModal) mobileAppModal.style.display = "none";
		});
		const appTabBtns = mobileAppModal.querySelectorAll(".app-center-tab-btn");
		appTabBtns.forEach((btn) => {
			btn.addEventListener("click", () => {
				const targetId = btn.getAttribute("data-tab");
				appTabBtns.forEach((b) => b.classList.remove("active"));
				mobileAppModal.querySelectorAll(".app-center-tab-pane").forEach((pane) => {
					pane.classList.remove("active");
				});
				btn.classList.add("active");
				const targetPane = document.getElementById(targetId);
				if (targetPane) targetPane.classList.add("active");
			});
		});
		const appCenterInstallBtn = document.getElementById("appCenterInstallBtn");
		if (appCenterInstallBtn) appCenterInstallBtn.addEventListener("click", () => {
			if (window.deferredPwaPrompt) {
				window.deferredPwaPrompt.prompt();
				window.deferredPwaPrompt.userChoice.then((choiceResult) => {
					if (choiceResult.outcome === "accepted") showToast("Hostel Pass App installed successfully!", "success");
					window.deferredPwaPrompt = null;
				});
			} else if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
				const pwaIosModal = document.getElementById("pwaIosModal");
				if (pwaIosModal) pwaIosModal.style.display = "flex";
			} else showToast("To install: Tap the browser menu (⋮) and select \"Install app\" or \"Add to Home screen\"", "info");
		});
	}
	const bannerInstallAppBtn = document.getElementById("bannerInstallAppBtn");
	const bannerOpenAndroidBtn = document.getElementById("bannerOpenAndroidBtn");
	if (bannerInstallAppBtn) bannerInstallAppBtn.addEventListener("click", () => {
		if (window.deferredPwaPrompt) {
			window.deferredPwaPrompt.prompt();
			window.deferredPwaPrompt.userChoice.then((choiceResult) => {
				if (choiceResult.outcome === "accepted") showToast("Hostel Pass App installed successfully!", "success");
				window.deferredPwaPrompt = null;
			});
		} else if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
			const pwaIosModal = document.getElementById("pwaIosModal");
			if (pwaIosModal) pwaIosModal.style.display = "flex";
		} else if (mobileAppModal) {
			mobileAppModal.style.display = "flex";
			const pwaTabBtn = mobileAppModal.querySelector(".app-center-tab-btn[data-tab=\"pwa-tab\"]");
			if (pwaTabBtn) pwaTabBtn.click();
		}
	});
	if (bannerOpenAndroidBtn && mobileAppModal) bannerOpenAndroidBtn.addEventListener("click", () => {
		mobileAppModal.style.display = "flex";
		const downloadTabBtn = mobileAppModal.querySelector(".app-center-tab-btn[data-tab=\"download-tab\"]");
		if (downloadTabBtn) downloadTabBtn.click();
	});
	const rejectPassModal = document.getElementById("rejectPassModal");
	const rejectPassForm = document.getElementById("rejectPassForm");
	const closeRejectModalBtn = document.getElementById("closeRejectModalBtn");
	const cancelRejectModalBtn = document.getElementById("cancelRejectModalBtn");
	const rejectReasonChipsContainer = document.getElementById("rejectReasonChipsContainer");
	if (rejectReasonChipsContainer) rejectReasonChipsContainer.addEventListener("click", (e) => {
		const chip = e.target.closest(".reason-chip");
		if (chip && chip.dataset.reason) {
			const textEl = document.getElementById("rejectReasonText");
			if (textEl) {
				textEl.value = chip.dataset.reason;
				textEl.focus();
			}
		}
	});
	if (closeRejectModalBtn && rejectPassModal) closeRejectModalBtn.addEventListener("click", () => {
		rejectPassModal.classList.remove("active");
	});
	if (cancelRejectModalBtn && rejectPassModal) cancelRejectModalBtn.addEventListener("click", () => {
		rejectPassModal.classList.remove("active");
	});
	if (rejectPassForm) rejectPassForm.addEventListener("submit", (e) => {
		e.preventDefault();
		const studentId = document.getElementById("rejectStudentId")?.value;
		const passId = document.getElementById("rejectPassId")?.value;
		const reason = document.getElementById("rejectReasonText")?.value?.trim();
		const student = appData.students.find((s) => String(s.id).trim() === String(studentId).trim());
		if (!student) return;
		const pass = (student.gatePasses || []).find((p) => String(p.id).trim() === String(passId).trim());
		if (!pass) return;
		pass.status = "Rejected";
		pass.reviewedAt = (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
			dateStyle: "medium",
			timeStyle: "short"
		});
		pass.reviewedBy = appData.admin?.name || "Dr. R. K. Singhal (Chief Warden)";
		pass.remarks = reason || "Disapproved per hostel curfew and disciplinary regulations.";
		saveData();
		if (rejectPassModal) rejectPassModal.classList.remove("active");
		showToast(`Outpass ${passId} for ${student.name} was Rejected.`, "danger");
		renderCurrentView();
	});
	const editPassStatusModal = document.getElementById("editPassStatusModal");
	const editPassStatusForm = document.getElementById("editPassStatusForm");
	const closeEditStatusModalBtn = document.getElementById("closeEditStatusModalBtn");
	const cancelEditStatusModalBtn = document.getElementById("cancelEditStatusModalBtn");
	if (closeEditStatusModalBtn && editPassStatusModal) closeEditStatusModalBtn.addEventListener("click", () => {
		editPassStatusModal.classList.remove("active");
	});
	if (cancelEditStatusModalBtn && editPassStatusModal) cancelEditStatusModalBtn.addEventListener("click", () => {
		editPassStatusModal.classList.remove("active");
	});
	if (editPassStatusForm) editPassStatusForm.addEventListener("submit", (e) => {
		e.preventDefault();
		const studentId = document.getElementById("editStatusStudentId")?.value;
		const passId = document.getElementById("editStatusPassId")?.value;
		const newStatus = document.getElementById("editStatusSelect")?.value;
		const remarks = document.getElementById("editStatusRemarks")?.value?.trim();
		const student = appData.students.find((s) => String(s.id).trim() === String(studentId).trim());
		if (!student) return;
		const pass = (student.gatePasses || []).find((p) => String(p.id).trim() === String(passId).trim());
		if (!pass) return;
		pass.status = newStatus;
		pass.reviewedAt = (/* @__PURE__ */ new Date()).toLocaleString("en-US", {
			dateStyle: "medium",
			timeStyle: "short"
		});
		pass.reviewedBy = appData.admin?.name || "Dr. R. K. Singhal (Chief Warden)";
		if (remarks) pass.remarks = remarks;
		saveData();
		if (editPassStatusModal) editPassStatusModal.classList.remove("active");
		showToast(`Outpass ${passId} status updated to ${newStatus}.`, "info");
		renderCurrentView();
	});
	window.addEventListener("storage", (e) => {
		if (e.key === STORAGE_KEYS.DATA && e.newValue) try {
			appData = JSON.parse(e.newValue);
			renderCurrentView();
		} catch (err) {
			console.warn("Real-time sync parse error:", err);
		}
	});
	renderCurrentView();
});
window.copySnippetCode = function(button) {
	try {
		const box = button.closest(".code-snippet-box");
		const codeEl = box ? box.querySelector("code") : null;
		const textToCopy = codeEl ? codeEl.innerText : "";
		if (textToCopy && navigator.clipboard) navigator.clipboard.writeText(textToCopy).then(() => {
			const originalText = button.textContent;
			button.textContent = "Copied! ✓";
			button.style.background = "#059669";
			button.style.color = "#ffffff";
			setTimeout(() => {
				button.textContent = originalText;
				button.style.background = "";
				button.style.color = "";
			}, 2e3);
		});
	} catch (err) {
		console.error("Copy snippet error:", err);
	}
};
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
