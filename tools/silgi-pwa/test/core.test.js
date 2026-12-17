const C = require('../src/core.js');
let fail = 0, n = 0;
const eq = (name, got, want) => {
  n++;
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g !== w) { fail++; console.log('✗', name, '\n   got ', g, '\n   want', w); }
};
const T = (s) => { const p = s.split(':'); return +p[0] * 60 + +p[1]; };

// ── 표 길이
for (const [sc, tb] of Object.entries(C.TABLES)) for (const [ev, t] of Object.entries(tb)) {
  eq(`${sc}.${ev} M len`, t.M.length, t.scores.length);
  eq(`${sc}.${ev} F len`, t.F.length, t.scores.length);
  // 단조성
  const low = !!C.EVENTS[ev].low;
  for (const G of ['M', 'F']) for (let i = 1; i < t[G].length; i++)
    if (low ? !(t[G][i] > t[G][i - 1]) : !(t[G][i] < t[G][i - 1])) { fail++; console.log('✗ monotonic', sc, ev, G, i); }
}

// ── 해사 (요강 §8)
eq('해사 오래 남 5:38 → 40', C.scoreOf('navy', 'run', 'M', T('5:38')).score, 40);
eq('해사 오래 남 5:38.59 버림 → 1등급', C.scoreOf('navy', 'run', 'M', T('5:38') + 0.59).grade, 1);
eq('해사 오래 남 5:39 → 2등급 39.5', [C.scoreOf('navy', 'run', 'M', T('5:39')).grade, C.scoreOf('navy', 'run', 'M', T('5:39')).score], [2, 39.5]);
eq('해사 오래 남 8:18 → 21등급 30', C.scoreOf('navy', 'run', 'M', T('8:18')).score, 30);
eq('해사 오래 남 8:19 → 불합격', C.scoreOf('navy', 'run', 'M', T('8:19')).fail, true);
eq('해사 오래 여 8:19 → 30', C.scoreOf('navy', 'run', 'F', T('8:19')).score, 30);
eq('해사 오래 여 8:20 → 불합격', C.scoreOf('navy', 'run', 'F', T('8:20')).fail, true);
eq('해사 윗몸 남 76 → 30', C.scoreOf('navy', 'situp', 'M', 76).score, 30);
eq('해사 윗몸 남 73 → 29.5', C.scoreOf('navy', 'situp', 'M', 73).score, 29.5);
eq('해사 윗몸 남 19 → 22.5', C.scoreOf('navy', 'situp', 'M', 19).score, 22.5);
eq('해사 윗몸 남 18 → 0', C.scoreOf('navy', 'situp', 'M', 18).score, 0);
eq('해사 팔굽 여 3 → 22.5', C.scoreOf('navy', 'pushup', 'F', 3).score, 22.5);
eq('해사 팔굽 여 2 → 0', C.scoreOf('navy', 'pushup', 'F', 2).score, 0);
eq('해사 팔굽 남 45 → 6등급 27.5', [C.scoreOf('navy', 'pushup', 'M', 45).grade, C.scoreOf('navy', 'pushup', 'M', 45).score], [6, 27.5]);

// ── 국간사
eq('국간사 오래 남 5:41 → 20', C.scoreOf('nursing', 'run', 'M', T('5:41')).score, 20);
eq('국간사 오래 남 7:38 → 11.6', C.scoreOf('nursing', 'run', 'M', T('7:38')).score, 11.6);
eq('국간사 오래 남 7:39 → 불합격', C.scoreOf('nursing', 'run', 'M', T('7:39')).fail, true);
eq('국간사 오래 여 7:29 → 11.6', C.scoreOf('nursing', 'run', 'F', T('7:29')).score, 11.6);
eq('국간사 오래 여 7:30 → 불합격', C.scoreOf('nursing', 'run', 'F', T('7:30')).fail, true);
eq('국간사 윗몸 남 18 → 8', C.scoreOf('nursing', 'situp', 'M', 18).score, 8);
eq('국간사 윗몸 남 17 → 0', C.scoreOf('nursing', 'situp', 'M', 17).score, 0);
eq('국간사 팔굽 남 64 → 15', C.scoreOf('nursing', 'pushup', 'M', 64).score, 15);
eq('국간사 팔굽 여 1 → 0', C.scoreOf('nursing', 'pushup', 'F', 1).score, 0);

