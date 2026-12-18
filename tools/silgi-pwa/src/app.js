{
'use strict';
const C = Core;
const VERSION = '1.2.0';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IN_ART = !!(window.claude && typeof window.claude.use === 'function');
const KEY = 'sakwan-silgi-v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const SC = C.SCHOOLS, EV = C.EVENTS;
const gname = (g) => (g === 'F' ? '여' : '남');

// ───────── T스쿨 로그인 (tsakwan.kr 과 같은 키를 써서 사이트 로그인을 그대로 공유)
const HUB_URL = 'https://tskool.kr';
const HUB_API = 'https://ts-back-nest-479305.du.r.appspot.com';
const Auth = {
  on: !IN_ART && /^https?:$/.test(location.protocol),
  user: null,
  load() {
    this.user = null;
    try { const t = localStorage.getItem('sakwan_token'), u = localStorage.getItem('sakwan_user'); if (t && u) { const x = JSON.parse(u); if (x && x.id != null) this.user = x; } } catch (e) {}
  },
  loginUrl() { return HUB_URL + '/auth/login?redirect=' + encodeURIComponent(location.origin + location.pathname); },
  async exchange(code) {
    const r = await fetch(HUB_API + '/auth/sso/verify-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, serviceId: 'sakwan' }) });
    if (!r.ok) throw new Error('sso');
    const b = await r.json(), tk = (b.data || b).accessToken;
    const m = await fetch(HUB_API + '/auth/me', { headers: { Authorization: 'Bearer ' + tk } });
    if (!m.ok) throw new Error('me');
    const mb = await m.json(), me = mb.data || mb;
    const user = { id: me.id, userName: me.nickname || me.name || me.userName || '', memberType: me.memberType || me.role || '', email: me.email, domainCode: me.domainCode };
    localStorage.setItem('sakwan_token', tk); localStorage.setItem('sakwan_user', JSON.stringify(user));
    this.user = user;
  },
  logout() { try { localStorage.removeItem('sakwan_token'); localStorage.removeItem('sakwan_user'); } catch (e) {} this.user = null; },
};
if (Auth.on) Auth.load();
const storeKey = () => (Auth.user ? KEY + ':u' + Auth.user.id : KEY);

// ───────── 저장소 (로그인하면 계정별로 따로)
const blank = () => ({ v: 1, settings: { defSchool: 'navy', defGender: 'M', delay: 3, speak: true }, students: [], records: [], nextNo: 1, me: null });
function readStore(k) {
  try {
    const j = JSON.parse(localStorage.getItem(k));
    if (j && j.v === 1) { const b = blank(); return Object.assign(b, j, { settings: Object.assign(b.settings, j.settings || {}) }); }
  } catch (e) {}
  return null;
}
function load() { return readStore(storeKey()) || blank(); }
let S = load();
function save(quiet) {
  try { localStorage.setItem(storeKey(), JSON.stringify(S)); } catch (e) { toast('이 기기에 저장하지 못했어요 — 백업 파일로 보관하세요'); }
  if (!quiet) Sync.schedule();
}

// ───────── 계정 저장 (T스쿨 허브 서버 POST /sakwan/silgi/sync)
// 로그인한 사람이 '계정에 저장'을 눌렀을 때만 올린다. 서버가 아직 없으면(404) 조용히 숨는다.
// 바뀐 것만 올린다: 지난번에 서버와 맞춘 값(snap)과 지금 값을 비교. 지운 것은 snap 에 있는데 지금 없는 것.
// 충돌은 서버가 '나중에 고친 것'으로 정한다. 체중·예시 학생은 올리지 않는다.
const stHash = (x) => JSON.stringify([x.no || 0, x.name, x.school, x.gender, x.id === S.me]);
const rcHash = (x) => JSON.stringify([x.sid, x.ev, +x.v, x.date, x.heard || '']);
const Sync = {
  state: 'off', available: null, remoteCount: 0, timer: null, busy: false, again: false,
  on() { return Auth.on && !!Auth.user && !!(S.sync && S.sync.on); },
  schedule(ms) { if (!this.on()) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.run(), ms == null ? 1500 : ms); },
  async call(body, del) {
    let tk = null; try { tk = localStorage.getItem('sakwan_token'); } catch (e) {}
    const r = await fetch(HUB_API + (del ? '/sakwan/silgi' : '/sakwan/silgi/sync'), {
      method: del ? 'DELETE' : 'POST',
      headers: Object.assign({ Authorization: 'Bearer ' + tk }, del ? {} : { 'Content-Type': 'application/json' }),
      body: del ? undefined : JSON.stringify(body),
    });
    const err = (code) => Object.assign(new Error(code), { code });
    if (r.status === 401) throw err('login');
    if (r.status === 404) throw err('unavailable');
    if (!r.ok) throw err('error');
    const b = await r.json();
    return b && b.data !== undefined ? b.data : b;
  },
  fail(e) {
    this.state = e && e.code === 'login' ? 'login' : e && e.code === 'unavailable' ? 'unavailable' : 'error';
    if (e && e.code === 'unavailable') this.available = false;
  },
  /** 로그인 직후: 서버가 준비됐는지, 계정에 기록이 있는지 본다 (받기만) */
  async probe() {
    if (!Auth.on || !Auth.user || this.on() || this.available !== null) return;
    try { const d = await this.call({ students: [], records: [] }); this.available = true; this.remoteCount = d.records.filter((x) => !x.deleted).length; }
    catch (e) { this.fail(e); }
    renderMe(); if (U.tab === 'set') renderSet();
  },
  enable() { S.sync = { on: true, asked: true, cursor: null, snap: { s: {}, r: {} } }; save(true); this.available = true; this.run(); },
  disable() { S.sync = { on: false, asked: true }; save(true); this.state = 'off'; },
  async run() {
    if (!this.on()) return;
    if (this.busy) { this.again = true; return; }
    if (navigator.onLine === false) { this.state = 'offline'; return; }
    this.busy = true; this.state = 'busy'; syncLine();
    const sy = S.sync; sy.snap = sy.snap || { s: {}, r: {} };
    let changed = false;
    try {
      if (!sy.cursor) changed = this.apply(await this.call({ students: [], records: [] }), {}, {}, true) || changed;
      const now = Date.now(), iso = (t) => new Date(t).toISOString();
      const sentS = {}, sentR = {}, students = [], records = [];
      const demo = new Set(S.students.filter((x) => x.demo).map((x) => x.id));
      S.students.forEach((x) => {
        if (x.demo) return;
        const h = stHash(x); if (sy.snap.s[x.id] === h) return;
        sentS[x.id] = h;
        students.push({ id: x.id, no: Math.max(0, Math.min(99999, x.no | 0)), name: String(x.name || '-').slice(0, 40), school: x.school, gender: x.gender, is_me: x.id === S.me, deleted: false, updated_at: iso(x.u || x.created || now) });
      });
      S.records.forEach((x) => {
        if (demo.has(x.sid)) return;
        const h = rcHash(x); if (sy.snap.r[x.id] === h) return;
        sentR[x.id] = h;
        const o = { id: x.id, student_id: x.sid, event: x.ev, value: +x.v, date: x.date, deleted: false, updated_at: iso(x.u || x.ts || now) };
        if (x.heard) o.heard = String(x.heard).slice(0, 200);
        records.push(o);
      });
      const haveS = new Set(S.students.map((x) => x.id)), haveR = new Set(S.records.map((x) => x.id));
      Object.keys(sy.snap.s).forEach((id) => { if (!haveS.has(id)) { sentS[id] = null; students.push({ id, no: 0, name: '-', school: 'navy', gender: 'M', deleted: true, updated_at: iso(now) }); } });
      Object.keys(sy.snap.r).forEach((id) => { if (!haveR.has(id)) { sentR[id] = null; records.push({ id, student_id: '-', event: 'run', value: 0, date: '2000-01-01', deleted: true, updated_at: iso(now) }); } });
      const B = 2500, n = Math.max(1, Math.ceil(students.length / B), Math.ceil(records.length / B));
      let d = null;
      for (let i = 0; i < n; i++) {
        const body = { students: students.slice(i * B, (i + 1) * B), records: records.slice(i * B, (i + 1) * B) };
        if (sy.cursor) body.since = sy.cursor;
        d = await this.call(body);
      }
      changed = this.apply(d, sentS, sentR, false) || changed;
      sy.cursor = d.cursor; sy.last = Date.now();
      this.state = 'ready'; this.available = true;
    } catch (e) { this.fail(e); }
    save(true);
    this.busy = false;
    if (changed) renderAll(); else { syncLine(); if (U.tab === 'set') renderSet(); }
    if (this.again) { this.again = false; this.schedule(300); }
  },
  /** 서버 응답 반영. 보낸 것은 snap 갱신, 받은 것은 이 기기에서 아직 안 보낸 수정이 없을 때만 덮는다 */
  apply(d, sentS, sentR, first) {
    const sy = S.sync; let changed = false;
    Object.keys(sentS).forEach((id) => { if (sentS[id] === null) delete sy.snap.s[id]; else { const x = stuById(id); if (x && stHash(x) === sentS[id]) sy.snap.s[id] = sentS[id]; } });
    Object.keys(sentR).forEach((id) => { if (sentR[id] === null) delete sy.snap.r[id]; else { const x = S.records.find((r) => r.id === id); if (x && rcHash(x) === sentR[id]) sy.snap.r[id] = sentR[id]; } });
    if (first) {
      // 다른 기기에서 만든 '나'가 계정에 있으면 이 기기의 '나'를 그쪽으로 합친다
      const srvMe = d.students.find((x) => x.is_me && !x.deleted);
      if (srvMe && S.me && S.me !== srvMe.id) {
        const old = S.me;
        S.records.forEach((r) => { if (r.sid === old) { r.sid = srvMe.id; r.u = Date.now(); } });
        S.students = S.students.filter((x) => x.id !== old);
        if (U.stu === old) U.stu = srvMe.id;
        S.me = srvMe.id; changed = true;
      }
    }
    d.students.forEach((x) => {
      const loc = stuById(x.id), dirty = loc && stHash(loc) !== sy.snap.s[x.id];
      if (x.deleted) {
        if (loc && !dirty) { S.students = S.students.filter((y) => y.id !== x.id); S.records = S.records.filter((r) => r.sid !== x.id); if (S.me === x.id) S.me = null; if (U.stu === x.id) U.stu = null; changed = true; }
        if (!dirty) delete sy.snap.s[x.id];
        return;
      }
      if (dirty) return;
      const v = { no: x.no, name: x.name, school: x.school, gender: x.gender, u: Date.parse(x.updated_at) };
      if (!loc) { S.students.push(Object.assign({ id: x.id }, v)); changed = true; }
      else { const before = stHash(loc); Object.assign(loc, v); if (before !== stHash(loc)) changed = true; }
      if (x.is_me && !S.me) { S.me = x.id; if (!U.stu) U.stu = x.id; changed = true; }
      sy.snap.s[x.id] = stHash(stuById(x.id));
    });
    d.records.forEach((x) => {
      const loc = S.records.find((r) => r.id === x.id), dirty = loc && rcHash(loc) !== sy.snap.r[x.id];
      if (x.deleted) {
        if (loc && !dirty) { S.records = S.records.filter((r) => r.id !== x.id); changed = true; }
        if (!dirty) delete sy.snap.r[x.id];
        return;
      }
      if (dirty) return;
      const t = Date.parse(x.updated_at);
      const v = { sid: x.student_id, ev: x.event, v: x.value, date: x.date, heard: x.heard || '', u: t };
      if (!loc) { S.records.push(Object.assign({ id: x.id, ts: t }, v)); changed = true; }
      else { const before = rcHash(loc); Object.assign(loc, v); if (before !== rcHash(loc)) changed = true; }
      sy.snap.r[x.id] = rcHash(S.records.find((r) => r.id === x.id));
    });
    S.nextNo = Math.max(S.nextNo || 1, ...S.students.map((x) => (x.no || 0) + 1));
    return changed;
  },
  async wipeServer() {
    try { await this.call(null, true); if (S.sync) { S.sync.cursor = null; S.sync.snap = { s: {}, r: {} }; } S.sync = { on: false, asked: true }; save(true); this.state = 'off'; toast('계정에 저장된 기록을 지웠어요. 이 기기 기록은 그대로예요'); }
    catch (e) { this.fail(e); toast(e.code === 'login' ? '다시 로그인한 뒤 지워 주세요' : '지우지 못했어요. 잠시 뒤 다시 해 주세요'); }
    renderSet();
  },
  text() {
    if (!Auth.on || !Auth.user) return '';
    if (this.state === 'login') return '로그인이 만료돼 계정 저장이 멈췄어요';
    if (!this.on()) return '';
    if (this.state === 'busy') return '계정과 맞추는 중…';
    if (this.state === 'offline') return '인터넷이 연결되면 계정과 맞춰요';
    if (this.state === 'error') return '계정과 맞추지 못했어요 — 잠시 뒤 다시 해요';
    if (this.state === 'unavailable') return '계정 저장을 준비 중이에요 — 이 기기에 저장돼요';
    const t = S.sync.last ? new Date(S.sync.last) : null;
    return t ? `계정에 저장됨 · ${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}` : '계정에 저장';
  },
};
function syncLine() { const el = $('#syncLine'); if (!el) return; const t = Sync.text(); el.textContent = t; el.hidden = !t; el.classList.toggle('warn', Sync.state === 'login' || Sync.state === 'error'); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

const U = { tab: 'rec', date: C.today(), stu: S.me && S.students.some((x) => x.id === S.me) ? S.me : null, ev: null, logDate: null, std: 'navy', det: null, detDate: null, pending: null, last: null, fresh: new Set(), hands: false };

// ───────── 조회
const stuById = (id) => S.students.find((s) => s.id === id);
const recsOf = (sid, date) => S.records.filter((r) => r.sid === sid && (!date || r.date === date)).sort((a, b) => a.ts - b.ts);
function latestVals(sid, date) { const o = {}; recsOf(sid, date).forEach((r) => { o[r.ev] = r.v; }); return o; }
const datesOfStu = (sid) => Array.from(new Set(S.records.filter((r) => r.sid === sid).map((r) => r.date))).sort().reverse();
const allDates = () => Array.from(new Set(S.records.map((r) => r.date))).sort().reverse();
function fmtDate(d) { const [y, m, dd] = d.split('-'); const w = '일월화수목금토'[new Date(+y, +m - 1, +dd).getDay()]; return `${+m}월 ${+dd}일 (${w})`; }

function scoreLabel(s, ev, v) {
  const r = C.scoreOf(s.school, ev, s.gender, v);
  if (!r) return { t: '', c: '' };
  if (r.na) return { t: SC[s.school].short + ' 종목 아님', c: 'mute' };
  if (r.fail) return { t: '불합격', c: 'bad' };
  if (r.score == null) return { t: '과락 아님 · 배점 미공개', c: 'mute' };
  if (s.school === 'police') return { t: '합격 · 50점', c: 'good' };
  const g = (s.school === 'navy' || s.school === 'nursing') && r.grade ? r.grade + '등급 · ' : '';
  return { t: g + C.fmtScore(r.score) + '점', c: r.below ? 'warn' : '' };
}
function totalText(s, date) {
  const t = C.totalOf(s.school, s.gender, latestVals(s.id, date));
  if (!t.done) return { main: '—', sub: '기록 없음', t };
  const sub = `${t.done}/${t.need}종목`;
  if (SC[s.school].noTable) return { main: t.fail ? '불합격' : '과락 없음', sub, t, bad: t.fail };
  return { main: C.fmtScore(t.sum + t.bonus), sub: `/ ${t.max}점 · ${sub}` + (t.bonus ? ' · 가산 1' : ''), t, bad: t.fail };
}

// ───────── 추이
function seriesOf(sid, ev) {
  const m = {};
  S.records.filter((r) => r.sid === sid && r.ev === ev).sort((a, b) => a.ts - b.ts).forEach((r) => { m[r.date] = r.v; });
  return Object.keys(m).sort().map((d) => ({ d, v: m[d] }));
}
const better = (ev, a, b) => (EV[ev].low ? a < b : a > b);
function bestOf(ev, pts) { return pts.reduce((b, p) => (!b || better(ev, p.v, b.v) ? p : b), null); }
function deltaOf(ev, a, b) {
  const u = EV[ev].unit, diff = b - a;
  if (Math.abs(diff) < 1e-9) return { t: '변화 없음', c: 'mute' };
  const good = EV[ev].low ? diff < 0 : diff > 0, x = Math.abs(diff);
  if (u === 'time') { const t = x >= 60 ? Math.floor(x / 60) + '분 ' + Math.round(x % 60) + '초' : +x.toFixed(1) + '초'; return { t: t + (good ? ' 단축' : ' 늘어남'), c: good ? 'good' : 'bad' }; }
  if (u === 'sec') return { t: x.toFixed(1) + '초 ' + (good ? '단축' : '늘어남'), c: good ? 'good' : 'bad' };
  const unit = { count: '회', cm: 'cm', pct: '%p' }[u] || '';
  return { t: (diff > 0 ? '+' : '−') + +x.toFixed(1) + unit, c: good ? 'good' : 'bad' };
}
function refLines(s, ev) {
  const G = s.gender === 'F' ? 'F' : 'M', t = C.TABLES[s.school] && C.TABLES[s.school][ev], u = EV[ev].unit, low = !!EV[ev].low, out = [];
  const f = (v) => C.fmtVal(ev, v);
  if (t) {
    out.push({ v: t[G][0], label: (s.school === 'army' ? '10점 ' : '만점 ') + f(t[G][0]), k: 'top' });
    if (t.below.fail) { const L = t[G], last = L[L.length - 1], fv = low ? last + (u === 'time' ? 1 : 0.1) : last - 1; out.push({ v: fv, label: '불합격 ' + f(fv), k: 'fail' }); }
  } else if (s.school === 'airforce' && ev === 'run') out.push({ v: C.AF_RUN_FAIL[G], label: '불합격 ' + f(C.AF_RUN_FAIL[G]), k: 'fail' });
  else if (s.school === 'police' && ev === 'circuit') out.push({ v: C.POLICE_PASS, label: '합격선 ' + f(C.POLICE_PASS), k: 'top' });
  return out;
}
const charts = {};
let chartSeq = 0;
function chartSlot(spec) { const id = 'ch' + (++chartSeq); charts[id] = spec; return `<div class="chart" data-chart="${id}" role="img" aria-label="${esc(spec.aria)}"></div>`; }
function drawCharts(root) {
  $$('[data-chart]', root).forEach((el) => {
    const sp = charts[el.dataset.chart]; if (!sp) return;
    const W = Math.max(260, el.clientWidth || 320), H = 176, pl = 10, pr = 10, pt = 26, pb = 26;
    const pts = sp.pts, low = sp.low;
    let vs = pts.map((p) => p.v);
    const top = sp.lines.filter((l) => l.k === 'top');
    vs = vs.concat(top.map((l) => l.v));
    let lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
    const span0 = hi - lo || Math.abs(hi) * 0.1 || 1;
    const fails = sp.lines.filter((l) => l.k === 'fail' && l.v >= lo - span0 * 0.35 && l.v <= hi + span0 * 0.35);
    fails.forEach((l) => { lo = Math.min(lo, l.v); hi = Math.max(hi, l.v); });
    const span = hi - lo || 1; lo -= span * 0.08; hi += span * 0.08;
    const t0 = new Date(pts[0].d).getTime(), t1 = new Date(pts[pts.length - 1].d).getTime();
    const X = (p, i) => (pts.length === 1 ? W / 2 : pl + 16 + ((t1 > t0 ? (new Date(p.d).getTime() - t0) / (t1 - t0) : i / (pts.length - 1)) * (W - pl - pr - 32)));
    const Y = (v) => { const r = (v - lo) / (hi - lo); return pt + (low ? r : 1 - r) * (H - pt - pb); };
    let g = '';
    top.concat(fails).forEach((l) => {
      const y = Y(l.v).toFixed(1), col = l.k === 'fail' ? 'var(--red)' : 'var(--mute)';
      g += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" style="stroke:${col};stroke-width:1.2;stroke-dasharray:5 5"/><text x="${W - pr}" y="${(+y - 5).toFixed(1)}" text-anchor="end" style="fill:${col};font-size:11px;font-weight:600">${esc(l.label)}</text>`;
    });
    if (pts.length > 1) g += `<polyline points="${pts.map((p, i) => X(p, i).toFixed(1) + ',' + Y(p.v).toFixed(1)).join(' ')}" style="fill:none;stroke:var(--navy2);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round"/>`;
    const best = sp.best, many = pts.length > 6;
    let lx = -99, ly = 0, flip = false;
    pts.forEach((p, i) => {
      const x = X(p, i), y = Y(p.v), last = i === pts.length - 1, isBest = best && p.d === best.d;
      g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${last ? 5.5 : 4}" style="fill:${last ? 'var(--navy2)' : 'var(--card)'};stroke:var(--navy2);stroke-width:2"/>`;
      if (!many || i === 0 || last || isBest) {
        flip = x - lx < 40 && Math.abs(y - ly) < 22 ? !flip : false; // 가까운 점끼리는 위·아래로 번갈아
        const ty = flip ? y + 20 : y - 10;
        g += `<text x="${x.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-weight:800">${esc(sp.fmt(p.v))}</text>`;
        lx = x; ly = y;
      }
    });
    let lastX = -99;
    pts.forEach((p, i) => {
      const x = X(p, i);
      if (x - lastX < 46 && i !== pts.length - 1) return;
      if (i === pts.length - 1 && x - lastX < 46 && lastX > 0) g = g.replace(/<text class="xl"[^>]*>[^<]*<\/text>$/, '');
      const [, m, d] = p.d.split('-');
      g += `<text class="xl" x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle" style="fill:var(--mute);font-size:11px">${+m}/${+d}</text>`;
      lastX = x;
    });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${g}</svg>`;
  });
}
const chartRO = 'ResizeObserver' in window ? new ResizeObserver(() => { const v = $('#v-det'); if (v && !v.hidden) drawCharts(v); }) : null;
function trendSection(s) {
  const school = SC[s.school];
  const evs = school.events.concat(C.EVENT_ORDER.filter((ev) => school.events.indexOf(ev) < 0 && S.records.some((r) => r.sid === s.id && r.ev === ev)));
  let html = '', any = false;
  // 총점 추이
  if (!school.noTable) {
    const tp = datesOfStu(s.id).slice().reverse().map((d) => { const t = C.totalOf(s.school, s.gender, latestVals(s.id, d)); return t.done === t.need ? { d, v: +(t.sum + t.bonus).toFixed(2), fail: t.fail } : null; }).filter(Boolean);
    if (tp.length) {
      any = true;
      const dl = tp.length > 1 ? deltaOf('situp', tp[0].v, tp[tp.length - 1].v) : null;
      html += `<div class="trend card"><div class="th"><b>총점</b><span>${tp.length > 1 ? `첫 측정 ${C.fmtScore(tp[0].v)} → 지금 <strong>${C.fmtScore(tp[tp.length - 1].v)}</strong> <em class="${dl.c}">${esc(dl.t.replace('회', '점'))}</em>` : `<strong>${C.fmtScore(tp[0].v)}</strong>점`} <small>/ ${school.max}점</small></span></div>
        ${chartSlot({ pts: tp, low: false, lines: [{ v: school.max, label: '만점 ' + school.max, k: 'top' }], fmt: (v) => C.fmtScore(v), best: null, aria: '총점 추이' })}
        <p class="mute tn">모든 종목을 잰 날만 이었어요.</p></div>`;
    }
  }
  evs.forEach((ev) => {
    const pts = seriesOf(s.id, ev); if (!pts.length) return;
    any = true;
    const first = pts[0], last = pts[pts.length - 1], best = bestOf(ev, pts);
    const dl = pts.length > 1 ? deltaOf(ev, first.v, last.v) : null;
    const sl = scoreLabel(s, ev, last.v);
    html += `<div class="trend card"><div class="th"><b>${esc(EV[ev].name)}</b><span>${pts.length > 1 ? `${esc(C.fmtVal(ev, first.v))} → <strong>${esc(C.fmtVal(ev, last.v))}</strong> <em class="${dl.c}">${esc(dl.t)}</em>` : `<strong>${esc(C.fmtVal(ev, last.v))}</strong>`}</span></div>
      ${chartSlot({ pts, low: !!EV[ev].low, lines: refLines(s, ev), fmt: (v) => C.fmtVal(ev, v), best, aria: EV[ev].name + ' 기록 추이' })}
      <p class="tn"><span class="${sl.c}">지금 ${esc(sl.t)}</span>${pts.length > 1 ? ` · 최고 ${esc(C.fmtVal(ev, best.v))} (${esc(fmtDate(best.d))})` : ' · 기록이 2번 이상 쌓이면 선으로 이어져요'}</p></div>`;
  });
  if (!any) return '';
  return `<h2 class="sec" id="trend">기록 추이 <span class="mute" style="font-size:14px;font-weight:500">위로 갈수록 좋은 기록</span></h2><div class="trends">${html}</div>`;
}

// ───────── 토스트 · 시트
let toastTimer;
function toast(msg, act, fn) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>` + (act ? `<button type="button">${esc(act)}</button>` : '');
  el.hidden = false;
  if (act) $('button', el).onclick = () => { el.hidden = true; fn(); };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, act ? 6000 : 2600);
}
function openSheet(title, html, mount) {
  const box = $('#sheetBox');
  box.innerHTML = `<h3>${esc(title)}<button class="btn small" type="button" data-x>닫기</button></h3>${html}`;
  $('#sheet').hidden = false;
  $('[data-x]', box).onclick = closeSheet;
  if (mount) mount(box);
}
function closeSheet() { $('#sheet').hidden = true; $('#sheetBox').innerHTML = ''; }
$('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

// ───────── 소리로 읽기
let koVoice = null;
function pickVoice() { try { const vs = speechSynthesis.getVoices(); koVoice = vs.find((v) => /^ko/i.test(v.lang)) || null; } catch (e) {} }
if ('speechSynthesis' in window) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
let lastSaid = { t: '', at: 0 };
const compact = (t) => String(t).replace(/[^가-힣0-9a-z.]/gi, '');
function isEcho(t) {
  if (Date.now() - lastSaid.at > 7000 || !lastSaid.t) return false;
  const a = compact(t), b = lastSaid.t;
  if (!a) return true;
  if (a.length >= 4 && b.indexOf(a) >= 0) return true;
  return a.length >= 6 && C.lev(a, b) <= Math.round(Math.max(a.length, b.length) * 0.3);
}
function say(text) {
  if (text) lastSaid = { t: compact(text), at: Date.now() + 1500 + text.length * 60 };
  return new Promise((res) => {
    if (!S.settings.speak || !text || !('speechSynthesis' in window)) return res();
    let done = false;
    const fin = () => { if (done) return; done = true; Voice.mute(false); res(); };
    try {
      Voice.mute(true);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = 1.12; if (koVoice) u.voice = koVoice;
      u.onend = fin; u.onerror = fin;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
      setTimeout(fin, 1500 + text.length * 140);
    } catch (e) { fin(); }
  });
}

// ───────── 음성 인식 (설치형: Web Speech API / 체험 링크: Claude 받아쓰기)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const Voice = {
  kind: null, rec: null, d: null, want: false, muted: false, quietUntil: 0, buf: '', bt: null, lang: 'ko', lock: null,
  init() {
    if (IN_ART) {
      ui.mic(false, '음성 준비 중…'); $('#mic').disabled = true;
      window.claude.use('dictation').then((d) => {
        if (d) { this.kind = 'claude'; this.d = d; this.wire(); } else if (SR) this.kind = 'web';
        $('#mic').disabled = false; ui.mic(false);
        if (!this.kind) ui.msg('이 화면에서는 음성 인식을 쓸 수 없어요. 아래 입력창에서 키보드의 마이크(받아쓰기)를 누르고 말해도 돼요.');
      }).catch(() => { $('#mic').disabled = false; this.kind = SR ? 'web' : null; ui.mic(false); });
    } else {
      this.kind = SR ? 'web' : null;
      if (!SR) ui.msg('이 브라우저는 음성 인식을 지원하지 않아요. 아래 입력창에서 키보드의 마이크(받아쓰기)를 누르고 말하면 똑같이 저장돼요.');
    }
  },
  toggle() {
    ui.msg('');
    if (this.kind === 'claude') {
      if (this.d.active()) { this.want = false; this.d.stop(); return; }
      this.want = true;
      const opt = this.lang ? { language: this.lang } : undefined;
      this.d.start(opt).catch((e) => {
        if (e && e.code === 'unavailable' && this.lang) { this.lang = null; ui.msg('한 번 더 눌러 주세요'); return; }
        ui.msg(reasonText(e && e.code));
      });
      return;
    }
    if (this.kind === 'web') { if (this.rec) { this.want = false; try { this.rec.stop(); } catch (e) {} } else { this.want = true; this.startWeb(); } return; }
    $('#cmd').focus();
    ui.msg('키보드의 마이크(받아쓰기) 버튼을 누르고 말한 뒤 입력을 누르세요.');
  },
  startWeb() {
    let r;
    try { r = new SR(); } catch (e) { this.kind = null; return ui.msg('음성 인식을 시작하지 못했어요'); }
    r.lang = 'ko-KR'; r.interimResults = true; r.maxAlternatives = 3; r.continuous = U.hands;
    r.onstart = () => ui.mic(true);
    r.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          if (this.muted || Date.now() < this.quietUntil) continue;
          ui.interim('');
          handle(Array.from(res).map((a) => a.transcript));
        } else interim += res[0].transcript;
      }
      if (interim && !this.muted) ui.interim(interim);
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { this.want = false; ui.msg('마이크 권한이 꺼져 있어요. 브라우저 주소창의 사이트 설정에서 마이크를 허용하거나, 키보드의 받아쓰기로 입력하세요.'); }
      else if (e.error === 'network') { this.want = false; ui.msg('음성 인식에는 인터넷 연결이 필요해요. 오프라인에서는 키보드 받아쓰기나 직접 입력을 쓰세요.'); }
      else if (e.error === 'audio-capture') { this.want = false; ui.msg('마이크를 찾지 못했어요'); }
    };
    r.onend = () => {
      this.rec = null;
      if (this.want && U.hands && !this.muted) setTimeout(() => { if (this.want && !this.rec && !this.muted) this.startWeb(); }, 200);
      else if (!this.muted) { ui.mic(false); if (!U.hands) this.want = false; }
    };
    this.rec = r;
    try { r.start(); } catch (e) {}
  },
  wire() {
    const d = this.d;
    d.onPartial(({ text }) => { if (this.muted) return; ui.interim((this.buf + ' ' + text).trim()); if (text) this.kick(); });
    d.onFinal(({ text }) => { if (this.muted || Date.now() < this.quietUntil) return; this.buf += text; ui.interim(this.buf.trim()); this.kick(); });
    d.onState(({ state, reason }) => {
      ui.mic(state !== 'idle', state === 'starting' ? '마이크 여는 중…' : null);
      if (state === 'idle') { this.flush(); if (reason && reason !== 'stopped' && reason !== 'viewer_stopped') ui.msg(reasonText(reason)); }
    });
  },
  kick() { clearTimeout(this.bt); this.bt = setTimeout(() => this.flush(), 1100); },
  flush() {
    clearTimeout(this.bt);
    const t = this.buf.trim(); this.buf = '';
    if (!t) return;
    ui.interim('');
    handle([t]);
    if (!U.hands && this.d && this.d.active()) { this.want = false; this.d.stop(); }
  },
  mute(on) {
    if (on) {
      this.muted = true;
      if (this.kind === 'web' && this.rec) { try { this.rec.abort(); } catch (e) {} }
      if (this.kind === 'claude') { clearTimeout(this.bt); this.buf = ''; ui.interim(''); }
    } else if (this.muted) {
      this.muted = false; this.quietUntil = Date.now() + (this.kind === 'claude' ? 1200 : 400);
      if (this.kind === 'web') { if (this.want && U.hands && !this.rec) this.startWeb(); else if (!this.rec) ui.mic(false); }
    }
  },
  stop() {
    this.want = false;
    if (this.kind === 'web' && this.rec) { try { this.rec.stop(); } catch (e) {} }
    if (this.kind === 'claude' && this.d && this.d.active()) this.d.stop();
    U.hands = false; $('#handsfree').checked = false; wake(false);
  },
};
function reasonText(c) {
  return ({ not_granted: '받아쓰기 권한이 꺼져 있어요 — 아래 입력창을 쓰세요', unavailable: '이 화면에서는 받아쓰기를 쓸 수 없어요 — 아래 입력창을 쓰세요',
    rate_limited: '마이크를 다른 곳에서 쓰고 있어요. 잠시 뒤 다시 눌러 주세요', dismissed: '', stopped: '', hidden: '', time_limit: '한 시간이 지나 듣기를 멈췄어요',
    no_gesture: '버튼을 다시 눌러 주세요' })[c] ?? '음성 인식에 문제가 생겼어요. 다시 눌러 주세요';
}
async function wake(on) {
  try {
    if (on && 'wakeLock' in navigator && !Voice.lock) Voice.lock = await navigator.wakeLock.request('screen');
    if (!on && Voice.lock) { Voice.lock.release(); Voice.lock = null; }
  } catch (e) {}
}

