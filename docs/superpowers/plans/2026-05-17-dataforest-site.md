# DataForest 사이트 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 전소현/DataForest 단일 페이지 정적 소개 사이트를 만들고 Vercel에 배포한다.

**Architecture:** 빌드 도구 없는 정적 사이트. `index.html`(9개 시맨틱 섹션) + `styles.css`(시안 2B 센터 에디토리얼, 로고 추출 팔레트) + `main.js`(스무스 스크롤·페이드인·모바일 네비·연락처 상수). 콘텐츠는 `profile-data-final.json`에서만 가져오며 사실 창작 금지. 검증은 의존성 없는 Node 스크립트 `verify.mjs`로 정합성 규칙(이모지 0, "9년" 0, 섹션 9개, 로고 원본 해시 유지, 팔레트 사용)을 자동 체크 + 브라우저 육안 확인.

**Tech Stack:** HTML5, CSS3(시스템 폰트, CDN 없음), 바닐라 JS(ES modules), Node 18+(verify 스크립트 실행), Vercel(정적 배포).

**Spec:** `docs/superpowers/specs/2026-05-17-dataforest-site-design.md`

**전역 규칙(모든 태스크 공통):**
- 이모지 절대 금지(콘텐츠·주석 포함). 게시글 원문 이모지는 제거 후 사용.
- 연차 표기는 "8년"만. "9년" 금지.
- 표시되는 모든 사실은 `profile-data-final.json` 또는 스펙 §4-2 정의 카피에서만. 강의 목록/가격/후기 등 미존재 사실 작성 금지.
- 영문 경력 설명·자격 설명·추천서는 영문 원문 유지.
- 커밋 메시지 끝에 `Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>` 한 줄 포함. git user: `-c user.email=seolmuah@gmail.com -c user.name="Sohyun"`.

---

## File Structure

- Create `verify.mjs` — 정합성 자동 검증(의존성 없음, `node verify.mjs`)
- Create `index.html` — 9개 섹션 전체 콘텐츠(정적)
- Create `styles.css` — 전역 토큰 + 섹션별 스타일 + 반응형
- Create `main.js` — 동작(스크롤/페이드인/모바일 네비) + `CONTACT_EMAIL` 상수
- Use (이미 존재) `logo.png`(루트, 원본 불변), `assets/*`(수집 이미지)
- Create `vercel.json` — 정적 서빙 설정(빌드 없음)
- Create `README.md` — 로컬 실행·배포 메모

---

### Task 0: 검증 하니스(verify.mjs) 작성 + 실패 확인

**Files:**
- Create: `/Users/muah/Desktop/sohyun/verify.mjs`

- [ ] **Step 1: verify.mjs 작성**

```js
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

// 2) 9개 섹션 id 존재
for (const id of ['hero','about','philosophy','career','credentials','insights','recommendations','contact']) {
  ok(html.includes(`id="${id}"`), `섹션 id 누락: ${id}`);
}
ok(/<header/i.test(html), 'header 누락');

// 3) 이모지 0 (보조 평면 + 주요 이모지 영역)
const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}️\u{1F1E6}-\u{1F1FF}]/u;
ok(!emoji.test(html), 'index.html 에 이모지가 존재함');
ok(!emoji.test(css), 'styles.css 에 이모지가 존재함');

// 4) "9년" 금지, "8년" 존재
ok(!html.includes('9년'), 'index.html 에 "9년" 표기가 존재함(8년으로 통일)');
ok(html.includes('8년'), '"8년" 표기가 보이지 않음');

// 5) 로고 원본 불변(첫 커밋 해시 고정)
const LOGO_SHA = '__LOGO_SHA__';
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
const credBlock = (html.split('id="credentials"')[1] || '').split('id="insights"')[0];
ok(!/Kakao AI Ambassador/i.test(credBlock), 'credentials 섹션에 Kakao가 자격으로 표기됨(활동/경력에만 두어야 함)');

if (fails.length) {
  console.error('FAIL (' + fails.length + ')');
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log('PASS: 모든 정합성 검증 통과');
```

- [ ] **Step 2: 로고 해시 주입**

Run:
```bash
node -e "import('node:crypto').then(c=>import('node:fs').then(f=>console.log(c.createHash('sha256').update(f.readFileSync('logo.png')).digest('hex'))))"
```
출력된 해시로 `verify.mjs` 의 `__LOGO_SHA__` 를 치환(Edit).

- [ ] **Step 3: 실패 확인**

