/* GArts™ navigation, lazy video loading and form guard */
(() => {
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  if (menu && nav) {
    const close = () => { menu.setAttribute("aria-expanded","false"); nav.classList.remove("open"); };
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", close));
    document.addEventListener("click", e => { if (!nav.contains(e.target) && !menu.contains(e.target)) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }

  const videos = [...document.querySelectorAll(".portfolio-video")];
  function loadVideo(video) {
    if (video.dataset.loaded) return;
    const source = video.querySelector("source[data-src]");
    if (!source) return;
    source.src = source.dataset.src;
    source.removeAttribute("data-src");
    video.preload = "metadata";
    video.load();
    video.dataset.loaded = "true";
  }

  if ("IntersectionObserver" in window) {
    const lazyVideoObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { loadVideo(entry.target); observer.unobserve(entry.target); }
      });
    }, { rootMargin: "250px 0px" });
    videos.forEach(video => lazyVideoObserver.observe(video));
  } else videos.forEach(loadVideo);

  document.querySelectorAll(".video-play").forEach(button => {
    button.addEventListener("click", async () => {
      const wrap = button.closest(".video-wrap");
      const video = wrap.querySelector("video");
      loadVideo(video);
      videos.forEach(other => {
        if (other !== video) { other.pause(); other.closest(".video-wrap").classList.remove("is-playing"); }
      });
      try {
        if (video.paused) {
          await video.play();
          video.setAttribute("controls", "");
          wrap.classList.add("is-playing");
        } else {
          video.pause();
          wrap.classList.remove("is-playing");
        }
      } catch (error) {
        button.setAttribute("aria-label", "Video could not play. Tap to try again.");
      }
    });
  });
  videos.forEach(video => video.addEventListener("ended", () => video.closest(".video-wrap").classList.remove("is-playing")));

  const reveals = document.querySelectorAll(".reveal");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    reveals.forEach(el => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach(el => observer.observe(el));
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById("sample-form");
  if (form) form.addEventListener("submit", event => {
    if (form.action.includes("YOUR_FORMSPREE_ID")) {
      event.preventDefault();
      const note = form.querySelector(".form-note");
      note.textContent = "Form setup needed: add your Formspree form ID before accepting requests.";
      note.setAttribute("role", "alert");
    }
  });
})();