export const environment = {
  production: false,
  /**
   * Supabase (statistici produse + login admin). Le găsești în Supabase:
   * Project Settings → API → Project URL și cheia "anon public".
   * Cheia anon e publică prin design; datele sunt protejate de regulile din supabase/schema.sql.
   * Cât timp sunt goale, site-ul merge normal, doar că nu trimite statistici.
   */
  supabaseUrl: 'https://qslcmbtjfluixmongvwe.supabase.co',
  supabaseAnonKey: 'sb_publishable_IIT4Fuf1lxfmFSAWAcOA7g_l4pER-lP',
};
