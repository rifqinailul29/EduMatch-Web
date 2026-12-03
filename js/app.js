// ============================================================
// EDUMATCH - APP.JS
// Sistem Analisis Nilai Siswa
// ============================================================


// ============================================================
// 1. KONFIGURASI DAN VARIABEL GLOBAL
// ============================================================

const supabaseDB = window.supabaseClient;

window.currentEduMatchUser = window.currentEduMatchUser || null;
window.currentEduMatchProfile = window.currentEduMatchProfile || null;
window.eduMatchRiwayat = [];
window.eduMatchDataGuru = [];

let jenisLoginAktif = "siswa";
let idRiwayatYangDihapus = null;
let slideSekarang = 0;


// Daftar 14 mata pelajaran
const daftarNilai = [
    { id: "nilaiPAI", nama: "PAI" },
    { id: "nilaiPKWU", nama: "PKWU" },
    { id: "nilaiMatematika", nama: "Matematika" },
    { id: "nilaiMatematikaLanjut", nama: "Matematika Lanjut" },
    { id: "nilaiInggris", nama: "Bahasa Inggris" },
    { id: "nilaiInggrisLanjut", nama: "Bahasa Inggris Lanjut" },
    { id: "nilaiSejarah", nama: "Sejarah" },
    { id: "nilaiJawa", nama: "Bahasa Jawa" },
    { id: "nilaiIndonesia", nama: "Bahasa Indonesia" },
    { id: "nilaiIndonesiaLanjut", nama: "Bahasa Indonesia Lanjut" },
    { id: "nilaiPKN", nama: "PPKn" },
    { id: "nilaiSBK", nama: "SBK" },
    { id: "nilaiInformatika", nama: "Informatika" },
    { id: "nilaiPJOK", nama: "PJOK" }
];


// ============================================================
// 2. FUNGSI BANTUAN
// ============================================================

function ambilElemen(id) {
    return document.getElementById(id);
}


function isiTeks(id, nilai) {
    const elemen = ambilElemen(id);

    if (elemen) {
        elemen.textContent = nilai ?? "-";
    }
}


function formatAngka(nilai) {
    const angka = Number(nilai);

    if (!Number.isFinite(angka)) {
        return "0.00";
    }

    return angka.toFixed(2);
}


function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const date = new Date(tanggal);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return date.toLocaleString("id-ID");
}


function tampilkanPesanKosong(tabel, jumlahKolom, pesan) {
    if (!tabel) return;

    tabel.replaceChildren();

    const baris = document.createElement("tr");
    const kolom = document.createElement("td");

    kolom.colSpan = jumlahKolom;
    kolom.textContent = pesan;
    kolom.className = "empty-history";

    baris.appendChild(kolom);
    tabel.appendChild(baris);
}


function cekKoneksiSupabase() {
    if (!window.supabaseClient) {
        showNotification(
            "Koneksi Bermasalah",
            "Supabase belum terhubung. Periksa file supabase.js.",
            "⚠️"
        );

        return false;
    }

    return true;
}


function ambilPredikat(rataRata) {
    if (rataRata >= 90) return "Sangat Baik";
    if (rataRata >= 80) return "Baik";
    if (rataRata >= 70) return "Cukup";
    if (rataRata >= 60) return "Kurang";

    return "Perlu Perbaikan";
}


function normalisasiData(row) {
    let nilai = row.nilai || {};

    // Pastikan nilai selalu berbentuk object
    if (typeof nilai === "string") {
        try {
            nilai = JSON.parse(nilai);
        } catch (error) {
            console.error("Format JSON nilai tidak valid:", error);
            nilai = {};
        }
    }

    if (
        !nilai ||
        typeof nilai !== "object" ||
        Array.isArray(nilai)
    ) {
        nilai = {};
    }

    return {
        id: row.id,
        user_id: row.user_id,
        nama: row.nama || "-",
        nis: row.nis || "-",
        kelas: row.kelas || "-",
        nilai: nilai,
        rataRata: Number(row["rata-rata"] ?? 0),
        predikat: row.predikat || "-",
        nilaiTertinggi: Number(row.nilai_tertinggi ?? 0),
        mapelTertinggi: row.mapel_tertinggi || "-",
        nilaiTerendah: Number(row.nilai_terendah ?? 0),
        mapelTerendah: row.mapel_terendah || "-",
        tanggal: row.created_at || null
    };
}
// ============================================================
// 3. JAM DIGITAL
// ============================================================

function updateClock() {
    const jam = ambilElemen("jam");

    if (!jam) return;

    const sekarang = new Date();

    jam.textContent = sekarang.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}


// ============================================================
// 4. SLIDESHOW DASHBOARD
// ============================================================

const slideImages = [
    "assets/header.jpeg",
    "assets/gedung_smaga.jpeg",
    "assets/masjid_smaga.jpeg",
    "assets/ruangkelast.jpeg",
    "assets/smagalawas.jpeg",
    "assets/visi_misi.jpeg"
];


function changeSlide() {
    const gambar = ambilElemen("slide-image");

    if (!gambar) return;

    gambar.style.opacity = "0";

    setTimeout(() => {
        slideSekarang++;

        if (slideSekarang >= slideImages.length) {
            slideSekarang = 0;
        }

        gambar.src = slideImages[slideSekarang];

        document.querySelectorAll(".dot").forEach((dot, index) => {
            dot.classList.toggle(
                "active",
                index === slideSekarang
            );
        });

        gambar.style.opacity = "1";
    }, 500);
}


// ============================================================
// 5. MENU HAMBURGER
// ============================================================

function toggleMenuHP() {
    const sidebar = ambilElemen("sidebarMenu");
    const tombol = ambilElemen("hamburgerButton");

    if (!sidebar || !tombol) return;

    const terbuka = sidebar.classList.toggle("mobile-open");

    tombol.textContent = terbuka ? "✕" : "☰";
    tombol.setAttribute("aria-expanded", String(terbuka));
}


