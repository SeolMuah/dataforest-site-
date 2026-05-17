// verify.mjs — 의존성 없는 정합성 검증. 실행: node verify.mjs
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

let fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

// 1) 필수 파일
for (const f of ['index.html', 'styles.css', 'main.js', 'logo.png']) {
  ok(existsSync(f), `누락 파일: ${f}`);
}

const html = existsSync('index.html') ? readFileSync('index.html', 'utf8') : '';
const css  = existsSync('styles.css') ? readFileSync('styles.css', 'utf8') : '';

// 2) 9개 섹션 id + header 존재
for (const id of ['hero','about','philosophy','career','skills','credentials','featured','recommendations','contact']) {
  ok(html.includes(`id="${id}"`), `섹션 id 누락: ${id}`);
}
ok(/<header/i.test(html), 'header 누락');

// 3) 이모지 0 (보조 평면 + 주요 이모지 영역)
const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{26FF}\u{1F1E6}-\u{1F1FF}]/u;
ok(!emoji.test(html), 'index.html 에 이모지가 존재함');
ok(!emoji.test(css), 'styles.css 에 이모지가 존재함');

// 4) "9년" 금지, "8년" 존재
ok(!/(?<!\d)9년/.test(html), 'index.html 에 경력 연차 "9년" 표기가 존재함(8년으로 통일; 연도 2019년 등은 허용)');
ok(html.includes('8년'), '"8년" 표기가 보이지 않음');

// 5) 로고 원본 불변(첫 커밋 해시 고정)
const LOGO_SHA = '7d347395b6092d25d193f6da966eb8076593a6f130f5d530f171d833ef19077f';
if (existsSync('logo.png')) {
  const h = createHash('sha256').update(readFileSync('logo.png')).digest('hex');
  ok(h === LOGO_SHA, `logo.png 변경됨(원본 유지 위반). now=${h}`);
}

// 6) 팔레트 사용
for (const c of ['#234F34', '#659474', '#FBFAF6']) {
  ok(css.toUpperCase().includes(c), `팔레트 색 누락: ${c}`);
}

// 7) DataForest 정의 카피 존재(스펙 §4-2)
ok(html.includes('데이터 사이언스 교육·강의 협업 브랜드'),
   'DataForest 정의 카피 누락');

// 8) 자격 섹션: Kakao 가 credentials 영역에 자격으로 중복 표기되지 않음(간이 체크)
const credBlock = (html.split('id="credentials"')[1] || '').split('id="featured"')[0];
ok(!/Kakao AI Ambassador/i.test(credBlock), 'credentials 섹션에 Kakao가 자격으로 표기됨(활동/경력에만 두어야 함)');

if (fails.length) {
  console.error('FAIL (' + fails.length + ')');
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log('PASS: 모든 정합성 검증 통과');
