/* Detalle de producto: producto.html?codigo=PER-001 */
(function () {
    const cont = document.getElementById("detalle");
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const msg = t => cont.replaceChildren(el("p", null, t));

    async function iniciar() {
        await window.ajustesListos;
        const codigo = new URLSearchParams(location.search).get("codigo");
        if (!codigo) return msg("Producto no especificado.");
        if (!window.db) return msg("Falta configurar Supabase en js/config.js");
        const { data: p, error } = await db.from("productos").select("*, categorias(nombre)").eq("codigo", codigo).eq("activo", true).maybeSingle();
        if (error) { console.error(error); return msg("No pudimos cargar el producto."); }
        if (!p) return msg("Este producto no está disponible.");
        document.title = `${p.nombre} | Perfumería Beltrán`;

        const fig = el("div", "detalle-imagen");
        if (p.imagen_url) { const i = document.createElement("img"); i.src = p.imagen_url; i.alt = "Perfume " + p.nombre; fig.append(i); }
        const info = el("div", "detalle-info");
        const btn = el("a", "btn btn-whatsapp", " " + (p.disponible ? "Comprar por WhatsApp" : "Consultar por WhatsApp"));
        btn.prepend(el("i", "fa-brands fa-whatsapp"));
        btn.href = WhatsApp.enlaceProducto(p); btn.target = "_blank"; btn.rel = "noopener noreferrer";
        info.append(
            el("span", "eyebrow", (p.categorias?.nombre || "").toUpperCase()),
            el("h1", null, p.nombre),
            el("p", "detalle-codigo", `Código: ${p.codigo}`),
            el("p", "precio", Number(p.precio) > 0 ? WhatsApp.formatearPrecio(p.precio) : "Consultar precio"),
            el("p", null, p.descripcion),
            el("p", "detalle-disp", p.disponible ? "Disponible" : "Agotado por el momento"),
            btn);
        cont.replaceChildren(fig, info);
    }
    iniciar();
})();