function tutupMenuHP() {
    const sidebar = ambilElemen("sidebarMenu");
    const tombol = ambilElemen("hamburgerButton");

    if (sidebar) {
        sidebar.classList.remove("mobile-open");
    }

    if (tombol) {
        tombol.textContent = "☰";
        tombol.setAttribute("aria-expanded", "false");
    }
}


// ============================================================
// 6. NAVIGASI HALAMAN
// ============================================================

function showPage(pageId) {
    const profile = window.currentEduMatchProfile;
    const sudahLogin = document.body.classList.contains("authenticated");

    const halamanSiswa = ["analisis", "riwayat"];
    const halamanGuru = ["guruDashboard", "guruSiswa"];

    if (halamanSiswa.includes(pageId)) {
        if (!sudahLogin || !profile || profile.role !== "siswa") {
            bukaHalamanLogin();
            tampilkanPesanAuth(
                "Silakan login menggunakan akun siswa."
            );
            return;
        }
    }

    if (halamanGuru.includes(pageId)) {
        if (
            !sudahLogin ||
            !profile ||
            !["guru", "admin"].includes(profile.role)
        ) {
            bukaHalamanLogin();
            tampilkanPesanAuth(
                "Halaman ini hanya dapat diakses oleh guru."
            );
            return;
        }
    }

    tutupMenuHP();

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const halaman = ambilElemen(pageId);

    if (halaman) {
        halaman.classList.add("active");
    }

    document.querySelectorAll(".menu-button").forEach(tombol => {
        tombol.classList.remove("active");

        if (
            tombol.getAttribute("onclick") ===
            `showPage('${pageId}')`
        ) {
            tombol.classList.add("active");
        }
    });

    if (pageId === "riwayat") {
        tampilkanRiwayat();
    }

    if (pageId === "guruDashboard") {
        tampilkanDashboardGuru();
    }

    if (pageId === "guruSiswa") {
        tampilkanDataGuru();
    }
}


// ============================================================
// 7. LOGIN DAN AUTENTIKASI
// ============================================================

function tampilkanPesanAuth(pesan, jenis = "error") {
    const elemen = ambilElemen("authNotice");

    if (!elemen) return;

    elemen.textContent = pesan;
    elemen.className = `auth-notice show ${jenis}`;
}


function hapusPesanAuth() {
    const elemen = ambilElemen("authNotice");

    if (!elemen) return;

    elemen.textContent = "";
    elemen.className = "auth-notice";
}


function pilihJenisLogin(jenis) {
    jenisLoginAktif = jenis === "guru" ? "guru" : "siswa";

    document.querySelectorAll(".auth-role").forEach(tombol => {
        tombol.classList.toggle(
            "active",
            tombol.dataset.role === jenisLoginAktif
        );
    });

    const judul = ambilElemen("authTitle");

    if (judul) {
        judul.textContent =
            jenisLoginAktif === "guru"
                ? "Login Guru EduMatch"
                : "Login Siswa EduMatch";
    }

    hapusPesanAuth();
}


function bukaHalamanLogin() {
    const layar = ambilElemen("authScreen");

    document.body.classList.remove(
        "public-view",
        "authenticated"
    );

    document.body.classList.add("auth-locked");

    if (layar) {
        layar.hidden = false;
        layar.classList.remove("is-hidden");
    }

    const tombolLogin = ambilElemen("headerAuthButton");

    if (tombolLogin) {
        tombolLogin.hidden = false;
    }

    pilihJenisLogin("siswa");
}


function bukaDashboardPublik() {
    document.body.classList.remove(
        "auth-locked",
        "authenticated"
    );

    document.body.classList.add("public-view");

    const layar = ambilElemen("authScreen");

    if (layar) {
        layar.hidden = true;
    }

    showPage("dashboard");
}


function setAuthLoading(loading) {
    const tombol = ambilElemen("loginSubmit");

    if (!tombol) return;

    if (!tombol.dataset.teksAwal) {
        tombol.dataset.teksAwal = tombol.textContent;
    }

    tombol.disabled = loading;

    tombol.textContent = loading
        ? "Memproses..."
        : tombol.dataset.teksAwal;
}


// Mengambil profil dari tabel profiles
async function ambilProfil(user) {
    const { data, error } = await window.supabaseClient
        .from("profiles")
        .select("id, nama, role")
        .eq("id", user.id)
        .maybeSingle();

    if (error) throw error;

    return data;
}


// Menerapkan sesi login
async function terapkanSesi(user) {
    if (!user) {
        throw new Error("Pengguna tidak ditemukan.");
    }

    const profile = await ambilProfil(user);

    if (!profile) {
        throw new Error(
            "Profil akun belum tersedia di tabel profiles."
        );
    }

    if (!["siswa", "guru", "admin"].includes(profile.role)) {
        throw new Error("Role akun tidak dikenali.");
    }

    if (
        jenisLoginAktif === "guru" &&
        !["guru", "admin"].includes(profile.role)
    ) {
        throw new Error(
            "Akun ini bukan akun guru. Silakan pilih Login Siswa."
        );
    }

    if (
        jenisLoginAktif === "siswa" &&
        profile.role !== "siswa"
    ) {
        throw new Error(
            "Akun ini merupakan akun guru. Silakan pilih Login Guru."
        );
    }

    window.currentEduMatchUser = user;
    window.currentEduMatchProfile = profile;

    document.body.classList.remove(
        "auth-locked",
        "public-view"
    );

    document.body.classList.add("authenticated");

    const layar = ambilElemen("authScreen");

    if (layar) {
        layar.hidden = true;
    }

    const tombolLogin = ambilElemen("headerAuthButton");

    if (tombolLogin) {
        tombolLogin.hidden = true;
    }

    isiTeks(
        "accountLabel",
        `${profile.nama || user.email} · ${profile.role}`
    );

    // Atur menu sesuai role
    document.querySelectorAll(".menu-button").forEach(tombol => {
        const aksi = tombol.getAttribute("onclick") || "";

        if (aksi.includes("showPage('analisis')")) {
            tombol.hidden = profile.role !== "siswa";
        }

        if (
            aksi.includes("showPage('riwayat')")
        ) {
            tombol.hidden = profile.role !== "siswa";
        }

        if (
            aksi.includes("showPage('guruDashboard')") ||
            aksi.includes("showPage('guruSiswa')")
        ) {
            tombol.hidden = !["guru", "admin"].includes(profile.role);
        }
    });

    showPage("dashboard");

    if (profile.role === "siswa") {
        tampilkanRiwayat();
    }

    if (["guru", "admin"].includes(profile.role)) {
        tampilkanDashboardGuru();
    }
}