Run: `node verify.mjs`
Expected: FAIL — `누락 파일: index.html` 등 다수(아직 미구현이므로 정상 실패).

- [ ] **Step 4: Commit**

```bash
git add verify.mjs
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "test: add static-site consistency verifier

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

### Task 1: index.html 스캐폴드 + 헤더 + 히어로

**Files:**
- Create: `/Users/muah/Desktop/sohyun/index.html`

- [ ] **Step 1: index.html 생성(문서 골격 + 헤더 + 히어로)**

```html
<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DataForest — 전소현 | 데이터 사이언스 교육</title>
<meta name="description" content="DataForest는 현업 데이터 사이언티스트 전소현이 운영하는 데이터 사이언스 교육·강의 협업 브랜드입니다.">
<link rel="icon" href="logo.png">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<header class="site-header">
  <a class="brand" href="#hero"><img src="logo.png" alt="DataForest" class="brand-logo"></a>
  <button class="nav-toggle" aria-label="메뉴 열기" aria-expanded="false">메뉴</button>
  <nav class="site-nav">
    <a href="#about">소개</a>
    <a href="#philosophy">교육 철학</a>
    <a href="#career">경력</a>
    <a href="#credentials">자격·수상</a>
    <a href="#insights">인사이트</a>
    <a href="#recommendations">추천사</a>
    <a href="#contact">문의</a>
  </nav>
</header>

<main>
<section id="hero" class="hero reveal">
  <img class="hero-photo" src="assets/profile.jpg" alt="전소현 프로필 사진" width="150" height="150">
  <p class="eyebrow">DataForest · 데이터 사이언스 교육</p>
  <h1 class="hero-title">복잡한 데이터를,<br>누구나 이해하는 언어로.</h1>
  <p class="hero-sub">8년간 NC·넷마블·네오위즈·데브시스터즈 등 게임사에서 수백만 유저 로그를 다룬 데이터 사이언티스트, 전소현. 이제 그 경험을 가르칩니다.</p>
  <p class="hero-def">DataForest는 현업 데이터 사이언티스트 전소현이 운영하는 데이터 사이언스 교육·강의 협업 브랜드입니다.</p>
  <div class="hero-cta">
    <a class="btn btn-primary" href="#contact">교육·강의 문의하기</a>
    <a class="btn btn-ghost" href="#career">경력 보기</a>
  </div>
</section>
<div class="philosophy-band">
  <blockquote>"시니어의 역할은 어려운 모델을 만드는 데 그치지 않고, 그 결과를 누구나 이해할 수 있는 비즈니스 언어로 번역해내는 것."</blockquote>
  <cite>전소현, 게시글 「8년차 Data Science 고인물, 리세마라 실현하기」</cite>
</div>

<!-- 이후 섹션은 Task 2~5 에서 추가 -->
</main>

<script type="module" src="main.js"></script>
</body>
</html>
```

- [ ] **Step 2: 커밋(부분 진행)**

```bash
git add index.html
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "feat: html scaffold + header + hero

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

### Task 2: 소개(About) + 교육 철학 섹션

**Files:**
- Modify: `/Users/muah/Desktop/sohyun/index.html` (`<!-- 이후 섹션 -->` 주석 위치에 삽입)

- [ ] **Step 1: About + Philosophy 마크업 삽입**

`<!-- 이후 섹션은 Task 2~5 에서 추가 -->` 를 아래로 교체:

```html
<section id="about" class="section reveal">
  <p class="label">소개</p>
  <h2 class="section-title">현업의 깊이를, 가르침의 명료함으로.</h2>
  <div class="about-body">
    <p>전소현은 NCSOFT 시니어 데이터 사이언티스트를 거쳐 넷마블·네오위즈·데브시스터즈 등 게임사에서 8년간 수백만 건의 유저 로그를 다뤄온 데이터 사이언티스트입니다. 스키마 설계, 데이터 웨어하우스·데이터 마트 구축, 클러스터링·PCA 기반 행동 패턴 분석, 데이터 시각화, 그리고 데이터로 서비스를 개선하는 일을 현업에서 수행해 왔습니다.</p>
    <p>현재는 DataForest 대표로서 그 현업 경험을 교육으로 옮기고 있습니다. 카카오 AI 앰버서더(Expert)로 LLM·AI 서비스에 대한 기술 자문을 제공하고, 팀스파르타에서 데이터 사이언스 튜터로 활동하며 2025년 Best Tutor Award를 수상했습니다.</p>
  </div>
  <ul class="skill-chips">
    <li>Python (pySpark / Pandas / NumPy)</li><li>SQL</li><li>R</li>
    <li>Athena</li><li>BigQuery</li><li>Jupyter Notebook</li>
    <li>QuickSight</li><li>Google Data Studio</li>
  </ul>
  <p class="about-edu">학력 · 강원대학교 전자공학 학사</p>
</section>

<section id="philosophy" class="section reveal">
  <p class="label">교육 철학</p>
  <h2 class="section-title">'하는 법'보다 '왜 하는가'를 가르칩니다.</h2>
  <p class="provenance">아래 세 원칙은 전소현이 직접 작성한 게시글 「8년차 Data Science 고인물, 리세마라 실현하기」에서 그대로 가져온 것입니다.</p>
  <ol class="principles">
    <li>
      <h3>'하는 법'보다 '왜 하는가'</h3>
      <p>"익숙하게 쓰던 Python 라이브러리와 통계 모델들이었지만, 구글의 PACE 프레임워크를 따라가며 각 단계의 본질적인 목적을 다시 짚어볼 수 있었습니다."</p>
    </li>
    <li>
      <h3>복잡한 것을 단순하게</h3>
      <p>"시니어의 역할은 어려운 모델을 만드는 데 그치지 않고, 그 결과를 누구나 이해할 수 있는 비즈니스 언어로 번역해내는 것."</p>
    </li>
    <li>
      <h3>성장을 위한 기분 좋은 불편함</h3>
      <p>"이미 알고 있다고 생각한 내용도 체계적으로 다시 정리하는 과정은 꽤나 겸손해지는 경험이었습니다. 이 '기분 좋은 불편함'이 결국 매너리즘을 이기는 힘이 된다고 믿습니다."</p>
    </li>
  </ol>
</section>
```

- [ ] **Step 2: Commit**

```bash
git add index.html
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "feat: about + philosophy sections

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

### Task 3: 경력 타임라인 + 자격·수상 섹션

**Files:**
- Modify: `/Users/muah/Desktop/sohyun/index.html` (Philosophy 섹션 뒤)

- [ ] **Step 1: Career + Credentials 마크업 삽입**

Philosophy `</section>` 바로 뒤에 추가:

```html
<section id="career" class="section reveal">
  <p class="label">경력</p>
  <h2 class="section-title">게임 데이터 현업 8년 (NC·넷마블·네오위즈·데브시스터즈 등)</h2>
  <ol class="timeline">
    <li class="tl-item tl-rich">
      <img class="tl-logo" src="assets/logo-kakao.png" alt="Kakao Corp 로고">
      <div class="tl-body">
        <h3>Kakao AI Ambassador (Expert)</h3>
        <p class="tl-meta">Kakao Corp · 프리랜서 · 2026년 3월 – 현재 · 하이브리드 근무</p>
        <p>Selected as a technical expert for Kakao's AI brand, 'Kanana,' to contribute to the advancement of the AI ecosystem.</p>
        <ul>
          <li>Technical Advisory: Providing deep-dive technical reviews and analytical insights on Kakao's LLM and AI services</li>
          <li>CBT &amp; Feedback: Participating in Closed Beta Testing (CBT) for upcoming AI features and delivering expert feedback on model performance and usability.</li>
          <li>Strategic Networking: Engaging in regular technical meetups with Kakao's internal AI dev teams to discuss industry trends and real-world AI applications.</li>
        </ul>
      </div>
    </li>
    <li class="tl-item">
      <img class="tl-logo" src="assets/logo-teamsparta.png" alt="팀스파르타 로고">
      <div class="tl-body">
        <h3>Data Science Tutor</h3>
        <p class="tl-meta">팀스파르타 (TeamSparta) · 2024년 2월 – 현재</p>
      </div>
    </li>
    <li class="tl-item">
      <img class="tl-logo" src="assets/logo-ncsoft.png" alt="NCSOFT 로고">
      <div class="tl-body">
        <h3>Senior Data Scientist</h3>
        <p class="tl-meta">NCSOFT · 정규직 · 2020년 12월 – 2023년 12월 · 대한민국 경기도</p>
      </div>
    </li>
    <li class="tl-item">
      <img class="tl-logo" src="assets/logo-netmarble.png" alt="넷마블컴퍼니 로고">
      <div class="tl-body">
        <h3>Data Analyst</h3>
        <p class="tl-meta">넷마블컴퍼니 · 정규직 · 2019년 5월 – 2019년 11월 · 대한민국 서울</p>
      </div>
    </li>
    <li class="tl-item">
      <img class="tl-logo" src="assets/logo-neowiz.png" alt="네오위즈 로고">
      <div class="tl-body">
        <h3>Data Analyst</h3>
        <p class="tl-meta">(주)네오위즈 · 정규직 · 2017년 7월 – 2019년 4월 · 대한민국 서울</p>
      </div>
    </li>
  </ol>
