/* Catálogo público: carga productos desde Supabase, con búsqueda y filtros */
(function () {
    const grid = document.getElementById("productos-grid");
    const filtros = document.querySelector(".filtros");
    const buscador = document.getElementById("buscador");
    const resultados = document.getElementById("resultados");
    const vacio = document.getElementById("sin-resultados");
    let productos = [], categoria = "todos";

    // Enlaces generales de WhatsApp (el número vive solo en config.js)
    const ponerContacto = () => {
        document.querySelectorAll("[data-wa]").forEach(a => { a.href = WhatsApp.enlaceGeneral(a.dataset.wa); });
        const box = document.getElementById("contacto-correo"), link = document.getElementById("correo-link");
        if (box && link && APP_CONFIG.correo) { link.href = "mailto:" + APP_CONFIG.correo; link.textContent = APP_CONFIG.correo; box.hidden = false; }
    };
    ponerContacto();
    if (!grid) return;

    const norm = t => (t || "").toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

    function tarjeta(p) {
        const art = el("article", "producto reveal visible");
        art.dataset.category = p.categorias?.slug || "";
        const img = el("div", "producto-imagen");
        if (!p.disponible) img.append(el("span", "producto-badge oferta", "AGOTADO"));
        if (p.imagen_url) {
            const i = document.createElement("img");
            i.src = p.imagen_url; i.alt = "Perfume " + p.nombre; i.loading = "lazy";
            i.addEventListener("error", () => { i.remove(); img.classList.add("sin-imagen"); }, { once: true });
            img.append(i);
        } else img.classList.add("sin-imagen");
        const resp = el("div", "imagen-respaldo"); resp.setAttribute("aria-hidden", "true");
        resp.append(el("span", null, p.nombre)); img.append(resp);

        const info = el("div", "producto-info");
        const h3 = el("h3"); const link = el("a", null, p.nombre);
        link.href = "producto.html?codigo=" + encodeURIComponent(p.codigo); h3.append(link);
        const pie = el("div", "producto-footer");
        pie.append(el("span", "precio", Number(p.precio) > 0 ? WhatsApp.formatearPrecio(p.precio) : "Consultar precio"));
        const btn = el("a", "btn-comprar", " " + (p.disponible ? "Comprar" : "Consultar"));
        btn.prepend(Object.assign(el("i", "fa-brands fa-whatsapp")));
        btn.href = WhatsApp.enlaceProducto(p); btn.target = "_blank"; btn.rel = "noopener noreferrer";
        pie.append(btn);
        info.append(el("span", "categoria", (p.categorias?.nombre || "").toUpperCase()), h3, el("p", null, p.descripcion), pie);
        art.append(img, info);
        return art;
    }

    function pintar() {
        const q = norm(buscador?.value.trim());
        const lista = productos.filter(p =>
            (categoria === "todos" || p.categorias?.slug === categoria) &&
            (!q || norm(`${p.nombre} ${p.descripcion} ${p.codigo} ${p.categorias?.nombre || ""}`).includes(q)));
        grid.replaceChildren(...lista.map(tarjeta));
        resultados.textContent = `${lista.length} ${lista.length === 1 ? "fragancia disponible" : "fragancias disponibles"}`;
        vacio.hidden = lista.length !== 0;
    }

    async function iniciar() {
        await window.ajustesListos; ponerContacto();
        if (!window.db) { resultados.textContent = "Falta configurar Supabase en js/config.js"; return; }
        const [c, p] = await Promise.all([
            db.from("categorias").select("nombre,slug").eq("activa", true).order("nombre"),
            db.from("productos").select("*, categorias(nombre,slug)").eq("activo", true).order("codigo")
        ]);
        if (c.error || p.error) { console.error(c.error || p.error); resultados.textContent = "No pudimos cargar el catálogo. Intenta más tarde."; return; }
        productos = p.data;
        c.data.forEach(cat => { const b = el("button", "filtro", cat.nombre); b.type = "button"; b.dataset.filter = cat.slug; filtros.append(b); });
        pintar();
    }

    filtros?.addEventListener("click", e => {
        const b = e.target.closest(".filtro"); if (!b) return;
        categoria = b.dataset.filter;
        filtros.querySelectorAll(".filtro").forEach(x => x.classList.toggle("active", x === b));
        pintar();
    });
    buscador?.addEventListener("input", pintar);
    iniciar();
})();