const ui = {
  mic(on, label) {
    const b = $('#mic');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? '듣기 멈추기' : '말하기');
    $('#micState').textContent = label || (on ? (U.hands ? '계속 듣는 중 · 누르면 멈춤' : '듣는 중…') : (Voice.kind || !IN_ART ? '눌러서 말하기' : '음성 준비 중…'));
  },
  interim(t) { $('#interim').textContent = t; },
  msg(t) { const m = $('#micMsg'); m.textContent = t || ''; m.hidden = !t; },
};

// ───────── 말 → 처리
function handle(alts, typed) {
  alts = alts.map((a) => String(a || '').trim()).filter(Boolean);
  if (!alts.length) return;
  if (!typed && S.settings.speak && isEcho(alts[0])) return;
  const ctx = { students: S.students, stu: U.stu, ev: U.ev, defSchool: S.settings.defSchool, defGender: S.settings.defGender, today: C.today() };
  let r = null;
  for (const a of alts) {
    const x = C.interpret(a, ctx);
    if (x.cmd || x.addStudent || (x.entries.length && !x.errors.length)) { r = x; break; }
    if (!r) r = x;
  }
  const h = $('#heard'); h.hidden = false; h.textContent = '들은 말: “' + r.text + '”';
  if (r.cmd === 'undo') return undo();
  if (r.cmd === 'save') { if (U.pending) commit(); return; }
  if (r.cmd === 'stop') { if (U.pending) commit(); Voice.stop(); return; }
  if (U.pending) commit();
  if (r.setDate) { U.date = r.setDate; renderRec(); toast('측정일을 ' + fmtDate(r.setDate) + '로 바꿨어요'); say(fmtDate(r.setDate).replace(/ \(.\)$/, '') + ' 기록'); return; }
  if (r.addStudent) return propose({ text: r.text, add: r.addStudent, entries: [] });
  if (r.entries.length) { if (r.setEv) U.ev = r.setEv; return propose({ text: r.text, entries: r.entries, errors: r.errors, date: r.date && r.date !== U.date ? r.date : null }); }
  if (r.setStu) { U.stu = r.setStu; renderCtx(); say(stuById(r.setStu).name); return; }
  if (r.setNew) return propose({ text: r.text, add: r.setNew, entries: [] });
  if (r.setEv) { U.ev = r.setEv; renderCtx(); say(EV[r.setEv].name); return; }
  showErrors(r.errors.length ? r.errors : ['알아듣지 못했어요']);
}
function showErrors(errs) {
  $('#pending').innerHTML = `<div class="pend"><p class="perr">${errs.map(esc).join('<br>')}</p><div class="pact"><button class="btn" type="button" id="pX">닫기</button></div></div>`;
  $('#pX').onclick = () => { $('#pending').innerHTML = ''; };
  say('다시 말해 주세요');
}