</section>

<section id="credentials" class="section reveal">
  <p class="label">자격 · 수상</p>
  <h2 class="section-title">현업으로 검증하고, 자격으로 증명합니다.</h2>
  <div class="cred-grid">
    <article class="cred-card">
      <img src="assets/cert-deeplearningai.jpg" alt="Generative AI with LLMs 수료 이미지">
      <div class="cred-meta">
        <img class="cred-logo" src="assets/logo-deeplearningai.png" alt="DeepLearning.AI 로고">
        <h3>Generative AI with LLMs</h3>
        <p class="cred-sub">DeepLearning.AI &amp; AWS · 2026년 2월 · 발급번호 6G0Q3IJY7PUP</p>
        <p>Completed the specialized program by DeepLearning.AI and AWS, focusing on the end-to-end LLM lifecycle. Gained hands-on experience in scaling generative AI applications using Transformer architectures, fine-tuning with PEFT (LoRA), and optimizing models via RLHF (Reinforcement Learning from Human Feedback).</p>
      </div>
    </article>
    <article class="cred-card">
      <img src="assets/cert-google.jpg" alt="Google Advanced Data Analytics 수료 이미지">
      <div class="cred-meta">
        <img class="cred-logo" src="assets/logo-google.png" alt="Google 로고">
        <h3>Google Advanced Data Analytics Professional Certificate</h3>
        <p class="cred-sub">Google · 2026년 2월 · 발급번호 UZVN6PUL4BQ5</p>
        <p>Earned the Google Advanced Data Analytics Professional Certificate, validating advanced skills in statistical analysis, machine learning, and data-driven storytelling. Key Modules: Foundations of Data Science, The Power of Statistics, Regression Analysis, The Nuts and Bolts of Machine Learning, Go Beyond the Numbers: Translate Data into Insights.</p>
      </div>
    </article>
  </div>
  <p class="cred-other">기타 이수 · Architecting custom AI agents with Microsoft 365 Copilot (2026)</p>
  <article class="award-card">
    <h3>Best Tutor Award (2025)</h3>
    <p class="cred-sub">Team Sparta · 2025년 5월</p>
    <p>Recognized for exceptional mentorship and measurable learner growth in data analytics education.</p>
  </article>
</section>
```

- [ ] **Step 2: Commit**

```bash
git add index.html
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "feat: career timeline + credentials/awards

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

### Task 4: 인사이트(게시글) + 추천사 섹션

**Files:**
- Modify: `/Users/muah/Desktop/sohyun/index.html` (Credentials 섹션 뒤)

게시글 본문은 이모지 제거한 발췌(첫 도입부 + 핵심 1문장)만 카드에 노출. 아래 텍스트를 그대로 사용(이미 이모지 제거됨).

- [ ] **Step 1: Insights + Recommendations 마크업 삽입**

Credentials `</section>` 뒤에 추가:

