(function () {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let revealObserver = null;

  function observeReveals(root = document) {
    const els = root.querySelectorAll(".reveal:not(.is-visible)");
    if (!els.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
    }

    els.forEach((el) => revealObserver.observe(el));
  }

  function animateNumericValue(el, rawValue) {
    if (prefersReducedMotion || !/^\d+$/.test(String(rawValue).trim())) return;
    const target = Number(rawValue);
    if (target <= 0) return;

    const duration = 680;
    const start = performance.now();
    el.textContent = "0";

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function hydrateProfile() {
    const { profile } = data;
    document.title = `${profile.name} — Portfolio`;

    const textMap = {
      "brand-initials": profile.initials,
      "brand-name": profile.name,
      "profile-badge": profile.badge,
      "profile-name": profile.name,
      "profile-role": profile.role,
      "profile-tagline": profile.tagline,
      "profile-location": profile.location,
      "footer-name": profile.name,
      "current-year": String(new Date().getFullYear()),
    };

    Object.entries(textMap).forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value;
    });

    const linkedinEl = document.getElementById("profile-linkedin");
    const sepLinkedin = document.getElementById("sep-linkedin");
    const githubEl = document.getElementById("profile-github");
    const sepGithub = document.getElementById("sep-github");
    const copyEmailBtn = document.getElementById("copy-email-btn");
    const contactEmailEl = document.getElementById("contact-email-link");
    const contactLinkedinEl = document.getElementById("contact-linkedin-link");
    const contactGithubEl = document.getElementById("contact-github-link");

    const githubUrl =
      profile.github ||
      (profile.githubUsername ? `https://github.com/${profile.githubUsername}` : "");

    if (copyEmailBtn) {
      copyEmailBtn.hidden = !profile.email;
    }

    if (linkedinEl && profile.linkedin) {
      linkedinEl.href = profile.linkedin;
      linkedinEl.hidden = false;
      if (sepLinkedin) sepLinkedin.hidden = false;
    }
    if (githubEl && githubUrl) {
      githubEl.href = githubUrl;
      githubEl.hidden = false;
      if (sepGithub) sepGithub.hidden = false;
    }
    if (contactEmailEl && profile.email) {
      contactEmailEl.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent("Hello Himanshu")}`;
      contactEmailEl.hidden = false;
    }
    if (contactLinkedinEl && profile.linkedin) {
      contactLinkedinEl.href = profile.linkedin;
      contactLinkedinEl.hidden = false;
    }
    if (contactGithubEl && githubUrl) {
      contactGithubEl.href = githubUrl;
      contactGithubEl.hidden = false;
    }
  }

  function renderFirstGlance() {
    const kpiContainer = document.getElementById("first-glance-kpis");
    const listContainer = document.getElementById("spotlight-achievements");

    if (kpiContainer) {
      kpiContainer.replaceChildren();
      data.firstGlanceMetrics.forEach((item) => {
        const hasTarget = Boolean(item.target);
        const box = createEl(hasTarget ? "a" : "div", hasTarget ? "kpi-box kpi-box-link" : "kpi-box");
        if (hasTarget) {
          box.href = item.target;
          box.dataset.target = item.target;
        }
        const valEl = createEl("span", "kpi-value", item.value);
        box.append(
          valEl,
          createEl("span", "kpi-label", item.label),
          createEl("span", "kpi-note", item.note)
        );
        kpiContainer.appendChild(box);
        animateNumericValue(valEl, item.value);
      });
    }

    if (listContainer) {
      listContainer.replaceChildren();
      data.spotlightAchievements.forEach((item, idx) => {
        const hasTarget = Boolean(item.target);
        const row = createEl(
          hasTarget ? "a" : "article",
          hasTarget ? "spotlight-item spotlight-item-link" : "spotlight-item"
        );
        if (hasTarget) {
          row.href = item.target;
          row.dataset.target = item.target;
        }
        const indexBadge = createEl("span", "spotlight-index", String(idx + 1));

        const body = createEl("div", "spotlight-item-body");
        const top = createEl("div", "spotlight-item-top");
        top.append(
          createEl("h3", "spotlight-item-title", item.title),
          createEl("span", "spotlight-metric-chip", item.metric)
        );

        body.append(top, createEl("p", "spotlight-item-desc", item.description));
        row.append(indexBadge, body);
        listContainer.appendChild(row);
      });
    }
  }

  function renderAchievements(filter = "All", animateFilter = false) {
    const grid = document.getElementById("achievements-grid");
    if (!grid) return;
    grid.replaceChildren();

    const items =
      filter === "All"
        ? data.achievements
        : data.achievements.filter((a) => a.category === filter);

    items.forEach((item, idx) => {
      const classes = animateFilter
        ? "achievement-card reveal is-visible card-enter"
        : "achievement-card reveal";
      const card = createEl("article", classes);
      if (item.id) card.id = item.id;
      card.dataset.category = item.category;
      card.style.setProperty("--reveal-delay", `${idx * (animateFilter ? 55 : 70)}ms`);

      const topBlock = createEl("div");
      const meta = createEl("div", "achievement-card-top");
      meta.append(
        createEl("span", "tag-badge", item.category),
        createEl("span", "year-text", item.year)
      );

      topBlock.append(
        meta,
        createEl("h3", "achievement-title", item.title),
        createEl("p", "achievement-org", item.organization),
        createEl("p", "achievement-summary", item.summary)
      );

      const footer = createEl("div", "achievement-footer");
      footer.append(createEl("span", "highlight-value", item.highlight));

      card.append(topBlock, footer);
      grid.appendChild(card);
    });

    if (!animateFilter) {
      observeReveals(grid);
    }
  }

  function renderExperience() {
    const container = document.getElementById("experience-list");
    if (!container) return;
    container.replaceChildren();

    data.experience.forEach((exp, idx) => {
      const card = createEl("article", "timeline-card reveal");
      if (exp.id) card.id = exp.id;
      card.style.setProperty("--reveal-delay", `${idx * 90}ms`);

      const left = createEl("div");
      left.append(
        createEl("div", "timeline-period", exp.period),
        createEl("div", "timeline-company", exp.company),
        createEl("div", "timeline-location", exp.location)
      );

      const right = createEl("div");
      right.appendChild(createEl("h3", "timeline-role", exp.role));

      const ul = createEl("ul", "timeline-outcomes");
      exp.outcomes.forEach((outcome) => {
        ul.appendChild(createEl("li", "", outcome));
      });
      right.appendChild(ul);

      card.append(left, right);
      container.appendChild(card);
    });
  }

  function renderProjectsList(projects, baseCount = 0) {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;
    const alreadyVisible = Boolean(grid.querySelector(".is-visible"));
    grid.replaceChildren();

    projects.forEach((proj, idx) => {
      const isExtra = baseCount > 0 && idx >= baseCount;
      const cardClass = alreadyVisible
        ? isExtra
          ? "project-card reveal is-visible card-enter"
          : "project-card reveal is-visible"
        : "project-card reveal";
      const card = createEl("article", cardClass);
      card.style.setProperty("--reveal-delay", `${(isExtra ? idx - baseCount : idx) * 70}ms`);

      const top = createEl("div", "project-top");
      top.append(
        createEl("span", "project-role", proj.role),
        createEl("span", "project-impact", proj.impact)
      );

      const tags = createEl("div", "project-tags");
      (proj.tags || []).forEach((tag) => {
        tags.appendChild(createEl("span", "chip", tag));
      });

      card.append(
        top,
        createEl("h3", "project-title", proj.title),
        createEl("p", "project-desc", proj.description),
        tags
      );

      if (proj.link && proj.link !== "#") {
        const link = createEl("a", "project-link", "View Repository →");
        link.href = proj.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        card.appendChild(link);
      }

      grid.appendChild(card);
    });

    if (!alreadyVisible) {
      observeReveals(grid);
    }
  }

  async function renderProjects() {
    renderProjectsList(data.projects);

    const username = data.profile.githubUsername;
    if (!username) return;

    try {
      const res = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=10`
      );
      if (!res.ok) return;
      const repos = await res.json();
      const existingNames = new Set(
        data.projects.map((p) => {
          const slug = p.link ? p.link.split("/").pop() : p.title;
          return (slug || p.title).toLowerCase();
        })
      );
      const excludedRepos = new Set(["portfolio", "blog"]);

      // Append any newly added non-fork repos not curated or excluded
      const extraRepos = repos
        .filter(
          (r) =>
            !r.fork &&
            !existingNames.has(r.name.toLowerCase()) &&
            !excludedRepos.has(r.name.toLowerCase())
        )
        .map((repo) => ({
          title: repo.name,
          role: repo.language || "Repository",
          impact: repo.stargazers_count ? `★ ${repo.stargazers_count} • GitHub` : "GitHub Repo",
          description:
            repo.description || "Public repository hosted on GitHub.",
          tags: [repo.language, ...(repo.topics || []).slice(0, 2)].filter(Boolean),
          link: repo.html_url,
        }));

      if (extraRepos.length) {
        renderProjectsList([...data.projects, ...extraRepos], data.projects.length);
      }
    } catch (e) {
      // Keep curated projects from data.js if offline
    }
  }

  function renderSkills() {
    const grid = document.getElementById("skills-grid");
    if (!grid) return;
    grid.replaceChildren();

    data.skills.forEach((group, idx) => {
      const card = createEl("div", "skill-group reveal");
      card.style.setProperty("--reveal-delay", `${idx * 80}ms`);
      card.appendChild(createEl("h3", "skill-group-title", group.group));

      const pills = createEl("div", "skill-pills");
      group.items.forEach((skill, pillIdx) => {
        const pill = createEl("span", "skill-pill", skill);
        pill.style.setProperty("--pill-delay", `${pillIdx * 35}ms`);
        pills.appendChild(pill);
      });

      card.appendChild(pills);
      grid.appendChild(card);
    });
  }

  function setupInteractions() {
    // Theme toggle (Light / Dark Blue Gradient Mode)
    const themeToggle = document.getElementById("theme-toggle");
    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (themeToggle) {
        const isDark = theme === "dark";
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
        themeToggle.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
      }
    }

    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(currentTheme);

    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        const nextTheme =
          document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        if (!prefersReducedMotion) {
          themeToggle.classList.remove("is-switching");
          void themeToggle.offsetWidth;
          themeToggle.classList.add("is-switching");
        }
        try {
          localStorage.setItem("portfolio-theme", nextTheme);
        } catch (e) {}
      });
    }

    // Key highlights click navigation (scroll to exact card/section and highlight it)
    let highlightTimer = null;
    function navigateToHighlightTarget(targetSelector) {
      if (!targetSelector || !targetSelector.startsWith("#")) return;
      const targetId = targetSelector.slice(1);
      let targetEl = document.getElementById(targetId);

      // If an achievement card is hidden by an active category filter, switch back to All
      if (!targetEl && data.achievements.some((a) => a.id === targetId)) {
        const filterContainerEl = document.getElementById("achievement-filters");
        if (filterContainerEl) {
          filterContainerEl.querySelectorAll(".filter-pill").forEach((pill) => {
            pill.classList.toggle("is-active", pill.dataset.filter === "All");
          });
        }
        renderAchievements("All", true);
        targetEl = document.getElementById(targetId);
      }

      if (!targetEl) return;

      if (targetEl.classList.contains("reveal")) {
        targetEl.classList.add("is-visible");
      }

      const isSection = targetEl.tagName === "SECTION";
      targetEl.scrollIntoView({
        behavior: "smooth",
        block: isSection ? "start" : "center",
      });

      document.querySelectorAll(".is-targeted").forEach((el) => {
        el.classList.remove("is-targeted");
      });
      targetEl.classList.add("is-targeted");
      clearTimeout(highlightTimer);
      highlightTimer = setTimeout(() => {
        targetEl.classList.remove("is-targeted");
      }, 1800);

      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", targetSelector);
      }
    }

    const spotlightCard = document.querySelector(".spotlight-card");
    if (spotlightCard) {
      spotlightCard.addEventListener("click", (event) => {
        const link = event.target.closest("a[data-target]");
        if (!link) return;
        event.preventDefault();
        navigateToHighlightTarget(link.dataset.target);
      });
    }

    // Filter pills
    const filterContainer = document.getElementById("achievement-filters");
    if (filterContainer) {
      filterContainer.addEventListener("click", (event) => {
        const btn = event.target.closest(".filter-pill");
        if (!btn) return;
        filterContainer
          .querySelectorAll(".filter-pill")
          .forEach((el) => el.classList.remove("is-active"));
        btn.classList.add("is-active");
        renderAchievements(btn.dataset.filter || "All", true);
      });
    }

    // Copy email button
    const copyBtn = document.getElementById("copy-email-btn");
    const copyLabel = document.getElementById("copy-email-label");
    if (copyBtn && copyLabel) {
      copyBtn.addEventListener("click", async () => {
        const email = data.profile.email;
        try {
          await navigator.clipboard.writeText(email);
          copyLabel.textContent = "Email Copied!";
        } catch {
          copyLabel.textContent = email;
        }
        setTimeout(() => {
          copyLabel.textContent = "Copy Email";
        }, 2200);
      });
    }

    // Mobile menu toggle
    const menuToggle = document.getElementById("menu-toggle");
    const mobileNav = document.getElementById("mobile-nav");
    if (menuToggle && mobileNav) {
      menuToggle.addEventListener("click", () => {
        const isOpen = !mobileNav.hasAttribute("hidden");
        if (isOpen) {
          mobileNav.setAttribute("hidden", "");
          menuToggle.setAttribute("aria-expanded", "false");
        } else {
          mobileNav.removeAttribute("hidden");
          menuToggle.setAttribute("aria-expanded", "true");
        }
      });

      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.setAttribute("hidden", "");
          menuToggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Scroll reveal observer
    observeReveals(document);

    // Scroll progress bar + sticky header state
    const progressEl = document.getElementById("scroll-progress");
    const headerEl = document.querySelector(".site-header");
    let scrollTicking = false;

    function updateScrollEffects() {
      scrollTicking = false;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      if (headerEl) {
        headerEl.classList.toggle("is-scrolled", scrollTop > 12);
      }
      if (progressEl) {
        const maxScroll =
          document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const ratio = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
        progressEl.style.transform = `scaleX(${ratio})`;
      }
    }

    updateScrollEffects();
    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateScrollEffects);
        }
      },
      { passive: true }
    );

    // Active section highlight in top navigation
    const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("href") === id);
            });
          });
        },
        { rootMargin: "-38% 0px -52% 0px", threshold: 0 }
      );
      sections.forEach((section) => navObserver.observe(section));
    }

    // Subtle pointer-tracking sheen on interactive cards
    const canTrackPointer =
      !prefersReducedMotion &&
      (!window.matchMedia || window.matchMedia("(hover: hover) and (pointer: fine)").matches);

    if (canTrackPointer) {
      const cardSelector =
        ".spotlight-card, .achievement-card, .project-card, .timeline-card, .skill-group";
      document.addEventListener(
        "pointermove",
        (event) => {
          const card = event.target.closest(cardSelector);
          if (!card) return;
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
          card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
        },
        { passive: true }
      );
    }
  }

  hydrateProfile();
  renderFirstGlance();
  renderAchievements();
  renderExperience();
  renderProjects();
  renderSkills();
  setupInteractions();
})();
