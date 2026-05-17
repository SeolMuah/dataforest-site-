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

// 스크롤 인 페이드인 (키 큰 섹션·빠른 스크롤에도 견고: 진입 즉시 1px에서 트리거 + rootMargin 선반영)
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }
  }, { root: null, rootMargin: "0px 0px 240px 0px", threshold: 0 });
  for (const el of revealEls) io.observe(el);
  // 안전망: 어떤 이유로든 관찰이 누락돼도 콘텐츠가 영구히 숨지 않도록 보강
  const failSafe = () => { for (const el of revealEls) el.classList.add("in"); };
  window.addEventListener("load", () => setTimeout(failSafe, 1500), { once: true });
} else {
  // IntersectionObserver 미지원 브라우저: 즉시 표시
  for (const el of revealEls) el.classList.add("in");
}