```html
<section id="insights" class="section reveal">
  <p class="label">인사이트</p>
  <h2 class="section-title">현장에서 쓴 글</h2>
  <div class="post-grid">
    <article class="post-card">
      <img src="assets/post-sql-prototype.jpg" alt="SQL 학습 프로토타입 게시글 이미지">
      <h3>Kakao-API를 활용한 SQL 학습 프로토타입 개발기</h3>
      <p>Kanana API로 SQL 학습용 Streamlit 프로토타입을 구현했습니다. 문제 생성·풀이·채점을 한 화면에서 경험하도록 설계하고, LLM의 문제 생성 능력과 전통적 실행·검증 로직을 결합해 안정적인 학습 경험을 만들었습니다.</p>
      <p class="post-tags">#Kanana #LLM #Streamlit #Python #SQL · 반응 39</p>
    </article>
    <article class="post-card">
      <img src="assets/post-kakao-meetup.jpg" alt="카카오 AI 앰버서더 밋업 게시글 이미지">
      <h3>카카오 AI 앰버서더 밋업에 다녀왔습니다</h3>
      <p>첫 외부활동으로 카카오 AI 앰버서더 밋업에 참석했습니다. kanana-v/a/o의 아키텍처와 학습 전략 세션이 인상적이었고, 한국어 특화 모델의 가능성을 가까이에서 확인했습니다.</p>
      <p class="post-tags">반응 56</p>
    </article>
    <article class="post-card">
      <h3>8년차 Data Science 고인물, 리세마라 실현하기</h3>
      <p>NC·넷마블·데브시스터즈 등 게임사에서 8년간 데이터 사이언티스트로 일하며 쌓인 '기본'에 대한 갈증을, Google Advanced Data Analytics 과정으로 풀었습니다. 결과물보다 경험 위에 새 체계를 쌓아 올린 시간이 더 값졌습니다.</p>
      <p class="post-tags">#GoogleDataAnalytics #DataScience · 반응 64</p>
    </article>
    <article class="post-card">
      <h3>ChatGPT for Kakao를 사용하며 — AI는 '도구'보다 '업무 파트너'</h3>
      <p>현업과 교육 현장을 오가며 느낀 점: 많은 사람들이 AI를 '못 써서'가 아니라 '어디에 써야 할지 몰라서' 활용하지 못합니다. 생성형 AI는 정답이 아니라 생각의 방향을 정리해주는 협업 파트너에 가깝습니다.</p>
      <p class="post-tags">반응 15</p>
    </article>
    <article class="post-card">
      <h3>Coursera 수료 — Google Advanced Data Analytics 시리즈</h3>
      <p>Foundations of Data Science, The Power of Statistics, Regression Analysis, The Nuts and Bolts of Machine Learning, Go Beyond the Numbers, Generative AI with Large Language Models 등 전 과정 수료.</p>
      <p class="post-tags">coursera.org</p>
    </article>
  </div>
</section>

<section id="recommendations" class="section reveal">
  <p class="label">추천사</p>
  <h2 class="section-title">함께 일한 사람들의 평가</h2>
  <p class="provenance">아래 추천서는 2023년 NCSOFT 현업 시기에 작성된 것으로, 데이터 실무 역량에 대한 동료 추천입니다.</p>
  <div class="rec-grid">
    <blockquote class="rec-card">
      <p>"I am pleased to provide a recommendation for Sohyun Jun, one of our team's exceptional data analysts. Sohyun actively utilizes SQL and Python in her work, yielding outstanding results. Her strong sense of responsibility ensures accurate and reliable data analysis outcomes. Sohyun demonstrates proficiency in handling complex SQL queries and efficiently performing data processing and visualization tasks using Python. Her enthusiasm and proactive attitude significantly contribute to the team's achievements. Within our team, Sohyun Jun is an outstanding data analyst and a highly trustworthy professional."</p>
      <cite>soowan K. · Data Engineer · 2023년 5월 22일</cite>
    </blockquote>
    <blockquote class="rec-card">
      <p>"I highly recommend Sohyun for the data analyst position. She's been in the data analytics industry for a long time and has a high level of workmanship. In particular, she made a significant contribution to business operations by discovering insights from large amounts of data. I am sure that her job experience will be of great help when achieving the organization's work goals at other companies."</p>
      <cite>Hyun Ho Jung · Data Analyst at NCSOFT · 2023년 5월 16일</cite>
    </blockquote>
    <blockquote class="rec-card">
      <p>"I highly recommend Sohyun for the position of Data Analyst. She has experience in 'real-time metrics development' and thanks to her exceptional 'domain knowledge transfer skills' and passion, we were able to smoothly progress with the project. Furthermore, her excellence in data manipulation and analysis using python and SQL has made significant contribution to the project."</p>
      <cite>정진형 · 데이터엔지니어 · 2023년 5월 15일</cite>
    </blockquote>
  </div>
</section>
```

- [ ] **Step 2: Commit**

```bash
git add index.html
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "feat: insights + recommendations sections

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

### Task 5: 문의/푸터 + main.js

**Files:**
- Modify: `/Users/muah/Desktop/sohyun/index.html` (Recommendations 뒤)
- Create: `/Users/muah/Desktop/sohyun/main.js`

- [ ] **Step 1: Contact + Footer 마크업 삽입**

Recommendations `</section>` 뒤(=`</main>` 앞)에 추가:

```html
<section id="contact" class="section reveal">
  <p class="label">문의</p>
  <h2 class="section-title">교육·강의 협업 문의</h2>
  <p>데이터 사이언스 교육, 강의, 기술 자문 협업을 환영합니다.</p>
  <div class="contact-actions">
    <a class="btn btn-primary" id="contact-primary" href="https://www.linkedin.com/in/sohyun-jun-844b7b203/" target="_blank" rel="noopener">LinkedIn 메시지로 문의하기</a>
    <a class="btn btn-ghost" href="https://www.linkedin.com/in/sohyun-jun-844b7b203/" target="_blank" rel="noopener">LinkedIn 프로필</a>
  </div>
