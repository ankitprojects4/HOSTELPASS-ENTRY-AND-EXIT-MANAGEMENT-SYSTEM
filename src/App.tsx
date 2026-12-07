/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function StudentDashboardBanner() {
  return (
    <div id="studentDashboardHeaderBanner" className="dashboard-header-banner">
      <div className="banner-content">
        <div className="banner-eyebrow">
          <span className="banner-eyebrow-dot"></span>
          <span>B.Tech Project • Smart Campus Gate Automation</span>
        </div>
        <h1 className="banner-main-title">SMART HOSTEL GATE PASS</h1>
        <div className="banner-sub-title">Management System</div>

        <div className="banner-modules-row">
          <span className="banner-module-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            Gate Pass
          </span>
          <span className="banner-module-divider">|</span>
          <span className="banner-module-pill">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
            Penalty
          </span>
          <span className="banner-module-divider">|</span>
          <span className="banner-module-pill accent">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            Payment
          </span>
        </div>

        <div className="banner-tagline">
          <span>Digital Gate Pass</span>
          <span className="banner-tagline-bullet">•</span>
          <span>Penalty Tracking</span>
          <span className="banner-tagline-bullet">•</span>
          <span>Easy &amp; Secure</span>
        </div>
      </div>

      <div className="banner-crest-wrap" aria-hidden="true">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="container">
      <StudentDashboardBanner />
    </div>
  );
}
