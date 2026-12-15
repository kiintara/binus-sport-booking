/**
 * auth.js — authentication helpers and route guards
 */

const Auth = (() => {
  // NIM validation rules per userType
  const NIM_RULES = {
    mahasiswa: { pattern: /^\d{10}$/, hint: '10-digit number (e.g. 2502012345)' },
    dosen:     { pattern: /^[A-Za-z]\d{4}$/, hint: 'Letter + 4 digits (e.g. L3456)' },
    staf:      { pattern: /^[A-Za-z]\d{4}$/, hint: 'Letter + 4 digits (e.g. S1234)' },
  };

  function validateNim(nim, userType) {
    const rule = NIM_RULES[userType];
    if (!rule) return false;
    return rule.pattern.test(nim);
  }

  function nimHint(userType) {
    return NIM_RULES[userType]?.hint || '';
  }

  function login(nim, password) {
    const user = DB.users.authenticate(nim, password);
    if (!user) return { ok: false, message: 'Invalid NIM/ID or password, or account is inactive.' };
    DB.session.set(user);
    return { ok: true, user };
  }

  function logout() {
    DB.session.clear();
    window.location.href = getRootPath() + 'index.html';
  }

  function currentUser() {
    return DB.session.get();
  }

  function isLoggedIn() {
    return !!DB.session.get();
  }

  function isAdmin() {
    const u = DB.session.get();
    return u && u.userType === 'administrator';
  }

  // Redirect to login if not authenticated
  function requireAuth() {
    if (!isLoggedIn()) {
      window.location.href = getRootPath() + 'pages/login.html';
      return false;
    }
    return true;
  }

  // Redirect to login if not admin
  function requireAdmin() {
    if (!isLoggedIn()) {
      window.location.href = getRootPath() + 'pages/login.html';
      return false;
    }
    if (!isAdmin()) {
      window.location.href = getRootPath() + 'pages/user/dashboard.html';
      return false;
    }
    return true;
  }

  // Redirect logged-in users away from login/register pages
  function redirectIfLoggedIn() {
    if (isLoggedIn()) {
      if (isAdmin()) {
        window.location.href = getRootPath() + 'pages/admin/dashboard.html';
      } else {
        window.location.href = getRootPath() + 'pages/user/dashboard.html';
      }
    }
  }

  // Figure out root path relative to current page
  function getRootPath() {
    const path = window.location.pathname.replace(/\\/g, '/');
    if (path.includes('/pages/admin/') || path.includes('/pages/user/')) return '../../';
    if (path.includes('/pages/')) return '../';
    return '';
  }

  function register(data) {
    // Check NIM uniqueness
    if (DB.users.byNim(data.nim)) return { ok: false, message: 'This NIM/ID is already registered.' };
    // Check email uniqueness
    if (DB.users.byEmail(data.email)) return { ok: false, message: 'This email is already registered.' };
    // Validate NIM format
    if (!validateNim(data.nim, data.userType)) {
      return { ok: false, message: 'Invalid NIM/ID format. ' + nimHint(data.userType) };
    }
    const user = DB.users.add({
      nim: data.nim,
      name: data.name,
      email: data.email,
      password: btoa(data.password),
      userType: data.userType,
      accountStatus: 'active',
    });
    return { ok: true, user };
  }

  return { login, logout, currentUser, isLoggedIn, isAdmin, requireAuth, requireAdmin, redirectIfLoggedIn, register, validateNim, nimHint, getRootPath };
})();