// ── 육사
eq('육사 20m 남 83 → 10', C.scoreOf('army', 'pacer', 'M', 83).score, 10);
eq('육사 20m 남 82 → 9.75', C.scoreOf('army', 'pacer', 'M', 82).score, 9.75);
eq('육사 20m 남 41 → 5.5', C.scoreOf('army', 'pacer', 'M', 41).score, 5.5);
eq('육사 20m 남 40 → 불합격', C.scoreOf('army', 'pacer', 'M', 40).fail, true);
eq('육사 20m 여 18 → 불합격', C.scoreOf('army', 'pacer', 'F', 18).fail, true);
eq('육사 10m 남 9.1 → 10', C.scoreOf('army', 'shuttle', 'M', 9.1).score, 10);
eq('육사 10m 남 9.4 → 9.25', C.scoreOf('army', 'shuttle', 'M', 9.4).score, 9.25);
eq('육사 10m 남 11.3 → 5.25', C.scoreOf('army', 'shuttle', 'M', 11.3).score, 5.25);
eq('육사 악력 남 51.7 → 5.25 과락아님', [C.scoreOf('army', 'grip', 'M', 51.7).score, C.scoreOf('army', 'grip', 'M', 51.7).fail], [5.25, false]);
eq('육사 멀리 여 201 → 10', C.scoreOf('army', 'jump', 'F', 201).score, 10);
const allTen = C.totalOf('army', 'M', { grip: 75, xsitup: 70, pacer: 90, shuttle: 9.0, jump: 265 });
eq('육사 전종목 만점 → 50 + 가산1', [allTen.sum, allTen.bonus], [50, 1]);

// ── 공사 / 경찰대
eq('공사 오래 남 7:31 → 통과', C.scoreOf('airforce', 'run', 'M', T('7:31')).fail, undefined);
eq('공사 오래 남 7:32 → 불합격', C.scoreOf('airforce', 'run', 'M', T('7:32')).fail, true);
eq('경찰대 5:10 → 50', C.scoreOf('police', 'circuit', 'M', T('5:10')).score, 50);
eq('경찰대 5:11 → 불합격', C.scoreOf('police', 'circuit', 'M', T('5:11')).fail, true);
const nv = C.totalOf('navy', 'M', { run: T('6:10'), situp: 60, pushup: 45 });
eq('해사 총점', [nv.sum, nv.done, nv.fail], [38 + 28 + 27.5, 3, false]);

// ── 한국어 숫자
eq('koNum 사십오개', C.koNum('사십오개'), '45개');
eq('koNum 마흔다섯 개', C.koNum('마흔다섯 개'), '45 개');
eq('koNum 마흔 다섯 개', C.koNum('마흔 다섯 개'), '45 개');
eq('koNum 육분 삼십초', C.koNum('육분 삼십초'), '6분 30초');
eq('koNum 구점팔초', C.koNum('구점팔초'), '9.8초');
eq('koNum 이백삼십 센티', C.koNum('이백삼십 센티'), '230 센티');
eq('koNum 스무 개', C.koNum('스무 개'), '20 개');
eq('koNum 한지민 보호', C.koNum('한지민'), '한지민');
eq('koNum 오세훈 보호', C.koNum('오세훈'), '오세훈');