// Proses login
async function prosesLogin(event) {
    event.preventDefault();

    hapusPesanAuth();

    if (!cekKoneksiSupabase()) return;

    const email = ambilElemen("loginEmail")?.value.trim();
    const password = ambilElemen("loginPassword")?.value;

    if (!email || !password) {
        tampilkanPesanAuth(
            "Email dan password wajib diisi."
        );
        return;
    }

    setAuthLoading(true);

    try {
        const { data, error } =
            await window.supabaseClient.auth.signInWithPassword({
                email,
                password
            });

        if (error) throw error;

        await terapkanSesi(data.user);

    } catch (error) {
        console.error("Login gagal:", error);

        tampilkanPesanAuth(
            error.message || "Login gagal. Periksa email dan password."
        );

        await window.supabaseClient.auth.signOut();

    } finally {
        setAuthLoading(false);
    }
}


 // ============================================================
 // PROSES LOGOUT EDUMATCH
 // ============================================================

function keluarAplikasi() {
    tutupMenuHP();
    document.getElementById("logoutOverlay")?.classList.add("show");
}

function tutupLogout() {
    document.getElementById("logoutOverlay")?.classList.remove("show");
}

window.konfirmasiLogout = async function () {
    try {
        const { error } = await window.supabaseClient.auth.signOut();

        if (error) throw error;

        // Bersihkan seluruh data sesi aplikasi
        window.currentEduMatchUser = null;
        window.currentEduMatchProfile = null;
        window.eduMatchRiwayat = [];
        window.eduMatchDataGuru = [];

        // Tutup modal
        tutupLogout();

        // Kembalikan aplikasi ke halaman login
        bukaHalamanLogin();

        // Kosongkan informasi akun
        isiTeks("accountLabel", "");

        // Tampilkan pesan berhasil
        tampilkanPesanAuth(
            "Anda berhasil keluar dari EduMatch.",
            "success"
        );

    } catch (error) {
        console.error("Logout gagal:", error);

        showNotification(
            "Gagal Keluar",
            error.message || "Terjadi kesalahan saat logout.",
            "⚠️"
        );
    }
};

// ============================================================
// 8. PERHITUNGAN ANALISIS NILAI
// ============================================================

async function hitungAnalisis() {
    if (!cekKoneksiSupabase()) return;

    const user = window.currentEduMatchUser;
    const profile = window.currentEduMatchProfile;

    if (!user || !profile || profile.role !== "siswa") {
        showNotification(
            "Akses Ditolak",
            "Silakan login menggunakan akun siswa.",
            "⚠️"
        );
        return;
    }

    const tombol = document.querySelector(".btn-analysis");

    if (tombol?.disabled) return;

    const teksAwal = tombol?.textContent || "Hitung Analisis";

    if (tombol) {
        tombol.disabled = true;
        tombol.textContent = "Memproses...";
    }

    try {
        const nama = ambilElemen("namaSiswa")?.value.trim() || "";
        const nis = ambilElemen("nisSiswa")?.value.trim() || "";
        const kelas = ambilElemen("kelasSiswa")?.value || "";

        if (!nama || !nis || !kelas) {
            showNotification(
                "Data Belum Lengkap",
                "Nama, NIS, dan kelas wajib diisi.",
                "⚠️"
            );
            return;
        }

        const dataNilai = {};
        let total = 0;

        let nilaiTertinggi = -1;
        let nilaiTerendah = 101;

        let mapelTertinggi = "";
        let mapelTerendah = "";

        for (const mapel of daftarNilai) {
            const input = ambilElemen(mapel.id);

            if (!input) {
                throw new Error(
                    `Kolom ${mapel.nama} tidak ditemukan di HTML.`
                );
            }

            if (input.value.trim() === "") {
                showNotification(
                    "Nilai Belum Lengkap",
                    `Nilai ${mapel.nama} belum diisi.`,
                    "⚠️"
                );

                input.focus();
                return;
            }

            const nilai = Number(input.value);

            if (!Number.isFinite(nilai) || nilai < 0 || nilai > 100) {
                showNotification(
                    "Nilai Tidak Valid",
                    `Nilai ${mapel.nama} harus berada di antara 0 sampai 100.`,
                    "⚠️"
                );

                input.focus();
                return;
            }

            dataNilai[mapel.nama] = nilai;
            total += nilai;

            if (nilai > nilaiTertinggi) {
                nilaiTertinggi = nilai;
                mapelTertinggi = mapel.nama;
            }

            if (nilai < nilaiTerendah) {
                nilaiTerendah = nilai;
                mapelTerendah = mapel.nama;
            }
        }

        const rataRata = total / daftarNilai.length;
        const predikat = ambilPredikat(rataRata);

        // Periksa apakah NIS sudah pernah digunakan akun ini
        const { data: dataNIS, error: errorNIS } =
            await window.supabaseClient
                .from("siswa")
                .select("id")
                .eq("nis", nis)
                .eq("user_id", user.id)
                .limit(1);

        if (errorNIS) throw errorNIS;

        if (dataNIS?.length > 0) {
            showNotification(
                "NIS Sudah Terdaftar",
                "NIS ini sudah pernah dianalisis menggunakan akun ini.",
                "⚠️"
            );
            return;
        }

        // Simpan hasil analisis
        const { data, error } = await window.supabaseClient
            .from("siswa")
            .insert({
                user_id: user.id,
                nama,
                nis,
                kelas,
                nilai: dataNilai,
                "rata-rata": rataRata,
                predikat,
                nilai_tertinggi: nilaiTertinggi,
                mapel_tertinggi: mapelTertinggi,
                nilai_terendah: nilaiTerendah,
                mapel_terendah: mapelTerendah
            })
            .select()
            .single();

        if (error) throw error;

        const hasil = normalisasiData(data);

        tampilkanHasilAnalisis(hasil);

        await tampilkanRiwayat();

        showNotification(
            "Analisis Berhasil",
            "Data nilai berhasil dianalisis dan disimpan.",
            "✅"
        );

    } catch (error) {
        console.error("Analisis gagal:", error);

        showNotification(
            "Gagal Memproses Analisis",
            error.message || "Terjadi kesalahan saat memproses data.",
            "⚠️"
        );

    } finally {
        if (tombol) {
            tombol.disabled = false;
            tombol.textContent = teksAwal;
        }
    }
}
// ============================================================
// 9. MENAMPILKAN HASIL ANALISIS
// ============================================================

