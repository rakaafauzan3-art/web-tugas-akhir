tailwind.config = { theme: { extend: { fontFamily: { sans: ['"Plus Jakarta Sans"', 'sans-serif'] }, colors: { primary: '#f97316', ink: '#0f172a' } } } };
(() => {
  const l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(l);
  const st = document.createElement('style');
  st.textContent = '@keyframes tin{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}@keyframes fd{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes sk{0%,100%{opacity:1}50%{opacity:.45}}.toast{animation:tin .3s ease}.fade{animation:fd .3s ease}.sk{animation:sk 1.2s infinite;background:#e2e8f0;border-radius:.75rem}summary::-webkit-details-marker{display:none}';
  document.head.appendChild(st);
})();

const sleep = () => new Promise(r => setTimeout(r, 300 + Math.random() * 300));
const g = k => JSON.parse(localStorage.getItem('mk2_' + k) || '[]');
const put = (k, v) => { try { localStorage.setItem('mk2_' + k, JSON.stringify(v)); return true; } catch (e) { MK.toast('Penyimpanan penuh. Gunakan foto lebih kecil.', 'error'); return false; } };
const net = async f => { await sleep(); return f(); };

(function seed() {
  if (localStorage.getItem('mk2_init')) return;
  const h = n => new Date(Date.now() - 36e5 * n).toISOString();
  put('users', [
    { id: 1, name: 'Budi Santoso', email: 'owner@manajerkost.com', phone: '081234567890', role: 'owner', password: 'password', favs: [] },
    { id: 2, name: 'Siti Aminah', email: 'user@manajerkost.com', phone: '089876543210', role: 'user', password: 'password', favs: [] }
  ]);
  const base = { user_id: 1, contact_phone: '081234567890', images: [], is_available: true, created_at: h(48) };
  put('kosts', [
    { ...base, id: 1, name: 'Kost Griya Melati', slug: 'kost-griya-melati', type: 'putri', price: 1500000, location: 'Tembalang, Semarang', address: 'Jl. Banjarsari Selatan No. 18, Tembalang, Semarang', description: 'Kamar luas 4x4m, WiFi 100 Mbps, kamar mandi dalam dengan water heater, parkir motor luas dan aman.', facilities: ['ac', 'wifi', 'km', 'kasur', 'motor', 'cctv'], total_rooms: 12, occupied_rooms: 8, announcement: 'Mohon menjaga kebersihan dapur bersama.' },
    { ...base, id: 2, name: 'Kost Putra Harmoni', slug: 'kost-putra-harmoni', type: 'putra', price: 1100000, location: 'Sekaran, Semarang', address: 'Jl. Taman Siswa No. 45, Sekaran, Semarang', description: 'Dekat kampus dan pusat kuliner. Termasuk listrik, springbed, lemari, meja belajar, akses 24 jam.', facilities: ['wifi', 'kasur', 'motor', 'dapur'], total_rooms: 10, occupied_rooms: 6, announcement: 'Pembayaran sewa maksimal tanggal 5.' },
    { ...base, id: 3, name: 'Kost Eksekutif Anggrek', slug: 'kost-eksekutif-anggrek', type: 'campur', price: 2200000, location: 'Banyumanik, Semarang', address: 'Jl. Setiabudi No. 102, Banyumanik, Semarang', description: 'Full furnished, Smart TV, AC, dapur bersama lengkap, dan layanan laundry.', facilities: ['ac', 'wifi', 'km', 'kasur', 'mobil', 'motor', 'dapur', 'cctv'], total_rooms: 8, occupied_rooms: 8, announcement: '' }
  ]);
  put('requests', [{ id: 1, kost_id: 1, user_id: 2, status: 'pending', created_at: h(2) }]);
  put('reports', [{ id: 1, kost_id: 1, user_id: 2, title: 'WiFi Lantai 2 Lambat', description: 'Koneksi WiFi di lantai 2 sering putus sejak kemarin.', status: 'pending', created_at: h(5) }]);
  put('reviews', [{ id: 1, kost_id: 1, user_id: 2, rating: 5, comment: 'Bersih, aman, dan pemiliknya ramah.', created_at: h(30) }]);
  localStorage.setItem('mk2_init', '1');
})();

const publicUser = u => { const { password, ...r } = u; return r; };
const enrich = k => {
  const rs = g('reviews').filter(x => x.kost_id === k.id);
  return { ...k, rating: rs.length ? rs.reduce((a, b) => a + b.rating, 0) / rs.length : 0, reviews: rs.length, full: k.occupied_rooms >= k.total_rooms || !k.is_available };
};