function entryStudent(e) { return e.sid ? stuById(e.sid) : { name: e.newName, school: e.school, gender: e.gender, isNew: true }; }
function spoken(p) {
  if (p.add) return `${p.add.name} 학생 추가`;
  return (p.date ? fmtDate(p.date).replace(/ \(.\)$/, '') + ', ' : '') + p.entries.slice(0, 3).map((e) => {
    const s = entryStudent(e);
    const sc = scoreLabel(s, e.ev, e.v);
    return `${s.name} ${EV[e.ev].name} ${C.sayVal(e.ev, e.v)}${sc.t && sc.c !== 'mute' ? ', ' + sc.t.replace(' · ', ' ') : ''}`;
  }).join('. ') + (p.entries.length > 3 ? ` 외 ${p.entries.length - 3}건` : '');
}
function propose(p) {
  U.pending = p;
  renderPending();
  const needTap = p.entries.some((e) => e.warn) || (p.errors && p.errors.length) || S.settings.delay < 0;
  if (!needTap && S.settings.delay === 0) { say(spoken(p)); commit(); return; }
  say(spoken(p)).then(() => {
    if (U.pending !== p || needTap) return;
    const bar = $('#pbar');
    if (bar) { bar.style.animationDuration = S.settings.delay + 's'; bar.classList.add('go'); }
    p.timer = setTimeout(() => { if (U.pending === p) commit(); }, S.settings.delay * 1000);
  });
}
function renderPending() {
  const p = U.pending, el = $('#pending');
  if (!p) { el.innerHTML = ''; return; }
  let rows = '';
  if (p.add) rows = `<div class="pe"><div class="who">${esc(p.add.name)} <span class="tag">새 학생</span><span>${esc(SC[p.add.school].short)} · ${gname(p.add.gender)}</span></div><p class="hint">학생 명단에 추가해요</p></div>`;
  rows += p.entries.map((e) => {
    const s = entryStudent(e), sc = scoreLabel(s, e.ev, e.v);
    return `<div class="pe"><div class="who">${esc(s.name)}${s.isNew ? ' <span class="tag">새 학생</span>' : ''}<span>${esc(SC[s.school].short)} · ${gname(s.gender)}</span></div>
      <div class="what"><span>${esc(EV[e.ev].name)}</span><strong>${esc(C.fmtVal(e.ev, e.v))}</strong><em class="${sc.c}">${esc(sc.t)}</em></div>
      ${e.kg ? `<p class="hint">악력 ${e.kg}kg ÷ 체중 → ${e.v}%</p>` : ''}
      ${e.heard ? `<p class="hint">“${esc(e.heard)}”를 ${esc(s.name)}(으)로 들었어요</p>` : ''}
      ${e.warn ? `<p class="hint warn">${esc(e.warn)} — 맞으면 저장을 누르세요</p>` : ''}</div>`;
  }).join('');
  const errs = p.errors && p.errors.length ? `<p class="perr">${p.errors.map(esc).join('<br>')}</p>` : '';
  if (p.date) rows = `<p class="pdate">${esc(fmtDate(p.date))} 기록으로 저장해요</p>` + rows;
  const wait = S.settings.delay > 0 && !p.entries.some((e) => e.warn) && !errs ? `<div class="pbar"><i id="pbar"></i></div>` : '';
  el.innerHTML = `<div class="pend">${rows}${errs}${wait}<div class="pact"><button class="btn" type="button" id="pCancel">취소</button><button class="btn primary" type="button" id="pSave">저장</button></div></div>`;
  $('#pCancel').onclick = cancelPending;
  $('#pSave').onclick = commit;
}
function cancelPending() {
  const p = U.pending; if (!p) return;
  clearTimeout(p.timer); U.pending = null; renderPending(); toast('취소했어요');
}
function newStudent(o) {
  const s = { id: uid(), no: S.nextNo++, name: o.name, school: o.school || S.settings.defSchool, gender: o.gender || S.settings.defGender, created: Date.now(), u: Date.now() };
  if (o.weight) s.weight = o.weight;
  if (o.demo) s.demo = true;
  S.students.push(s);
  return s;
}
function commit() {
  const p = U.pending; if (!p) return;
  clearTimeout(p.timer); U.pending = null;
  const batch = { recs: [], stus: [] };
  const made = {};
  if (p.add) { const ex = S.students.find((s) => s.name === p.add.name); const s = ex || newStudent(p.add); if (!ex) batch.stus.push(s.id); U.stu = s.id; }
  p.entries.forEach((e) => {
    let sid = e.sid;
    if (!sid) {
      if (!made[e.newName]) { const ex = S.students.find((s) => s.name === e.newName); const s = ex || newStudent({ name: e.newName, school: e.school, gender: e.gender }); if (!ex) batch.stus.push(s.id); made[e.newName] = s.id; }
      sid = made[e.newName];
    }
    const r = { id: uid(), sid, ev: e.ev, v: e.v, date: p.date || U.date, ts: Date.now(), u: Date.now(), heard: p.text };
    if (e.kg) r.kg = e.kg;
    S.records.push(r); batch.recs.push(r.id);
    U.stu = sid; U.ev = e.ev;
  });
  save();
  U.last = batch; U.fresh = new Set(batch.recs);
  renderPending(); renderAll();
  const n = batch.recs.length;
  toast(n ? (p.date ? `${fmtDate(p.date)}에 ${n}건 저장했어요` : `${n}건 저장했어요`) : '학생을 추가했어요', '되돌리기', undo);
}
function undo() {
  if (U.pending) return cancelPending();
  const b = U.last;
  if (!b) { toast('되돌릴 기록이 없어요'); return; }
  S.records = S.records.filter((r) => b.recs.indexOf(r.id) < 0);
  S.students = S.students.filter((s) => b.stus.indexOf(s.id) < 0 || S.records.some((r) => r.sid === s.id));
  if (U.stu && !stuById(U.stu)) U.stu = null;
  U.last = null; save(); renderAll(); toast('되돌렸어요'); say('취소했어요');
}

