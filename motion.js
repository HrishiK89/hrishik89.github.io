const hero = document.querySelector(".hero");
const art = document.querySelector(".hero-art");
const sections = [...document.querySelectorAll(".reveal")];
const timeline = document.querySelector(".timeline-list");
const timelineEntries = [...timeline.children];
const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
const roleText = document.querySelector(".role-text");
const roles = ["Data Scientist", "Applied ML Engineer", "NLP Practitioner", "Network Data Analyst"];
let roleTimer;
let observer;
let frame = 0;
let lastTravel;
let lastProgress;

function updateRoleAnimation() {
  window.clearTimeout(roleTimer);
  roleText.textContent = roles[0];
  roleText.parentElement.classList.toggle("role-running", !preference.matches);
  if (preference.matches) return;

  let index = 0;
  let length = 0;
  let deleting = false;
  roleText.textContent = "";

  function typeNext() {
    const role = roles[index];
    length += deleting ? -1 : 1;
    roleText.textContent = role.slice(0, length);

    let delay = deleting ? 55 : 105;
    if (!deleting && length === role.length) {
      deleting = true;
      delay = 1900;
    } else if (deleting && length === 0) {
      deleting = false;
      index = (index + 1) % roles.length;
      delay = 420;
    }
    roleTimer = window.setTimeout(typeNext, delay);
  }

  roleTimer = window.setTimeout(typeNext, window.location.hash ? 120 : 2450);
}

function updateParallax() {
  frame = 0;
  if (preference.matches) return;

  const travel = Math.min(hero.offsetHeight, Math.max(0, window.scrollY));
  const bounds = timeline.getBoundingClientRect();
  const lineEnd = window.innerHeight * 0.72;
  const progress = Math.max(0, Math.min(1, (lineEnd - bounds.top) / Math.max(1, bounds.height)));
  const activeMarkers = timelineEntries.map((entry) => entry.getBoundingClientRect().top + 27 <= lineEnd);

  if (travel !== lastTravel) {
    art.style.setProperty("--hero-travel", `${travel * 0.23}px`);
    art.style.setProperty("--hero-turn", `${travel * 0.012}deg`);
    lastTravel = travel;
  }
  if (progress !== lastProgress) {
    timeline.style.setProperty("--timeline-progress", String(progress));
    lastProgress = progress;
  }
  timelineEntries.forEach((entry, index) => entry.classList.toggle("is-current", activeMarkers[index]));
}

function scheduleParallax() {
  if (!frame) frame = window.requestAnimationFrame(updateParallax);
}

function updateMotionPreference() {
  updateRoleAnimation();
  observer?.disconnect();
  if (preference.matches) {
    sections.forEach((section) => section.classList.remove("motion-pending", "motion-visible"));
    timeline.style.removeProperty("--timeline-progress");
    lastProgress = undefined;
    timelineEntries.forEach((entry) => entry.classList.remove("is-current"));
    return;
  }

  scheduleParallax();
  if (!("IntersectionObserver" in window)) return;

  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace("motion-pending", "motion-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -13% 0px" });

  for (const section of sections) {
    if (section.getBoundingClientRect().top < window.innerHeight) continue;
    section.classList.add("motion-pending");
    observer.observe(section);
  }
}

window.addEventListener("scroll", scheduleParallax, { passive: true });
window.addEventListener("resize", scheduleParallax);
preference.addEventListener("change", updateMotionPreference);
updateMotionPreference();

const contactForm = document.querySelector("#contact-form");
const contactEmail = document.querySelector("#contact-email");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(contactForm);
  const name = fields.get("name").trim();
  const email = fields.get("email").trim();
  const message = fields.get("message").trim();
  const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
  const body = encodeURIComponent(`${message}\r\n\r\nFrom: ${name}\r\nReply to: ${email}`);
  window.location.href = `${contactEmail.getAttribute("href")}?subject=${subject}&body=${body}`;
});
contactForm.querySelector('button[type="submit"]').disabled = false;