const MK = {
  FAC: { ac: ['❄️', 'AC'], wifi: ['📶', 'WiFi'], km: ['🚿', 'Kamar Mandi Dalam'], kasur: ['🛏️', 'Kasur'], motor: ['🏍️', 'Parkir Motor'], mobil: ['🚗', 'Parkir Mobil'], dapur: ['🍳', 'Dapur'], cctv: ['📹', 'CCTV 24 Jam'] },
  TYPE: { putra: ['Putra', 'bg-blue-100 text-blue-700'], putri: ['Putri', 'bg-pink-100 text-pink-700'], campur: ['Campur', 'bg-violet-100 text-violet-700'] },
  STATUS: { pending: ['Pending', 'bg-amber-100 text-amber-700'], diproses: ['Diproses', 'bg-blue-100 text-blue-700'], selesai: ['Selesai', 'bg-emerald-100 text-emerald-700'], approved: ['Diterima', 'bg-emerald-100 text-emerald-700'], rejected: ['Ditolak', 'bg-red-100 text-red-700'] },

  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  rp: n => 'Rp ' + new Intl.NumberFormat('id-ID').format(n),
  wa: p => { const c = String(p || '').replace(/\D/g, ''); return c.startsWith('0') ? '62' + c.slice(1) : c; },
  ago(d) { const s = Math.floor((Date.now() - new Date(d)) / 1000); if (s < 60) return 'Baru saja'; if (s < 3600) return Math.floor(s / 60) + ' menit lalu'; if (s < 86400) return Math.floor(s / 3600) + ' jam lalu'; return Math.floor(s / 86400) + ' hari lalu'; },
  stars: n => { const r = Math.round(n); return `<span class="text-amber-400">${'★'.repeat(r)}</span><span class="text-slate-300">${'★'.repeat(5 - r)}</span>`; },
  badge: (key, map = 'STATUS') => { const [t, c] = MK[map][key] || [key, 'bg-slate-100']; return `<span class="px-2.5 py-1 rounded-full text-xs font-bold ${c}">${t}</span>`; },
  pills: (f, max = 99) => (f || []).slice(0, max).map(x => `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-semibold">${MK.FAC[x][0]} ${MK.FAC[x][1]}</span>`).join(''),
  ph(name) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fed7aa"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><text x="400" y="290" font-size="150" text-anchor="middle" fill="white" fill-opacity=".85" font-family="sans-serif" font-weight="800">${MK.esc((name || 'K')[0])}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  },
  cover: k => (k.images && k.images[0]) || MK.ph(k.name),
  empty: (icon, t, s = '') => `<div class="col-span-full text-center py-14 bg-white rounded-2xl border border-dashed border-slate-300 fade"><div class="text-5xl mb-3">${icon}</div><p class="font-bold text-slate-700">${t}</p><p class="text-sm text-slate-400 mt-1">${s}</p></div>`,
  skCards: n => Array.from({ length: n }, () => '<div class="bg-white rounded-2xl p-3 border border-slate-100"><div class="sk h-44"></div><div class="sk h-4 w-2/3 mt-4"></div><div class="sk h-3 w-1/2 mt-3"></div><div class="sk h-3 w-full mt-3"></div></div>').join(''),

  toast(msg, type = 'success') {
    let c = document.getElementById('toasts');
    if (!c) { c = document.createElement('div'); c.id = 'toasts'; c.className = 'fixed top-20 right-4 z-[100] space-y-2 w-80 max-w-[calc(100vw-2rem)]'; document.body.appendChild(c); }
    const col = { success: 'border-emerald-500', error: 'border-red-500', warning: 'border-amber-500' }[type];
    const ic = { success: '✅', error: '⛔', warning: '⚠️' }[type];
    const t = document.createElement('div');
    t.className = `toast bg-white border-l-4 ${col} shadow-xl rounded-xl px-4 py-3 text-sm font-semibold flex gap-2 items-start`;
    t.innerHTML = `<span>${ic}</span><span>${MK.esc(msg)}</span>`;
    c.appendChild(t);
    setTimeout(() => { t.style.transition = 'all .3s'; t.style.opacity = 0; t.style.transform = 'translateX(30px)'; setTimeout(() => t.remove(), 300); }, 3200);
  },
  busy(btn, on) {
    if (on) { btn.dataset.h = btn.innerHTML; btn.disabled = true; btn.classList.add('opacity-70'); btn.innerHTML = '<svg class="animate-spin w-4 h-4 inline mr-2" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" opacity=".25"/><path d="M4 12a8 8 0 018-8" stroke="currentColor" stroke-width="4"/></svg>Memproses...'; }
    else { btn.disabled = false; btn.classList.remove('opacity-70'); btn.innerHTML = btn.dataset.h; }
  },
  confirm(msg) {
    return new Promise(res => {
      const d = document.createElement('div');
      d.className = 'fixed inset-0 z-[90] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4';
      d.innerHTML = `<div class="fade bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl"><p class="font-semibold mb-5">${MK.esc(msg)}</p><div class="flex gap-3 justify-end"><button data-v="0" class="px-4 py-2 rounded-lg bg-slate-100 font-semibold">Batal</button><button data-v="1" class="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold">Ya, Lanjutkan</button></div></div>`;
      d.onclick = e => { const v = e.target.dataset.v; if (v !== undefined || e.target === d) { d.remove(); res(v === '1'); } };
      document.body.appendChild(d);
    });
  },
  compressImage(file, maxW = 800, q = 0.72) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = e => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); let w = i.width, h = i.height; if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; } c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h); res(c.toDataURL('image/jpeg', q)); }; i.onerror = rej; i.src = e.target.result; };
      r.onerror = rej; r.readAsDataURL(file);
    });
  },
  slugify: t => t.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-') + '-' + Math.random().toString(36).slice(2, 7),

  /* ---------- session ---------- */
  cur() { return JSON.parse(localStorage.getItem('mk2_cur') || 'null'); },
  setCur(u) { u ? localStorage.setItem('mk2_cur', JSON.stringify(publicUser(u))) : localStorage.removeItem('mk2_cur'); },
  logout() { MK.setCur(null); location.href = 'index.html'; },
  require(role) { const u = MK.cur(); if (!u || (role && u.role !== role)) { location.href = 'login.html'; return null; } return u; },

  /* ---------- async API (simulasi latensi 300-600ms) ---------- */
  login: (email, pw) => net(() => { const u = g('users').find(x => x.email === email && x.password === pw); if (!u) throw new Error('Email atau password salah.'); MK.setCur(u); return publicUser(u); }),
  register: d => net(() => { const us = g('users'); if (us.some(x => x.email === d.email)) throw new Error('Email sudah terdaftar.'); const u = { id: Date.now(), favs: [], ...d }; us.push(u); put('users', us); return publicUser(u); }),
  listKosts: (f = {}) => net(() => {
    let r = g('kosts').map(enrich); const q = (f.q || '').toLowerCase();
    if (f.owner) r = r.filter(k => k.user_id === f.owner);
    if (q) r = r.filter(k => (k.name + ' ' + k.location).toLowerCase().includes(q));
    if (f.min) r = r.filter(k => k.price >= +f.min);
    if (f.max) r = r.filter(k => k.price <= +f.max);
    if (f.type) r = r.filter(k => k.type === f.type);
    if (f.avail) r = r.filter(k => !k.full);
    const so = { price_asc: (a, b) => a.price - b.price, price_desc: (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating, new: (a, b) => new Date(b.created_at) - new Date(a.created_at) };
    return r.sort(so[f.sort] || so.new);
  }),
  getKost: (by, v) => net(() => { const k = g('kosts').find(x => String(x[by]) === String(v)); return k ? enrich(k) : null; }),
  createKost: d => net(() => { const ks = g('kosts'); const k = { id: Date.now(), is_available: true, occupied_rooms: 0, announcement: '', created_at: new Date().toISOString(), ...d }; ks.unshift(k); if (!put('kosts', ks)) throw new Error('Gagal menyimpan.'); return k; }),
  updateKost: (id, p) => net(() => { const ks = g('kosts'); const i = ks.findIndex(x => x.id === id); if (i < 0) throw new Error('Kost tidak ditemukan.'); ks[i] = { ...ks[i], ...p }; if (!put('kosts', ks)) throw new Error('Gagal menyimpan.'); return enrich(ks[i]); }),
  deleteKost: id => net(() => { ['kosts', 'requests', 'reports', 'reviews'].forEach(k => put(k, g(k).filter(x => (k === 'kosts' ? x.id : x.kost_id) !== id))); }),

  requestRent: kostId => net(() => {
    const u = MK.cur(); const rs = g('requests');
    if (rs.some(r => r.kost_id === kostId && r.user_id === u.id && r.status !== 'rejected')) throw new Error('Anda sudah mengajukan sewa untuk kost ini.');
    rs.unshift({ id: Date.now(), kost_id: kostId, user_id: u.id, status: 'pending', created_at: new Date().toISOString() }); put('requests', rs);
  }),
  myRequest: kostId => net(() => { const u = MK.cur(); return g('requests').find(r => r.kost_id === kostId && r.user_id === u.id && r.status !== 'rejected') || null; }),
  listRequests: ownerId => net(() => {
    const ks = g('kosts').filter(k => k.user_id === ownerId), us = g('users');
    return g('requests').filter(r => ks.some(k => k.id === r.kost_id)).map(r => ({ ...r, kost: ks.find(k => k.id === r.kost_id), tenant: us.find(u => u.id === r.user_id) || { name: 'Calon Penghuni', phone: '' } }));
  }),
  setRequest: (id, status) => net(() => {
    const rs = g('requests'); const r = rs.find(x => x.id === id); if (!r) throw new Error('Permintaan tidak ditemukan.');
    if (status === 'approved') {
      const ks = g('kosts'); const k = ks.find(x => x.id === r.kost_id);
      if (k.occupied_rooms >= k.total_rooms) throw new Error('Semua kamar sudah terisi.');
      k.occupied_rooms++; if (k.occupied_rooms >= k.total_rooms) k.is_available = false; put('kosts', ks);
    }
    r.status = status; put('requests', rs);
  }),

  createReport: d => net(() => { const rs = g('reports'); rs.unshift({ id: Date.now(), status: 'pending', created_at: new Date().toISOString(), user_id: MK.cur().id, ...d }); put('reports', rs); }),
  listReports: f => net(() => { const us = g('users'), ks = g('kosts'); return g('reports').filter(r => (!f.kost_id || r.kost_id === f.kost_id) && (!f.user_id || r.user_id === f.user_id)).map(r => ({ ...r, reporter: us.find(u => u.id === r.user_id) || { name: 'Penghuni' }, kost: ks.find(k => k.id === r.kost_id) })); }),
  setReport: (id, status) => net(() => { const rs = g('reports'); rs.find(x => x.id === id).status = status; put('reports', rs); }),

  listReviews: kostId => net(() => { const us = g('users'); return g('reviews').filter(r => r.kost_id === kostId).map(r => ({ ...r, user: us.find(u => u.id === r.user_id) || { name: 'Penghuni' } })); }),
  addReview: d => net(() => { const u = MK.cur(); const rs = g('reviews').filter(r => !(r.kost_id === d.kost_id && r.user_id === u.id)); rs.unshift({ id: Date.now(), user_id: u.id, created_at: new Date().toISOString(), ...d }); put('reviews', rs); }),
  toggleFav: id => net(() => {
    const u = MK.cur(); const us = g('users'); const x = us.find(y => y.id === u.id); x.favs = x.favs || [];
    const on = !x.favs.includes(id); x.favs = on ? [...x.favs, id] : x.favs.filter(f => f !== id);
    put('users', us); MK.setCur(x); return on;
  }),

  /* ---------- layout ---------- */
  nav() {
    const u = MK.cur(); const o = u && u.role === 'owner';
    const links = `<a href="index.html" class="hover:text-primary transition">Beranda</a>${o ? '<a href="owner-dashboard.html" class="hover:text-primary transition">Dashboard</a>' : ''}${u ? '<a href="lapor.html" class="hover:text-primary transition">Lapor Masalah</a>' : ''}`;
    const right = u ? `<details class="relative"><summary class="list-none cursor-pointer flex items-center gap-2"><span class="text-right hidden md:block leading-tight"><span class="block text-sm font-bold">Halo, ${MK.esc(u.name.split(' ')[0])}</span><span class="text-[10px] uppercase tracking-wider text-slate-400">${o ? 'Pemilik Kos' : 'Penghuni Kos'}</span></span><span class="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold">${MK.esc(u.name[0].toUpperCase())}</span></summary>
      <div class="absolute right-0 mt-3 w-52 bg-white rounded-xl shadow-xl border border-slate-100 py-1 text-sm z-50 fade">${o ? '<a class="block px-4 py-2 hover:bg-orange-50" href="owner-dashboard.html">Dashboard Pemilik</a><a class="block px-4 py-2 hover:bg-orange-50" href="owner-create.html">Tambah Kost Baru</a>' : ''}<a class="block px-4 py-2 hover:bg-orange-50" href="lapor.html">Lapor Masalah</a><button onclick="MK.logout()" class="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 border-t border-slate-100">Keluar</button></div></details>`
      : '<a href="login.html" class="text-sm font-semibold hover:text-primary">Masuk</a><a href="register.html" class="px-5 py-2 text-sm font-bold bg-ink text-white rounded-full hover:bg-primary transition">Daftar</a>';
    return `<nav class="fixed top-0 inset-x-0 z-50 bg-white/75 backdrop-blur-xl border-b border-white/40 shadow-sm"><div class="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between"><a href="index.html" class="flex items-center gap-2 font-extrabold text-lg"><span class="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center">🏠</span>Manajer<span class="text-primary -ml-1.5">Kost</span></a><div class="flex items-center gap-5 text-sm font-semibold text-slate-600"><span class="hidden sm:flex gap-5">${links}</span>${right}</div></div></nav>`;
  },
  footer: () => '<footer class="mt-20 border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-400">&copy; 2025 ManajerKost — Marketplace &amp; Manajemen Kost</footer>'
};

document.addEventListener('DOMContentLoaded', () => {
  document.body.insertAdjacentHTML('afterbegin', MK.nav());
  document.body.insertAdjacentHTML('beforeend', MK.footer());
});
