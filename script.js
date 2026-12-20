'use strict';
/* =========================================================
   WARUNG CINTA – Sistem Informasi UMKM (prototipe)
   Penyimpanan: LocalStorage (simulasi). Struktur data dibuat
   mirip tabel agar mudah dipindah ke Spring Boot + MySQL/PostgreSQL.
   ========================================================= */

/* ---------- Util ---------- */
const K = { menu: 'wc_menu', users: 'wc_users', tx: 'wc_tx', set: 'wc_settings', ses: 'wc_session' };
const $ = (s, r = document) => r.querySelector(s);
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dkey = d => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmtDate = d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtDT = d => new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const heart = (s = 20, c = 'currentColor') => `<svg class="heart" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

/* ---------- Data awal (hanya dibuat jika belum ada) ---------- */
const IMG = n => `assets/images/${n}.svg`;
// Daftar kandidat file gambar per menu. Dicoba berurutan sampai ada yang berhasil dimuat:
// nama bersih (.jpg/.jpeg/.png/.webp) -> nama lama hasil unggahan -> ilustrasi bawaan (.svg) -> placeholder.
const IMGS = (slug, ...odd) => [...['jpg', 'jpeg', 'png', 'webp'].map(e => `assets/images/${slug}.${e}`), ...odd.map(o => `assets/images/${o}`), IMG(slug)];
const SEED_MENU = [
  { id: 'm1', name: 'Tahu Mercon', price: 3000, cat: 'Camilan', stock: 40, img: IMG('tahu-mercon'), imgs: IMGS('tahu-mercon', 'tahu mercon.svg.jpeg','tahu mercon.jpeg','tahu mercon.jpg'), avail: true, showStock: true },
  { id: 'm2', name: 'Seblak', price: 12000, cat: 'Makanan Utama', stock: 15, img: IMG('seblak'), imgs: IMGS('seblak', 'seblak.svg.jpeg'), avail: true, showStock: true },
  { id: 'm3', name: 'Risol', price: 3000, cat: 'Camilan', stock: 30, img: IMG('risol'), imgs: IMGS('risol', 'risol.svg.jpeg'), avail: true, showStock: true },
  { id: 'm4', name: 'Lumpia Telur', price: 7000, cat: 'Camilan', stock: 20, img: IMG('lumpia-telur'), imgs: IMGS('lumpia-telur', 'lumpia telur.svg.jpeg','lumpia telur.jpeg','lumpia telur.jpg'), avail: true, showStock: true },
  { id: 'm5', name: 'Mie', price: 7000, cat: 'Makanan Utama', stock: 18, img: IMG('mie'), imgs: IMGS('mie', 'mie.svg.jpeg'), avail: true, showStock: true },
  { id: 'm6', name: 'Sosis Bakar Kecil', price: 5000, cat: 'Sosis Bakar', stock: 25, img: IMG('sosis-kecil'), imgs: IMGS('sosis-kecil', 'sosis kecil.svg.jpeg','sosis kecil.jpeg','sosis kecil.jpg'), avail: true, showStock: true },
  { id: 'm7', name: 'Sosis Bakar Besar', price: 10000, cat: 'Sosis Bakar', stock: 4, img: IMG('sosis-besar'), imgs: IMGS('sosis-besar', 'sosis besar.svg.jpeg','sosis besar.jpeg','sosis besar.jpg'), avail: true, showStock: true },
  { id: 'm8', name: 'Baso Aci', price: 10000, cat: 'Makanan Utama', stock: 0, img: IMG('baso-aci'), imgs: IMGS('baso-aci', 'baso aci.svg.jpeg','baso aci.jpeg','baso aci.jpg'), avail: true, showStock: true }
];
const DEMO_PW = 'warung123';
const SEED_USERS = [
  { email: 'pelanggan@warungcinta.demo', name: 'Pelanggan Demo', role: 'pelanggan', pw: DEMO_PW },
  { email: 'penjual@warungcinta.demo', name: 'Penjual Demo', role: 'penjual', pw: DEMO_PW },
  { email: 'admin@warungcinta.demo', name: 'Mama Alka (Admin)', role: 'admin', pw: DEMO_PW }
];
const WA_PLACEHOLDER = '6281234567890';   // nomor contoh lama (hanya dipakai untuk migrasi)
const APP_VER = 4;                        // naikkan angka ini bila ingin memaksa pembaruan pengaturan di semua perangkat
const WA_DEFAULT = '6285887813397';       // nomor WhatsApp Warung Cinta (+62 858-8781-3397)
const SEED_SET = { name: 'Warung Cinta', tagline: 'Jajanan hangat penuh cinta', owner: 'Mama Alka', address: 'Alamat toko belum diatur', wa: WA_DEFAULT, cats: ['Camilan', 'Makanan Utama', 'Sosis Bakar'] };

function seedTx() {
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const pays = ['Tunai', 'QRIS', 'Transfer'], names = ['', '', 'Bu Rini', 'Pak Dedi', 'Salsa', '', 'Kak Nina', 'Bima'];
  const out = [];
  for (let d = 45; d >= 0; d--) {
    const k = d === 0 ? 3 : 2 + Math.floor(rnd() * 4);
    for (let j = 0; j < k; j++) {
      const dt = new Date(); dt.setDate(dt.getDate() - d);
      d === 0 ? dt.setHours(8, 5 + j * 7, 0, 0) : dt.setHours(9 + Math.floor(rnd() * 11), Math.floor(rnd() * 60), 0, 0);
      const pool = SEED_MENU.slice(), items = [], c = 1 + Math.floor(rnd() * 3);
      for (let i = 0; i < c; i++) { const m = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; items.push({ id: m.id, name: m.name, price: m.price, qty: 1 + Math.floor(rnd() * 4) }); }
      out.push({
        id: 'seed' + out.length, code: `WC-${dkey(dt).replace(/-/g, '')}-${String(j + 1).padStart(3, '0')}`,
        date: dt.toISOString(), customer: names[Math.floor(rnd() * names.length)], note: '',
        payment: pays[Math.floor(rnd() * 3)], items, total: items.reduce((a, i) => a + i.price * i.qty, 0),
        status: out.length === 20 ? 'batal' : 'selesai', cashier: 'Penjual Demo'
      });
    }
  }
  return out;
}
function resetData() {
  save(K.menu, SEED_MENU); save(K.users, SEED_USERS); save(K.set, SEED_SET); save(K.tx, seedTx());
  localStorage.removeItem(K.ses);
}

/* ---------- Akses data ---------- */
const menus = () => load(K.menu, []), users = () => load(K.users, []), txs = () => load(K.tx, []), cfg = () => load(K.set, SEED_SET);
const stat = m => (m.stock <= 0 || !m.avail) ? 'habis' : (m.stock <= 5 ? 'hampir' : 'ada');
const SL = { habis: 'Habis', hampir: 'Hampir habis', ada: 'Tersedia' };
const done = () => txs().filter(t => t.status === 'selesai');
const sum = l => ({ rev: l.reduce((a, t) => a + t.total, 0), n: l.length, items: l.reduce((a, t) => a + t.items.reduce((b, i) => b + i.qty, 0), 0) });
const topMenu = l => { const o = {}; l.forEach(t => t.items.forEach(i => { o[i.name] = (o[i.name] || 0) + i.qty; })); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
const sortedTx = () => [...txs()].sort((a, b) => new Date(b.date) - new Date(a.date));

/* ---------- State & hak akses ---------- */
const today = () => dkey(new Date());
const S = { user: null, page: 'catalog', cat: 'Semua', q: '', cart: [], cust: '', note: '', pay: 'Tunai', rmode: 'harian', rday: today(), rmonth: today().slice(0, 7), busy: false, orderRows: 1, pre: [], pname: '', ptime: '', pnote: '' };
const ALLOW = {
  guest: ['catalog'], pelanggan: ['catalog'],
  penjual: ['catalog', 'dash', 'pos', 'hist', 'report', 'stock'],
  admin: ['catalog', 'amenu', 'ausers', 'astore', 'hist', 'report']
};
const NAVS = { catalog: ['Katalog', '🍽️'], dash: ['Dashboard', '📊'], pos: ['Kasir', '🧾'], hist: ['Riwayat', '🕘'], report: ['Laporan', '📈'], stock: ['Porsi', '🥡'], amenu: ['Menu', '🍢'], ausers: ['Pengguna', '👥'], astore: ['Toko', '🏪'] };
const HOME = { pelanggan: 'catalog', penjual: 'dash', admin: 'amenu' };
const roleOf = () => S.user ? S.user.role : 'guest';
const preMode = () => S.page === 'catalog' && ['guest', 'pelanggan'].includes(roleOf());

/* ---------- Komponen UI ---------- */
const app = () => $('#app');
function toast(msg, err) {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600);
}
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="mbox">${html}</div>`; m.hidden = false; }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }

function headerHTML(nav) {
  const c = cfg(), u = S.user;
  return `<header class="top"><div class="wrap topin">
  <a class="brand" data-act="go" data-id="${HOME[roleOf()] || 'catalog'}">${heart(28)}<span><b>${esc(c.name)}</b><small>${esc(c.tagline)}</small></span></a>
  <nav class="dnav">${nav.map(p => `<a class="${S.page === p ? 'on' : ''}" data-act="go" data-id="${p}">${NAVS[p][0]}</a>`).join('')}</nav>
  <div class="uarea"><button class="btn ghost sm" data-act="order">Pesanan Acara</button>
  ${u ? `<div class="uinfo"><b>${esc(u.name)}</b><i>${esc(u.role)}</i></div><button class="btn sm" data-act="logout">Keluar</button>` : `<button class="btn sm" data-act="login">Masuk</button>`}</div></div></header>`;
}
const bnavHTML = nav => nav.length < 2 ? '' : `<nav class="bnav">${nav.map(p => `<a class="${S.page === p ? 'on' : ''}" data-act="go" data-id="${p}"><i>${NAVS[p][1]}</i>${NAVS[p][0]}</a>`).join('')}</nav>`;

function render() {
  if (S.page === 'login') { app().innerHTML = loginHTML(); return; }
  const role = roleOf(), nav = ALLOW[role];
  if (!nav.includes(S.page)) S.page = nav[0];
  app().innerHTML = headerHTML(nav) + `<main class="wrap main">${PAGES[S.page]()}</main>` + bnavHTML(nav) + (S.page === 'pos' ? cartBar() : '') + (preMode() && S.pre.length ? preBar() : '');
}
function go(p) {
  if (!ALLOW[roleOf()].includes(p)) { toast('Anda tidak memiliki akses ke halaman ini', true); return; }
  S.page = p; S.q = ''; S.cat = 'Semua'; render(); window.scrollTo(0, 0);
}

/* ---------- Login ---------- */
function loginHTML() {
  const c = cfg();
  return `<div class="loginwrap"><div class="logincard">
  <div class="lhead">${heart(44)}<h1>${esc(c.name)}</h1><p>Sistem Informasi Pemesanan &amp; Manajemen Penjualan</p></div>
  <form data-form="login"><label>Email<input name="email" type="email" required autocomplete="username"></label>
  <label>Kata sandi<input name="pw" type="password" required autocomplete="current-password"></label>
  <button class="btn block">Masuk</button></form>
  <div class="demo"><b>Akun demo</b> – kata sandi: <code>${DEMO_PW}</code>
  ${SEED_USERS.map(u => `<button type="button" data-act="fill" data-id="${u.email}">${u.email}<span>${u.role}</span></button>`).join('')}</div>
  <p class="lk"><a data-act="guest">Lihat katalog tanpa masuk</a> · <a data-act="reset">Reset data demo</a></p>
  <p class="lk" style="color:var(--tx2)">Autentikasi hanya simulasi untuk demonstrasi.<br>Versi aplikasi ${APP_VER}</p></div></div>`;
}