// ───────── 측정 화면
function renderCtx() {
  const s = U.stu && stuById(U.stu);
  $('#ctxStuT').textContent = s ? `${s.no}. ${s.name} · ${SC[s.school].short}` : '말하면 정해져요';
  $('#ctxEvT').textContent = U.ev ? EV[U.ev].name : '말하면 정해져요';
  $('#ctxStu').classList.toggle('on', !!s);
  $('#ctxEv').classList.toggle('on', !!U.ev);
}
function renderRec() {
  renderCtx(); renderMe(); syncLine();
  $('#recDate').value = U.date;
  const isToday = U.date === C.today();
  $('#recTitle').textContent = isToday ? '오늘 기록' : fmtDate(U.date) + ' 기록';
  const recs = S.records.filter((r) => r.date === U.date).sort((a, b) => b.ts - a.ts);
  $('#recCount').textContent = recs.length ? recs.length + '건' : '';
  $('#recList').innerHTML = recs.map((r) => {
    const s = stuById(r.sid); if (!s) return '';
    const sc = scoreLabel(s, r.ev, r.v);
    return `<li class="${U.fresh.has(r.id) ? 'fresh' : ''}"><div class="rl"><button type="button" data-stu="${s.id}"><b>${esc(s.name)}</b><span class="ev">${esc(EV[r.ev].name)}</span></button>
      <div><span class="v">${esc(C.fmtVal(r.ev, r.v))}</span><span class="s ${sc.c}">${esc(sc.t)}</span></div></div>
      <button class="more" type="button" data-edit="${r.id}" aria-label="고치기">⋯</button></li>`;
  }).join('');
  const em = $('#recEmpty');
  em.hidden = recs.length > 0;
  if (!recs.length) {
    em.innerHTML = S.students.length
      ? '아직 이날 기록이 없어요. 마이크를 누르고 이름 · 종목 · 기록을 말하세요.'
      : '학생 명단이 비어 있어요. 그냥 말하면 처음 듣는 이름은 새 학생으로 추가돼요.<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" type="button" id="demoBtn">예시 학생 3명으로 둘러보기</button></div>';
    const db = $('#demoBtn'); if (db) db.onclick = loadDemo;
  }
}
$('#recList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-edit]'); if (b) return editRecord(b.dataset.edit);
  const s = e.target.closest('[data-stu]'); if (s) return openDetail(s.dataset.stu);
});
$('#recDate').addEventListener('change', (e) => { if (e.target.value) { U.date = e.target.value; renderRec(); } });
$('#mic').addEventListener('click', () => Voice.toggle());
$('#handsfree').addEventListener('change', (e) => {
  U.hands = e.target.checked; wake(U.hands);
  if (U.hands && Voice.kind === 'web' && !Voice.rec) { Voice.want = true; Voice.startWeb(); }
  else if (U.hands && Voice.kind === 'claude' && !Voice.d.active()) Voice.toggle();
  else if (!U.hands) { if (Voice.rec || (Voice.d && Voice.d.active())) Voice.stop(); }
  ui.mic(Voice.rec || (Voice.d && Voice.d.active()));
});
$('#cmdForm').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#cmd').value.trim(); if (!v) return; $('#cmd').value = ''; handle([v], true); });
$('#ctxStu').addEventListener('click', () => {
  const list = S.students.slice().sort((a, b) => a.no - b.no);
  openSheet('지금 측정할 학생', `<ul class="pick"><li><button type="button" data-v="" aria-pressed="${!U.stu}">정하지 않음 <small>말할 때 이름을 같이 말해요</small></button></li>${list.map((s) => `<li><button type="button" data-v="${s.id}" aria-pressed="${U.stu === s.id}">${s.no}. ${esc(s.name)}<small>${esc(SC[s.school].short)} · ${gname(s.gender)}</small></button></li>`).join('')}</ul>`, (box) => {
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; U.stu = b.dataset.v || null; closeSheet(); renderCtx(); });
  });
});
$('#ctxEv').addEventListener('click', () => {
  const s = U.stu && stuById(U.stu);
  const mine = s ? SC[s.school].events : [];
  const groups = C.SCHOOL_ORDER.map((k) => [k, SC[k].events]);
  const btn = (ev) => `<li><button type="button" data-v="${ev}" aria-pressed="${U.ev === ev}">${esc(EV[ev].name)}<small>${esc(EV[ev].sub)}</small></button></li>`;
  const seen = new Set();
  let html = '<ul class="pick"><li><button type="button" data-v="" aria-pressed="' + !U.ev + '">정하지 않음</button></li>';
  if (s) { html += `<li class="grp">${esc(s.name)} · ${esc(SC[s.school].short)} 종목</li>` + mine.map(btn).join(''); mine.forEach((x) => seen.add(x)); }
  groups.forEach(([k, evs]) => { const rest = evs.filter((x) => !seen.has(x)); if (!rest.length) return; rest.forEach((x) => seen.add(x)); html += `<li class="grp">${esc(SC[k].short)}</li>` + rest.map(btn).join(''); });
  openSheet('지금 측정할 종목', html + '</ul>', (box) => {
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; U.ev = b.dataset.v || null; closeSheet(); renderCtx(); });
  });
});