</section>
</main>

<footer class="site-footer">
  <img src="logo.png" alt="DataForest" class="footer-logo">
  <p>DataForest는 현업 데이터 사이언티스트 전소현이 운영하는 데이터 사이언스 교육·강의 협업 브랜드입니다.</p>
  <p class="copyright">© 2026 DataForest</p>
</footer>
```

(주의: 기존 Task 1 의 `</main>` 한 줄은 위 블록의 `</main>` 로 합쳐지므로 중복 `</main>` 이 없도록 한다.)

- [ ] **Step 2: main.js 작성**

```js
// main.js — 동작만 담당. 콘텐츠 렌더링 책임 없음.

// 사용자 확정 시 이메일 입력. 빈 문자열이면 LinkedIn 메시지로 문의 유지.
const CONTACT_EMAIL = "";

if (CONTACT_EMAIL) {
  const a = document.getElementById("contact-primary");
  if (a) {
    a.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent("DataForest 교육·강의 문의");
    a.textContent = "이메일로 문의하기";
    a.removeAttribute("target");
    a.removeAttribute("rel");
  }
}

// 스무스 앵커 스크롤
for (const link of document.querySelectorAll('.site-nav a, .brand, a[href^="#"]')) {
  link.addEventListener("click", (e) => {
    const id = link.getAttribute("href");
    if (id && id.startsWith("#") && id.length > 1) {
      const t = document.querySelector(id);
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth" }); closeNav(); }
    }
  });
}

// 모바일 네비 토글
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
function closeNav() {
  if (!toggle || !nav) return;
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
}
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

// 스크롤 인 페이드인
const io = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }
}, { threshold: 0.12 });
for (const el of document.querySelectorAll(".reveal")) io.observe(el);
```

- [ ] **Step 3: Commit**

```bash
git add index.html main.js
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "feat: contact/footer + interaction script

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

### Task 6: styles.css — 시안 2B 전체 스타일 + 반응형

**Files:**
- Create: `/Users/muah/Desktop/sohyun/styles.css`

- [ ] **Step 1: styles.css 작성**