function tampilkanHasilAnalisis(data) {
    let hasil = ambilElemen("hasilAnalisis");

    // HTML yang dikirim belum memiliki elemen hasil analisis.
    // Karena itu elemen dibuat otomatis.
    if (!hasil) {
        hasil = document.createElement("div");

        hasil.id = "hasilAnalisis";
        hasil.className = "card hasil-analisis";

        const tombolAnalisis =
            document.querySelector(".analysis-action");

        if (tombolAnalisis) {
            tombolAnalisis.insertAdjacentElement("afterend", hasil);
        } else {
            ambilElemen("analisis")?.appendChild(hasil);
        }
    }

    hasil.style.display = "block";

    hasil.innerHTML = `
        <h2>Hasil Analisis Nilai</h2>

        <div class="hasil-grid">
            <p>Nama: <strong id="hasilNama"></strong></p>
            <p>NIS: <strong id="hasilNIS"></strong></p>
            <p>Kelas: <strong id="hasilKelas"></strong></p>
            <p>Rata-rata: <strong id="hasilRataRata"></strong></p>
            <p>Predikat: <strong id="hasilPredikat"></strong></p>
            <p>Nilai Tertinggi: <strong id="hasilNilaiTertinggi"></strong></p>
            <p>Mata Pelajaran Tertinggi: <strong id="hasilMapelTertinggi"></strong></p>
            <p>Nilai Terendah: <strong id="hasilNilaiTerendah"></strong></p>
            <p>Mata Pelajaran Terendah: <strong id="hasilMapelTerendah"></strong></p>
        </div>

        <h3>Grafik Nilai Mata Pelajaran</h3>
        <div id="grafikHasilAnalisis" class="grafik-hasil"></div>
    `;

    isiTeks("hasilNama", data.nama);
    isiTeks("hasilNIS", data.nis);
    isiTeks("hasilKelas", data.kelas);
    isiTeks("hasilRataRata", formatAngka(data.rataRata));
    isiTeks("hasilPredikat", data.predikat);
    isiTeks("hasilNilaiTertinggi", data.nilaiTertinggi);
    isiTeks("hasilMapelTertinggi", data.mapelTertinggi);
    isiTeks("hasilNilaiTerendah", data.nilaiTerendah);
    isiTeks("hasilMapelTerendah", data.mapelTerendah);

    tampilkanGrafik(data.nilai, "grafikHasilAnalisis");
}


// ============================================================
// 10. GRAFIK NILAI SEDERHANA
// ============================================================

function tampilkanGrafik(dataNilai, targetId = "detailGrafikNilai") {
    const target = ambilElemen(targetId);

    if (!target) return;

    target.replaceChildren();

    if (!dataNilai || Object.keys(dataNilai).length === 0) {
        target.textContent = "Belum ada data nilai.";
        return;
    }

    Object.entries(dataNilai).forEach(([mapel, nilai]) => {
        const baris = document.createElement("div");
        baris.className = "grafik-item";

        const label = document.createElement("div");
        label.className = "grafik-label";
        label.textContent = mapel;

        const latar = document.createElement("div");
        latar.className = "grafik-track";

        const batang = document.createElement("div");
        batang.className = "grafik-bar";

        batang.style.width =
            `${Math.min(100, Math.max(0, Number(nilai)))}%`;

        const angka = document.createElement("span");
        angka.className = "grafik-value";
        angka.textContent = nilai;

        latar.appendChild(batang);
        baris.append(label, latar, angka);

        target.appendChild(baris);
    });
}


// ============================================================
// 11. RIWAYAT ANALISIS SISWA
// ============================================================

