const revealTargets = document.querySelectorAll("[data-reveal]");
const yearSlot = document.querySelector("#year");
const menuToggle = document.querySelector(".topbar__menu-toggle");
const topbarMenu = document.querySelector(".topbar__menu");
const navLinks = Array.from(document.querySelectorAll('.topbar__nav a[href^="#"]'));
const contactForm = document.querySelector(".contact-form");

if (yearSlot) {
  yearSlot.textContent = new Date().getFullYear();
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.reportValidity()) {
      return;
    }

    const formData = new FormData(contactForm);
    const userEmail = String(formData.get("email") || "").trim();
    const demoEmail = contactForm.dataset.demoEmail || "contacto@baamods.com";
    const subject = encodeURIComponent("Demo Vision 360");
    const body = encodeURIComponent(
      `Hola, quiero agendar una demo de Vision 360.\n\nEmail de contacto: ${userEmail}`,
    );

    window.location.href = `mailto:${demoEmail}?subject=${subject}&body=${body}`;
  });
}

const setMenuState = (isOpen) => {
  if (!menuToggle || !topbarMenu) {
    return;
  }

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  topbarMenu.dataset.menuState = isOpen ? "open" : "closed";
};

if (menuToggle && topbarMenu) {
  setMenuState(false);

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!isExpanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const clickedInsideMenu = topbarMenu.contains(target) || menuToggle.contains(target);
    if (!clickedInsideMenu) {
      setMenuState(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuState(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) {
      setMenuState(false);
    }
  });
}

const setActiveNavLink = (sectionId) => {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${sectionId}`;
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

if (window.location.hash) {
  setActiveNavLink(window.location.hash.replace("#", ""));
}

if ("IntersectionObserver" in window && navLinks.length > 0) {
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter((section) => section !== null);

  if (sections.length > 0) {
    const visibleRatios = new Map();

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(entry.target.id);
          }
        });

        let selectedSectionId = "";
        let highestRatio = 0;

        visibleRatios.forEach((ratio, sectionId) => {
          if (ratio > highestRatio) {
            highestRatio = ratio;
            selectedSectionId = sectionId;
          }
        });

        if (selectedSectionId) {
          setActiveNavLink(selectedSectionId);
        }
      },
      {
        threshold: [0.2, 0.4, 0.6, 0.8],
        rootMargin: "-24% 0px -52% 0px",
      },
    );

    sections.forEach((section) => navObserver.observe(section));
  }
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -8% 0px",
    },
  );

  revealTargets.forEach((target) => revealObserver.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}
