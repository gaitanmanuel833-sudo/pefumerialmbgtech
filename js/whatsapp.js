/* Generador de enlaces de WhatsApp. Usa APP_CONFIG.whatsappNumber */
(function () {
    function formatearPrecio(valor) {
        const n = Number(valor) || 0;
        return `${APP_CONFIG.moneda} ${n.toLocaleString("es-NI", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function urlProducto(codigo) {
        const url = new URL("producto.html", document.baseURI);
        url.searchParams.set("codigo", codigo);
        return url.href;
    }

    function mensajeProducto(p) {
        return [
            "Hola, estoy interesado en comprar o consultar sobre el siguiente producto:",
            "",
            `Producto: ${p.nombre}`,
            `Código: ${p.codigo}`,
            `Precio: ${formatearPrecio(p.precio)}`,
            "",
            `Enlace del producto: ${urlProducto(p.codigo)}`,
            "",
            "¿Podrían brindarme más información sobre su disponibilidad?"
        ].join("\n");
    }

    window.WhatsApp = {
        formatearPrecio,
        enlaceProducto(p) {
            return `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${encodeURIComponent(mensajeProducto(p))}`;
        },
        enlaceGeneral(texto) {
            return `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${encodeURIComponent(texto)}`;
        }
    };
})();

/* Ajustes editables desde el panel (WhatsApp y correo). Si falla, queda el valor de config.js */
window.ajustesListos = (async () => {
    try {
        if (!window.db) return;
        const { data } = await db.from("ajustes").select("clave,valor");
        (data || []).forEach(a => {
            if (a.clave === "whatsapp" && /^\d{8,15}$/.test(a.valor)) APP_CONFIG.whatsappNumber = a.valor;
            if (a.clave === "correo" && a.valor) APP_CONFIG.correo = a.valor;
        });
    } catch (e) { console.error(e); }
})();