async function tampilkanRiwayat() {
    const tabel = ambilElemen("riwayatTableBody");

    if (!tabel) return;

    const user = window.currentEduMatchUser;

    if (!user) {
        tampilkanPesanKosong(
            tabel,
            8,
            "Silakan login untuk melihat riwayat."
        );
        return;
    }

    tampilkanPesanKosong(
        tabel,
        8,
        "Memuat riwayat analisis..."
    );

    try {
        const { data, error } = await window.supabaseClient
            .from("siswa")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        window.eduMatchRiwayat = (data || []).map(normalisasiData);

        tampilkanBarisRiwayat(window.eduMatchRiwayat);

    } catch (error) {
        console.error("Gagal memuat riwayat:", error);

        tampilkanPesanKosong(
            tabel,
            8,
            "Gagal memuat riwayat. Periksa koneksi dan RLS."
        );
    }
}


function tampilkanBarisRiwayat(dataRiwayat) {
    const tabel = ambilElemen("riwayatTableBody");

    if (!tabel) return;

    tabel.replaceChildren();

    if (!dataRiwayat || dataRiwayat.length === 0) {
        tampilkanPesanKosong(
            tabel,
            8,
            "Belum ada riwayat analisis."
        );
        return;
    }

    dataRiwayat.forEach((data, index) => {
        const baris = document.createElement("tr");

        const isi = [
            index + 1,
            data.nama,
            data.nis,
            data.kelas,
            formatAngka(data.rataRata),
            data.predikat,
            formatTanggal(data.tanggal)
        ];

        isi.forEach(nilai => {
            const td = document.createElement("td");
            td.textContent = nilai;
            baris.appendChild(td);
        });

        const aksi = document.createElement("td");
        aksi.className = "history-actions";

        const tombolDetail = document.createElement("button");
        tombolDetail.type = "button";
        tombolDetail.className = "detail-button";
        tombolDetail.textContent = "Detail";
        tombolDetail.addEventListener("click", () => {
            lihatDetailRiwayat(data.id);
        });

        const tombolHapus = document.createElement("button");
        tombolHapus.type = "button";
        tombolHapus.className = "delete-button";
        tombolHapus.textContent = "Hapus";
        tombolHapus.addEventListener("click", () => {
            hapusRiwayat(data.id);
        });

        aksi.append(tombolDetail, tombolHapus);
        baris.appendChild(aksi);

        tabel.appendChild(baris);
    });
}


// ============================================================
// 12. DETAIL RIWAYAT SISWA
// ============================================================

function isiDalamModal(modal, id, nilai) {
    const elemen = modal?.querySelector(`#${id}`);

    if (elemen) {
        elemen.textContent = nilai ?? "-";
    }
}

function lihatDetailRiwayat(id) {
    const data = (window.eduMatchRiwayat || []).find(
        item => String(item.id) === String(id)
    );

    if (!data) {
        showNotification(
            "Data Tidak Ditemukan",
            "Riwayat yang dipilih tidak ditemukan.",
            "⚠️"
        );
        return;
    }

    const modal = ambilElemen("detailModal");

    if (!modal) return;

    console.log("Fungsi detail dijalankan!");
    console.log("Data siswa:", data);
    console.log("Class sebelum dibuka:", modal.className);

    // IDENTITAS SISWA
    isiDalamModal(modal, "detailNama", data.nama || "-");
    isiDalamModal(modal, "detailNis", data.nis || "-");
    isiDalamModal(modal, "detailKelas", data.kelas || "-");

    // STATISTIK NILAI
    isiDalamModal(
        modal,
        "detailRataRata",
        formatAngka(data.rataRata)
    );

    isiDalamModal(
        modal,
        "detailPredikat",
        data.predikat || "-"
    );

    isiDalamModal(
        modal,
        "detailTertinggi",
        `${data.mapelTertinggi || "-"} (${data.nilaiTertinggi ?? "-"})`
    );

    isiDalamModal(
        modal,
        "detailTerendah",
        `${data.mapelTerendah || "-"} (${data.nilaiTerendah ?? "-"})`
    );

    // DAFTAR NILAI MATA PELAJARAN
    const daftarNilai = modal.querySelector("#detailNilaiBody");

    if (daftarNilai) {
        daftarNilai.replaceChildren();

        const semuaNilai = Object.entries(data.nilai || {});

        if (semuaNilai.length === 0) {
            daftarNilai.textContent = "Belum ada data nilai.";
        } else {
            // Membagi mata pelajaran menjadi dua kolom
            const kolomKiri = document.createElement("div");
            kolomKiri.className = "kolom-mapel";

            const kolomKanan = document.createElement("div");
            kolomKanan.className = "kolom-mapel";

            semuaNilai.forEach(([mapel, nilai], index) => {
                const item = document.createElement("div");
                item.className = "item-mapel";

                const nama = document.createElement("span");
                nama.className = "nama-mapel";
                nama.textContent = `${index + 1}. ${mapel}`;

                const angka = document.createElement("strong");
                angka.className = "angka-mapel";
                angka.textContent = nilai ?? "-";

                item.append(nama, angka);

                if (index < 7) {
                    kolomKiri.appendChild(item);
                } else {
                    kolomKanan.appendChild(item);
                }
            });

            daftarNilai.append(kolomKiri, kolomKanan);
        }
    }

    // TAMPILKAN MODAL
    modal.classList.add("aktif");
    console.log("Class setelah dibuka:", modal.className);
    console.log("Display:", getComputedStyle(modal).display);
}

function tutupDetailRiwayat() {
    ambilElemen("detailModal")?.classList.remove("aktif");
}


function animasiTutupDetail(button) {
    if (!button) {
        tutupDetailRiwayat();
        return;
    }

    button.classList.add("closing");

    setTimeout(() => {
        button.classList.remove("closing");
        tutupDetailRiwayat();
    }, 450);
}


// ============================================================
// 13. PENCARIAN RIWAYAT
// ============================================================