// ── 기록 파싱
eq('time 6분 30초', C.parseTime('6분 30초'), 390);
eq('time 6:30', C.parseTime('6:30'), 390);
eq('time 6 30', C.parseTime('6 30'), 390);
eq('time 630', C.parseTime('630'), 390);
eq('time 6분 반', C.parseTime('6분 반'), 390);
eq('time 5분10초', C.parseTime('5분10초'), 310);
eq('time 7분', C.parseTime('7분'), 420);
eq('sec 9초8', C.parseSec('9초8'), 9.8);
eq('sec 9.8초', C.parseSec('9.8초'), 9.8);
eq('sec 98', C.parseSec('98'), 9.8);
eq('cm 2미터 30', C.parseCm('2미터 30'), 230);
eq('cm 2.3', C.parseCm('2.3'), 230);
eq('cm 230cm', C.parseCm('230cm'), 230);

// ── 문장 해석
const students = [
  { id: 'a', no: 1, name: '김민수', school: 'navy', gender: 'M' },
  { id: 'b', no: 2, name: '이서연', school: 'nursing', gender: 'F' },
  { id: 'c', no: 3, name: '박준호', school: 'army', gender: 'M', weight: 70 },
  { id: 'd', no: 4, name: '최유진', school: 'police', gender: 'F' },
];
const ctx = { students, stu: null, ev: null, defSchool: 'navy', defGender: 'M' };
const E = (txt, c) => { const r = C.interpret(txt, Object.assign({}, ctx, c || {})); return r.entries.map((e) => [e.sid || ('+' + e.newName), e.ev, e.v]).concat(r.errors.length ? [['ERR', r.errors.join('/')]] : []); };

