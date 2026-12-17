/* 사관 실기 — core
 * 배점표(2027학년도 각 학교 모집요강 원문) · 한국어 숫자/기록 해석 · 채점.
 * DOM 없음. 브라우저에서는 전역, node 에서는 module.exports.
 */
var Core = (function () {
  'use strict';

  // ───────────────────────── 학교 · 종목
  const SCHOOLS = {
    army: { name: '육군사관학교', short: '육사', events: ['grip', 'xsitup', 'pacer', 'shuttle', 'jump'], max: 50,
      cut: '20m 왕복오래달리기 남 40회 이하 · 여 18회 이하 불합격',
      note: '5종목 각 10점, 0.25점 간격. 전 종목 만점이면 총점에 가산점 1점.',
      src: '육사 2027 모집요강 제6장 6.' },
    navy: { name: '해군사관학교', short: '해사', events: ['run', 'situp', 'pushup'], max: 100,
      cut: '오래달리기 남 8\'19" 이상 · 여 8\'20" 이상 불합격',
      note: '오래달리기 40 + 윗몸 30 + 팔굽 30. 1초 미만은 버림. 2027부터 체력 가산점 폐지.',
      src: '해사 2027 모집요강 §8' },
    airforce: { name: '공군사관학교', short: '공사', events: ['run', 'situp', 'pushup'], max: 150, noTable: true,
      cut: '오래달리기 남 7\'32" 이상 · 여 7\'30" 이상 불합격',
      note: '오래달리기 65 + 윗몸 45 + 팔굽 40. 종목별 세부 배점은 요강에 없고 공사 홈페이지에 따로 공지 — 이 앱은 과락만 판정합니다.',
      src: '공사 2027 모집요강 §8' },
    nursing: { name: '국군간호사관학교', short: '국간사', events: ['run', 'situp', 'pushup'], max: 50,
      cut: '오래달리기 남 7\'39" 이상 · 여 7\'30" 이상 불합격',
      note: '오래달리기 20 + 윗몸 15 + 팔굽 15.',
      src: '국간사 2027 모집요강 §8' },
    police: { name: '경찰대학', short: '경찰대', events: ['circuit'], max: 50,
      cut: '순환식 5\'10" 초과 불합격',
      note: '등급 없음. 5분 10초 이하이면 50점, 초과하면 불합격. 개인별 1회.',
      src: '경찰대 2027 모집요강' },
  };
  const SCHOOL_ORDER = ['army', 'navy', 'airforce', 'nursing', 'police'];

  const EVENTS = {
    run: { name: '오래달리기', unit: 'time', low: true, sub: '남 1,500m · 여 1,200m' },
    situp: { name: '윗몸일으키기', unit: 'count', sub: '2분' },
    pushup: { name: '팔굽혀펴기', unit: 'count', sub: '2분' },
    grip: { name: '상대악력', unit: 'pct', sub: '악력 ÷ 체중 × 100' },
    xsitup: { name: '교차윗몸일으키기', unit: 'count', sub: '회' },
    pacer: { name: '20m 왕복오래달리기', unit: 'count', sub: '회' },
    shuttle: { name: '10m 왕복달리기', unit: 'sec', low: true, sub: '초' },
    jump: { name: '제자리멀리뛰기', unit: 'cm', sub: 'cm' },
    circuit: { name: '순환식 체력검사', unit: 'time', low: true, sub: '5분 10초 이하 합격' },
  };
  const EVENT_ORDER = ['run', 'situp', 'pushup', 'grip', 'xsitup', 'pacer', 'shuttle', 'jump', 'circuit'];
  const RANGE = { run: [150, 900], circuit: [120, 900], situp: [0, 150], pushup: [0, 150], xsitup: [0, 150],
    pacer: [0, 200], shuttle: [5, 30], jump: [50, 350], grip: [10, 120] };

  // ───────────────────────── 배점표
  const T = (s) => { const p = s.split(':'); return +p[0] * 60 + +p[1]; };
  const steps = (a, d, n) => Array.from({ length: n }, (_, i) => +(a - d * i).toFixed(2));

  // lims: 높을수록 좋은 종목은 "이상", 낮을수록 좋은 종목(시간)은 "이내" 경계값. i번째 경계 = i+1 등급.
  const TABLES = {
    navy: {
      run: { scores: steps(40, 0.5, 21), floor: true, below: { fail: true },
        M: ['5:38', '5:46', '5:54', '6:02', '6:10', '6:18', '6:26', '6:34', '6:42', '6:50', '6:58', '7:06', '7:14', '7:22', '7:30', '7:38', '7:46', '7:54', '8:02', '8:10', '8:18'].map(T),
        F: ['5:19', '5:28', '5:37', '5:46', '5:55', '6:04', '6:13', '6:22', '6:31', '6:40', '6:49', '6:58', '7:07', '7:16', '7:25', '7:34', '7:43', '7:52', '8:01', '8:10', '8:19'].map(T) },
      situp: { scores: steps(30, 0.5, 16), below: { score: 0 },
        M: [76, 72, 68, 64, 60, 56, 52, 48, 44, 40, 36, 32, 28, 25, 22, 19],
        F: [67, 63, 59, 55, 51, 47, 43, 39, 35, 31, 27, 23, 19, 16, 13, 10] },
      pushup: { scores: steps(30, 0.5, 16), below: { score: 0 },
        M: [58, 55, 52, 49, 46, 43, 40, 37, 34, 31, 28, 25, 22, 19, 16, 13],
        F: [33, 31, 29, 27, 25, 23, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3] },
    },
    nursing: {
      run: { scores: [20, 19.4, 18.8, 18.2, 17.6, 17, 16.4, 15.8, 15.2, 14.6, 14, 13.4, 12.8, 12.2, 11.6], floor: true, below: { fail: true },
        M: ['5:41', '5:49', '5:57', '6:05', '6:13', '6:21', '6:29', '6:37', '6:45', '6:53', '7:01', '7:10', '7:19', '7:28', '7:38'].map(T),
        F: ['5:34', '5:42', '5:50', '5:58', '6:06', '6:14', '6:22', '6:30', '6:38', '6:46', '6:54', '7:02', '7:10', '7:20', '7:29'].map(T) },
      situp: { scores: steps(15, 0.5, 15), below: { score: 0 },
        M: [80, 76, 72, 68, 64, 60, 56, 52, 48, 44, 39, 34, 29, 24, 18],
        F: [64, 60, 56, 52, 48, 44, 40, 36, 32, 28, 24, 20, 16, 12, 8] },
      pushup: { scores: steps(15, 0.5, 15), below: { score: 0 },
        M: [64, 61, 58, 54, 50, 46, 42, 38, 34, 30, 26, 22, 18, 14, 10],
        F: [30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2] },
    },
    army: {
      grip: { scores: steps(10, 0.25, 19), below: { score: 5.25 },
        M: [74.1, 72.9, 71.6, 70.4, 69.1, 67.9, 66.7, 65.4, 64.2, 63.0, 61.7, 60.5, 59.2, 58.0, 56.8, 55.5, 54.3, 53.0, 51.8],
        F: [57.1, 56.0, 54.9, 53.9, 52.8, 51.8, 50.7, 49.6, 48.6, 47.5, 46.4, 45.4, 44.3, 43.3, 42.2, 41.1, 40.1, 39.0, 38.0] },
      xsitup: { scores: steps(10, 0.25, 19), below: { score: 5.25 },
        M: [68, 67, 65, 64, 62, 61, 59, 58, 56, 55, 54, 52, 51, 49, 48, 46, 45, 43, 42],
        F: [55, 53, 51, 50, 48, 46, 44, 43, 41, 39, 37, 35, 34, 32, 30, 28, 27, 25, 23] },
      pacer: { scores: steps(10, 0.25, 19), below: { score: 5.25, fail: true },
        M: [83, 81, 78, 76, 74, 72, 69, 67, 65, 62, 60, 58, 55, 53, 51, 49, 46, 44, 41],
        F: [57, 55, 53, 51, 49, 46, 44, 42, 40, 38, 36, 34, 32, 30, 27, 25, 23, 21, 19] },
      shuttle: { scores: steps(10, 0.25, 19), below: { score: 5.25 },
        M: [9.1, 9.2, 9.3, 9.5, 9.6, 9.7, 9.8, 9.9, 10.0, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.9, 11.0, 11.1, 11.2],
        F: [11.1, 11.3, 11.4, 11.6, 11.7, 11.9, 12.0, 12.2, 12.3, 12.5, 12.6, 12.8, 12.9, 13.1, 13.2, 13.4, 13.5, 13.7, 13.8] },
      jump: { scores: steps(10, 0.25, 19), below: { score: 5.25 },
        M: [261, 258, 254, 251, 247, 244, 240, 237, 233, 230, 226, 223, 219, 216, 212, 209, 205, 202, 198],
        F: [201, 197, 194, 190, 186, 183, 179, 175, 172, 168, 164, 161, 157, 153, 150, 146, 142, 139, 135] },
    },
  };
  const AF_RUN_FAIL = { M: T('7:32'), F: T('7:30') };
  const POLICE_PASS = T('5:10');

  /** 한 종목 채점. {score, grade, fail, below} | {na:true} (이 학교 종목 아님) */
  function scoreOf(school, ev, g, v) {
    if (v == null || isNaN(v)) return null;
    const S = SCHOOLS[school];
    if (!S || S.events.indexOf(ev) < 0) return { na: true };
    const G = g === 'F' ? 'F' : 'M';
    if (school === 'police') return v <= POLICE_PASS + 1e-9 ? { score: 50, pass: true } : { score: 0, fail: true };
    if (school === 'airforce') {
      if (ev === 'run' && Math.floor(v + 1e-9) >= AF_RUN_FAIL[G]) return { score: null, fail: true };
      return { score: null };
    }
    const t = TABLES[school][ev];
    const lims = t[G];
    const low = !!EVENTS[ev].low;
    const x = t.floor ? Math.floor(v + 1e-9) : v;
    for (let i = 0; i < lims.length; i++) {
      if (low ? x <= lims[i] + 1e-9 : x >= lims[i] - 1e-9) return { score: t.scores[i], grade: i + 1 };
    }
    return { score: t.below.score != null ? t.below.score : 0, grade: null, fail: !!t.below.fail, below: true };
  }

  /** 학교 총점. vals = {ev: value} (그날 종목별 최신 기록) */
  function totalOf(school, g, vals) {
    const S = SCHOOLS[school];
    let sum = 0, done = 0, fail = false, known = true;
    const parts = {};
    S.events.forEach((ev) => {
      const v = vals[ev];
      if (v == null) return;
      const r = scoreOf(school, ev, g, v);
      parts[ev] = r; done++;
      if (r.fail) fail = true;
      if (r.score == null) known = false; else sum += r.score;
    });
    const bonus = school === 'army' && done === 5 && S.events.every((ev) => parts[ev].score === 10) ? 1 : 0;
    return { sum: +sum.toFixed(2), done, need: S.events.length, fail, known: known && !S.noTable, bonus, parts, max: S.max };
  }

  // ───────────────────────── 표기
  function fmtVal(ev, v) {
    if (v == null || isNaN(v)) return '—';
    const u = EVENTS[ev].unit;
    if (u === 'time') {
      const t10 = Math.round(v * 10), m = Math.floor(t10 / 600), s10 = t10 - m * 600, s = Math.floor(s10 / 10), f = s10 % 10;
      return m + '\'' + String(s).padStart(2, '0') + '"' + (f ? f : '');
    }
    if (u === 'count') return v + '회';
    if (u === 'sec') return (+v).toFixed(1) + '초';
    if (u === 'cm') return v + 'cm';
    if (u === 'pct') return (+v).toFixed(1).replace(/\.0$/, '') + '%';
    return String(v);
  }
  function sayVal(ev, v) {
    const u = EVENTS[ev].unit;
    if (u === 'time') {
      const t10 = Math.round(v * 10), m = Math.floor(t10 / 600), s = (t10 - m * 600) / 10;
      return m + '분 ' + (s ? s + '초' : '');
    }
    if (u === 'count') return v + '회';
    if (u === 'sec') return (+v).toFixed(1) + '초';
    if (u === 'cm') return v + '센티';
    if (u === 'pct') return v + '퍼센트';
    return String(v);
  }
  const fmtScore = (n) => (n == null ? '—' : String(+(+n).toFixed(2)));

  // ───────────────────────── 한국어 숫자 → 아라비아 숫자
  const SD = { 영: 0, 공: 0, 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 륙: 6, 칠: 7, 팔: 8, 구: 9 };
  const SU = { 십: 10, 백: 100, 천: 1000 };
  const NT = { 열: 10, 스물: 20, 스무: 20, 서른: 30, 마흔: 40, 쉰: 50, 예순: 60, 일흔: 70, 여든: 80, 아흔: 90 };
  const NU = { 하나: 1, 한: 1, 둘: 2, 두: 2, 셋: 3, 세: 3, 석: 3, 넷: 4, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9 };

  function sino(s) {
    const cs = Array.from(s);
    if (!cs.some((c) => c in SU || c === '만')) return Number(cs.map((c) => SD[c]).join(''));
    let total = 0, sect = 0, cur = 0;
    cs.forEach((c) => {
      if (c in SD) cur = SD[c];
      else if (c in SU) { sect += (cur || 1) * SU[c]; cur = 0; }
      else if (c === '만') { total += (sect + cur || 1) * 10000; sect = 0; cur = 0; }
    });
    return total + sect + cur;
  }

  const NUM_RE = /(열|스물|스무|서른|마흔|쉰|예순|일흔|여든|아흔)(?:\s?(하나|한|둘|두|셋|세|석|넷|네|다섯|여섯|일곱|여덟|아홉))?|(하나|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|한|두|세|석|네)|([영공일이삼사오육륙칠팔구십백천만]+)(?:\s*점\s*([영공일이삼사오육륙칠팔구]+))?/g;
  const HANGUL = /[가-힣]/;
  const AFTER_OK = /^(\s|$|[^가-힣]|개|회|번|분|초|바퀴|키로|킬로|미터|센|퍼|프로|등급)/;
  const UNIT_AFTER = /^\s*(개|회|번|분|초|바퀴)/;

  function koNum(str) {
    let out = '', last = 0, m;
    NUM_RE.lastIndex = 0;
    while ((m = NUM_RE.exec(str))) {
      const i = m.index, len = m[0].length, prev = str[i - 1], rest = str.slice(i + len);
      const beforeOk = prev === undefined || !HANGUL.test(prev) || '분초'.indexOf(prev) >= 0;
      let ok = beforeOk && AFTER_OK.test(rest);
      if (m[3] && !UNIT_AFTER.test(rest)) ok = false; // "한", "세" 같은 낱말은 뒤에 단위가 올 때만
      if (m[4] && !m[5] && /^(육사|공사|사관|이사|오이|일일)$/.test(m[4])) ok = false; // 학교 이름 등은 숫자가 아님
      if (!ok) continue;
      let val;
      if (m[1]) val = NT[m[1]] + (m[2] ? NU[m[2]] : 0);
      else if (m[3]) val = NU[m[3]];
      else { val = String(sino(m[4])); if (m[5]) val += '.' + Array.from(m[5]).map((c) => SD[c]).join(''); }
      out += str.slice(last, i) + val;
      last = i + len;
    }
    return out + str.slice(last);
  }

  // ───────────────────────── 기록 값 해석
  function clean(s) {
    return koNum(s).replace(/(\d),(\d{3})/g, '$1$2').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248));
  }
  function parseTime(s) {
    let m;
    if ((m = s.match(/(\d+)\s*[:：'’′]\s*(\d{1,2}(?:\.\d+)?)/))) return +m[1] * 60 + +m[2];
    if ((m = s.match(/(\d+)\s*분\s*(?:(반)|(\d+(?:\.\d+)?)\s*초?\s*(\d)?(?!\d))?/))) {
      if (m[2]) return +m[1] * 60 + 30;
      let sec = m[3] ? +m[3] : 0;
      if (m[4] && m[3] && m[3].indexOf('.') < 0) sec += +m[4] / 10;
      return +m[1] * 60 + sec;
    }
    if ((m = s.match(/(\d+(?:\.\d+)?)\s*초/))) return +m[1];
    if ((m = s.match(/(\d+)\s+(\d{1,2})(?!\d)/))) return +m[1] * 60 + +m[2];
    if ((m = s.match(/\d+(?:\.\d+)?/))) {
      const n = +m[0];
      if (m[0].indexOf('.') < 0 && m[0].length >= 3 && n % 100 < 60) return Math.floor(n / 100) * 60 + (n % 100);
      if (n <= 20) return n * 60;
    }
    return null;
  }
  function parseCount(s) { const m = s.match(/\d+/); return m ? +m[0] : null; }
  function parseSec(s) {
    let m;
    if ((m = s.match(/(\d+)\s*(?:\.|점)\s*(\d+)/))) return +(m[1] + '.' + m[2]);
    if ((m = s.match(/(\d+)\s*초\s*(\d)(?!\d)/))) return +(m[1] + '.' + m[2]);
    if ((m = s.match(/\d+/))) { const n = +m[0]; return n >= 30 && n <= 300 ? n / 10 : n; }
    return null;
  }
  function parseCm(s) {
    let m;
    if ((m = s.match(/(\d+(?:\.\d+)?)\s*(?:m(?![a-z])|미터)\s*(\d+)?/i))) return Math.round(+m[1] * 100 + (m[2] ? +m[2] : 0));
    if ((m = s.match(/\d+(?:\.\d+)?/))) { const n = +m[0]; return n < 4 ? Math.round(n * 100) : Math.round(n); }
    return null;
  }
  function parsePct(s, weight) {
    const m = s.match(/\d+(?:\.\d+)?/);
    if (!m) return { v: null };
    const n = +m[0];
    if (/(킬로|키로|kg|㎏)/i.test(s)) {
      if (!weight) return { v: null, err: '악력을 kg으로 말하려면 학생 체중을 먼저 넣어 주세요' };
      return { v: Math.round((n / weight) * 1000) / 10, kg: n };
    }
    return { v: n };
  }
  function parseValue(ev, s, stu) {
    const u = EVENTS[ev].unit;
    if (u === 'time') return { v: parseTime(s) };
    if (u === 'count') return { v: parseCount(s) };
    if (u === 'sec') return { v: parseSec(s) };
    if (u === 'cm') return { v: parseCm(s) };
    if (u === 'pct') return parsePct(s, stu && stu.weight);
    return { v: null };
  }
  const hasNumber = (s) => /\d/.test(s);

  // ───────────────────────── 말 → 종목·학생
  const ALIASES = [
    ['20m왕복오래달리기', 'pacer'], ['20미터왕복오래달리기', 'pacer'], ['이십미터왕복오래달리기', 'pacer'], ['왕복오래달리기', 'pacer'],
    ['20미터왕복', 'pacer'], ['이십미터왕복', 'pacer'], ['20m왕복', 'pacer'], ['왕복오래', 'pacer'], ['셔틀런', 'pacer'], ['페이서', 'pacer'],
    ['20미터', 'pacer'], ['이십미터', 'pacer'], ['20m', 'pacer'],
    ['10m왕복달리기', 'shuttle'], ['10미터왕복달리기', 'shuttle'], ['십미터왕복달리기', 'shuttle'], ['10미터왕복', 'shuttle'],
    ['십미터왕복', 'shuttle'], ['10m왕복', 'shuttle'], ['왕복달리기', 'shuttle'], ['10미터', 'shuttle'], ['십미터', 'shuttle'], ['10m', 'shuttle'],
    ['교차윗몸일으키기', 'xsitup'], ['교차윗몸', 'xsitup'], ['교차복근', 'xsitup'],
    ['윗몸일으키기', 'SITUP'], ['윗몸', 'SITUP'], ['웃몸일으키기', 'SITUP'], ['웃몸', 'SITUP'], ['싯업', 'SITUP'], ['씻업', 'SITUP'], ['sit-up', 'SITUP'], ['situp', 'SITUP'], ['복근', 'SITUP'],
    ['팔굽혀펴기', 'pushup'], ['팔굽혀피기', 'pushup'], ['팔굽혀', 'pushup'], ['팔굽', 'pushup'], ['푸시업', 'pushup'], ['푸쉬업', 'pushup'], ['pushup', 'pushup'], ['push-up', 'pushup'],
    ['상대악력', 'grip'], ['악력', 'grip'],
    ['제자리멀리뛰기', 'jump'], ['제자리멀리', 'jump'], ['멀리뛰기', 'jump'], ['제멀', 'jump'], ['멀뛰', 'jump'],
    ['순환식체력검사', 'circuit'], ['순환식체력', 'circuit'], ['순환식', 'circuit'], ['순환', 'circuit'],
    ['1500미터', 'run'], ['1,500미터', 'run'], ['1500m', 'run'], ['천오백미터', 'run'], ['천오백', 'run'], ['1200미터', 'run'], ['1200m', 'run'], ['천이백', 'run'],
    ['오래달리기', 'RUN'], ['오래 달리기', 'RUN'], ['장거리', 'RUN'], ['달리기', 'RUN'], ['러닝', 'RUN'],
  ];
  const esc = (c) => c.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
  const spaced = (word) => Array.from(word.replace(/\s+/g, '')).map(esc).join('\\s*');
  const ALIAS_RES = ALIASES.slice().sort((a, b) => b[0].replace(/\s/g, '').length - a[0].replace(/\s/g, '').length)
    .map(([w, ev]) => ({ re: new RegExp(spaced(w), 'iy'), ev, digit: /^\d/.test(w) }));

  function findEvents(text) {
    const spans = [];
    for (let i = 0; i < text.length;) {
      let hit = null;
      for (const a of ALIAS_RES) {
        if (a.digit && /\d/.test(text[i - 1] || '')) continue;
        a.re.lastIndex = i;
        const m = a.re.exec(text);
        if (m) { hit = { s: i, e: i + m[0].length, ev: a.ev, w: m[0] }; break; }
      }
      if (hit) { spans.push(hit); i = hit.e; } else i++;
    }
    return spans;
  }

  function findStudents(text, students, blocked) {
    const pats = [];
    const given = {};
    students.forEach((s) => { if (s.name.length >= 3) { const g = s.name.slice(1); given[g] = (given[g] || 0) + 1; } });
    students.forEach((s) => {
      if (!s.name) return;
      pats.push({ re: new RegExp(spaced(s.name), 'y'), id: s.id, len: s.name.length + 1 });
      if (s.name.length >= 3 && given[s.name.slice(1)] === 1) pats.push({ re: new RegExp(spaced(s.name.slice(1)), 'y'), id: s.id, len: s.name.length - 1 });
    });
    pats.sort((a, b) => b.len - a.len);
    const spans = [];
    const inBlocked = (i) => blocked.some((b) => i >= b.s && i < b.e);
    for (let i = 0; i < text.length;) {
      if (inBlocked(i) || (i > 0 && HANGUL.test(text[i - 1]) && !spans.some((sp) => sp.e === i))) { i++; continue; }
      let hit = null;
      for (const p of pats) {
        p.re.lastIndex = i;
        const m = p.re.exec(text);
        if (m && !blocked.some((b) => i < b.e && i + m[0].length > b.s)) { hit = { s: i, e: i + m[0].length, sid: p.id }; break; }
      }
      if (hit) { spans.push(hit); i = hit.e; } else i++;
    }
    return spans;
  }

  function lev(a, b) {
    a = Array.from(a); b = Array.from(b);
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  const SCHOOL_WORDS = [['국간사', 'nursing'], ['간호사관', 'nursing'], ['국군간호', 'nursing'], ['간호', 'nursing'], ['육사', 'army'], ['육군', 'army'],
    ['해사', 'navy'], ['해군', 'navy'], ['공사', 'airforce'], ['공군', 'airforce'], ['경찰대', 'police'], ['경찰', 'police']];
  const FILLER = /^(자|음+|어+|그+|네|예|다음|다음은|이번엔|이번에는|학생|기록|측정)$/;

  /** "김민수 해사 남자" 같은 앞부분에서 이름·학교·성별 뽑기 */
  function readHead(s) {
    let school = null, gender = null;
    let t = ' ' + s.replace(/[^가-힣a-zA-Z\s]/g, ' ') + ' ';
    for (const [w, k] of SCHOOL_WORDS) { const re = new RegExp('\\s' + w + '(?:생|지망|학교)?(?=\\s)'); if (re.test(t)) { school = k; t = t.replace(re, ' '); break; } }
    const gm = t.match(/\s(남자|남학생|남|여자|여학생|여)(?=\s)/);
    if (gm) { gender = gm[1][0] === '여' ? 'F' : 'M'; t = t.replace(gm[0], ' '); }
    const words = t.trim().split(/\s+/).filter((w) => w && !FILLER.test(w));
    let name = words.join('');
    if (name.length === 4 && /[가는은이의]$/.test(name)) name = name.slice(0, 3);
    if (!/^[가-힣]{2,4}$/.test(name)) name = null;
    return { name, school, gender };
  }

  function resolveEv(ev, school, valueText) {
    if (ev === 'SITUP') return school === 'army' ? 'xsitup' : 'situp';
    if (ev === 'RUN') {
      if (school === 'police') return 'circuit';
      if (school === 'army' && !/분|:|'|초/.test(clean(valueText || ''))) return 'pacer';
      return 'run';
    }
    return ev;
  }

  /**
   * 한 문장 해석.
   * ctx = { students:[{id,no,name,school,gender,weight}], stu:sid|null, ev:evKey|null, defSchool, defGender }
   * → { cmd } | { entries:[{sid|newName, school, gender, ev, v, warn}], setStu, setEv, errors:[] }
   */
  function interpret(raw, ctx) {
    let text = String(raw || '').replace(/[。.!?]+$/g, '').replace(/\s+/g, ' ').trim();
    const res = { text, entries: [], errors: [], setStu: null, setEv: null, cmd: null, date: null };
    if (!text) return res;
    const dd = readDate(text, ctx.today);
    if (dd) { res.date = dd.date; text = dd.rest; if (!text) { res.setDate = dd.date; return res; } }
    if (/^(방금\s*(거|것)?\s*)?(취소|삭제|지워|지워줘|되돌려|되돌리기|잘못)/.test(text)) { res.cmd = 'undo'; return res; }
    if (/^(저장|저장해|확인|오케이|ok|좋아)$/i.test(text)) { res.cmd = 'save'; return res; }
    if (/^(그만|중지|정지|멈춰|종료|듣기\s*끝)/.test(text)) { res.cmd = 'stop'; return res; }
    const add = text.match(/^(?:새\s*)?학생\s*(?:추가|등록)\s*(.*)$/);
    if (add) {
      const h = readHead(add[1]);
      if (!h.name) res.errors.push('추가할 학생 이름을 못 알아들었어요');
      else res.addStudent = { name: h.name, school: h.school || ctx.defSchool, gender: h.gender || ctx.defGender };
      return res;
    }

    const students = ctx.students || [];
    const byId = (id) => students.find((s) => s.id === id);
    const evs = findEvents(text);
    const sts = findStudents(text, students, evs);
    // 맨 앞 "3번" = 학생 번호
    const tokens = [];
    const marks = evs.map((x) => Object.assign({ t: 'ev' }, x)).concat(sts.map((x) => Object.assign({ t: 'stu' }, x))).sort((a, b) => a.s - b.s);
    let pos = 0;
    marks.forEach((mk) => { if (mk.s > pos) tokens.push({ t: 'txt', x: text.slice(pos, mk.s) }); tokens.push(mk); pos = mk.e; });
    if (pos < text.length) tokens.push({ t: 'txt', x: text.slice(pos) });

    let stu = sts.length ? byId(sts[0].sid) : ctx.stu ? byId(ctx.stu) : null;
    let stuNew = null; // {name, school, gender}
    let named = sts.length > 0;
    let ev = ctx.ev || null;
    let usedEv = false;

    // 앞부분 처리: 이름이 안 잡혔으면 번호 / 비슷한 이름 / 새 이름
    if (tokens.length && tokens[0].t === 'txt') {
      let head = clean(tokens[0].x);
      const nm = head.match(/^\s*(\d+)\s*번(?:\s*학생)?/);
      const firstIsValueForCtx = !evs.length;
      if (nm && (evs.length ? true : /\d/.test(head.slice(nm[0].length)))) {
        const s = students.find((x) => +x.no === +nm[1]);
        if (s) { stu = s; named = true; tokens[0] = { t: 'txt', x: head.slice(nm[0].length) }; head = tokens[0].x; }
        else res.errors.push(nm[1] + '번 학생이 명단에 없어요');
      }
      if (!named) {
        const pre = head.replace(/\d+(?:\.\d+)?/g, ' ').replace(/(개|회|번|분|초|센치|센티|퍼센트|cm|kg)/gi, ' ');
        const h = readHead(pre);
        if (h.name) {
          // 성은 같고 한 글자만 다른 이름(음성 오인식) — 하나뿐일 때만 같은 학생으로 본다
          const near = h.name.length >= 3 ? students.filter((s) => s.name.length === h.name.length && s.name[0] === h.name[0] && lev(h.name, s.name) === 1) : [];
          if (near.length === 1) { stu = near[0]; named = true; res.heard = h.name; }
          else { stuNew = { name: h.name, school: h.school || ctx.defSchool, gender: h.gender || ctx.defGender }; stu = null; named = true; }
        } else if (h.school || h.gender) {
          // "여자 해사" 처럼 이름 없이 속성만 — 무시
        }
        if (firstIsValueForCtx && !hasNumber(head) && !h.name) { /* 숫자도 이름도 없음 */ }
      }
    }

    const curSchool = () => (stuNew ? stuNew.school : stu ? stu.school : ctx.defSchool);
    const pushEntry = (evKey, valueText) => {
      const target = stuNew || stu;
      if (!target) { res.errors.push('누구 기록인지 모르겠어요 — 이름을 같이 말해 주세요'); return; }
      const realEv = resolveEv(evKey, curSchool(), valueText);
      const pv = parseValue(realEv, clean(valueText), stu);
      if (pv.err) { res.errors.push(pv.err); return; }
      if (pv.v == null || isNaN(pv.v)) { res.errors.push(EVENTS[realEv].name + ' 기록을 못 알아들었어요'); return; }
      const r = RANGE[realEv];
      const e = { ev: realEv, v: pv.v, kg: pv.kg };
      if (stuNew) { e.newName = stuNew.name; e.school = stuNew.school; e.gender = stuNew.gender; }
      else { e.sid = stu.id; e.school = stu.school; e.gender = stu.gender; if (res.heard) e.heard = res.heard; }
      if (r && (pv.v < r[0] || pv.v > r[1])) e.warn = '값이 평소 범위를 벗어났어요';
      res.entries.push(e);
      ev = realEv;
    };

    for (let i = 0; i < tokens.length; i++) {
      const tk = tokens[i];
      if (tk.t === 'stu') { stu = byId(tk.sid); stuNew = null; continue; }
      if (tk.t === 'ev') {
        usedEv = true;
        const nx = tokens[i + 1];
        const vt = nx && nx.t === 'txt' ? nx.x : '';
        if (hasNumber(clean(vt))) { pushEntry(tk.ev, vt); i++; }
        else { ev = resolveEv(tk.ev, curSchool(), vt); res.setEv = ev; }
        continue;
      }
      // txt (이름 뒤 또는 맨 앞) — 종목 없이 숫자만: 현재 종목
      if (hasNumber(clean(tk.x))) {
        if (!ev) { res.errors.push('어떤 종목인지 모르겠어요 — 종목 이름을 같이 말해 주세요'); continue; }
        pushEntry(ev, tk.x);
      }
    }

    if (!res.entries.length && !res.errors.length) {
      if (stu && named) res.setStu = stu.id;
      if (stuNew) res.setNew = stuNew;
      if (!usedEv && !named) res.errors.push('알아듣지 못했어요: "' + text + '"');
    } else if (!res.entries.length && res.errors.length === 0 && !usedEv) {
      res.errors.push('알아듣지 못했어요');
    }
    return res;
  }

  // ───────────────────────── 날짜 말 ("어제", "12월 10일", "십이월 십일")
  const KN = '[일이삼사오육칠팔구십]';
  const DATE_RE = new RegExp('(?:^|\\s)(오늘|어제|그제|그저께|엊그제)(?=\\s|$)|(\\d{1,2}|' + KN + '{1,3})\\s*월\\s*(\\d{1,2}|' + KN + '{1,4})\\s*(일)?(?=\\s|$|[^가-힣])');
  function knum(t, isDay, hadUnit) {
    if (/^\d+$/.test(t)) return +t;
    if (isDay && !hadUnit && t.length > 1 && t[t.length - 1] === '일') t = t.slice(0, -1);
    return sino(t);
  }
  /** 문장에서 날짜를 찾아 {date:'YYYY-MM-DD', rest} — 없으면 null */
  function readDate(text, todayStr) {
    const m = text.match(DATE_RE);
    if (!m) return null;
    const [y0, mo0, d0] = (todayStr || today()).split('-').map(Number);
    const base = new Date(y0, mo0 - 1, d0);
    let dt;
    if (m[1]) dt = new Date(y0, mo0 - 1, d0 - ({ 오늘: 0, 어제: 1, 그제: 2, 그저께: 2, 엊그제: 2 })[m[1]]);
    else {
      const mo = knum(m[2], false), d = knum(m[3], true, !!m[4]);
      if (!(mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return null;
      dt = new Date(y0, mo - 1, d);
      if (dt.getMonth() !== mo - 1) return null;
      if (dt > base) dt = new Date(y0 - 1, mo - 1, d); // 앞날이면 작년
    }
    return { date: today(dt), rest: (text.slice(0, m.index) + ' ' + text.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim() };
  }

  // ───────────────────────── 기타
  function today(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  return { SCHOOLS, SCHOOL_ORDER, EVENTS, EVENT_ORDER, TABLES, AF_RUN_FAIL, POLICE_PASS, RANGE,
    scoreOf, totalOf, fmtVal, sayVal, fmtScore, koNum, clean, parseTime, parseSec, parseCm, parseValue,
    findEvents, interpret, readHead, readDate, today, lev };
})();
if (typeof module !== 'undefined') module.exports = Core;
