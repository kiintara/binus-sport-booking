/**
 * db.js — localStorage-based data layer
 * All persistent data lives here. Each function is a small, focused operation.
 */

const DB = (() => {
  const KEYS = {
    USERS: 'bsb_users',
    FACILITIES: 'bsb_facilities',
    SCHEDULES: 'bsb_schedules',
    BOOKINGS: 'bsb_bookings',
    SESSION: 'bsb_session',
  };

  // ── helpers ──────────────────────────────────────────────────────────────
  const get = (key) => JSON.parse(localStorage.getItem(key) || '[]');
  const getObj = (key) => JSON.parse(localStorage.getItem(key) || 'null');
  const set = (key, val) => localStorage.setItem(key, JSON.stringify(val));
  const uid = () => '_' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);

  // ── seed ─────────────────────────────────────────────────────────────────
  function seed() {
    // Admin account (seeded once)
    if (!localStorage.getItem('bsb_seeded')) {
      const users = [
        {
          id: uid(),
          nim: 'ADMIN001',
          name: 'Admin BINUS',
          email: 'admin@binus.ac.id',
          password: btoa('Admin@123'),
          userType: 'administrator',
          accountStatus: 'active',
          createdAt: new Date().toISOString(),
        },
        {
          id: uid(),
          nim: '2502012345',
          name: 'Tara Mahasiswa',
          email: 'tara@student.binus.ac.id',
          password: btoa('User@123'),
          userType: 'mahasiswa',
          accountStatus: 'active',
          createdAt: new Date().toISOString(),
        },
        {
          id: uid(),
          nim: 'L3456',
          name: 'Budi Dosen',
          email: 'budi@binus.ac.id',
          password: btoa('User@123'),
          userType: 'dosen',
          accountStatus: 'active',
          createdAt: new Date().toISOString(),
        },
      ];
      set(KEYS.USERS, users);

      const facilities = [
        { id: 'F001', name: 'Basketball Court', type: 'Basketball', status: 'active', description: 'Full-size indoor basketball court with professional flooring and backboards.', image: 'basketball' },
        { id: 'F002', name: 'Futsal Court', type: 'Futsal', status: 'active', description: 'Indoor futsal court with artificial turf and standard goal posts.', image: 'futsal' },
        { id: 'F003', name: 'Volleyball Court', type: 'Volleyball', status: 'active', description: 'Indoor volleyball court with adjustable net and proper court markings.', image: 'volleyball' },
        { id: 'F004', name: 'Badminton Court', type: 'Badminton', status: 'active', description: 'Four badminton courts with standard net setup and court markings.', image: 'badminton' },
      ];
      set(KEYS.FACILITIES, facilities);

      // Default operating schedule: every day 06:00–19:00
      const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
      const schedules = [];
      facilities.forEach(f => {
        days.forEach(day => {
          schedules.push({
            id: uid(),
            facilityId: f.id,
            dayOfWeek: day,
            openingTime: '06:00',
            closingTime: '19:00',
            isOpen: true,
          });
        });
      });
      set(KEYS.SCHEDULES, schedules);
      set(KEYS.BOOKINGS, []);
      localStorage.setItem('bsb_seeded', '1');
    }
  }

  // ── session ───────────────────────────────────────────────────────────────
  const session = {
    get: () => getObj(KEYS.SESSION),
    set: (user) => set(KEYS.SESSION, user),
    clear: () => localStorage.removeItem(KEYS.SESSION),
  };

  // ── users ─────────────────────────────────────────────────────────────────
  const users = {
    all: () => get(KEYS.USERS),
    byId: (id) => get(KEYS.USERS).find(u => u.id === id) || null,
    byNim: (nim) => get(KEYS.USERS).find(u => u.nim === nim) || null,
    byEmail: (email) => get(KEYS.USERS).find(u => u.email === email) || null,
    add: (user) => {
      const all = get(KEYS.USERS);
      user.id = uid();
      user.createdAt = new Date().toISOString();
      all.push(user);
      set(KEYS.USERS, all);
      return user;
    },
    update: (id, changes) => {
      const all = get(KEYS.USERS).map(u => u.id === id ? { ...u, ...changes } : u);
      set(KEYS.USERS, all);
    },
    delete: (id) => set(KEYS.USERS, get(KEYS.USERS).filter(u => u.id !== id)),
    authenticate: (nim, password) => {
      const u = get(KEYS.USERS).find(u => u.nim === nim && u.password === btoa(password) && u.accountStatus === 'active');
      return u || null;
    },
  };

  // ── facilities ────────────────────────────────────────────────────────────
  const facilities = {
    all: () => get(KEYS.FACILITIES),
    active: () => get(KEYS.FACILITIES).filter(f => f.status === 'active'),
    byId: (id) => get(KEYS.FACILITIES).find(f => f.id === id) || null,
    add: (f) => {
      const all = get(KEYS.FACILITIES);
      f.id = 'F' + (all.length + 1).toString().padStart(3, '0');
      all.push(f);
      set(KEYS.FACILITIES, all);
      return f;
    },
    update: (id, changes) => {
      const all = get(KEYS.FACILITIES).map(f => f.id === id ? { ...f, ...changes } : f);
      set(KEYS.FACILITIES, all);
    },
  };

  // ── schedules ─────────────────────────────────────────────────────────────
  const schedules = {
    all: () => get(KEYS.SCHEDULES),
    forFacility: (facilityId) => get(KEYS.SCHEDULES).filter(s => s.facilityId === facilityId),
    forFacilityDay: (facilityId, dayOfWeek) =>
      get(KEYS.SCHEDULES).find(s => s.facilityId === facilityId && s.dayOfWeek === dayOfWeek) || null,
    update: (id, changes) => {
      const all = get(KEYS.SCHEDULES).map(s => s.id === id ? { ...s, ...changes } : s);
      set(KEYS.SCHEDULES, all);
    },
    // Returns array of hour strings like ["06:00","07:00",...] that are within operating hours
    getSlots: (facilityId, dateStr) => {
      const day = new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' });
      const sched = get(KEYS.SCHEDULES).find(s => s.facilityId === facilityId && s.dayOfWeek === day);
      if (!sched || !sched.isOpen) return [];
      const slots = [];
      const open = parseInt(sched.openingTime.split(':')[0]);
      const close = parseInt(sched.closingTime.split(':')[0]);
      for (let h = open; h < close; h++) {
        slots.push(h.toString().padStart(2, '0') + ':00');
      }
      return slots;
    },
  };

  // ── bookings ──────────────────────────────────────────────────────────────
  const bookings = {
    all: () => get(KEYS.BOOKINGS),
    byId: (id) => get(KEYS.BOOKINGS).find(b => b.id === id) || null,
    byUser: (userId) => get(KEYS.BOOKINGS).filter(b => b.userId === userId),
    // Check if a slot is taken
    isSlotTaken: (facilityId, dateStr, startTime) =>
      get(KEYS.BOOKINGS).some(b =>
        b.facilityId === facilityId &&
        b.bookingDate === dateStr &&
        b.startTime === startTime &&
        b.bookingStatus === 'confirmed'
      ),
    // Check if user already has a booking at that date+time
    userHasConflict: (userId, dateStr, startTime) =>
      get(KEYS.BOOKINGS).some(b =>
        b.userId === userId &&
        b.bookingDate === dateStr &&
        b.startTime === startTime &&
        b.bookingStatus === 'confirmed'
      ),
    add: (booking) => {
      const all = get(KEYS.BOOKINGS);
      booking.id = 'B' + String(all.length + 1).padStart(4, '0');
      booking.createdAt = new Date().toISOString();
      booking.cancelledAt = null;
      all.push(booking);
      set(KEYS.BOOKINGS, all);
      return booking;
    },
    update: (id, changes) => {
      const all = get(KEYS.BOOKINGS).map(b => b.id === id ? { ...b, ...changes } : b);
      set(KEYS.BOOKINGS, all);
    },
    cancel: (id) => {
      const all = get(KEYS.BOOKINGS).map(b =>
        b.id === id ? { ...b, bookingStatus: 'cancelled', cancelledAt: new Date().toISOString() } : b
      );
      set(KEYS.BOOKINGS, all);
    },
    // For reports
    forDate: (dateStr) => get(KEYS.BOOKINGS).filter(b => b.bookingDate === dateStr),
    forMonth: (year, month) => get(KEYS.BOOKINGS).filter(b => {
      const d = new Date(b.bookingDate);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    }),
  };

  return { seed, session, users, facilities, schedules, bookings, uid };
})();