function editRecord(id) {
  const r = S.records.find((x) => x.id === id); if (!r) return;
  const s = stuById(r.sid);
  const evOpts = C.EVENT_ORDER.map((ev) => `<option value="${ev}" ${ev === r.ev ? 'selected' : ''}>${esc(EV[ev].name)}</option>`).join('');
  openSheet(`${s.name} 기록 고치기`, `<form id="erF" class="addform" style="margin:0">
    <label class="f">종목<select id="erEv">${evOpts}</select></label>
    <label class="f">기록 <span id="erHint"></span><input type="text" id="erV" value="${esc(C.fmtVal(r.ev, r.v))}"></label>
    <label class="f">측정일<input type="date" id="erD" value="${r.date}"></label>
    ${r.heard ? `<p class="mute" style="margin:0;font-size:13px">들은 말: “${esc(r.heard)}”</p>` : ''}
    <div class="row"><button class="btn primary grow" type="submit">저장</button><button class="btn danger" type="button" id="erDel">삭제</button></div></form>`, (box) => {
    const hint = () => { const u = EV[$('#erEv', box).value].unit; $('#erHint', box).textContent = { time: '예) 6:30', count: '예) 45', sec: '예) 9.8', cm: '예) 230', pct: '예) 70.5' }[u]; };
    hint(); $('#erEv', box).onchange = hint;
    $('#erF', box).onsubmit = (e) => {
      e.preventDefault();
      const ev = $('#erEv', box).value;
      const pv = C.parseValue(ev, C.clean($('#erV', box).value), s);
      if (pv.v == null || isNaN(pv.v)) { toast('기록을 읽지 못했어요'); return; }
      r.ev = ev; r.v = pv.v; r.date = $('#erD', box).value || r.date; r.edited = r.u = Date.now();
      save(); closeSheet(); renderAll(); toast('고쳤어요');
    };
    $('#erDel', box).onclick = () => {
      const idx = S.records.indexOf(r); S.records.splice(idx, 1); save(); closeSheet(); renderAll();
      toast('삭제했어요', '되돌리기', () => { r.u = Date.now(); S.records.splice(idx, 0, r); save(); renderAll(); });
    };
  });
}

