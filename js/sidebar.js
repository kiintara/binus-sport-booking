/**
 * sidebar.js — Renders the sidebar and topbar for every dashboard page.
 * Call: Sidebar.init({ page: 'dashboard', role: 'user' })
 */

const Sidebar = (() => {

  const userNav = [
    { id: 'dashboard',    icon: '🏠', label: 'Dashboard',         href: 'dashboard.html' },
    { id: 'facilities',   icon: '🏟️', label: 'Facilities',        href: 'facilities.html' },
    { id: 'booking',      icon: '📅', label: 'Book a Court',       href: 'booking.html' },
    { id: 'reservations', icon: '🎫', label: 'My Reservations',    href: 'my-reservations.html' },
    { id: 'history',      icon: '📜', label: 'Reservation History',href: 'history.html' },
    { id: 'profile',      icon: '👤', label: 'Profile',            href: 'profile.html' },
  ];

  const adminNav = [
    { id: 'dashboard',    icon: '📊', label: 'Dashboard',          href: 'dashboard.html' },
    { id: 'facilities',   icon: '🏟️', label: 'Facilities',         href: 'facilities.html' },
    { id: 'schedules',    icon: '🕐', label: 'Schedule Management',href: 'schedules.html' },
    { id: 'reservations', icon: '🎫', label: 'Reservations',       href: 'reservations.html' },
    { id: 'users',        icon: '👥', label: 'User Management',    href: 'users.html' },
    { id: 'reports',      icon: '📈', label: 'Reports',            href: 'reports.html' },
  ];

  function init({ page, title, subtitle }) {
    const user = Auth.currentUser();
    if (!user) { Auth.requireAuth(); return; }

    const isAdmin = user.userType === 'administrator';
    const nav = isAdmin ? adminNav : userNav;

    // Build sidebar HTML
    const navItems = nav.map(item => `
      <div class="nav-item ${item.id === page ? 'active' : ''}">
        <a href="${item.href}">
          <span class="nav-icon">${item.icon}</span>
          ${item.label}
        </a>
      </div>
    `).join('');

    const sidebarHTML = `
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-logo">
          <div class="logo-mark">
            <div class="logo-icon">🏟️</div>
            <div>
              <div>BINUS Sport</div>
              <div class="logo-sub">@Malang Facility Booking</div>
            </div>
          </div>
        </div>
        <div class="sidebar-user">
          <div class="sidebar-user-info">
            <div class="avatar">${user.name.charAt(0).toUpperCase()}</div>
            <div>
              <div class="sidebar-user-name">${user.name}</div>
              <div class="sidebar-user-type">${user.userType} · ${user.nim}</div>
            </div>
          </div>
        </div>
        <nav class="sidebar-nav">
          <div class="nav-section">${isAdmin ? 'Administration' : 'Menu'}</div>
          ${navItems}
        </nav>
        <div class="sidebar-footer">
          <button class="btn btn-outline btn-block btn-sm" onclick="Auth.logout()" style="color:rgba(255,255,255,.7);border-color:rgba(255,255,255,.2)">
            🚪 Sign Out
          </button>
        </div>
      </aside>
      <div class="sidebar-overlay" id="sidebarOverlay"></div>
    `;

    // Topbar
    const topbarHTML = `
      <header class="topbar">
        <div style="display:flex;align-items:center;gap:1rem">
          <button class="mobile-menu-btn" id="mobileMenuBtn">☰</button>
          <div class="topbar-title">
            <h2>${title || ''}</h2>
            ${subtitle ? `<p>${subtitle}</p>` : ''}
          </div>
        </div>
        <div class="topbar-actions">
          <div style="font-size:.82rem;color:var(--gray400)">Hi, <strong style="color:var(--charcoal)">${user.name.split(' ')[0]}</strong></div>
          <div class="avatar" style="width:32px;height:32px;font-size:.8rem">${user.name.charAt(0).toUpperCase()}</div>
        </div>
      </header>
    `;

    // Inject into DOM
    const layout = document.getElementById('appLayout');
    if (!layout) return;
    layout.insertAdjacentHTML('afterbegin', sidebarHTML);
    const mc = layout.querySelector('.main-content');
    if (mc) mc.insertAdjacentHTML('afterbegin', topbarHTML);

    // Mobile toggle
    const btn = document.getElementById('mobileMenuBtn');
    const sb  = document.getElementById('sidebar');
    const ov  = document.getElementById('sidebarOverlay');
    if (btn && sb && ov) {
      btn.addEventListener('click', () => { sb.classList.toggle('open'); ov.classList.toggle('show'); });
      ov.addEventListener('click', () => { sb.classList.remove('open'); ov.classList.remove('show'); });
    }
  }

  return { init };
})();