function cariRiwayat() {
    const input = ambilElemen("cariRiwayat");

    const kataKunci = input
        ? input.value.toLowerCase().trim()
        : "";

    const hasil = window.eduMatchRiwayat.filter(data => {
        return (
            String(data.nama).toLowerCase().includes(kataKunci) ||
            String(data.nis).toLowerCase().includes(kataKunci) ||
            String(data.kelas).toLowerCase().includes(kataKunci)
        );
    });

    tampilkanBarisRiwayat(hasil);
}


// ============================================================
// 14. HAPUS RIWAYAT
// ============================================================

function hapusRiwayat(id) {
    const data = window.eduMatchRiwayat.find(
        item => String(item.id) === String(id)
    );

    if (!data) {
        showNotification(
            "Data Tidak Ditemukan",
            "Riwayat yang ingin dihapus tidak ditemukan.",
            "⚠️"
        );
        return;
    }

    idRiwayatYangDihapus = data.id;

    isiTeks(
        "deleteMessage",
        `Apakah Anda yakin ingin menghapus riwayat ${data.nama}?`
    );

    ambilElemen("deleteOverlay")?.classList.add("show");
}


function tutupHapus() {
    ambilElemen("deleteOverlay")?.classList.remove("show");
    idRiwayatYangDihapus = null;
}


async function konfirmasiHapus() {
    if (idRiwayatYangDihapus === null) return;

    const user = window.currentEduMatchUser;

    if (!user) {
        showNotification(
            "Sesi Berakhir",
            "Silakan login kembali.",
            "⚠️"
        );

        tutupHapus();
        return;
    }

    const id = idRiwayatYangDihapus;

    try {
        const { data, error } = await window.supabaseClient
            .from("siswa")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id)
            .select("id")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            throw new Error(
                "Data tidak ditemukan atau tidak memiliki izin untuk dihapus."
            );
        }

        tutupHapus();

        await tampilkanRiwayat();

        showNotification(
            "Berhasil Dihapus",
            "Riwayat analisis berhasil dihapus.",
            "✅"
        );

    } catch (error) {
        console.error("Gagal menghapus:", error);

        tutupHapus();

        showNotification(
            "Gagal Menghapus",
            error.message,
            "⚠️"
        );
    }
}


// ============================================================
// 15. DASHBOARD GURU
// ============================================================

async function ambilSemuaDataSiswa() {
    const { data, error } = await window.supabaseClient
        .from("siswa")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map(normalisasiData);
}

function ambilSiswaUnik(data) {
    const siswaMap = new Map();

    // Data dari Supabase sudah diurutkan terbaru terlebih dahulu.
    data.forEach(item => {
        const identitas = item.nis && item.nis !== "-"
            ? String(item.nis).trim()
            : String(item.id);

        if (!siswaMap.has(identitas)) {
            siswaMap.set(identitas, item);
        }
    });

    return Array.from(siswaMap.values());
}

async function tampilkanDashboardGuru() {
    const tabel = ambilElemen("guruAnalisisTerbaru");

    if (tabel) {
        tampilkanPesanKosong(
            tabel,
            6,
            "Memuat data siswa..."
        );
    }

    try {
        const data = await ambilSemuaDataSiswa();

        window.eduMatchDataGuru = data;

        // Hitung siswa unik
        const siswaUnik = ambilSiswaUnik(data);

        isiTeks("guruTotalSiswa", siswaUnik.length);
        isiTeks("guruSudahAnalisis", siswaUnik.length);

        const rataRata = siswaUnik.length > 0
            ? siswaUnik.reduce(
                (jumlah, item) => jumlah + item.rataRata,
                0
            ) / siswaUnik.length
            : 0;

        isiTeks("guruRataRata", formatAngka(rataRata));

        tampilkanRingkasanPredikat(siswaUnik);
        tampilkanAnalisisTerbaru(data);

    } catch (error) {
        console.error("Dashboard guru gagal dimuat:", error);

        tampilkanPesanKosong(
            tabel,
            6,
            "Gagal memuat data. Periksa kebijakan RLS guru."
        );
    }
}

function tampilkanRingkasanPredikat(data) {
    const target = ambilElemen("guruRingkasanPredikat");

    if (!target) return;

    target.replaceChildren();

    const daftarPredikat = [
        "Sangat Baik",
        "Baik",
        "Cukup",
        "Kurang",
        "Perlu Perbaikan"
    ];

    daftarPredikat.forEach(predikat => {
        const jumlah = data.filter(
            item => item.predikat === predikat
        ).length;

        const baris = document.createElement("p");

        baris.textContent = `${predikat}: ${jumlah} siswa`;

        target.appendChild(baris);
    });
}


function tampilkanAnalisisTerbaru(data) {
    const tabel = ambilElemen("guruAnalisisTerbaru");

    if (!tabel) return;

    tabel.replaceChildren();

    const terbaru = data.slice(0, 5);

    if (terbaru.length === 0) {
        tampilkanPesanKosong(
            tabel,
            6,
            "Belum ada data analisis siswa."
        );
        return;
    }

    terbaru.forEach((item, index) => {
        const baris = document.createElement("tr");

        const isi = [
            index + 1,
            item.nama,
            item.nis,
            item.kelas,
            formatAngka(item.rataRata),
            item.predikat
        ];

        isi.forEach(nilai => {
            const td = document.createElement("td");
            td.textContent = nilai;
            baris.appendChild(td);
        });

        tabel.appendChild(baris);
    });
}


// ============================================================
// 16. HALAMAN DATA SISWA GURU
// ============================================================

async function tampilkanDataGuru() {
    const tabel = ambilElemen("guruDaftarSiswa");

    if (!tabel) return;

    tampilkanPesanKosong(
        tabel,
        7,
        "Memuat data siswa..."
    );

    try {
        const data = await ambilSemuaDataSiswa();

        window.eduMatchDataGuru = data;

        filterDataGuru();

    } catch (error) {
        console.error("Data siswa gagal dimuat:", error);

        tampilkanPesanKosong(
            tabel,
            7,
            "Gagal memuat data siswa. Periksa izin akses guru."
        );
    }
}

