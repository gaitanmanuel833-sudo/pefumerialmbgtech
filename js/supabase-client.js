/* Cliente de Supabase (solo clave pública "anon"; la seguridad la dan las reglas RLS) */
(function () {
    const c = window.APP_CONFIG;
    if (window.supabase && c && c.supabaseUrl.startsWith("https://")) {
        window.db = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey);
    }
})();
