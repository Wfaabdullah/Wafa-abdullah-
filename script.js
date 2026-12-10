document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;
  const nav = document.getElementById("site-nav");
  const menuButton = document.querySelector(".menu-toggle");
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".reading-progress");
  const progressFill = progress?.querySelector("span");
  const homeView = document.getElementById("portfolio-home");
  const detailView = document.getElementById("project-detail-view");
  const detailContent = document.getElementById("project-detail-content");
  const routeNeighbors = document.querySelector(".project-route-neighbors");
  const bottomNeighbors = document.querySelector(".project-bottom-navigation");
  const track = document.getElementById("project-track");
  const slidesRoot = document.getElementById("project-slides");
  const currentLabel = document.querySelector("[data-project-current]");
  const totalLabel = document.querySelector("[data-project-total]");
  const previousButton = document.querySelector("[data-project-prev]");
  const nextButton = document.querySelector("[data-project-next]");
  const allProjects = Array.isArray(window.projects) ? window.projects : projects;
  const byId = new Map(allProjects.map((project) => [project.id, project]));
  const detailCache = new Map();
  let currentProjectId = null;
  let activeSlide = 0;
  let savedGalleryPosition = { pageY: 0, trackX: 0 };
  let renderToken = 0;

  document.getElementById("year").textContent = new Date().getFullYear();

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    }));
  }

  const updateProgress = () => {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const value = available > 0 ? Math.min(100, Math.max(0, (window.scrollY / available) * 100)) : 0;
    if (progressFill) progressFill.style.transform = `scaleX(${value / 100})`;
    if (progress) progress.setAttribute("aria-valuenow", String(Math.round(value)));
    header?.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  let scrollPending = false;
  window.addEventListener("scroll", () => {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(() => { updateProgress(); scrollPending = false; });
  }, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  const initialSections = [...homeView.querySelectorAll("section[id]")];
  const navLinks = [...(nav?.querySelectorAll("a[href^='#']") || [])];
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      if (currentProjectId) return;
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${visible.target.id}`;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-22% 0px -60% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    initialSections.forEach((section) => sectionObserver.observe(section));

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });
    homeView.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
  } else {
    homeView.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
  }

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  const routeFor = (id) => `#project/${encodeURIComponent(id)}`;
  const imageStack = (project) => `
    <div class="project-media ${project.state === "planned" ? "project-media-planned" : ""}">
      ${project.image ? `<img class="project-image-primary" src="${escapeHTML(project.image)}" alt="${escapeHTML(project.imageAlt)}" ${project.number === "01" ? "fetchpriority='high'" : "loading='lazy'"} decoding="async" />` : `<div class="planned-visual" aria-hidden="true"><span class="planned-grid"></span><span class="planned-orbit orbit-one"></span><span class="planned-orbit orbit-two"></span><span class="planned-visual-index">${escapeHTML(project.number)}<i> / CONCEPT AREA</i></span><span class="planned-visual-word">Work<br /><em>in progress.</em></span></div>`}
      ${project.secondaryImage ? `<div class="project-image-inset"><img src="${escapeHTML(project.secondaryImage)}" alt="${escapeHTML(project.secondaryAlt)}" loading="lazy" decoding="async" /></div>` : ""}
      <span class="media-caption">${escapeHTML(project.visualLabel)}</span>
    </div>`;
  const cardMarkup = (project, index) => `<article class="project-slide ${project.state === "planned" ? "is-planned" : ""}" data-project-id="${escapeHTML(project.id)}" data-project-index="${index}" aria-label="Project ${index + 1} of ${allProjects.length}: ${escapeHTML(project.title)}">
    <div class="project-slide-meta"><span>${escapeHTML(project.number)} <i>/</i> ${escapeHTML(project.status)}</span><span>${escapeHTML(project.category)}</span></div>
    <div class="project-slide-grid">
      ${imageStack(project)}
      <div class="project-copy">
        <p class="project-overline">${escapeHTML(project.state === "complete" ? "Selected case study" : "Planned area of focus")}</p>
        <h3>${escapeHTML(project.title)}</h3>
        ${project.subtitle ? `<p class="project-subtitle">${escapeHTML(project.subtitle)}</p>` : ""}
        <p class="project-description">${escapeHTML(project.description)}</p>
        <div class="project-tags" aria-label="Project topics">${project.tools.map((tool) => `<span>${escapeHTML(tool)}</span>`).join("")}</div>
        <div class="project-bottomline"><a class="project-open" href="${routeFor(project.id)}" data-project-route="${escapeHTML(project.id)}">Explore Project <span aria-hidden="true">↗</span></a><span class="project-type">${escapeHTML(project.state === "complete" ? "Detailed case study" : "In preparation")}</span></div>
      </div>
    </div>
  </article>`;

  let slideObserver;
  if (track && slidesRoot && Array.isArray(allProjects)) {
    slidesRoot.innerHTML = allProjects.map(cardMarkup).join("");
    const slideElements = [...slidesRoot.querySelectorAll(".project-slide")];
    if (totalLabel) totalLabel.textContent = String(slideElements.length).padStart(2, "0");
    const updateSlideControls = () => {
      if (currentLabel) currentLabel.textContent = String(activeSlide + 1).padStart(2, "0");
      if (previousButton) previousButton.disabled = activeSlide === 0;
      if (nextButton) nextButton.disabled = activeSlide === slideElements.length - 1;
    };
    const setSlide = (index) => {
      const nextIndex = Math.max(0, Math.min(slideElements.length - 1, index));
      slideElements[nextIndex]?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest", inline: "start" });
      activeSlide = nextIndex;
      updateSlideControls();
    };
    previousButton?.addEventListener("click", () => setSlide(activeSlide - 1));
    nextButton?.addEventListener("click", () => setSlide(activeSlide + 1));
    track.addEventListener("keydown", (event) => {
      if (event.target !== track) return;
      if (event.key === "ArrowRight") { event.preventDefault(); setSlide(activeSlide + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); setSlide(activeSlide - 1); }
    });
    if ("IntersectionObserver" in window) {
      slideObserver = new IntersectionObserver((entries) => {
        const inView = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!inView) return;
        activeSlide = Number(inView.target.dataset.projectIndex);
        updateSlideControls();
      }, { root: track, threshold: [0.45, 0.7] });
      slideElements.forEach((slide) => slideObserver.observe(slide));
    }
    updateSlideControls();
  }

  const plannedMarkup = (project) => `<article class="planned-project-detail">
    <header class="planned-project-hero">
      <p class="eyebrow">${escapeHTML(project.number)} · Project area · In preparation</p>
      <h1>${escapeHTML(project.title)}</h1>
      <p>${escapeHTML(project.description)}</p>
      <div class="planned-project-disclosure"><strong>Current status:</strong> This project area is in preparation. It is not presented as completed work; no report, analysis, findings, results, screenshots, dashboard, or workbook are available for it yet.</div>
    </header>
    <div class="planned-project-grid">
      <article><span>01 · Scope</span><h2>Planned focus</h2><p>${escapeHTML(project.description)} Specific objectives and deliverables have not yet been defined.</p></article>
      <article><span>02 · Methodology</span><h2>Not yet available</h2><p>No project methodology or analysis has been completed or documented for this planned area.</p></article>
      <article><span>03 · Findings</span><h2>No results published</h2><p>There are no financial findings or project outcomes to report at this stage.</p></article>
    </div>
    <p class="planned-project-tools"><strong>Topics/tools listed for this planned area (not evidence of completed implementation):</strong> ${project.tools.map(escapeHTML).join(" · ")}</p>
  </article>`;

  async function loadProjectMarkup(project) {
    if (detailCache.has(project.id)) return detailCache.get(project.id);
    if (project.state === "planned") {
      const markup = plannedMarkup(project);
      detailCache.set(project.id, markup);
      return markup;
    }
    const response = await fetch(project.href, { credentials: "same-origin" });
    if (!response.ok) throw new Error(`Could not load ${project.href} (${response.status})`);
    const source = new DOMParser().parseFromString(await response.text(), "text/html");
    const sourceMain = source.querySelector("main#main");
    if (!sourceMain) throw new Error("The project source page does not contain its expected main content.");
    sourceMain.querySelectorAll('a[href^="./#"]').forEach((link) => link.setAttribute("href", link.getAttribute("href").slice(2)));
    const pageClass = project.id === "kubeu" ? "aurelia-page kubeu-page project-embedded" : "aurelia-page project-embedded";
    const markup = `<div class="${pageClass}">${sourceMain.innerHTML}</div>`;
    detailCache.set(project.id, markup);
    return markup;
  }

  function buildNeighborLinks(project) {
    const index = allProjects.findIndex((item) => item.id === project.id);
    const previous = index > 0 ? allProjects[index - 1] : null;
    const next = index >= 0 && index < allProjects.length - 1 ? allProjects[index + 1] : null;
    const link = (item, side) => item ? `<a href="${routeFor(item.id)}" data-project-route="${escapeHTML(item.id)}">${side === "previous" ? "← Previous Project" : "Next Project →"}<span class="sr-only">: ${escapeHTML(item.title)}</span></a>` : `<span aria-hidden="true"></span>`;
    const markup = `${link(previous, "previous")}${link(next, "next")}`;
    routeNeighbors.innerHTML = markup;
    bottomNeighbors.innerHTML = markup;
  }

  function scrollToHomeTarget(targetId, { restoreGallery = false } = {}) {
    requestAnimationFrame(() => {
      if (restoreGallery) {
        window.scrollTo({ top: savedGalleryPosition.pageY, behavior: "auto" });
        if (track) track.scrollLeft = savedGalleryPosition.trackX;
        return;
      }
      const target = targetId ? document.getElementById(targetId) : null;
      if (target && homeView.contains(target)) target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      else if (targetId === "top" || targetId === "main") window.scrollTo({ top: 0, behavior: "auto" });
      else if (track) {
        const projectsSection = document.getElementById("projects");
        if (projectsSection) window.scrollTo({ top: Math.max(0, projectsSection.offsetTop - 10), behavior: "auto" });
        track.scrollLeft = savedGalleryPosition.trackX;
      }
    });
  }

  function showHomeView({ targetId = null, restoreGallery = false } = {}) {
    window.__portfolioPdfCleanup?.();
    currentProjectId = null;
    body.classList.remove("project-mode");
    detailView.hidden = true;
    homeView.hidden = false;
    document.title = "Wafa Abdullah — Finance, Data Analysis & Business Intelligence";
    navLinks.forEach((link) => link.removeAttribute("aria-current"));
    scrollToHomeTarget(targetId, { restoreGallery });
    updateProgress();
  }

  async function showProjectView(project, { push = false } = {}) {
    if (!project) return;
    window.__portfolioPdfCleanup?.();
    if (push) {
      if (!currentProjectId) savedGalleryPosition = { pageY: window.scrollY, trackX: track?.scrollLeft || 0 };
      history.pushState({ view: "project", projectId: project.id, origin: currentProjectId ? "project" : "home", returnScroll: savedGalleryPosition }, "", routeFor(project.id));
    }
    currentProjectId = project.id;
    const token = ++renderToken;
    homeView.hidden = true;
    detailView.hidden = false;
    body.classList.add("project-mode");
    document.title = `${project.title} | Wafa Abdullah`;
    buildNeighborLinks(project);
    detailContent.innerHTML = `<div class="project-loading" role="status">Opening ${escapeHTML(project.title)}…</div>`;
    window.scrollTo({ top: 0, behavior: "auto" });
    updateProgress();
    try {
      const markup = await loadProjectMarkup(project);
      if (token !== renderToken || currentProjectId !== project.id) return;
      detailContent.innerHTML = markup;
      if (detailContent.querySelector("#pdf-reader")) {
        const pdfScript = document.createElement("script");
        pdfScript.src = `pdf-viewer.js?route=${encodeURIComponent(project.id)}-${token}`;
        pdfScript.async = true;
        document.body.appendChild(pdfScript);
      }
      updateProgress();
    } catch (error) {
      console.error("Unable to open project inside the portfolio:", error);
      if (token !== renderToken) return;
      detailContent.innerHTML = `<div class="planned-project-detail"><header class="planned-project-hero"><p class="eyebrow">Project preview unavailable</p><h1>${escapeHTML(project.title)}</h1><p>The project details could not be loaded. You can return to all projects and try again.</p></header></div>`;
    }
  }

  function goToProject(projectId) {
    const project = byId.get(projectId);
    if (project) showProjectView(project, { push: true });
  }

  function returnToProjects({ push = true } = {}) {
    if (push && history.state?.view === "project" && history.state?.origin === "home") {
      history.back();
      return;
    }
    if (push) history.pushState({ view: "home", restoreProjects: true }, "", "#projects");
    showHomeView({ targetId: "projects", restoreGallery: true });
  }

  function goToHomeSection(targetId) {
    if (currentProjectId && targetId === "projects") {
      returnToProjects();
      return;
    }
    if (currentProjectId) {
      history.pushState({ view: "home", homeTarget: targetId }, "", `#${encodeURIComponent(targetId)}`);
      showHomeView({ targetId });
    }
  }

  function projectIdFromHash() {
    const match = window.location.hash.match(/^#project\/([^/]+)$/);
    if (!match) return null;
    try { return decodeURIComponent(match[1]); } catch { return null; }
  }

  function syncFromLocation(event = null) {
    const routeId = projectIdFromHash();
    if (routeId && byId.has(routeId)) {
      if (currentProjectId !== routeId) showProjectView(byId.get(routeId));
      return;
    }
    if (currentProjectId) {
      const targetId = decodeURIComponent(window.location.hash.slice(1) || "");
      const isHomeAnchor = targetId && targetId !== "projects" && homeView.contains(document.getElementById(targetId));
      showHomeView({ targetId: isHomeAnchor ? targetId : "projects", restoreGallery: !isHomeAnchor });
      return;
    }
    if (event?.state?.view === "home" && event.state.homeTarget) {
      showHomeView({ targetId: event.state.homeTarget });
      return;
    }
    const targetId = decodeURIComponent(window.location.hash.slice(1) || "");
    if (targetId && homeView.contains(document.getElementById(targetId))) scrollToHomeTarget(targetId);
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    if (link.hasAttribute("data-project-route")) {
      event.preventDefault();
      goToProject(link.dataset.projectRoute);
      return;
    }
    if (link.hasAttribute("data-back-to-projects")) {
      event.preventDefault();
      returnToProjects();
      return;
    }
    const href = link.getAttribute("href") || "";
    if (!currentProjectId || !href.startsWith("#")) return;
    const targetId = decodeURIComponent(href.slice(1));
    const target = document.getElementById(targetId);
    if (target && detailContent.contains(target)) {
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      return;
    }
    if (target && homeView.contains(target)) {
      event.preventDefault();
      goToHomeSection(targetId);
      return;
    }
    if (targetId === "top" || targetId === "main") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  });

  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("hashchange", syncFromLocation);

  const credentialDialog = document.getElementById("credential-dialog");
  const closeDialog = document.querySelector("[data-dialog-close]");
  document.querySelectorAll("[data-credential]").forEach((button) => button.addEventListener("click", () => {
    const item = credentials[button.dataset.credential];
    if (!item || !credentialDialog) return;
    credentialDialog.querySelector("[data-dialog-index]").textContent = item.index;
    credentialDialog.querySelector("#credential-dialog-title").textContent = item.title;
    credentialDialog.querySelector("[data-dialog-provider]").textContent = item.provider;
    credentialDialog.querySelector("[data-dialog-year]").textContent = item.year;
    credentialDialog.showModal();
  }));
  closeDialog?.addEventListener("click", () => credentialDialog?.close());
  credentialDialog?.addEventListener("click", (event) => { if (event.target === credentialDialog) credentialDialog.close(); });

  const directProjectId = projectIdFromHash();
  if (directProjectId && byId.has(directProjectId)) showProjectView(byId.get(directProjectId));
});
