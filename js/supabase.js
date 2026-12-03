// Konfigurasi Supabase EduMatch
// Publishable key aman digunakan di frontend jika tabel dilindungi RLS.
const SUPABASE_URL = "https://qfxlymzexsosjwgqjbfj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_bUkRAsN6YVAiJgPgusT0Lg_pt4SuQJN";

if (!window.supabase || !window.supabase.createClient) {
    console.error("Supabase JS belum dimuat. Periksa koneksi CDN.");
} else {
    window.supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY,
        { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
    );
    console.log("EduMatch: Supabase berhasil diinisialisasi!");
}