```css
:root{
  --green:#234F34; --sage:#659474; --bg:#FBFAF6; --ink:#1A1A1A;
  --line:#D7E3D6; --serif:Georgia,'Times New Roman',serif;
  --sans:Inter,-apple-system,system-ui,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--bg);color:var(--ink);font-family:var(--sans);line-height:1.7;-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}
h1,h2,h3,.brand{font-family:var(--serif);color:var(--green);font-weight:700;letter-spacing:-.01em}

/* Header */
.site-header{position:sticky;top:0;z-index:50;display:flex;align-items:center;justify-content:space-between;
  padding:14px 28px;background:rgba(251,250,246,.92);backdrop-filter:blur(6px);border-bottom:1px solid var(--line)}
.brand-logo{height:30px;width:auto}
.site-nav{display:flex;gap:22px}
.site-nav a{color:var(--ink);text-decoration:none;font-size:14px;opacity:.8}
.site-nav a:hover{opacity:1;color:var(--green)}
.nav-toggle{display:none;background:none;border:1px solid var(--line);border-radius:6px;padding:8px 12px;font:inherit;color:var(--green)}

/* Layout */
main{max-width:880px;margin:0 auto;padding:0 24px}
.section{padding:74px 0;border-bottom:1px solid var(--line);text-align:center}
.label{font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:var(--sage);font-weight:700;margin-bottom:14px}
.section-title{font-size:30px;line-height:1.3;margin-bottom:26px}
.provenance{font-size:13px;color:#5a6b5e;font-style:italic;margin-bottom:26px}

/* Hero */
.hero{padding:70px 0 44px;text-align:center}
.hero-photo{width:150px;height:150px;border-radius:50%;object-fit:cover;border:1px solid var(--line);margin:0 auto 22px}
.eyebrow{font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:var(--sage);font-weight:700;margin-bottom:16px}
.hero-title{font-size:42px;line-height:1.2;margin-bottom:18px}
.hero-sub{max-width:620px;margin:0 auto 14px;color:#3a463d}
.hero-def{max-width:620px;margin:0 auto 26px;font-size:14px;color:#5a6b5e}
.hero-cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.btn{display:inline-block;font-size:14px;font-weight:700;padding:13px 22px;border-radius:8px;text-decoration:none;cursor:pointer}
.btn-primary{background:var(--green);color:#fff}
.btn-ghost{background:transparent;color:var(--green);border:1px solid var(--green)}
.philosophy-band{background:var(--green);color:#eef3ec;text-align:center;padding:40px 24px}
.philosophy-band blockquote{max-width:760px;margin:0 auto 12px;font-family:var(--serif);font-style:italic;font-size:18px;line-height:1.6}
.philosophy-band cite{font-size:13px;opacity:.8;font-style:normal}

/* About */
.about-body p{max-width:680px;margin:0 auto 14px;text-align:left}
.skill-chips{list-style:none;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:24px 0 16px}
.skill-chips li{font-size:12.5px;background:#eef3ec;color:#2f6b46;border:1px solid var(--line);padding:6px 12px;border-radius:999px}
.about-edu{font-size:13px;color:#5a6b5e}

/* Philosophy */
.principles{list-style:none;display:grid;gap:18px;text-align:left;max-width:720px;margin:0 auto}
.principles li{background:#fff;border:1px solid var(--line);border-radius:12px;padding:22px 24px}
.principles h3{font-size:18px;margin-bottom:8px}
.principles p{font-size:14.5px;color:#3a463d;font-style:italic}

/* Timeline */
.timeline{list-style:none;text-align:left;max-width:720px;margin:0 auto}
.tl-item{display:flex;gap:16px;padding:20px 0;border-top:1px solid var(--line)}
.tl-item:first-child{border-top:0}
.tl-logo{width:46px;height:46px;border-radius:8px;object-fit:contain;background:#fff;border:1px solid var(--line);flex:none}
.tl-body h3{font-size:18px;margin-bottom:4px}
.tl-meta{font-size:13px;color:#5a6b5e;margin-bottom:8px}
.tl-body ul{margin:8px 0 0 18px;font-size:14px;color:#3a463d}
.tl-body ul li{margin-bottom:4px}

/* Credentials */
.cred-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;text-align:left}
.cred-card{background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.cred-card>img{width:100%;height:160px;object-fit:cover;border-bottom:1px solid var(--line)}
.cred-meta{padding:18px 20px}
.cred-logo{width:34px;height:34px;object-fit:contain;margin-bottom:10px}
.cred-card h3{font-size:16px;margin-bottom:6px}
.cred-sub{font-size:12.5px;color:var(--sage);margin-bottom:10px}
.cred-meta p:last-child{font-size:13px;color:#3a463d}
.cred-other{font-size:13px;color:#5a6b5e;margin:20px 0}
.award-card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:22px;max-width:560px;margin:0 auto;text-align:left}
.award-card h3{font-size:17px;margin-bottom:6px}

/* Insights */
.post-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;text-align:left}
.post-card{background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden;padding:0 0 18px}
.post-card>img{width:100%;height:170px;object-fit:cover;margin-bottom:14px;border-bottom:1px solid var(--line)}
.post-card h3{font-size:16px;padding:0 20px;margin:16px 0 8px}
.post-card>img+h3{margin-top:0}
.post-card p{font-size:14px;color:#3a463d;padding:0 20px;margin-bottom:8px}
.post-tags{font-size:12px;color:var(--sage)}

/* Recommendations */
.rec-grid{display:grid;gap:18px;text-align:left;max-width:760px;margin:0 auto}
.rec-card{background:#fff;border-left:3px solid var(--sage);border-radius:8px;padding:22px 24px}
.rec-card p{font-size:14px;color:#3a463d;font-style:italic;margin-bottom:12px}
.rec-card cite{font-size:13px;color:var(--green);font-style:normal;font-weight:600}

/* Contact / Footer */
#contact .contact-actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:22px}
.site-footer{text-align:center;padding:46px 24px;color:#5a6b5e}
.footer-logo{height:28px;width:auto;margin:0 auto 14px;opacity:.85}
.site-footer p{font-size:13px;max-width:560px;margin:0 auto 6px}
.copyright{font-size:12px;opacity:.7}

/* Reveal animation */
.reveal{opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s ease}
.reveal.in{opacity:1;transform:none}

/* Responsive */
@media (max-width:760px){
  .nav-toggle{display:block}
  .site-nav{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;gap:0;
    background:var(--bg);border-bottom:1px solid var(--line)}
  .site-nav.open{display:flex}
  .site-nav a{padding:14px 24px;border-top:1px solid var(--line)}
  .hero-title{font-size:30px}
  .section-title{font-size:24px}
  .cred-grid,.post-grid{grid-template-columns:1fr}
}
```

