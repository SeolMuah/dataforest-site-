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