eq('기본', E('김민수 팔굽혀펴기 45개'), [['a', 'pushup', 45]]);
eq('띄어쓰기 섞임', E('김 민수 팔굽 혀펴기 마흔다섯 개'), [['a', 'pushup', 45]]);
eq('한 번에 두 종목', E('김민수 팔굽 45 윗몸 60'), [['a', 'pushup', 45], ['a', 'situp', 60]]);
eq('오래달리기 시간', E('이서연 오래달리기 6분 30초'), [['b', 'run', 390]]);
eq('한글 시간', E('이서연 오래달리기 육분 삼십초'), [['b', 'run', 390]]);
eq('이름만 이어서', E('서연 윗몸 50개'), [['b', 'situp', 50]]);
eq('이름이 뒤에', E('팔굽혀펴기 45개 김민수'), [['a', 'pushup', 45]]);
eq('육사 윗몸 → 교차', E('박준호 윗몸 60'), [['c', 'xsitup', 60]]);
eq('육사 오래달리기 횟수 → 20m', E('박준호 오래달리기 70회'), [['c', 'pacer', 70]]);
eq('육사 왕복오래', E('박준호 왕복오래달리기 70'), [['c', 'pacer', 70]]);
eq('육사 10m', E('박준호 10m 왕복달리기 9초8'), [['c', 'shuttle', 9.8]]);
eq('육사 10미터 한글', E('박준호 십미터 구점팔초'), [['c', 'shuttle', 9.8]]);
eq('육사 멀리', E('박준호 제자리멀리뛰기 2미터 40'), [['c', 'jump', 240]]);
eq('육사 악력 kg', E('박준호 악력 49킬로'), [['c', 'grip', 70]]);
eq('육사 악력 %', E('박준호 상대악력 70.5'), [['c', 'grip', 70.5]]);
eq('경찰대 순환', E('최유진 순환식 5분 5초'), [['d', 'circuit', 305]]);
eq('경찰대 달리기 → 순환', E('최유진 달리기 4분 58초'), [['d', 'circuit', 298]]);
eq('번호로', E('3번 교차윗몸 55'), [['c', 'xsitup', 55]]);
eq('번호 + 현재 종목', E('2번 38', { ev: 'pushup' }), [['b', 'pushup', 38]]);
eq('숫자만 (현재 학생·종목)', E('45', { stu: 'a', ev: 'pushup' }), [['a', 'pushup', 45]]);
eq('45번 = 횟수', E('45번', { stu: 'a', ev: 'pushup' }), [['a', 'pushup', 45]]);
eq('이름 + 숫자 (현재 종목)', E('이서연 38개', { ev: 'pushup' }), [['b', 'pushup', 38]]);
eq('여러 학생 연속', E('김민수 45 이서연 38', { ev: 'pushup' }), [['a', 'pushup', 45], ['b', 'pushup', 38]]);
eq('새 학생', E('정하늘 팔굽혀펴기 40개'), [['+정하늘', 'pushup', 40]]);
eq('새 학생 + 학교 성별', C.interpret('정하늘 국간사 여자 팔굽 20', ctx).entries.map((e) => [e.newName, e.school, e.gender, e.v]), [['정하늘', 'nursing', 'F', 20]]);
eq('오인식 이름 → 같은 학생', E('김민서 팔굽 45'), [['a', 'pushup', 45]]);
eq('다른 성 → 새 학생', E('이민수 팔굽 45'), [['+이민수', 'pushup', 45]]);
eq('조사 붙음', E('김민수는 팔굽혀펴기 45개 했어요'), [['a', 'pushup', 45]]);
eq('종목 없음 오류', E('김민수 45').length, 1);
eq('취소', C.interpret('방금 거 취소', ctx).cmd, 'undo');
eq('저장', C.interpret('저장', ctx).cmd, 'save');
eq('종목만 → 선택', C.interpret('팔굽혀펴기', ctx).setEv, 'pushup');
eq('이름만 → 선택', C.interpret('이서연', ctx).setStu, 'b');
eq('학생 추가', C.interpret('학생 추가 홍길동 해사 남자', ctx).addStudent, { name: '홍길동', school: 'navy', gender: 'M' });
eq('범위 경고', !!C.interpret('김민수 팔굽 450', ctx).entries[0].warn, true);
eq('새 학생 육사 + 20미터 왕복', C.interpret('박준호 육사 남자 20미터 왕복 70', Object.assign({}, ctx, { students: [], ev: 'pushup' })).entries.map((e) => [e.newName, e.school, e.ev, e.v]), [['박준호', 'army', 'pacer', 70]]);
eq('새 학생 공사', C.interpret('정우성 공사 오래달리기 7분 20초', Object.assign({}, ctx, { ev: 'pushup' })).entries.map((e) => [e.newName, e.school, e.ev, e.v]), [['정우성', 'airforce', 'run', 440]]);
eq('koNum 육사 보호', C.koNum('육사 남자'), '육사 남자');
const D = (t) => { const r = C.interpret(t, Object.assign({}, ctx, { today: '2026-12-18' })); return [r.date, r.setDate || null, r.entries.map((e) => [e.sid, e.ev, e.v])]; };
eq('날짜 어제', D('어제 김민수 팔굽 45'), ['2026-12-17', null, [['a', 'pushup', 45]]]);
eq('날짜 숫자', D('12월 10일 이서연 윗몸 50'), ['2026-12-10', null, [['b', 'situp', 50]]]);
eq('날짜 한글', D('십이월 십일 김민수 팔굽 40'), ['2026-12-10', null, [['a', 'pushup', 40]]]);
eq('날짜 한글 일일', D('십이월 십일일 김민수 팔굽 40')[0], '2026-12-11');
eq('날짜만 → 측정일 바꾸기', D('12월 3일'), ['2026-12-03', '2026-12-03', []]);
eq('앞날 → 작년', D('12월 25일')[0], '2025-12-25');
eq('날짜 뒤에', D('김민수 팔굽 45 어제')[0], '2026-12-17');
eq('날짜 없음', D('김민수 팔굽 45')[0], null);
eq('1500m', E('김민수 1500미터 6분 2초'), [['a', 'run', 362]]);
eq('fmt time', C.fmtVal('run', 390), '6\'30"');
eq('fmt time frac', C.fmtVal('circuit', 308.4), '5\'08"4');

console.log(fail ? `\n${fail}/${n} failed` : `all ${n} passed`);
process.exit(fail ? 1 : 0);