/* ---------- Katalog ---------- */
function imgTag(m) {
  const l = (m.imgs && m.imgs.length ? m.imgs : [m.img]).map(encodeURI);
  return `<img src="${esc(l[0])}" data-c="${esc(JSON.stringify(l))}" data-i="0" alt="${esc(m.name)}" onerror="imgNext(this)">`;
}
function imgNext(el) {
  const l = JSON.parse(el.dataset.c), i = +el.dataset.i + 1;
  if (i < l.length) { el.dataset.i = i; el.src = l[i]; } else { el.onerror = null; el.src = 'assets/images/placeholder.svg'; }
}
function card(m, pos) {
  const s = stat(m), can = pos && s !== 'habis', pre = !pos && preMode() && s !== 'habis';
  const sub = pos ? `Stok ${m.stock} porsi` : (s === 'habis' ? 'Menu sedang habis' : (m.showStock ? `Sisa ${m.stock} porsi` : 'Siap dipesan ke penjual'));
  return `<article class="card ${s === 'habis' ? 'out' : ''}" ${can ? `data-act="padd" data-id="${m.id}"` : pre ? `data-act="pradd" data-id="${m.id}"` : ''}>
  <div class="ph">${imgTag(m)}<span class="badge ${s}">${SL[s]}</span></div>
  <div class="cb"><h3>${esc(m.name)}</h3><div class="pr">${rp(m.price)}</div><div class="sub">${sub}</div>${can ? '<button class="btn sm" tabindex="-1">+ Tambah</button>' : ''}${pre ? '<button class="btn sm" tabindex="-1">+ Pesan</button>' : ''}</div></article>`;
}
const filt = () => menus().filter(m => (S.cat === 'Semua' || m.cat === S.cat) && m.name.toLowerCase().includes(S.q.trim().toLowerCase()));
const gridHTML = pos => { const l = filt(); return l.length ? l.map(m => card(m, pos)).join('') : '<p class="empty">Menu tidak ditemukan.</p>'; };
const tabsHTML = () => ['Semua', ...cfg().cats].map(c => `<button class="tab ${S.cat === c ? 'on' : ''}" data-act="cat" data-id="${esc(c)}">${esc(c)}</button>`).join('');
function refreshList() { $('#tabs').innerHTML = tabsHTML(); $('#grid').innerHTML = gridHTML(S.page === 'pos'); }

function catalogHTML() {
  const c = cfg();
  return `<section class="hero"><div><h2>Menu ${esc(c.name)}</h2><p>${preMode() ? 'Pilih menu dan jumlah porsi, kirim pesanan lewat WhatsApp, lalu tinggal ambil di warung. Penjual jadi bisa menyiapkan pesanan Anda lebih dulu.' : 'Lihat menu, harga, dan ketersediaan porsi. Pesanan reguler dicatat penjual melalui kasir (POS).'}</p></div>
  <button class="btn" data-act="order">Pesanan Acara</button><span class="bg">${heart(160)}</span></section>
  <p class="note">Jumlah porsi pada versi ini merupakan <b>data simulasi</b> untuk keperluan demonstrasi.${preMode() ? ' Pesanan lewat WhatsApp baru resmi setelah dikonfirmasi penjual.' : ''}</p>
  <input class="search" data-in="q" placeholder="Cari menu…" value="${esc(S.q)}" aria-label="Cari menu">
  <div class="tabs" id="tabs">${tabsHTML()}</div><div class="grid" id="grid">${gridHTML(false)}</div>`;
}

/* ---------- Pre-order via WhatsApp (pelanggan) ---------- */
const preTotal = () => S.pre.reduce((a, c) => { const m = menus().find(x => x.id === c.id); return a + (m ? m.price * c.qty : 0); }, 0);
const preQty = () => S.pre.reduce((a, c) => a + c.qty, 0);
const preBar = () => `<div class="prebar" id="prebar" data-act="preopen"><span>🛍️ Pesanan saya · ${preQty()} item</span><b>${rp(preTotal())} ›</b></div>`;
function preRefresh() {
  const b = $('#prebar'); if (b) b.remove();
  if (preMode() && S.pre.length) app().insertAdjacentHTML('beforeend', preBar());
  if (!$('#modal').hidden && $('[data-form=pre]')) openPre();
}
function preAdd(id) {
  const m = menus().find(x => x.id === id); if (!m) return;
  if (stat(m) === 'habis') return toast(`${m.name} sedang habis`, true);
  const c = S.pre.find(x => x.id === id);
  if ((c ? c.qty : 0) + 1 > m.stock) return toast(`Porsi ${m.name} tinggal ${m.stock}`, true);
  c ? c.qty++ : S.pre.push({ id, qty: 1 }); preRefresh();
}
function openPre() {
  if (!S.pre.length) return closeModal();
  const M = menus();
  const rows = S.pre.map(c => { const m = M.find(x => x.id === c.id); return m ? `<div class="ci"><div><b>${esc(m.name)}</b><div class="sub">${rp(m.price)} · sisa ${m.stock} porsi</div></div><button type="button" class="ib" data-act="prrm" data-id="${m.id}" aria-label="Hapus">✕</button>
    <div class="q"><button type="button" class="ib" data-act="prdec" data-id="${m.id}">−</button><span>${c.qty}</span><button type="button" class="ib" data-act="pradd" data-id="${m.id}">+</button><em>${rp(m.price * c.qty)}</em></div></div>` : ''; }).join('');
  modal(`<h3>Pesanan Saya</h3><p class="note">Pesanan dikirim lewat WhatsApp untuk dikonfirmasi penjual, lalu Anda tinggal ambil di warung. Stok baru berkurang setelah penjual mencatatnya di kasir.<br>Nomor tujuan: <b>+${esc(waNum(cfg().wa))}</b></p>
  ${rows}<div class="tot"><span>Total perkiraan</span><span>${rp(preTotal())}</span></div>
  <form data-form="pre"><label>Nama Anda<input name="name" required data-in="pname" value="${esc(S.pname)}"></label>
  <label>Perkiraan jam ambil<input name="time" type="time" required data-in="ptime" value="${esc(S.ptime)}"></label>
  <label>Catatan (opsional)<textarea name="note" data-in="pnote" placeholder="Contoh: seblak level pedas 2">${esc(S.pnote)}</textarea></label>
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Tambah menu lagi</button><button class="btn">Kirim ke WhatsApp</button></div></form>`);
}