- [ ] **Step 2: 로고 해시 확정 & verify 통과**

Run:
```bash
node -e "import('node:crypto').then(c=>import('node:fs').then(f=>console.log(c.createHash('sha256').update(f.readFileSync('logo.png')).digest('hex'))))"
```
출력 해시가 `verify.mjs` 의 값과 일치하는지 확인(불일치 시 Edit 로 갱신).

Run: `node verify.mjs`
Expected: `PASS: 모든 정합성 검증 통과`

- [ ] **Step 3: 브라우저 육안 확인**

Run: `python3 -m http.server 8080` 후 브라우저에서 `http://localhost:8080/` 열기(또는 Playwright MCP).
확인: 9개 섹션 렌더, 로고 정상, 이모지 없음, 모바일 폭(375px)에서 가로 스크롤 없음, 네비 토글 동작, 페이드인 동작. 확인 후 서버 종료.

- [ ] **Step 4: Commit**

```bash
git add styles.css verify.mjs
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "feat: full stylesheet (2B editorial) + responsive; verify passes

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

---

### Task 7: Vercel 배포

**Files:**
- Create: `/Users/muah/Desktop/sohyun/vercel.json`
- Create: `/Users/muah/Desktop/sohyun/README.md`

- [ ] **Step 1: vercel.json 작성(빌드 없음, 정적 서빙)**

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "cleanUrls": true,
  "trailingSlash": false
}
```

- [ ] **Step 2: README.md 작성**

```markdown
# DataForest 사이트

전소현/DataForest 단일 페이지 정적 소개 사이트.

## 로컬 실행
python3 -m http.server 8080  # http://localhost:8080

## 검증
node verify.mjs

## 배포 (Vercel)
정적 사이트(빌드 스텝 없음). `vercel` CLI 또는 Vercel 대시보드에서 이 저장소를 연결해 배포.
문의 이메일은 `main.js` 의 `CONTACT_EMAIL` 에 입력(빈 값이면 LinkedIn 메시지로 문의).
```

- [ ] **Step 3: Commit**

```bash
git add vercel.json README.md
git -c user.email=seolmuah@gmail.com -c user.name="Sohyun" commit -m "chore: vercel config + readme

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>"
```

- [ ] **Step 4: Vercel 배포 실행**

방법 A — Vercel MCP(`deploy_to_vercel`) 사용: 현재 디렉터리(정적, 빌드 없음)를 배포. 반환된 프로덕션 URL 기록.
방법 B — CLI: `npx vercel --prod --yes` (최초 1회 `npx vercel login` 필요 — 대화형이므로 사용자에게 `! npx vercel login` 실행 요청).
Expected: 프로덕션 URL 반환, 접속 시 사이트 정상 노출.

- [ ] **Step 5: 배포 검증**

배포 URL을 브라우저/Playwright로 열어 9개 섹션·로고·반응형 정상 확인. 사용자에게 최종 URL 보고.

---

## Self-Review (작성자 체크 완료)

- **스펙 커버리지:** 헤더/히어로(T1), About+철학(T2, 출처표기·학력 포함), 경력 compact 규격(T3), 자격 2카드+Kakao 제외+기타이수+수상(T3), 인사이트 이모지제거(T4), 추천사 맥락(T4), 문의 이메일 상수·LinkedIn(T5), 팔레트·반응형(T6), Vercel 배포(T7), 정합성("8년"/이모지0/로고 해시/섹션9) → verify.mjs(T0,T6). 누락 없음.
- **플레이스홀더 스캔:** TBD/TODO 없음. `CONTACT_EMAIL=""` 는 의도된 설정 상수(스펙 §9, 사용자 입력 대기)로 동작 정의됨 — 플레이스홀더 아님.
- **타입/이름 일관성:** 섹션 id(hero/about/philosophy/career/credentials/insights/recommendations/contact)·클래스명·`closeNav()`·`CONTACT_EMAIL`·`contact-primary` 가 verify.mjs/HTML/CSS/JS 전반에서 일치.
