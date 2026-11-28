/* Configuración central. SOLO valores públicos.
   NUNCA pongas aquí la clave "service_role" ni contraseñas. */
window.APP_CONFIG = {
    // Número genérico: cámbialo aquí (código de país + número, sin + ni espacios)
    whatsappNumber: "50500000000",
    moneda: "C$",
    // Supabase > Project Settings > API
    supabaseUrl: "PEGA_AQUI_TU_PROJECT_URL",
    // La clave "anon public" es pública por diseño; la protegen las reglas RLS
    supabaseAnonKey: "PEGA_AQUI_TU_ANON_KEY"
};