/* ---------- POS ---------- */
const cartTotal = () => S.cart.reduce((a, c) => { const m = menus().find(x => x.id === c.id); return a + (m ? m.price * c.qty : 0); }, 0);
const cartQty = () => S.cart.reduce((a, c) => a + c.qty, 0);
const cartBar = () => `<div class="cartbar" id="cartbar" data-act="tocart"><span>🧾 ${cartQty()} item</span><span>${rp(cartTotal())}</span></div>`;
function cartHTML() {
  const M = menus();
  const rows = S.cart.map(c => {
    const m = M.find(x => x.id === c.id); if (!m) return '';
    return `<div class="ci"><div><b>${esc(m.name)}</b><div class="sub">${rp(m.price)} · stok ${m.stock}</div></div><button class="ib" data-act="crm" data-id="${m.id}" aria-label="Hapus">✕</button>
    <div class="q"><button class="ib" data-act="cdec" data-id="${m.id}">−</button><span>${c.qty}</span><button class="ib" data-act="cinc" data-id="${m.id}">+</button><em>${rp(m.price * c.qty)}</em></div></div>`;
  }).join('');
  return `<h3>Keranjang Pesanan</h3>${rows || '<p class="sub" style="padding:10px 0">Belum ada item. Pilih menu di sebelah kiri.</p>'}
  <div class="tot"><span>Total</span><span>${rp(cartTotal())}</span></div>
  <label>Nama pelanggan (opsional)<input data-in="cust" value="${esc(S.cust)}" placeholder="Contoh: Bu Rini"></label>
  <label>Metode pembayaran<select data-in="pay">${['Tunai', 'QRIS', 'Transfer'].map(p => `<option ${S.pay === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
  <label>Catatan pesanan<textarea data-in="note" placeholder="Contoh: seblak pedas level 2">${esc(S.note)}</textarea></label>
  <button class="btn block" data-act="pay" ${S.cart.length ? '' : 'disabled'}>Selesaikan Transaksi</button>
  ${S.cart.length ? '<button class="btn ghost block" style="margin-top:8px" data-act="cclear">Kosongkan</button>' : ''}`;
}
function refreshCart() { const c = $('#cart'); if (c) c.innerHTML = cartHTML(); const b = $('#cartbar'); if (b) b.innerHTML = `<span>🧾 ${cartQty()} item</span><span>${rp(cartTotal())}</span>`; }
const posHTML = () => `<div class="ph1"><div><h2>Kasir (POS)</h2><p>Catat semua pesanan reguler di sini.</p></div></div>
  <div class="pos"><section><input class="search" data-in="q" placeholder="Cari menu…" value="${esc(S.q)}" aria-label="Cari menu"><div class="tabs" id="tabs">${tabsHTML()}</div><div class="grid" id="grid">${gridHTML(true)}</div></section>
  <aside class="cart" id="cart">${cartHTML()}</aside></div>`;

function cartAdd(id) {
  const m = menus().find(x => x.id === id); if (!m) return;
  if (stat(m) === 'habis') return toast(`${m.name} sedang habis`, true);
  const c = S.cart.find(x => x.id === id);
  if ((c ? c.qty : 0) + 1 > m.stock) return toast(`Jumlah melebihi stok ${m.name} (${m.stock})`, true);
  c ? c.qty++ : S.cart.push({ id, qty: 1 }); refreshCart();
}
function checkout() {
  if (S.busy) return;
  if (!S.cart.length) return toast('Keranjang masih kosong', true);
  const M = menus(), items = [];
  for (const c of S.cart) {
    const m = M.find(x => x.id === c.id);
    if (!m || !m.avail || c.qty > m.stock) return toast(`Stok ${m ? m.name : 'menu'} tidak mencukupi`, true);
    items.push({ id: m.id, name: m.name, price: m.price, qty: c.qty });
  }
  S.busy = true;
  items.forEach(i => { M.find(m => m.id === i.id).stock -= i.qty; });
  const all = txs(), now = new Date(), n = all.filter(t => dkey(t.date) === dkey(now)).length + 1;
  const t = {
    id: 'T' + now.getTime(), code: `WC-${dkey(now).replace(/-/g, '')}-${String(n).padStart(3, '0')}`, date: now.toISOString(),
    customer: S.cust.trim(), note: S.note.trim(), payment: S.pay, items, total: items.reduce((a, i) => a + i.price * i.qty, 0),
    status: 'selesai', cashier: S.user.name
  };
  save(K.menu, M); all.push(t); save(K.tx, all);
  S.cart = []; S.cust = ''; S.note = ''; S.busy = false;
  render(); receipt(t); toast('Transaksi berhasil disimpan ✓');
}
function receipt(t) {
  const c = cfg();
  modal(`<h3>Bukti Transaksi</h3><div class="rc"><div class="c">${heart(22)}<br><b>${esc(c.name)}</b><br>${esc(c.address)}</div>
  <div class="ln"><span>${esc(t.code)}</span><span>${fmtDT(t.date)}</span></div>
  <div>Pelanggan: ${esc(t.customer || '-')}</div><div>Kasir: ${esc(t.cashier || '-')}</div><hr>
  ${t.items.map(i => `<div class="ln"><span>${i.qty}× ${esc(i.name)}</span><span>${rp(i.price * i.qty)}</span></div>`).join('')}<hr>
  <div class="ln"><b>TOTAL</b><b>${rp(t.total)}</b></div><div class="ln"><span>Pembayaran</span><span>${esc(t.payment)}</span></div>
  ${t.note ? `<div>Catatan: ${esc(t.note)}</div>` : ''}<div>Status: ${t.status === 'batal' ? 'DIBATALKAN' : 'SELESAI'}</div>
  <hr><div class="c">Terima kasih ${heart(12)}</div></div>
  <div class="acts"><button class="btn" data-act="close">Tutup</button></div>`);
}
function cancelTx(id) {
  const all = txs(), t = all.find(x => x.id === id);
  if (!t || t.status !== 'selesai') return;
  if (!confirm(`Batalkan transaksi ${t.code}? Stok akan dikembalikan dan pendapatan dikurangi.`)) return;
  const M = menus(); t.items.forEach(i => { const m = M.find(x => x.id === i.id); if (m) m.stock += i.qty; });
  t.status = 'batal'; save(K.menu, M); save(K.tx, all); render(); toast('Transaksi dibatalkan');
}

/* ---------- Dashboard penjual ---------- */
function dashHTML() {
  const td = done().filter(t => dkey(t.date) === today()), s = sum(td), M = menus();
  const low = M.filter(m => stat(m) === 'hampir'), out = M.filter(m => stat(m) === 'habis');
  const rec = sortedTx().slice(0, 5);
  return `<div class="ph1"><div><h2>Dashboard Operasional</h2><p>${fmtDate(new Date())}</p></div><button class="btn" data-act="go" data-id="pos">Buka Kasir</button></div>
  <div class="stats"><div class="stat big"><small>Penjualan hari ini</small><b>${rp(s.rev)}</b></div><div class="stat"><small>Jumlah transaksi</small><b>${s.n}</b></div><div class="stat"><small>Item terjual</small><b>${s.items}</b></div></div>
  <div class="cols"><div class="panel"><h3>Menu hampir habis</h3>${low.length ? low.map(m => `<span class="chip r">${esc(m.name)} · ${m.stock}</span>`).join('') : '<p class="sub">Tidak ada.</p>'}
  <h3 style="margin-top:14px">Menu habis</h3>${out.length ? out.map(m => `<span class="chip">${esc(m.name)}</span>`).join('') : '<p class="sub">Tidak ada.</p>'}
  <p class="sub" style="margin-top:10px"><a style="color:var(--red);cursor:pointer;font-weight:600" data-act="go" data-id="stock">Kelola porsi →</a></p></div>
  <div class="panel"><h3>Transaksi terbaru</h3><ul class="l">${rec.map(t => `<li><span>${esc(t.code)}<br><small class="sub">${fmtDT(t.date)}${t.status === 'batal' ? ' · batal' : ''}</small></span><b>${rp(t.total)}</b></li>`).join('')}</ul></div></div>`;
}

/* ---------- Kelola porsi (penjual) ---------- */
function stockHTML() {
  return `<div class="ph1"><div><h2>Kelola Porsi</h2><p>Ubah jumlah porsi dan status ketersediaan. Perubahan langsung tersimpan.</p></div></div>
  <div class="tbl"><table><tr><th>Menu</th><th class="n">Porsi</th><th>Tersedia</th><th>Tampil ke pelanggan</th><th>Status</th></tr>
  ${menus().map(m => `<tr><td>${esc(m.name)}</td><td class="n"><input class="stk" type="number" min="0" step="1" value="${m.stock}" data-ch="stk" data-id="${m.id}"></td>
  <td><input type="checkbox" ${m.avail ? 'checked' : ''} data-ch="avail" data-id="${m.id}"></td><td><input type="checkbox" ${m.showStock ? 'checked' : ''} data-ch="shw" data-id="${m.id}"></td>
  <td><span class="st">${SL[stat(m)]}</span></td></tr>`).join('')}</table></div>`;
}

/* ---------- Riwayat & laporan ---------- */
const itemsText = t => t.items.map(i => `${i.qty}× ${esc(i.name)}`).join(', ');
function txTable(list, acts) {
  if (!list.length) return '<p class="empty">Belum ada transaksi.</p>';
  return `<div class="tbl"><table><tr><th>Kode</th><th>Waktu</th><th>Pelanggan</th><th>Item</th><th class="n">Total</th><th>Bayar</th><th>Status</th>${acts ? '<th>Aksi</th>' : ''}</tr>
  ${list.map(t => `<tr><td>${esc(t.code)}</td><td>${fmtDT(t.date)}</td><td>${esc(t.customer || '-')}</td><td>${itemsText(t)}</td><td class="n">${rp(t.total)}</td><td>${esc(t.payment)}</td>
  <td><span class="st ${t.status}">${t.status === 'batal' ? 'Batal' : 'Selesai'}</span></td>
  ${acts ? `<td><div class="acts"><button class="btn ghost sm" data-act="detail" data-id="${t.id}">Detail</button>${t.status === 'selesai' ? `<button class="btn danger sm" data-act="cancel" data-id="${t.id}">Batalkan</button>` : ''}</div></td>` : ''}</tr>`).join('')}</table></div>`;
}
const histHTML = () => `<div class="ph1"><div><h2>Riwayat Transaksi</h2><p>Transaksi batal tidak dihitung sebagai pendapatan.</p></div></div>${txTable(sortedTx(), true)}`;

const bars = arr => { const mx = Math.max(1, ...arr.map(a => a[1])); return `<div class="bars">${arr.map(a => `<div class="bar" title="${esc(a[0])}: ${rp(a[1])}"><span class="bv" style="height:${a[1] ? Math.max(3, a[1] / mx * 100) : 0}%"></span></div>`).join('')}</div><div class="bl">${arr.map(a => `<em>${esc(a[2] ?? a[0])}</em>`).join('')}</div>`; };
function reportHTML() {
  const mo = S.rmode === 'bulanan';
  const list = done().filter(t => mo ? dkey(t.date).slice(0, 7) === S.rmonth : dkey(t.date) === S.rday);
  const s = sum(list), tp = topMenu(list);
  let chart, ctitle;
  if (mo) {
    const [y, m] = S.rmonth.split('-').map(Number), days = new Date(y, m, 0).getDate(), arr = [];
    for (let d = 1; d <= days; d++) { const k = `${S.rmonth}-${String(d).padStart(2, '0')}`; arr.push([`Tanggal ${d}`, list.filter(t => dkey(t.date) === k).reduce((a, t) => a + t.total, 0), String(d)]); }
    chart = bars(arr); ctitle = 'Grafik penjualan per hari';
  } else {
    const o = {}; list.forEach(t => t.items.forEach(i => { o[i.name] = (o[i.name] || 0) + i.price * i.qty; }));
    const arr = Object.entries(o).sort((a, b) => b[1] - a[1]).map(([n, v]) => [n, v, n]);
    chart = arr.length ? bars(arr) : ''; ctitle = 'Grafik pendapatan per menu';
  }
  const label = mo ? new Date(S.rmonth + '-01T00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : fmtDate(S.rday + 'T00:00');
  return `<div class="ph1"><div><h2>Laporan Penjualan</h2><p>${label}</p></div></div>
  <div class="fl"><div class="seg"><button class="${!mo ? 'on' : ''}" data-act="rmode" data-id="harian">Harian</button><button class="${mo ? 'on' : ''}" data-act="rmode" data-id="bulanan">Bulanan</button></div>
  ${mo ? `<input type="month" value="${S.rmonth}" data-ch="rmonth">` : `<input type="date" value="${S.rday}" data-ch="rday">`}</div>
  <div class="stats"><div class="stat big"><small>Total pendapatan</small><b>${rp(s.rev)}</b></div><div class="stat"><small>Jumlah transaksi</small><b>${s.n}</b></div><div class="stat"><small>Total item terjual</small><b>${s.items}</b></div></div>
  <div class="cols"><div class="panel"><h3>${ctitle}</h3>${chart || '<p class="sub">Belum ada data pada periode ini.</p>'}</div>
  <div class="panel"><h3>Menu terlaris</h3>${tp.length ? `<ul class="l">${tp.slice(0, 5).map((t, i) => `<li><span>${i + 1}. ${esc(t[0])}</span><b>${t[1]} porsi</b></li>`).join('')}</ul>` : '<p class="sub">Belum ada data.</p>'}</div></div>
  <div class="panel"><h3>Daftar transaksi periode ini</h3>${txTable(list.sort((a, b) => new Date(b.date) - new Date(a.date)), false)}</div>`;
}

/* ---------- Admin ---------- */
function amenuHTML() {
  const M = menus(), td = sum(done().filter(t => dkey(t.date) === today()));
  return `<div class="ph1"><div><h2>Kelola Menu</h2><p>Tambah, ubah, atau hapus menu beserta harga dan porsi.</p></div><button class="btn" data-act="madd">+ Tambah Menu</button></div>
  <div class="stats"><div class="stat"><small>Jumlah menu</small><b>${M.length}</b></div><div class="stat"><small>Menu habis</small><b>${M.filter(m => stat(m) === 'habis').length}</b></div><div class="stat big"><small>Penjualan hari ini</small><b>${rp(td.rev)}</b></div></div>
  <div class="tbl"><table><tr><th>Menu</th><th>Kategori</th><th class="n">Harga</th><th class="n">Porsi</th><th>Status</th><th>Aksi</th></tr>
  ${M.map(m => `<tr><td>${esc(m.name)}</td><td>${esc(m.cat)}</td><td class="n">${rp(m.price)}</td><td class="n">${m.stock}</td><td><span class="st">${SL[stat(m)]}</span></td>
  <td><div class="acts"><button class="btn ghost sm" data-act="medit" data-id="${m.id}">Edit</button><button class="btn danger sm" data-act="mdel" data-id="${m.id}">Hapus</button></div></td></tr>`).join('')}</table></div>`;
}
function menuForm(m) {
  const n = !m; m = m || { name: '', price: 5000, cat: cfg().cats[0], stock: 10, avail: true, showStock: true };
  modal(`<h3>${n ? 'Tambah Menu' : 'Edit Menu'}</h3><form data-form="menu"><input type="hidden" name="id" value="${m.id || ''}">
  <label>Nama menu<input name="name" required maxlength="40" value="${esc(m.name)}"></label>
  <div class="row2"><label>Harga (Rp)<input name="price" type="number" min="0" step="500" required value="${m.price}"></label><label>Jumlah porsi<input name="stock" type="number" min="0" step="1" required value="${m.stock}"></label></div>
  <label>Kategori<select name="cat">${cfg().cats.map(c => `<option ${c === m.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
  <label class="ck"><input type="checkbox" name="avail" ${m.avail ? 'checked' : ''}> Menu tersedia</label>
  <label class="ck"><input type="checkbox" name="showStock" ${m.showStock ? 'checked' : ''}> Tampilkan jumlah porsi ke pelanggan</label>
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Batal</button><button class="btn">Simpan</button></div></form>`);
}
function ausersHTML() {
  return `<div class="ph1"><div><h2>Pengguna &amp; Role</h2><p>Akun simulasi untuk demonstrasi.</p></div><button class="btn" data-act="uadd">+ Tambah Pengguna</button></div>
  <div class="tbl"><table><tr><th>Nama</th><th>Email</th><th>Role</th><th>Aksi</th></tr>
  ${users().map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td><span class="st">${esc(u.role)}</span></td>
  <td><div class="acts"><button class="btn ghost sm" data-act="uedit" data-id="${esc(u.email)}">Edit</button><button class="btn danger sm" data-act="udel" data-id="${esc(u.email)}">Hapus</button></div></td></tr>`).join('')}</table></div>`;
}
function userForm(u) {
  const n = !u; u = u || { name: '', email: '', role: 'pelanggan' };
  modal(`<h3>${n ? 'Tambah Pengguna' : 'Edit Pengguna'}</h3><form data-form="user"><input type="hidden" name="old" value="${esc(n ? '' : u.email)}">
  <label>Nama<input name="name" required value="${esc(u.name)}"></label><label>Email<input name="email" type="email" required value="${esc(u.email)}"></label>
  <label>Role<select name="role">${['pelanggan', 'penjual', 'admin'].map(r => `<option ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
  <label>Kata sandi${n ? '' : ' (kosongkan jika tidak diubah)'}<input name="pw" type="text" ${n ? 'required' : ''} minlength="4"></label>
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Batal</button><button class="btn">Simpan</button></div></form>`);
}
function astoreHTML() {
  const c = cfg();
  return `<div class="ph1"><div><h2>Pengaturan Toko</h2><p>Identitas toko, nomor WhatsApp, dan kategori.</p></div></div>
  <div class="cols"><div class="panel"><h3>Identitas toko</h3><form data-form="store">
  <label>Nama usaha<input name="name" required value="${esc(c.name)}"></label><label>Slogan<input name="tagline" value="${esc(c.tagline)}"></label>
  <label>Pemilik<input name="owner" value="${esc(c.owner)}"></label><label>Alamat<input name="address" value="${esc(c.address)}"></label>
  <label>Nomor WhatsApp pesanan acara<input name="wa" required value="${esc(c.wa)}" placeholder="6281234567890"></label>
  ${c.wa === WA_PLACEHOLDER ? '<p class="note">Nomor masih placeholder. Ganti dengan nomor WhatsApp asli Warung Cinta.</p>' : ''}
  <button class="btn">Simpan Pengaturan</button></form></div>
  <div class="panel"><h3>Kategori menu</h3><ul class="l">${c.cats.map(k => `<li><span>${esc(k)}</span><button class="btn danger sm" data-act="catdel" data-id="${esc(k)}">Hapus</button></li>`).join('')}</ul>
  <form data-form="cat" class="fl" style="margin-top:12px"><input name="cat" placeholder="Kategori baru" required maxlength="30"><button class="btn sm">Tambah</button></form>
  <h3 style="margin-top:18px">Data demo</h3><p class="sub" style="margin-bottom:8px">Mengembalikan menu, stok, pengguna, pengaturan, dan transaksi ke data awal.</p>
  <button class="btn danger" data-act="reset">Reset Data Demo</button></div></div>`;
}

/* ---------- Pesanan acara (WhatsApp) ---------- */
const orderRow = () => `<div class="orow"><select name="mid">${menus().map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><input name="mq" type="number" min="1" value="10" aria-label="Porsi"><button type="button" class="ib" data-act="orm">✕</button></div>`;
function orderForm() {
  modal(`<h3>Pesanan Acara</h3><p class="note">Khusus pesanan besar / katering / acara. Pesanan dikirim lewat WhatsApp dan <b>belum</b> tercatat sebagai transaksi.</p>
  <form data-form="order"><label>Nama pemesan<input name="name" required></label><div class="row2"><label>Nomor WhatsApp Anda<input name="phone" type="tel" required placeholder="08xxxxxxxxxx"></label>
  <label>Tanggal kebutuhan<input name="date" type="date" required min="${today()}"></label></div>
  <label>Jenis acara<input name="event" required placeholder="Arisan, ulang tahun, rapat…"></label>
  <label>Daftar menu &amp; jumlah porsi</label><div id="orows">${orderRow()}</div>
  <button type="button" class="btn ghost sm" data-act="oadd">+ Tambah menu</button>
  <label style="margin-top:10px">Catatan tambahan<textarea name="note"></textarea></label>
  <div class="acts"><button type="button" class="btn ghost" data-act="close">Batal</button><button class="btn">Kirim via WhatsApp</button></div></form>`);
}

/* ---------- Halaman ---------- */
const PAGES = { catalog: catalogHTML, dash: dashHTML, pos: posHTML, hist: histHTML, report: reportHTML, stock: stockHTML, amenu: amenuHTML, ausers: ausersHTML, astore: astoreHTML };

/* ---------- Aksi klik ---------- */
const ACT = {
  go: id => go(id), login: () => { S.page = 'login'; render(); },
  guest: () => { S.page = 'catalog'; render(); },
  fill: id => { document.querySelector('[name=email]').value = id; document.querySelector('[name=pw]').value = DEMO_PW; },
  logout: () => { S.user = null; localStorage.removeItem(K.ses); S.cart = []; S.pre = []; S.page = 'catalog'; render(); toast('Anda telah keluar'); },
  reset: () => { if (!confirm('Reset semua data ke data demo awal? Perubahan dan transaksi Anda akan hilang.')) return; resetData(); S.user = null; S.cart = []; S.page = 'catalog'; render(); toast('Data demo dikembalikan'); },
  close: closeModal,
  cat: id => { S.cat = id; refreshList(); },
  padd: id => cartAdd(id),
  cinc: id => cartAdd(id),
  cdec: id => { const c = S.cart.find(x => x.id === id); if (!c) return; c.qty--; if (c.qty <= 0) S.cart = S.cart.filter(x => x.id !== id); refreshCart(); },
  crm: id => { S.cart = S.cart.filter(x => x.id !== id); refreshCart(); },
  cclear: () => { S.cart = []; refreshCart(); },
  tocart: () => $('#cart').scrollIntoView({ behavior: 'smooth' }),
  pay: checkout,
  cancel: cancelTx,
  detail: id => { const t = txs().find(x => x.id === id); if (t) receipt(t); },
  rmode: id => { S.rmode = id; render(); },
  madd: () => menuForm(null), medit: id => menuForm(menus().find(m => m.id === id)),
  mdel: id => { const m = menus().find(x => x.id === id); if (m && confirm(`Hapus menu "${m.name}"? Riwayat transaksi lama tetap tersimpan.`)) { save(K.menu, menus().filter(x => x.id !== id)); render(); toast('Menu dihapus'); } },
  uadd: () => userForm(null), uedit: id => userForm(users().find(u => u.email === id)),
  udel: id => {
    const l = users(), u = l.find(x => x.email === id);
    if (S.user && u.email === S.user.email) return toast('Tidak dapat menghapus akun yang sedang dipakai', true);
    if (u.role === 'admin' && l.filter(x => x.role === 'admin').length < 2) return toast('Minimal harus ada satu admin', true);
    if (confirm(`Hapus pengguna ${u.name}?`)) { save(K.users, l.filter(x => x.email !== id)); render(); toast('Pengguna dihapus'); }
  },
  catdel: id => {
    if (menus().some(m => m.cat === id)) return toast('Kategori masih dipakai oleh menu', true);
    const c = cfg(); c.cats = c.cats.filter(x => x !== id); save(K.set, c); render();
  },
  pradd: id => preAdd(id), preopen: openPre,
  prdec: id => { const c = S.pre.find(x => x.id === id); if (!c) return; c.qty--; if (c.qty <= 0) S.pre = S.pre.filter(x => x.id !== id); preRefresh(); },
  prrm: id => { S.pre = S.pre.filter(x => x.id !== id); preRefresh(); },
  order: orderForm,
  oadd: () => $('#orows').insertAdjacentHTML('beforeend', orderRow()),
  orm: (id, t) => { if (document.querySelectorAll('.orow').length > 1) t.closest('.orow').remove(); }
};
document.addEventListener('click', e => {
  if (e.target.id === 'modal') return closeModal();
  const t = e.target.closest('[data-act]'); if (!t) return;
  if (ACT[t.dataset.act]) ACT[t.dataset.act](t.dataset.id, t, e);
});

/* ---------- Input & perubahan ---------- */
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset.in; if (!k) return;
  if (k === 'q') { S.q = t.value; refreshList(); } else S[k] = t.value;
});
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.ch; if (!k) return;
  if (k === 'rday') { S.rday = t.value || today(); return render(); }
  if (k === 'rmonth') { S.rmonth = t.value || today().slice(0, 7); return render(); }
  const M = menus(), m = M.find(x => x.id === t.dataset.id); if (!m) return;
  if (k === 'stk') { const v = parseInt(t.value, 10); if (isNaN(v) || v < 0) { toast('Jumlah porsi tidak valid', true); return render(); } m.stock = v; }
  if (k === 'avail') m.avail = t.checked;
  if (k === 'shw') m.showStock = t.checked;
  save(K.menu, M); render(); toast('Perubahan disimpan');
});