function filterDataGuru() {
    const inputUtama = ambilElemen("guruCariSiswa");
    const inputKedua = ambilElemen("cariSiswa");
    const filterKelas = ambilElemen("guruFilterKelas");

    const kataKunci = [
        inputUtama?.value || "",
        inputKedua?.value || ""
    ]
    .map(teks => teks.trim().toLowerCase())
    .filter(Boolean);

    const kelasDipilih = (
        filterKelas?.value || ""
    ).toLowerCase();

    const dataSiswa = window.eduMatchDataGuru || [];

    const hasil = dataSiswa.filter(data => {
        const nama = String(data.nama || "").toLowerCase();
        const nis = String(data.nis || "").toLowerCase();
        const kelas = String(data.kelas || "").toLowerCase();

        const cocokKataKunci = kataKunci.every(kata =>
            nama.includes(kata) ||
            nis.includes(kata) ||
            kelas.includes(kata)
        );

        const cocokKelas =
            !kelasDipilih || kelas === kelasDipilih;

        return cocokKataKunci && cocokKelas;
    });

    tampilkanTabelDataGuru(hasil);
}

function tampilkanTabelDataGuru(data) {
    const tabel = ambilElemen("guruDaftarSiswa");

    if (!tabel) return;

    tabel.replaceChildren();

    if (data.length === 0) {
        tampilkanPesanKosong(
            tabel,
            7,
            "Data siswa tidak ditemukan."
        );
        return;
    }

    data.forEach((item, index) => {
        const baris = document.createElement("tr");

        const isi = [
            index + 1,
            item.nama,
            item.nis,
            item.kelas,
            formatAngka(item.rataRata),
            item.predikat
        ];

        isi.forEach(nilai => {
            const td = document.createElement("td");
            td.textContent = nilai;
            baris.appendChild(td);
        });

        const aksi = document.createElement("td");

        const tombol = document.createElement("button");

        tombol.type = "button";
        tombol.textContent = "Detail";
        tombol.className = "detail-button";

        tombol.addEventListener("click", () => {
        lihatDetailSiswa(item);
    });

        aksi.appendChild(tombol);
        baris.appendChild(aksi);

        tabel.appendChild(baris);
    });
}

// ============================================================
// 17. DETAIL SISWA UNTUK GURU
// ============================================================

function lihatDetailSiswa(data) {
    if (!data) {
        showNotification(
            "Data Tidak Ditemukan",
            "Data siswa tidak ditemukan.",
            "⚠️"
        );
        return;
    }

    const modal = ambilElemen("modalDetailSiswa");

    if (!modal) return;

    // Semua elemen dicari di dalam modal guru.
    // Ini mencegah bentrok dengan ID modal riwayat.
    isiDalamModal(modal, "detailNamaSiswa", data.nama);
    isiDalamModal(modal, "detailNIS", data.nis);
    isiDalamModal(modal, "detailKelas", data.kelas);
    isiDalamModal(modal, "detailRataRata", formatAngka(data.rataRata));
    isiDalamModal(modal, "detailPredikat", data.predikat);

    isiDalamModal(
        modal,
        "guruJumlahMapel",
        Object.keys(data.nilai || {}).length
    );

    isiDalamModal(
        modal,
        "guruStatRataRata",
        formatAngka(data.rataRata)
    );

    isiDalamModal(
        modal,
        "guruStatTertinggi",
        data.nilaiTertinggi
    );

    isiDalamModal(
        modal,
        "guruStatTerendah",
        data.nilaiTerendah
    );

    isiDalamModal(
        modal,
        "detailTertinggi",
        `${data.mapelTertinggi} (${data.nilaiTertinggi})`
    );

    isiDalamModal(
        modal,
        "detailTerendah",
        `${data.mapelTerendah} (${data.nilaiTerendah})`
    );

    const daftarMapel = modal.querySelector("#detailDaftarNilai");

if (daftarMapel) {
    daftarMapel.replaceChildren();

    const semuaMapel = Object.entries(data.nilai || {});

    const kolomKiri = document.createElement("div");
    kolomKiri.className = "kolom-mapel";

    const kolomKanan = document.createElement("div");
    kolomKanan.className = "kolom-mapel";

    semuaMapel.forEach(([mapel, nilai], index) => {
        const item = document.createElement("div");
        item.className = "item-mapel";

        item.innerHTML = `
            <span class="nomor-mapel">${index + 1}.</span>
            <span class="nama-mapel"></span>
            <strong class="nilai-mapel"></strong>
        `;

        item.querySelector(".nama-mapel").textContent = mapel;
        item.querySelector(".nilai-mapel").textContent = nilai;

        if (index < 7) {
            kolomKiri.appendChild(item);
        } else {
            kolomKanan.appendChild(item);
        }
    });

    daftarMapel.append(kolomKiri, kolomKanan);
}

    tampilkanGrafik(data.nilai, "detailGrafikNilai");

    modal.classList.add("aktif");
}


function tutupDetailSiswa() {
    ambilElemen("modalDetailSiswa")?.classList.remove("aktif");
}


// ============================================================
// 18. FITUR PASSWORD
// ============================================================

function togglePassword(inputId, button) {
    const input = ambilElemen(inputId);

    if (!input || !button) return;

    const tampil = input.type === "password";

    input.type = tampil ? "text" : "password";

    button.setAttribute(
        "aria-label",
        tampil ? "Sembunyikan password" : "Tampilkan password"
    );
}


// ============================================================
// 19. RESET PASSWORD
// ============================================================

