/*
 * GArts™ Creative Studio
 * Front-end interactions for the static website.
 * No dependencies, build tools, storage, or backend required.
 */
(() => {
  "use strict";

  const SELECTORS = {
    menuButton: ".menu-toggle",
    navigation: ".primary-nav",
    formTabs: "[data-form-tab]",
    revealItems: ".reveal",
    forms: ["sample-form", "call-form"]
  };

  const FORMSPREE_PLACEHOLDER = "YOUR_FORMSPREE_ID";
  const DESKTOP_BREAKPOINT = 820;

  function initialiseNavigation() {
    const button = document.querySelector(SELECTORS.menuButton);
    const navigation = document.querySelector(SELECTORS.navigation);
    if (!button || !navigation) return;

    const setMenuOpen = (open) => {
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      navigation.classList.toggle("open", open);
    };

    button.addEventListener("click", () => {
      const willOpen = button.getAttribute("aria-expanded") !== "true";
      setMenuOpen(willOpen);
      if (willOpen) {
        const firstLink = navigation.querySelector("a");
        if (firstLink) firstLink.focus({ preventScroll: true });
      }
    });

    document.addEventListener("click", (event) => {
      if (!navigation.contains(event.target) && !button.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > DESKTOP_BREAKPOINT) setMenuOpen(false);
    }, { passive: true });
  }

  function initialiseContactTabs() {
    const tabs = Array.from(document.querySelectorAll(SELECTORS.formTabs));
    if (!tabs.length) return;

    const forms = {
      sample: document.getElementById("sample-form"),
      call: document.getElementById("call-form")
    };

    const activateTab = (selectedTab, moveFocus = false) => {
      const selectedKey = selectedTab.dataset.formTab;
      if (!Object.prototype.hasOwnProperty.call(forms, selectedKey)) return;

      tabs.forEach((tab) => {
        const active = tab === selectedTab;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });

      Object.entries(forms).forEach(([key, form]) => {
        if (!form) return;
        const active = key === selectedKey;
        form.classList.toggle("hidden", !active);
        form.hidden = !active;
      });

      if (moveFocus) selectedTab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        let nextIndex = index;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;
        activateTab(tabs[nextIndex], true);
      });
    });

    const initiallySelected = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
    activateTab(initiallySelected);
  }

  function initialiseFormSafety() {
    SELECTORS.forms.forEach((formId) => {
      const form = document.getElementById(formId);
      if (!form) return;

      form.addEventListener("submit", (event) => {
        const action = form.getAttribute("action") || "";
        if (!action.includes(FORMSPREE_PLACEHOLDER)) return;

        event.preventDefault();
        const note = form.querySelector(".form-note");
        if (note) {
          note.textContent = "This form is not connected yet. Add your Formspree form ID to the form action before publishing.";
          note.setAttribute("role", "alert");
          note.setAttribute("aria-live", "assertive");
        }
      });
    });
  }

  function initialiseRevealAnimations() {
    const items = document.querySelectorAll(SELECTORS.revealItems);
    if (!items.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        activeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

    items.forEach((item) => observer.observe(item));
  }

  function initialiseCurrentYear() {
    const year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function initialise() {
    initialiseNavigation();
    initialiseContactTabs();
    initialiseFormSafety();
    initialiseRevealAnimations();
    initialiseCurrentYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialise, { once: true });
  } else {
    initialise();
  }
})();
