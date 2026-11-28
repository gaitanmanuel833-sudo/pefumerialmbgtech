/* =========================================================
   PERFUMERÍA BELTRÁN — JAVASCRIPT
   Menú, filtros, búsqueda, navegación activa y animaciones.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    const header = document.getElementById("header");
    const menuToggle = document.getElementById("menu-toggle");
    const mainNav = document.getElementById("main-nav");
    const navLinks = [...document.querySelectorAll(".nav-link")];
    const year = document.getElementById("year");

    /* -------------------------
       MENÚ RESPONSIVE
    ------------------------- */
    const closeMenu = () => {
        mainNav.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú");
        menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
        document.body.classList.remove("menu-open");
    };

    menuToggle?.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
        menuToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
        document.body.classList.toggle("menu-open", isOpen);
    });

    navLinks.forEach(link => link.addEventListener("click", closeMenu));

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMenu();
    });

    /* -------------------------
       HEADER AL HACER SCROLL
    ------------------------- */
    const updateHeader = () => {
        header.classList.toggle("scrolled", window.scrollY > 12);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    /* -------------------------
       NAVEGACIÓN ACTIVA
    ------------------------- */
    const sections = [...document.querySelectorAll("main section[id]")];
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const currentId = entry.target.id;
            navLinks.forEach(link => {
                link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
            });
        });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

    sections.forEach(section => observer.observe(section));

    /* -------------------------
       ANIMACIONES DE ENTRADA
    ------------------------- */
    const revealElements = document.querySelectorAll(".reveal");
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(element => revealObserver.observe(element));

    /* -------------------------
       AÑO AUTOMÁTICO
    ------------------------- */
    if (year) year.textContent = new Date().getFullYear();

});