/* ---------- Form ---------- */
const waNum = n => { n = String(n).replace(/\D/g, ''); return n.startsWith('0') ? '62' + n.slice(1) : n; };
const FORM = {
  login: (f, d) => {
    const u = users().find(x => x.email.toLowerCase() === d.get('email').trim().toLowerCase() && x.pw === d.get('pw'));
    if (!u) return toast('Email atau kata sandi salah', true);
    S.user = { email: u.email, name: u.name, role: u.role }; save(K.ses, S.user); S.page = HOME[u.role]; render(); toast(`Selamat datang, ${u.name}`);
  },
  menu: (f, d) => {
    const M = menus(), name = d.get('name').trim(), price = parseInt(d.get('price'), 10), stock = parseInt(d.get('stock'), 10);
    if (!name || isNaN(price) || price < 0 || isNaN(stock) || stock < 0) return toast('Data menu tidak valid', true);
    const id = d.get('id'), obj = { name, price, stock, cat: d.get('cat'), avail: d.get('avail') === 'on', showStock: d.get('showStock') === 'on' };
    if (id) Object.assign(M.find(m => m.id === id), obj);
    else M.push({ id: 'm' + Date.now(), img: IMG('placeholder'), ...obj });
    save(K.menu, M); closeModal(); render(); toast('Menu disimpan');
  },
  user: (f, d) => {
    const l = users(), old = d.get('old'), email = d.get('email').trim().toLowerCase();
    if (l.some(u => u.email.toLowerCase() === email && u.email !== old)) return toast('Email sudah terdaftar', true);
    const role = d.get('role');
    if (old) {
      const u = l.find(x => x.email === old);
      if (u.role === 'admin' && role !== 'admin' && l.filter(x => x.role === 'admin').length < 2) return toast('Minimal harus ada satu admin', true);
      Object.assign(u, { name: d.get('name').trim(), email, role }); if (d.get('pw')) u.pw = d.get('pw');
      if (S.user && S.user.email === old) { S.user = { email, name: u.name, role }; save(K.ses, S.user); }
    } else l.push({ name: d.get('name').trim(), email, role, pw: d.get('pw') });
    save(K.users, l); closeModal(); render(); toast('Pengguna disimpan');
  },
  store: (f, d) => { const c = cfg(); ['name', 'tagline', 'owner', 'address', 'wa'].forEach(k => { c[k] = d.get(k).trim(); }); save(K.set, c); render(); toast('Pengaturan toko disimpan'); },
  cat: (f, d) => { const c = cfg(), v = d.get('cat').trim(); if (c.cats.some(x => x.toLowerCase() === v.toLowerCase())) return toast('Kategori sudah ada', true); c.cats.push(v); save(K.set, c); render(); },
  pre: (f, d) => {
    const M = menus(), lines = [];
    for (const c of S.pre) {
      const m = M.find(x => x.id === c.id);
      if (!m || stat(m) === 'habis' || c.qty > m.stock) { toast(`Porsi ${m ? m.name : 'menu'} tidak mencukupi, jumlah perlu disesuaikan`, true); return openPre(); }
      lines.push(`- ${c.qty}× ${m.name} (${rp(m.price * c.qty)})`);
    }
    if (!lines.length) return toast('Pilih menu terlebih dahulu', true);
    const c = cfg(), note = d.get('note').trim();
    const msg = `Halo ${c.name}, saya ingin pesan untuk diambil di warung.\n\nNama: ${d.get('name').trim()}\nPerkiraan jam ambil: ${d.get('time')}\n\nPesanan:\n${lines.join('\n')}\n\nTotal perkiraan: ${rp(preTotal())}${note ? `\nCatatan: ${note}` : ''}\n\nMohon dikonfirmasi ketersediaannya. Terima kasih 🙏`;
    window.open(`https://wa.me/${waNum(c.wa)}?text=${encodeURIComponent(msg)}`, '_blank');
    S.pre = []; S.ptime = ''; S.pnote = ''; closeModal(); preRefresh(); toast('Membuka WhatsApp…');
  },
  order: (f, d) => {
    const M = menus(), ids = d.getAll('mid'), qs = d.getAll('mq'), lines = [];
    ids.forEach((id, i) => { const m = M.find(x => x.id === id), q = parseInt(qs[i], 10); if (m && q > 0) lines.push(`- ${q} porsi ${m.name}`); });
    if (!lines.length) return toast('Isi minimal satu menu dengan jumlah porsi', true);
    const c = cfg();
    const msg = `Halo ${c.name}, saya ingin memesan untuk acara.\n\nNama pemesan: ${d.get('name').trim()}\nNo. WhatsApp: ${d.get('phone').trim()}\nJenis acara: ${d.get('event').trim()}\nTanggal kebutuhan: ${fmtDate(d.get('date') + 'T00:00')}\n\nDaftar pesanan:\n${lines.join('\n')}\n${d.get('note').trim() ? `\nCatatan: ${d.get('note').trim()}\n` : ''}\nMohon info ketersediaan dan total biayanya. Terima kasih.`;
    window.open(`https://wa.me/${waNum(c.wa)}?text=${encodeURIComponent(msg)}`, '_blank');
    closeModal(); toast('Membuka WhatsApp…');
  }
};
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (FORM[f.dataset.form]) FORM[f.dataset.form](f, new FormData(f)); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- Mulai ---------- */
function init() {
  if (!load(K.menu) || !load(K.users) || !load(K.set) || !load(K.tx)) resetData();
  // Migrasi: perangkat yang masih menyimpan nomor contoh lama otomatis memakai nomor default baru.
  const c0 = cfg();
  if (c0.ver !== APP_VER) {
    c0.wa = WA_DEFAULT; c0.ver = APP_VER; save(K.set, c0);
    const M0 = menus(); SEED_MENU.forEach(sm => { const m = M0.find(x => x.id === sm.id); if (m) { m.img = sm.img; m.imgs = sm.imgs; } }); save(K.menu, M0);
  }
  const ses = load(K.ses, null);
  const su = ses && users().find(u => u.email === ses.email);
  if (su) { S.user = { email: su.email, name: su.name, role: su.role }; S.page = HOME[su.role]; }
  render();
}
init();
