// node build.js → dist/pwa (배포용 PWA) + dist/artifact.html (체험용 한 파일)
const fs = require('fs');
const path = require('path');
const R = (p) => fs.readFileSync(path.join(__dirname, p), 'utf8');
const VERSION = '1.2.0';

const mascot = 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, 'assets/mascot-144.webp')).toString('base64');
const page = R('src/page.html').replace('{{MASCOT}}', mascot);
const core = R('src/core.js');
const app = R('src/app.js').replace("const VERSION = '1.2.0';", `const VERSION = '${VERSION}';`);
const scripts = `<script>\n${core}\n</script>\n<script>\n${app}\n</script>`;
const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap" rel="stylesheet">';
const desc = '사관학교·경찰대 체력검정 기록을 말로 입력하면 2027 모집요강 배점표로 등급과 점수를 바로 계산해 학생별로 저장합니다.';

const out = path.join(__dirname, 'dist');
fs.rmSync(out, { recursive: true, force: true });

/** PWA 한 벌 만들기. entry = 첫 화면 파일 이름, start = 주소에서 쓰는 이름(cleanUrls 면 확장자 없이) */
function buildPwa(dir, { entry, start, extraHead = '' }) {
  fs.mkdirSync(path.join(dir, 'icons'), { recursive: true });
  const html = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>사관 실기 — 체력검정 음성 기록</title>
<meta name="description" content="${desc}">
${extraHead}<meta name="theme-color" content="#203b55">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/favicon-64.png" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="사관 실기">
${fonts}
</head>
<body class="pwa">
${page}
${scripts}
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, entry), html);
  fs.writeFileSync(path.join(dir, 'sw.js'), R('src/sw.js').replace('__VERSION__', VERSION).replace('__START__', start));
  fs.writeFileSync(path.join(dir, 'manifest.webmanifest'), JSON.stringify({
    id: start,
    name: '사관 실기 — 체력검정 음성 기록',
    short_name: '사관 실기',
    description: desc,
    lang: 'ko',
    start_url: start,
    scope: './',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#203b55',
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2));
  ['icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png', 'favicon-64.png'].forEach((f) =>
    fs.copyFileSync(path.join(__dirname, 'assets', f), path.join(dir, 'icons', f)));
  return html;
}

// ── ① 단독 배포용 (사이트 루트)
const pwa = path.join(out, 'pwa');
const html = buildPwa(pwa, { entry: 'index.html', start: './' });
fs.writeFileSync(path.join(pwa, 'firebase.json'), JSON.stringify({
  hosting: {
    public: '.',
    ignore: ['firebase.json', '.firebaserc', 'README.md', '**/.*'],
    cleanUrls: true,
    headers: [
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      { source: '/', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      { source: '**/*.html', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      { source: '/manifest.webmanifest', headers: [{ key: 'Content-Type', value: 'application/manifest+json' }] },
    ],
  },
}, null, 2));
if (fs.existsSync(path.join(__dirname, 'STANDALONE.md'))) fs.copyFileSync(path.join(__dirname, 'STANDALONE.md'), path.join(pwa, 'README.md'));

// ── ② T사관(tsakwan.kr) 안: /silgi/app — cleanUrls·trailingSlash:false 라 app.html 을 'app' 으로 부른다
// 리포 안(tools/silgi-pwa)에서 돌리면 ../../public/silgi 로 바로 쓴다.
const repoPublic = path.join(__dirname, '..', '..', 'public');
const tsDir = process.env.TSAKWAN_PUBLIC ? path.join(process.env.TSAKWAN_PUBLIC, 'silgi') : fs.existsSync(path.join(repoPublic, 'llms.txt')) ? path.join(repoPublic, 'silgi') : path.join(out, 'tsakwan-public', 'silgi');
fs.rmSync(tsDir, { recursive: true, force: true });
buildPwa(tsDir, { entry: 'app.html', start: 'app', extraHead: '<link rel="canonical" href="https://tsakwan.kr/silgi">\n<meta name="robots" content="noindex">\n' });

// ── 체험용 (Artifact: 본문만)
const art = `<title>사관 실기</title>
<meta name="claude:search" content="사관학교·경찰대 체력검정 기록을 말로 남기는 측정 도구. 이름·종목·기록을 말하면 2027 모집요강 배점표로 등급과 점수를 바로 계산해 학생별로 저장한다. 남색 머리 띠와 큰 마이크 버튼, 아래 탭(측정·학생·기록·기준)으로 된 모바일 앱 화면. 체력 측정기, 실기 기록지, 체력검정 점수 계산기.">
<meta name="claude:viewport-fit-sides" content="cover">
${fonts}
${page}
${scripts}
`;
fs.writeFileSync(path.join(out, 'artifact.html'), art);
console.log('built', VERSION, (html.length / 1024).toFixed(0) + 'KB', (art.length / 1024).toFixed(0) + 'KB', '→', tsDir);