async function kirimResetPassword() {
    if (!cekKoneksiSupabase()) return;

    const email = ambilElemen("loginEmail")?.value.trim();

    if (!email) {
        tampilkanPesanAuth(
            "Masukkan email terlebih dahulu."
        );
        return;
    }

    try {
        const { error } =
            await window.supabaseClient.auth.resetPasswordForEmail(
                email,
                {
                    redirectTo: window.location.origin
                }
            );

        if (error) throw error;

        tampilkanPesanAuth(
            "Jika email terdaftar, tautan reset password akan dikirim ke email tersebut.",
            "success"
        );

    } catch (error) {
        tampilkanPesanAuth(
            error.message || "Gagal mengirim reset password."
        );
    }
}


// ============================================================
// 20. NOTIFIKASI
// ============================================================

function showNotification(judul, pesan, ikon = "success") {
    document.querySelector(".edu-modal-overlay")?.remove();

    const berhasil =
        ikon === "success" ||
        ikon === "✅" ||
        ikon === "✓";

    const overlay = document.createElement("div");
    overlay.className = "edu-modal-overlay";

    const modal = document.createElement("div");
    modal.className = "edu-modal";

    const simbol = document.createElement("div");
    simbol.className =
        `edu-modal-check ${berhasil ? "success" : "error"}`;

    simbol.textContent = berhasil ? "✓" : "!";

    const heading = document.createElement("h3");
    heading.textContent = judul;

    const keterangan = document.createElement("p");
    keterangan.textContent = pesan;

    const tombol = document.createElement("button");
    tombol.className = "edu-modal-button";
    tombol.type = "button";
    tombol.textContent = "Oke";

    tombol.addEventListener("click", () => {
        overlay.classList.remove("active");

        setTimeout(() => {
            overlay.remove();
        }, 250);
    });

    modal.append(
        simbol,
        heading,
        keterangan,
        tombol
    );

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
        overlay.classList.add("active");
    });
}


// Untuk kompatibilitas tombol HTML lama
function closeNotification() {
    document.querySelector(".edu-modal-overlay")?.remove();
}


// ============================================================
// 21. INISIALISASI INPUT NILAI
// ============================================================

function inisialisasiInputNilai() {
    daftarNilai.forEach(mapel => {
        const input = ambilElemen(mapel.id);

        if (!input) return;

        input.min = 0;
        input.max = 100;
        input.step = "any";
    });
}
// ============================================================
// 22. INISIALISASI AUTENTIKASI
// ============================================================
async function inisialisasiAutentikasi() {
    if (!cekKoneksiSupabase()) {
        tampilkanPesanAuth(
            "Supabase belum terhubung. Periksa js/supabase.js."
        );
        return;
    }

    const loginForm = ambilElemen("loginForm");

    if (loginForm && !loginForm.dataset.listenerTerpasang) {
        loginForm.addEventListener("submit", prosesLogin);
        loginForm.dataset.listenerTerpasang = "true";
    }

    // Pantau perubahan status autentikasi
    window.supabaseClient.auth.onAuthStateChange(
        (event, session) => {
           if (event === "SIGNED_OUT") {
    window.currentEduMatchUser = null;
    window.currentEduMatchProfile = null;
    window.eduMatchRiwayat = [];
    window.eduMatchDataGuru = [];

    bukaHalamanLogin();
    isiTeks("accountLabel", "");
}
        }
    );

    // Periksa sesi yang masih tersimpan
    try {
        const {
            data: { session },
            error
        } = await window.supabaseClient.auth.getSession();

        if (error) throw error;

        if (session?.user) {
            const profile = await ambilProfil(session.user);

            if (!profile) {
                throw new Error(
                    "Profil akun tidak ditemukan di tabel profiles."
                );
            }

            jenisLoginAktif =
                ["guru", "admin"].includes(profile.role)
                    ? "guru"
                    : "siswa";

            await terapkanSesi(session.user);

        } else {
            window.currentEduMatchUser = null;
            window.currentEduMatchProfile = null;

            document.body.classList.remove(
                "authenticated",
                "public-view"
            );

            document.body.classList.add("auth-locked");

            const layar = ambilElemen("authScreen");

            if (layar) {
                layar.hidden = false;
                layar.classList.remove("is-hidden");
            }

            const tombolLogin = ambilElemen("headerAuthButton");

            if (tombolLogin) {
                tombolLogin.hidden = false;
            }
        }

    } catch (error) {
        console.error("Inisialisasi sesi gagal:", error);

        tampilkanPesanAuth(
            error.message || "Gagal memeriksa sesi login."
        );
    }
}
// ============================================================
// 23. EVENT LISTENER SAAT HALAMAN DIMUAT
// ============================================================

document.addEventListener("DOMContentLoaded", function() {
    updateClock();

    setInterval(updateClock, 1000);

    setInterval(changeSlide, 4000);

    inisialisasiInputNilai();

    pilihJenisLogin("siswa");

    inisialisasiAutentikasi();
});

// NOTIFIKASI NILAI MAKSIMUM
let timerNotifikasiNilai;

function tampilkanNotifikasiNilai(pesan = "Nilai maksimum adalah 100!") {
    const notifikasi = document.getElementById("notifikasiNilai");
    const teks = document.getElementById("pesanNotifikasiNilai");

    if (!notifikasi || !teks) return;

    teks.textContent = pesan;

    notifikasi.classList.add("aktif");

    clearTimeout(timerNotifikasiNilai);

    timerNotifikasiNilai = setTimeout(() => {
        notifikasi.classList.remove("aktif");
    }, 3000);
}


// BATASI INPUT NILAI MAKSIMAL 100
function validasiNilaiMaksimal(input) {
    const angka = Number(input.value);

    if (input.value.trim() === "" || !Number.isFinite(angka)) return;

    if (angka > 100) {
        input.value = 100;
        tampilkanNotifikasiNilai();
    }
}