// ───────── 학생 화면
function schoolOptions(sel) { return C.SCHOOL_ORDER.map((k) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(SC[k].name)}</option>`).join(''); }
function renderStu() {
  const q = $('#stuSearch').value.trim();
  const list = S.students.filter((s) => !q || s.name.indexOf(q) >= 0).sort((a, b) => a.no - b.no);
  $('#stuCount').textContent = S.students.length ? S.students.length + '명' : '';
  $('#stuList').innerHTML = list.map((s) => {
    const d = datesOfStu(s.id)[0];
    const t = d ? totalText(s, d) : { main: '—', sub: '기록 없음' };
    const ds = datesOfStu(s.id);
    if (ds.length > 1 && !SC[s.school].noTable) {
      const a = C.totalOf(s.school, s.gender, latestVals(s.id, ds[1])), b = C.totalOf(s.school, s.gender, latestVals(s.id, ds[0]));
      if (a.done === a.need && b.done === b.need) { const df = +((b.sum + b.bonus) - (a.sum + a.bonus)).toFixed(2); if (df) t.sub += ` · 지난번 ${df > 0 ? '+' : '−'}${Math.abs(df)}`; }
    }
    return `<li><button class="stu" type="button" data-stu="${s.id}"><span class="no">${s.no}</span><span><span class="nm">${esc(s.name)}</span>${s.id === S.me ? ' <span class="tag">나</span>' : ''}${s.demo ? ' <span class="tag">예시</span>' : ''}<br><span class="meta">${esc(SC[s.school].short)} · ${gname(s.gender)}${d ? ' · ' + fmtDate(d) : ''}</span></span>
      <span class="tot ${t.bad ? 'bad' : ''}">${esc(t.main)}<small>${esc(t.sub)}</small></span></button></li>`;
  }).join('');
  const em = $('#stuEmpty');
  em.hidden = list.length > 0;
  em.textContent = S.students.length ? '찾는 이름이 없어요' : '아직 학생이 없어요. 학생 추가를 누르거나, 측정 화면에서 이름을 말하면 바로 추가돼요.';
}
$('#stuList').addEventListener('click', (e) => { const b = e.target.closest('[data-stu]'); if (b) openDetail(b.dataset.stu); });
$('#stuSearch').addEventListener('input', renderStu);
$('#btnAdd').addEventListener('click', () => { const f = $('#addForm'); f.hidden = !f.hidden; if (!f.hidden) { $('#addSchool').innerHTML = schoolOptions(S.settings.defSchool); $('#addGender').value = S.settings.defGender; $('#addName').focus(); } });
$('#addCancel').addEventListener('click', () => { $('#addForm').hidden = true; });
$('#addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  let n = 0;
  const bulk = $('#addBulk').value.trim();
  if (bulk) bulk.split(/\n+/).forEach((line) => {
    const h = C.readHead(line.trim());
    if (h.name && !S.students.some((s) => s.name === h.name)) { newStudent({ name: h.name, school: h.school || $('#addSchool').value, gender: h.gender || $('#addGender').value }); n++; }
  });
  const name = $('#addName').value.trim().replace(/\s+/g, '');
  if (name) {
    if (S.students.some((s) => s.name === name)) toast('같은 이름이 이미 있어요');
    else { newStudent({ name, school: $('#addSchool').value, gender: $('#addGender').value, weight: +$('#addWeight').value || null }); n++; }
  }
  if (!n) { if (!name && !bulk) toast('이름을 넣어 주세요'); return; }
  save(); $('#addName').value = ''; $('#addWeight').value = ''; $('#addBulk').value = '';
  renderAll(); toast(`${n}명 추가했어요`);
});
$('#addName').removeAttribute('required');

// ───────── 학생 상세
function openDetail(sid) { U.det = sid; U.detDate = null; go('det'); }
function renderDet() {
  const s = stuById(U.det), el = $('#v-det');
  if (!s) { go('stu'); return; }
  const dates = datesOfStu(s.id);
  const d = U.detDate && dates.indexOf(U.detDate) >= 0 ? U.detDate : dates[0];
  const school = SC[s.school];
  let body = '';
  if (d) {
    const vals = latestVals(s.id, d);
    const tt = totalText(s, d), t = tt.t;
    body += `<div class="dates" style="margin-top:4px">${dates.map((x) => `<button type="button" class="btn small" data-d="${x}" aria-pressed="${x === d}" style="${x === d ? 'background:var(--navy);color:#fff;border-color:var(--navy)' : ''}">${fmtDate(x)}</button>`).join('')}</div>
      <div class="big"><strong class="${tt.bad ? 'bad' : ''}">${esc(tt.main)}</strong><span>${esc(tt.sub)}</span></div>
      ${t.fail ? '<p class="bad" style="margin:0">과락 종목이 있어요</p>' : ''}
      <div class="evrows card">${school.events.map((ev) => {
        const v = vals[ev], r = v == null ? null : C.scoreOf(s.school, ev, s.gender, v);
        const tbl = C.TABLES[s.school] && C.TABLES[s.school][ev];
        const mx = tbl ? tbl.scores[0] : s.school === 'police' ? 50 : null;
        const pct = r && r.score != null && mx ? Math.max(4, Math.round((r.score / mx) * 100)) : r && r.fail ? 100 : 0;
        const sl = v == null ? { t: '아직 없음', c: 'mute' } : scoreLabel(s, ev, v);
        return `<div class="evr"><span class="n">${esc(EV[ev].name)}</span><span class="v">${v == null ? '—' : esc(C.fmtVal(ev, v))}</span>
          <div class="s"><div class="meter ${r && r.fail ? 'f' : ''}"><i style="width:${pct}%"></i></div><span class="${sl.c}">${esc(sl.t)}</span></div></div>`;
      }).join('')}</div>`;
    // 같은 기록 다른 학교
    if (['navy', 'airforce', 'nursing'].indexOf(s.school) >= 0 && (vals.run != null || vals.situp != null || vals.pushup != null)) {
      body += `<h2 class="sec">같은 기록, 다른 학교 기준</h2><div class="cmp">${['navy', 'nursing', 'airforce'].map((k) => {
        const x = C.totalOf(k, s.gender, vals);
        const main = SC[k].noTable ? (x.fail ? '불합격' : '과락 없음') : (x.fail ? '불합격' : C.fmtScore(x.sum));
        return `<div><span class="mute">${esc(SC[k].short)}${k === s.school ? ' (목표)' : ''}</span><b class="${x.fail ? 'bad' : ''}">${esc(main)}</b><span class="mute" style="font-size:13px">${SC[k].noTable ? '배점 미공개' : '/ ' + x.max + '점'}</span></div>`;
      }).join('')}</div>`;
    }
    body += trendSection(s);
    // 측정 이력
    if (dates.length) {
      body += `<h2 class="sec">측정 이력</h2><div class="tblwrap"><table><thead><tr><th>날짜</th>${school.events.map((ev) => `<th class="r">${esc(EV[ev].name)}</th>`).join('')}<th class="r">합계</th></tr></thead><tbody>${dates.map((x) => {
        const vv = latestVals(s.id, x), tx = totalText(s, x);
        return `<tr><td>${fmtDate(x)}</td>${school.events.map((ev) => `<td class="r">${vv[ev] == null ? '—' : esc(C.fmtVal(ev, vv[ev]))}</td>`).join('')}<td class="r ${tx.bad ? 'bad' : ''}"><b>${esc(tx.main)}</b></td></tr>`;
      }).join('')}</tbody></table></div>`;
      const other = S.records.filter((r) => r.sid === s.id && school.events.indexOf(r.ev) < 0);
      if (other.length) body += `<p class="mute" style="font-size:14px">${esc(school.short)} 종목이 아닌 기록 ${other.length}건은 점수에 넣지 않았어요 (기록 화면에서 볼 수 있어요).</p>`;
    }
  } else body += '<div class="empty card">아직 기록이 없어요. 측정 화면에서 이 학생 이름과 기록을 말하세요.</div>';

  el.innerHTML = `<button class="back" type="button" id="detBack">‹ 학생 목록</button>
    <div class="hero"><h2>${esc(s.name)}</h2><span class="mute">${s.no}번 · ${esc(school.name)} · ${gname(s.gender)}${s.weight ? ' · ' + s.weight + 'kg' : ''}</span></div>
    <div class="row"><button class="btn primary small" type="button" id="detMeasure">이 학생 측정하기</button><button class="btn small" type="button" id="detEdit">정보 고치기</button></div>
    ${body}`;
  drawCharts(el); if (chartRO) { chartRO.disconnect(); chartRO.observe(el); }
  $('#detBack').onclick = () => go('stu');
  $('#detMeasure').onclick = () => { U.stu = s.id; if (!U.ev || school.events.indexOf(U.ev) < 0) U.ev = school.events[0]; go('rec'); };
  $('#detEdit').onclick = () => editStudent(s);
  $$('[data-d]', el).forEach((b) => { b.onclick = () => { U.detDate = b.dataset.d; renderDet(); }; });
}
function editStudent(s) {
  openSheet('학생 정보', `<form id="esF" class="addform" style="margin:0">
    <label class="f">이름<input type="text" id="esName" value="${esc(s.name)}"></label>
    <div class="two"><label class="f">번호<input type="number" id="esNo" value="${s.no}" min="1" inputmode="numeric"></label>
    <label class="f">성별<select id="esG"><option value="M" ${s.gender === 'M' ? 'selected' : ''}>남</option><option value="F" ${s.gender === 'F' ? 'selected' : ''}>여</option></select></label></div>
    <label class="f">목표 학교 — 바꾸면 점수도 그 학교 기준으로 다시 계산돼요<select id="esS">${schoolOptions(s.school)}</select></label>
    <label class="f">체중 kg (육사 상대악력 계산용)<input type="number" id="esW" value="${s.weight || ''}" step="0.1" inputmode="decimal"></label>
    <div class="row"><button class="btn primary grow" type="submit">저장</button><button class="btn danger" type="button" id="esDel">학생 삭제</button></div></form>`, (box) => {
    $('#esF', box).onsubmit = (e) => {
      e.preventDefault();
      const nm = $('#esName', box).value.trim().replace(/\s+/g, '');
      if (!nm) return toast('이름을 넣어 주세요');
      s.name = nm; s.no = +$('#esNo', box).value || s.no; s.gender = $('#esG', box).value; s.school = $('#esS', box).value; s.u = Date.now();
      const w = +$('#esW', box).value; if (w) s.weight = w; else delete s.weight;
      save(); closeSheet(); renderAll(); toast('저장했어요');
    };
    $('#esDel', box).onclick = (e) => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '기록까지 모두 삭제 — 한 번 더 누르세요'; return; }
      S.students = S.students.filter((x) => x.id !== s.id); S.records = S.records.filter((r) => r.sid !== s.id);
      if (U.stu === s.id) U.stu = null;
      if (S.me === s.id) S.me = null;
      save(); closeSheet(); go('stu'); toast('삭제했어요');
    };
  });
}

// ───────── 기록 화면
function renderLog() {
  const ds = allDates();
  if (!U.logDate || ds.indexOf(U.logDate) < 0) U.logDate = ds[0] || null;
  $('#dates').innerHTML = ds.map((d) => `<button type="button" class="btn small" data-d="${d}" style="${d === U.logDate ? 'background:var(--navy);color:#fff;border-color:var(--navy)' : ''}">${fmtDate(d)}</button>`).join('');
  $('#btnCsvDay').hidden = !U.logDate;
  if (!U.logDate) { $('#logBody').innerHTML = '<div class="empty">아직 측정 기록이 없어요.</div>'; return; }
  const day = S.records.filter((r) => r.date === U.logDate);
  const sids = Array.from(new Set(day.map((r) => r.sid))).map(stuById).filter(Boolean);
  let html = `<p class="mute" style="margin:8px 0 0">${sids.length}명 · ${day.length}건</p>`;
  C.SCHOOL_ORDER.forEach((k) => {
    const group = sids.filter((s) => s.school === k).sort((a, b) => a.no - b.no);
    if (!group.length) return;
    html += `<div class="school"><h3>${esc(SC[k].name)} · ${group.length}명</h3><p class="mute" style="margin:-4px 0 8px;font-size:13px">${esc(SC[k].cut)}</p><div class="lcards">${group.map((s) => {
      const vals = latestVals(s.id, U.logDate), tx = totalText(s, U.logDate);
      const evs = SC[k].events.concat(Object.keys(vals).filter((ev) => SC[k].events.indexOf(ev) < 0));
      return `<button class="lc" type="button" data-stu="${s.id}" style="text-align:left;font:inherit;color:inherit"><div class="h"><b>${s.no}. ${esc(s.name)} <span class="mute" style="font-weight:500;font-size:13px">${gname(s.gender)}</span></b><strong class="${tx.bad ? 'bad' : ''}">${esc(tx.main)}</strong></div>
        <ul>${evs.map((ev) => { const v = vals[ev]; const sl = v == null ? { t: '', c: '' } : scoreLabel(s, ev, v); return `<li><span>${esc(EV[ev].name)}</span><span>${v == null ? '—' : `<b>${esc(C.fmtVal(ev, v))}</b> <span class="${sl.c}">${esc(sl.t)}</span>`}</span></li>`; }).join('')}</ul></button>`;
    }).join('')}</div></div>`;
  });
  $('#logBody').innerHTML = html;
}
$('#dates').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) { U.logDate = b.dataset.d; renderLog(); } });
$('#logBody').addEventListener('click', (e) => { const b = e.target.closest('[data-stu]'); if (b) openDetail(b.dataset.stu); });

// ───────── 기준 화면
function rangeCells(sc, ev, G) {
  const t = C.TABLES[sc][ev], L = t[G], low = !!EV[ev].low, unit = EV[ev].unit;
  const f = (v) => (unit === 'time' ? C.fmtVal(ev, v) : unit === 'pct' || unit === 'sec' ? (+v).toFixed(1) : String(v));
  return L.map((lim, i) => {
    if (sc === 'army') return f(lim) + (low ? ' 이내' : ' 이상');
    if (i === 0) return f(lim) + (low ? ' 이내' : ' 이상');
    return low ? f(L[i - 1] + 1) + ' ~ ' + f(lim) : f(lim) + ' ~ ' + f(L[i - 1] - 1);
  });
}
function renderStd() {
  $('#stdSeg').innerHTML = C.SCHOOL_ORDER.map((k) => `<button type="button" data-s="${k}" aria-pressed="${k === U.std}">${esc(SC[k].short)}</button>`).join('');
  const k = U.std, sch = SC[k];
  let html = `<div class="sum"><h3>${esc(sch.name)} 체력검정</h3><p>${esc(sch.note)}</p><span class="cut">${esc(sch.cut)}</span></div>`;
  if (C.TABLES[k]) {
    sch.events.forEach((ev) => {
      const t = C.TABLES[k][ev], M = rangeCells(k, ev, 'M'), F = rangeCells(k, ev, 'F');
      const graded = k !== 'army';
      const belowM = belowText(k, ev, 'M'), belowF = belowText(k, ev, 'F');
      html += `<div class="evtbl"><h3>${esc(EV[ev].name)}<small>${esc(EV[ev].sub)}</small></h3><div class="tblwrap"><table><thead><tr>${graded ? '<th>등급</th>' : ''}<th class="r">점수</th><th>남</th><th>여</th></tr></thead><tbody>${t.scores.map((s, i) => `<tr>${graded ? `<td>${i + 1}</td>` : ''}<td class="r"><b>${C.fmtScore(s)}</b></td><td>${esc(M[i])}</td><td>${esc(F[i])}</td></tr>`).join('')}
        <tr>${graded ? '<td>—</td>' : ''}<td class="r ${t.below.fail ? 'bad' : ''}">${t.below.fail ? '불합격' : C.fmtScore(t.below.score)}</td><td>${esc(belowM)}</td><td>${esc(belowF)}</td></tr></tbody></table></div></div>`;
    });
  } else if (k === 'airforce') {
    html += `<div class="card"><p style="margin:0">공사는 오래달리기 65점 · 윗몸일으키기 45점 · 팔굽혀펴기 40점, 합계 150점입니다. 종목별 세부 배점표는 모집요강에 싣지 않고 공사 입학처 홈페이지에 따로 공지합니다.</p>
      <p style="margin:10px 0 0">그래서 이 앱은 공사 지망생의 <b>기록과 과락 여부</b>만 보여 줍니다. 윗몸일으키기·팔굽혀펴기는 별도 과락이 없고 미실시하면 0점입니다.</p></div>`;
  } else if (k === 'police') {
    html += `<div class="card"><p style="margin:0">순환식 체력검사 한 종목. 장애물 달리기 6회(매트·5계단 왕복·허들) → 1.5m 장벽 → 0.9m 장대허들 왕복 3회 → 27kg 기구 당기기·밀기 각 3회 → 72kg 더미 10.7m 끌기 → 권총 방아쇠 당기기(주손 16 · 반대손 15).</p>
      <p style="margin:10px 0 0"><b>5분 10초 이하 합격 (50점) · 초과 불합격.</b> 등급 없음, 개인별 1회, 재응시 없음.</p></div>`;
  }
  html += `<p class="src">출처: ${esc(sch.src)}. 실제 판정은 각 학교가 합니다.</p>`;
  $('#stdBody').innerHTML = html;
}
function belowText(k, ev, G) {
  const L = C.TABLES[k][ev][G], low = !!EV[ev].low, unit = EV[ev].unit;
  const last = L[L.length - 1];
  if (unit === 'time') return C.fmtVal(ev, last + 1) + ' 이상';
  if (low) return (last + 0.1).toFixed(1) + ' 이상';
  if (unit === 'count' || unit === 'cm') return (last - 1) + ' 이하';
  return (last - 0.1).toFixed(1) + ' 이하';
}
$('#stdSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) { U.std = b.dataset.s; renderStd(); } });

// ───────── 설정
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (U.tab === 'set') renderSet(); });
window.addEventListener('appinstalled', () => { installEvt = null; toast('설치했어요'); });
function renderSet() {
  $('#setSchool').innerHTML = schoolOptions(S.settings.defSchool);
  $('#setGender').value = S.settings.defGender;
  $('#setDelay').value = String(S.settings.delay);
  $('#setSpeak').checked = !!S.settings.speak;
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ib;
  if (IN_ART) ib = '<p style="margin:0">지금은 체험 화면이에요. 휴대폰 홈 화면에 앱으로 설치하려면 배포된 주소에서 열어 주세요.</p>';
  else if (standalone) ib = '<p style="margin:0">홈 화면 앱으로 실행 중이에요. 인터넷이 없어도 열리고 기록돼요(음성 인식은 기기에 따라 인터넷 필요).</p>';
  else if (installEvt) ib = '<button class="btn primary" type="button" id="btnInstall">홈 화면에 설치</button>';
  else if (ios) ib = '<p style="margin:0">Safari 아래쪽 <b>공유</b> 버튼 → <b>홈 화면에 추가</b>를 누르세요.</p>';
  else ib = '<p style="margin:0">브라우저 메뉴(⋮)에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 누르세요.</p>';
  $('#installBody').innerHTML = ib;
  const bi = $('#btnInstall'); if (bi) bi.onclick = async () => { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; renderSet(); };
  $('#dataInfo').textContent = (Auth.user ? `${Auth.user.userName || '내'} 계정 · ` : (Auth.on ? '로그인 안 함 · ' : '')) + `학생 ${S.students.length}명 · 기록 ${S.records.length}건 — 이 기기 브라우저 안에 저장돼요. 기기를 바꾸거나 앱을 지우기 전에 백업 파일을 저장하세요.`;
  const hasDemo = S.students.some((s) => s.demo);
  $('#demoRow').innerHTML = hasDemo ? '<button class="btn small" type="button" id="demoDel">예시 학생·기록 지우기</button>' : (!S.students.length ? '<button class="btn small" type="button" id="demoAdd">예시 학생 3명 넣기</button>' : '');
  const da = $('#demoAdd'); if (da) da.onclick = loadDemo;
  const dd = $('#demoDel'); if (dd) dd.onclick = () => { const ids = S.students.filter((s) => s.demo).map((s) => s.id); S.students = S.students.filter((s) => !s.demo); S.records = S.records.filter((r) => ids.indexOf(r.sid) < 0); if (ids.indexOf(U.stu) >= 0) U.stu = null; save(); renderAll(); toast('예시를 지웠어요'); };
  $('#ver').textContent = '버전 ' + VERSION + (IN_ART ? ' · 체험 화면' : '');
  renderSyncCard();
}
function renderSyncCard() {
  const c = $('#syncCard'); if (!c) return;
  c.hidden = !Auth.on;
  if (!Auth.on) return;
  let h;
  if (!Auth.user) h = `<p style="margin:0">T스쿨 계정으로 <a href="${esc(Auth.loginUrl())}" class="good">로그인</a>하면 기록을 계정에 저장해 다른 기기에서도 볼 수 있어요.</p>`;
  else if (Sync.available === false || Sync.state === 'unavailable') h = '<p style="margin:0">계정 저장 기능을 준비 중이에요. 지금은 이 기기에 저장돼요.</p>';
  else if (Sync.state === 'login') h = `<p style="margin:0">로그인이 만료됐어요. <a href="${esc(Auth.loginUrl())}" class="good">다시 로그인</a>하면 이어서 맞춰요.</p>`;
  else if (Sync.on()) h = `<p style="margin:0">켜짐 — ${esc(Sync.text())}</p><div class="row"><button class="btn small" type="button" id="syNow">지금 맞추기</button><button class="btn small" type="button" id="syOff">끄기</button></div><div><button class="btn small danger" type="button" id="syWipe">계정에 저장된 기록 지우기</button></div>`;
  else h = `<p style="margin:0">꺼짐 — 기록이 이 기기에만 있어요. 켜면 다른 휴대폰·PC에서 로그인해도 같은 기록이 보여요(체중은 이 기기에만).</p><div class="row"><button class="btn small primary" type="button" id="syOn">계정에 저장 켜기</button></div>`;
  $('#syncBody').innerHTML = h;
  const on = $('#syOn'); if (on) on.onclick = () => { Sync.enable(); renderSyncCard(); };
  const now = $('#syNow'); if (now) now.onclick = () => { Sync.run().then(renderSyncCard); };
  const off = $('#syOff'); if (off) off.onclick = () => { Sync.disable(); renderSyncCard(); toast('계정 저장을 껐어요. 계정의 기록은 남아 있어요'); };
  const wp = $('#syWipe'); if (wp) wp.onclick = (e) => {
    const b = e.currentTarget;
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '계정 기록을 지울까요? 한 번 더 누르세요 (이 기기 기록은 남아요)'; return; }
    Sync.wipeServer();
  };
}
$('#setSchool').addEventListener('change', (e) => { S.settings.defSchool = e.target.value; save(); });
$('#setGender').addEventListener('change', (e) => { S.settings.defGender = e.target.value; save(); });
$('#setDelay').addEventListener('change', (e) => { S.settings.delay = +e.target.value; save(); });
$('#setSpeak').addEventListener('change', (e) => { S.settings.speak = e.target.checked; save(); });
$('#btnWipe').addEventListener('click', (e) => {
  const b = e.currentTarget;
  if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '정말 모두 지울까요? 한 번 더 누르면 지워져요'; setTimeout(() => { b.dataset.sure = ''; b.textContent = '모든 기록 지우기'; }, 5000); return; }
  const keep = S.settings, sync = S.sync; S = blank(); S.settings = keep; S.meSkip = false; if (sync) S.sync = sync; U.stu = null; U.ev = null; U.last = null; save(); renderAll(); toast('모두 지웠어요');
  b.dataset.sure = ''; b.textContent = '모든 기록 지우기';
});

// ───────── 내보내기
async function download(filename, text, mime) {
  if (IN_ART) {
    try { const dl = await window.claude.use('downloads'); if (dl) { await dl.save({ filename, data: text }); toast('저장했어요'); return; } }
    catch (e) { if (e && e.code === 'declined') return; }
    toast('이 화면에서는 파일을 저장할 수 없어요'); return;
  }
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  } catch (e) { toast('파일을 만들지 못했어요'); }
}
function csv(records) {
  const q = (v) => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const head = ['측정일', '번호', '이름', '목표학교', '성별', '종목', '기록', '값', '등급', '점수', '판정', '입력시각', '들은 말'];
  const rows = records.slice().sort((a, b) => (a.date + a.ts).localeCompare(b.date + b.ts)).map((r) => {
    const s = stuById(r.sid); if (!s) return null;
    const x = C.scoreOf(s.school, r.ev, s.gender, r.v) || {};
    const verdict = x.na ? '종목 아님' : x.fail ? '불합격' : x.score == null ? '과락 아님(배점 미공개)' : '';
    const t = new Date(r.ts);
    return [r.date, s.no, s.name, SC[s.school].short, gname(s.gender), EV[r.ev].name, C.fmtVal(r.ev, r.v), r.v, x.grade || '', x.score == null ? '' : x.score, verdict,
      `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`, r.heard || ''].map(q).join(',');
  }).filter(Boolean);
  return '\ufeff' + head.join(',') + '\n' + rows.join('\n') + '\n';
}
$('#btnCsv').addEventListener('click', () => { if (!S.records.length) return toast('기록이 없어요'); download(`사관실기_전체_${C.today()}.csv`, csv(S.records), 'text/csv'); });
$('#btnCsvDay').addEventListener('click', () => { if (U.logDate) download(`사관실기_${U.logDate}.csv`, csv(S.records.filter((r) => r.date === U.logDate)), 'text/csv'); });
$('#btnBackup').addEventListener('click', () => download(`사관실기_백업_${C.today()}.json`, JSON.stringify(S), 'application/json'));
$('#restoreFile').addEventListener('change', async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    if (!j || j.v !== 1 || !Array.isArray(j.students) || !Array.isArray(j.records)) throw 0;
    const ids = new Set(S.records.map((r) => r.id)), sids = new Set(S.students.map((s) => s.id));
    let a = 0, b = 0;
    j.students.forEach((s) => { if (!sids.has(s.id)) { S.students.push(s); b++; } });
    j.records.forEach((r) => { if (!ids.has(r.id)) { S.records.push(r); a++; } });
    S.nextNo = Math.max(S.nextNo, j.nextNo || 1, ...S.students.map((s) => s.no + 1));
    save(); renderAll(); toast(`학생 ${b}명 · 기록 ${a}건을 합쳤어요`);
  } catch (err) { toast('백업 파일을 읽지 못했어요'); }
  e.target.value = '';
});

// ───────── 예시
function loadDemo() {
  const d0 = C.today(), dt = new Date(); dt.setDate(dt.getDate() - 7); const d1 = C.today(dt);
  const a = newStudent({ name: '김민수', school: 'navy', gender: 'M', demo: true });
  const b = newStudent({ name: '이서연', school: 'nursing', gender: 'F', demo: true });
  const c = newStudent({ name: '박준호', school: 'army', gender: 'M', weight: 68, demo: true });
  const add = (s, ev, v, date, k) => S.records.push({ id: uid(), sid: s.id, ev, v, date, ts: Date.now() - k * 60000, heard: '예시' });
  add(a, 'run', 401, d1, 90); add(a, 'situp', 58, d1, 89); add(a, 'pushup', 41, d1, 88);
  add(b, 'run', 405, d1, 87); add(b, 'situp', 47, d1, 86); add(b, 'pushup', 22, d1, 85);
  add(a, 'run', 386, d0, 9); add(a, 'situp', 63, d0, 8); add(a, 'pushup', 46, d0, 7);
  add(b, 'run', 392, d0, 6); add(b, 'situp', 50, d0, 5);
  add(c, 'grip', 66.9, d0, 4); add(c, 'xsitup', 57, d0, 3); add(c, 'pacer', 71, d0, 2);
  save(); U.stu = b.id; U.ev = 'pushup'; renderAll(); toast('예시 학생 3명을 넣었어요 — 설정에서 지울 수 있어요');
}

// ───────── 탭
function go(tab) {
  U.tab = tab;
  ['rec', 'stu', 'det', 'log', 'std', 'set'].forEach((t) => { $('#v-' + t).hidden = t !== tab; });
  const navTab = tab === 'det' ? 'stu' : tab;
  $$('.tabs button').forEach((b) => { if (b.dataset.tab === navTab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  render(tab);
  window.scrollTo(0, 0);
}
function render(tab) { ({ rec: renderRec, stu: renderStu, det: renderDet, log: renderLog, std: renderStd, set: renderSet })[tab](); }
function renderAll() { render(U.tab); if (U.tab !== 'rec') renderCtx(); }
$$('.tabs button').forEach((b) => b.addEventListener('click', () => go(b.dataset.tab)));
$('#btnSet').addEventListener('click', () => go(U.tab === 'set' ? 'rec' : 'set'));

// 날짜가 바뀐 채로 켜 두었을 때
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { const t = C.today(); if (U.date !== t && !S.records.some((r) => r.date === U.date && Date.now() - r.ts < 6 * 3600e3)) { U.date = t; if (U.tab === 'rec') renderRec(); } if (U.hands) wake(true); }
});

if (!IN_ART && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}

// ───────── 계정 · 내 기록
function mergeInto(src) {
  const ids = new Set(S.records.map((r) => r.id)), sids = new Set(S.students.map((x) => x.id));
  let a = 0, b = 0;
  (src.students || []).forEach((x) => { if (!sids.has(x.id)) { S.students.push(x); b++; } });
  (src.records || []).forEach((r) => { if (!ids.has(r.id)) { S.records.push(r); a++; } });
  S.nextNo = Math.max(S.nextNo || 1, src.nextNo || 1, ...S.students.map((x) => (x.no || 0) + 1));
  return { a, b };
}
function renderAcct() {
  const b = $('#btnAcct');
  if (!Auth.on) { b.hidden = true; return; }
  b.hidden = false;
  b.textContent = Auth.user ? (Auth.user.userName || '내 계정') + '님' : '로그인';
}
function switchStore() {
  S = load();
  U.stu = S.me && stuById(S.me) ? S.me : null; U.last = null; U.pending = null; U.offer = null;
  Sync.state = 'off'; Sync.available = null; Sync.remoteCount = 0;
  renderAcct(); renderPending(); renderAll();
  if (Sync.on()) Sync.run(); else Sync.probe();
}
function renderMe() {
  const el = $('#meCard'); if (!el) return;
  let h = '';
  if (U.offer) {
    const g = U.offer;
    h += `<div class="card mecard"><h3>로그인 전 기록이 있어요</h3><p>이 기기에 로그인하지 않고 남긴 학생 ${g.students.length}명 · 기록 ${g.records.length}건이 있어요. 내 계정 기록에 합칠까요?</p>
      <div class="row"><button class="btn primary" type="button" id="ofYes">내 계정으로 합치기</button><button class="btn" type="button" id="ofNo">그대로 두기</button></div></div>`;
  }
  if (Auth.on && Auth.user && Sync.available === true && !(S.sync && S.sync.asked)) {
    h += `<div class="card mecard"><h3>기록을 내 T스쿨 계정에도 저장할까요?</h3><p>다른 휴대폰·PC에서 로그인해도 같은 기록이 보이고, 기기를 바꿔도 남아요.${Sync.remoteCount ? ` 계정에 이미 기록 ${Sync.remoteCount}건이 있어요 — 이 기기 기록과 합쳐요.` : ''}</p>
      <p class="mute" style="font-size:13px">측정한 학생 이름과 기록이 계정에 저장돼요. 체중은 이 기기에만 둬요. 설정에서 언제든 끄거나 계정 기록을 지울 수 있어요.</p>
      <div class="row"><button class="btn primary grow" type="button" id="syYes">계정에 저장</button><button class="btn" type="button" id="syNo">이 기기에만</button></div></div>`;
  }
  if (Auth.on && Auth.user && Sync.state === 'login') {
    h += `<p class="loginline">로그인이 만료돼 계정 저장이 멈췄어요. <a href="${esc(Auth.loginUrl())}">다시 로그인</a>하면 이어서 맞춰요. 기록은 이 기기에 그대로 있어요.</p>`;
  }
  if (Auth.on && Auth.user && !S.me && !S.meSkip && !(Sync.available === true && !(S.sync && S.sync.asked))) {
    h += `<div class="card mecard"><h3>내 기록으로 쓰기</h3><p>목표 학교와 성별을 고르면 이름을 말하지 않아도 <q>팔굽혀펴기 45개</q>만으로 ${esc(Auth.user.userName || '내')} 기록이 날짜별로 쌓여요.</p>
      <div class="addform two" style="margin:0"><label class="f">목표 학교<select id="meSchool">${schoolOptions(S.settings.defSchool)}</select></label><label class="f">성별<select id="meGender"><option value="M">남</option><option value="F">여</option></select></label></div>
      <div class="row"><button class="btn primary grow" type="button" id="meGo">내 기록 시작</button><button class="btn" type="button" id="meSkip">여러 학생을 잴게요</button></div></div>`;
  } else if (Auth.on && !Auth.user) {
    h += `<p class="loginline">T스쿨 계정으로 <a href="${esc(Auth.loginUrl())}">로그인</a>하면 내 계정 기록으로 따로 저장돼요.</p>`;
  }
  el.innerHTML = h;
  const y = $('#ofYes'); if (y) y.onclick = () => { const r = mergeInto(U.offer); try { localStorage.removeItem(KEY); } catch (e) {} U.offer = null; save(); renderAll(); toast(`학생 ${r.b}명 · 기록 ${r.a}건을 합쳤어요`); };
  const n = $('#ofNo'); if (n) n.onclick = () => { U.offer = null; renderMe(); };
  const go1 = $('#meGo'); if (go1) {
    $('#meGender').value = S.settings.defGender;
    go1.onclick = () => {
      const name = (Auth.user.userName || '나').replace(/\s+/g, '');
      const ex = S.students.find((x) => x.name === name);
      const me = ex || newStudent({ name, school: $('#meSchool').value, gender: $('#meGender').value });
      if (ex) { ex.school = $('#meSchool').value; ex.gender = $('#meGender').value; }
      me.u = Date.now();
      S.me = me.id; U.stu = me.id; save(); renderAll(); toast('이제 말하면 내 기록으로 저장돼요');
    };
  }
  const sk = $('#meSkip'); if (sk) sk.onclick = () => { S.meSkip = true; save(); renderMe(); };
  const syY = $('#syYes'); if (syY) syY.onclick = () => { Sync.enable(); renderMe(); toast('계정에 저장할게요'); };
  const syN = $('#syNo'); if (syN) syN.onclick = () => { Sync.disable(); renderMe(); };
}
$('#btnAcct').addEventListener('click', () => {
  if (!Auth.user) { location.href = Auth.loginUrl(); return; }
  const me = S.me && stuById(S.me);
  openSheet('내 계정', `<p style="margin:0 0 8px"><b>${esc(Auth.user.userName || '')}</b>님 T스쿨 계정으로 기록하고 있어요.</p>
    <p class="mute" style="margin:0 0 12px;font-size:14px">${Sync.on() ? '기록이 이 기기와 T스쿨 계정에 함께 저장돼 다른 기기에서도 보여요.' : '기록은 이 기기에 계정별로 따로 저장돼요. 다른 기기에서도 보려면 설정 → 계정에 저장을 켜세요.'}${me ? ` 내 기록: ${esc(me.name)} · ${esc(SC[me.school].short)}` : ''}</p>
    <div class="row">${me ? '<button class="btn" type="button" id="aMe">내 기록 보기</button>' : ''}<button class="btn" type="button" id="aOut">로그아웃</button></div>`, (box) => {
    const am = $('#aMe', box); if (am) am.onclick = () => { closeSheet(); openDetail(me.id); };
    $('#aOut', box).onclick = () => { Auth.logout(); closeSheet(); switchStore(); toast('로그아웃했어요'); };
  });
});
window.addEventListener('storage', (e) => { if (Auth.on && (e.key === 'sakwan_user' || e.key === 'sakwan_token')) { const before = storeKey(); Auth.load(); if (storeKey() !== before) switchStore(); } });
async function ssoReturn() {
  if (!Auth.on) return;
  const q = new URLSearchParams(location.search), code = q.get('sso_code');
  if (!code) return;
  history.replaceState({}, document.title, location.pathname);
  try {
    await Auth.exchange(code);
    const guest = readStore(KEY);
    switchStore();
    if (guest && (guest.records.length || guest.students.length)) { U.offer = guest; renderMe(); }
    toast((Auth.user.userName || '') + '님으로 로그인했어요');
  } catch (e) { toast('로그인하지 못했어요. 다시 시도해 주세요'); }
}

Voice.init();
ui.mic(false);
renderAcct();
go('rec');
ssoReturn().then(() => { if (Sync.on()) Sync.run(); else Sync.probe(); });
window.addEventListener('online', () => Sync.schedule(300));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') Sync.schedule(300); });
$('#help').open = !S.records.length;
}
