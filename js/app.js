function updateClock() {
 const now = new Date();

 const hours = String(now.getHours()).padStart(2, "0");
 const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    const clock = document.getElementById("jam");

    if (clock) {
        clock.textContent =
            hours + ":" + minutes + ":" + seconds;
    }
}

updateClock();

setInterval(updateClock, 1000);

const slideImages = [
    "assets/header.jpeg",
    "assets/gedung_smaga.jpeg",
    "assets/masjid_smaga.jpeg",
    "assets/ruangkelast.jpeg",
    "assets/smagalawas.jpeg",
    "assets/visi_misi.jpeg"
];

let currentSlide = 0;

function changeSlide() {
    const image = document.getElementById("slide-image");
    const dots = document.querySelectorAll(".dot");

    if (!image) {
        return;
    }

    image.style.opacity = "0";

    setTimeout(function() {

        currentSlide++;

        if (currentSlide >= slideImages.length) {
            currentSlide = 0;
        }

        image.src = slideImages[currentSlide];

        dots.forEach(function(dot, index) {
            dot.classList.toggle(
                "active",
                index === currentSlide
            );
        });

        image.style.opacity = "1";

    }, 800);
}

setInterval(changeSlide, 2000);

function showPage(pageId) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(function(page) {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    const buttons = document.querySelectorAll(".menu-button");

    buttons.forEach(function(button) {
        button.classList.remove("active");
    });

    if (pageId === "dashboard") {
        buttons[0].classList.add("active");
    }

    if (pageId === "analisis") {
        buttons[1].classList.add("active");
    }

    if (pageId === "riwayat") {
        buttons[2].classList.add("active");

        if (typeof tampilkanRiwayat === "function") {
            tampilkanRiwayat();
        }
    }
}

// Membatasi semua nilai mata pelajaran dari 0 sampai 100
const inputNilai = document.querySelectorAll(
    'input[type="number"]'
);

inputNilai.forEach(function(input) {

    input.addEventListener("input", function() {

        if (this.value > 100) {
            this.value = 100;
        }

        if (this.value < 0) {
            this.value = 0;
        }

    });

});

 

   function hitungAnalisis() {

    const nama = document.getElementById("namaSiswa").value.trim();
    const nis = document.getElementById("nisSiswa").value.trim();
    const kelas = document.getElementById("kelasSiswa").value;

    // =====================================================
    // DATA SISWA YANG SUDAH PERNAH MELAKUKAN ANALISIS
    // =====================================================



    // =====================================================
    // CEK DATA SISWA
    // =====================================================

    if (nama === "") {
        showNotification(
            "Nama Belum Diisi",
            "Silakan masukkan nama siswa terlebih dahulu.",
            "⚠️"
        );
        return;
    }

    if (nis === "") {
        showNotification(
            "NIS/NISN Belum Diisi",
            "Silakan masukkan NIS/NISN siswa terlebih dahulu.",
            "⚠️"
        );
        return;
    }

    if (kelas === "") {
        showNotification(
            "Kelas Belum Dipilih",
            "Silakan pilih kelas siswa terlebih dahulu.",
            "⚠️"
        );
        return;
    }


    // =====================================================
// CEK NIS/NISN BERDASARKAN RIWAYAT ANALISIS
// =====================================================

const riwayat = JSON.parse(
    localStorage.getItem("edumatch_riwayat")
) || [];

const sudahTerdaftar = riwayat.some(function(data) {
    return String(data.nis).trim() === String(nis).trim();
});

if (sudahTerdaftar) {

    showNotification(
        "Data Sudah Terdaftar",
        "NIS/NISN tersebut sudah pernah melakukan analisis.",
        "⚠️"
    );

    return;
}


    // =====================================================
    // DAFTAR 14 MATA PELAJARAN
    // =====================================================

    const daftarNilai = [

        { nama: "PAI", id: "nilaiPAI" },

        { nama: "PKWU", id: "nilaiPKWU" },

        { nama: "Matematika", id: "nilaiMatematika" },

        { nama: "Matematika Lanjut", id: "nilaiMatematikaLanjut" },

        { nama: "Bahasa Inggris", id: "nilaiInggris" },

        { nama: "Bahasa Inggris Lanjut", id: "nilaiInggrisLanjut" },

        { nama: "Sejarah", id: "nilaiSejarah" },

        { nama: "Bahasa Jawa", id: "nilaiJawa" },

        { nama: "Bahasa Indonesia", id: "nilaiIndonesia" },

        { nama: "Bahasa Indonesia Lanjut", id: "nilaiIndonesiaLanjut" },

        { nama: "PPKn", id: "nilaiPKN" },

        { nama: "SBK", id: "nilaiSBK" },

        { nama: "Informatika", id: "nilaiInformatika" },

        { nama: "PJOK", id: "nilaiPJOK" }

    ];


    // =====================================================
    // PERHITUNGAN
    // =====================================================

    let total = 0;

    let nilaiTertinggi = -1;
    let nilaiTerendah = 101;

    let mapelTertinggi = "";
    let mapelTerendah = "";


    for (const mapel of daftarNilai) {

        const input = document.getElementById(mapel.id);

        const nilai = Number(input.value);


        // Nilai kosong

        if (input.value === "" || isNaN(nilai)) {

            showNotification(
                "Nilai Belum Lengkap",
                "Nilai " + mapel.nama + " belum diisi.",
                "⚠️"
            );

            input.focus();

            return;
        }


        // Nilai di luar batas

        if (nilai < 0 || nilai > 100) {

            showNotification(
                "Nilai Tidak Valid",
                "Nilai " + mapel.nama + " harus berada di antara 0 sampai 100.",
                "⚠️"
            );

            input.focus();

            return;
        }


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


    // =====================================================
    // RATA-RATA
    // =====================================================

    const rataRata = total / daftarNilai.length;


    // =====================================================
    // PREDIKAT
    // =====================================================

    let predikat;

    if (rataRata >= 90) {

        predikat = "Sangat Baik";

    } else if (rataRata >= 80) {

        predikat = "Baik";

    } else if (rataRata >= 70) {

        predikat = "Cukup";

    } else if (rataRata >= 60) {

        predikat = "Kurang";

    } else {

        predikat = "Perlu Perbaikan";
    }


    // =====================================================
    // SIMPAN HASIL UNTUK RIWAYAT
    // =====================================================

    const dataNilai = {};

    daftarNilai.forEach(function(mapel) {

        dataNilai[mapel.nama] =
            Number(document.getElementById(mapel.id).value);

    });


    const hasilAnalisis = {

        nama: nama,

        nis: nis,

        kelas: kelas,

        nilai: dataNilai,

        rataRata: rataRata,

        predikat: predikat,

        nilaiTertinggi: nilaiTertinggi,

        mapelTertinggi: mapelTertinggi,

        nilaiTerendah: nilaiTerendah,

        mapelTerendah: mapelTerendah,

        tanggal: new Date().toLocaleString("id-ID")

    };


    // =====================================================
    // SIMPAN KE RIWAYAT
    // =====================================================


    riwayat.push(hasilAnalisis);


    localStorage.setItem(
        "edumatch_riwayat",
        JSON.stringify(riwayat)
    );



    // =====================================================
    // NOTIFIKASI BERHASIL
    // =====================================================

    showNotification(
    "Analisis Berhasil",
    "Data nilai " + nama + " berhasil dianalisis dan disimpan ke Riwayat Analisis.",
    "✓"
);

// Perbarui tampilan Riwayat
tampilkanRiwayat();

   }





// =========================================================
// NOTIFIKASI EDUMATCH
// =========================================================

function showNotification(title, message, icon = "⚠️") {

    const overlay =
        document.getElementById("notificationOverlay");

    const notificationTitle =
        document.getElementById("notificationTitle");

    const notificationMessage =
        document.getElementById("notificationMessage");

    const notificationIcon =
        document.getElementById("notificationIcon");


    if (!overlay) {

        console.error(
            "notificationOverlay tidak ditemukan."
        );

        return;
    }


    notificationTitle.textContent = title;

    notificationMessage.textContent = message;

    notificationIcon.textContent = icon;


    overlay.classList.add("show");
}



// =========================================================
// MENUTUP NOTIFIKASI
// =========================================================

function closeNotification() {

    const overlay =
        document.getElementById("notificationOverlay");

    if (overlay) {
        overlay.classList.remove("show");
    }
}

// =========================================================
// RIWAYAT ANALISIS EDUMATCH - FINAL
// =========================================================

function tampilkanRiwayat() {

    const tabel = document.getElementById("riwayatTableBody");

    if (!tabel) {
        return;
    }

    const riwayat = JSON.parse(
        localStorage.getItem("edumatch_riwayat")
    ) || [];

    tabel.innerHTML = "";

    // Jika belum ada data
    if (riwayat.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="8" class="empty-history">
                    Belum ada riwayat analisis.
                </td>
            </tr>
        `;

        return;
    }

    riwayat.forEach(function(data, index) {

        const baris = document.createElement("tr");

        baris.innerHTML = `
            <td>${index + 1}</td>

            <td>${data.nama || "-"}</td>

            <td>${data.nis || "-"}</td>

            <td>${data.kelas || "-"}</td>

            <td>
                ${Number(data.rataRata || 0).toFixed(2)}
            </td>

            <td>
                <span class="predikat-badge">
                    ${data.predikat || "-"}
                </span>
            </td>

            <td>
                ${data.tanggal || "-"}
            </td>

            <td class="history-actions">

                <button
                    type="button"
                    class="detail-button"
                    onclick="lihatDetailRiwayat(${index})">
                    Detail
                </button>

                <button
                    type="button"
                    class="delete-button"
                    onclick="hapusRiwayat(${index})">
                    Hapus
                </button>

            </td>
        `;

        tabel.appendChild(baris);

    });
}


// =========================================================
// DETAIL RIWAYAT
// =========================================================

function lihatDetailRiwayat(index) {

    const riwayat = JSON.parse(
        localStorage.getItem("edumatch_riwayat")
    ) || [];

    const data = riwayat[index];

    if (!data) {

        showNotification(
            "Data Tidak Ditemukan",
            "Data riwayat analisis tidak dapat ditemukan.",
            "⚠️"
        );

        return;
    }

    // Identitas siswa
    const detailNama = document.getElementById("detailNama");
    const detailNis = document.getElementById("detailNis");
    const detailKelas = document.getElementById("detailKelas");

    if (detailNama) {
        detailNama.textContent = data.nama || "-";
    }

    if (detailNis) {
        detailNis.textContent = data.nis || "-";
    }

    if (detailKelas) {
        detailKelas.textContent = data.kelas || "-";
    }


    // =====================================================
    // 14 NILAI MATA PELAJARAN
    // =====================================================

    const detailBody =
        document.getElementById("detailNilaiBody");

    if (detailBody) {

        detailBody.innerHTML = "";

        if (data.nilai) {

            Object.entries(data.nilai).forEach(
                function([namaMapel, nilai], nomor) {

                    const baris =
                        document.createElement("tr");

                    baris.innerHTML = `
                        <td>${nomor + 1}</td>
                        <td>${namaMapel}</td>
                        <td>
                            <strong>${nilai}</strong>
                        </td>
                    `;

                    detailBody.appendChild(baris);
                }
            );
        }
    }


    // =====================================================
    // STATISTIK
    // =====================================================

    const detailRataRata =
        document.getElementById("detailRataRata");

    const detailPredikat =
        document.getElementById("detailPredikat");

    const detailTertinggi =
        document.getElementById("detailTertinggi");

    const detailTerendah =
        document.getElementById("detailTerendah");


    if (detailRataRata) {

        detailRataRata.textContent =
            Number(data.rataRata || 0).toFixed(2);

    }

    if (detailPredikat) {

        detailPredikat.textContent =
            data.predikat || "-";

    }

    if (detailTertinggi) {

        detailTertinggi.textContent =
            (data.mapelTertinggi || "-") +
            " (" +
            (data.nilaiTertinggi ?? "-") +
            ")";

    }

    if (detailTerendah) {

        detailTerendah.textContent =
            (data.mapelTerendah || "-") +
            " (" +
            (data.nilaiTerendah ?? "-") +
            ")";

    }


    // =====================================================
    // BUKA MODAL DETAIL
    // =====================================================

    const modal =
        document.getElementById("detailModal");

    if (modal) {

        modal.classList.add("show");

    }
}


// =========================================================
// TUTUP DETAIL
// =========================================================

function tutupDetailRiwayat() {

    const modal =
        document.getElementById("detailModal");

    if (modal) {

        modal.classList.remove("show");

    }
}

function animasiTutupDetail(button) {

    if (!button) {
        return;
    }

    // Jalankan animasi X
    button.classList.add("closing");

    // Tunggu animasi selesai
    setTimeout(function() {

        button.classList.remove("closing");

        tutupDetailRiwayat();

    }, 450);
}

// =========================================================
// CARI RIWAYAT
// =========================================================

function cariRiwayat() {

    const input =
        document.getElementById("cariRiwayat");

    const kataKunci =
        input
            ? input.value.toLowerCase().trim()
            : "";

    const riwayat = JSON.parse(
        localStorage.getItem("edumatch_riwayat")
    ) || [];

    const tabel =
        document.getElementById("riwayatTableBody");

    if (!tabel) {
        return;
    }

    const hasil = riwayat.filter(function(data) {

        return (
            String(data.nama || "")
                .toLowerCase()
                .includes(kataKunci)

            ||

            String(data.nis || "")
                .toLowerCase()
                .includes(kataKunci)

            ||

            String(data.kelas || "")
                .toLowerCase()
                .includes(kataKunci)
        );

    });


    tabel.innerHTML = "";


    if (hasil.length === 0) {

        tabel.innerHTML = `
            <tr>
                <td colspan="8" class="empty-history">
                    Data tidak ditemukan.
                </td>
            </tr>
        `;

        return;
    }


    hasil.forEach(function(data) {

        // Cari index asli di localStorage
        const index = riwayat.indexOf(data);

        const baris =
            document.createElement("tr");

        baris.innerHTML = `
            <td>${index + 1}</td>

            <td>${data.nama || "-"}</td>

            <td>${data.nis || "-"}</td>

            <td>${data.kelas || "-"}</td>

            <td>
                ${Number(data.rataRata || 0).toFixed(2)}
            </td>

            <td>
                <span class="predikat-badge">
                    ${data.predikat || "-"}
                </span>
            </td>

            <td>
                ${data.tanggal || "-"}
            </td>

            <td class="history-actions">

                <button
                    type="button"
                    class="detail-button"
                    onclick="lihatDetailRiwayat(${index})">
                    Detail
                </button>

                <button
                    type="button"
                    class="delete-button"
                    onclick="hapusRiwayat(${index})">
                    Hapus
                </button>

            </td>
        `;

        tabel.appendChild(baris);

    });
}


// =========================================================
// HAPUS RIWAYAT
// =========================================================

function hapusRiwayat(index) {

    const riwayat = JSON.parse(
        localStorage.getItem("edumatch_riwayat")
    ) || [];


    if (!riwayat[index]) {

        showNotification(
            "Data Tidak Ditemukan",
            "Riwayat yang ingin dihapus tidak ditemukan.",
            "⚠️"
        );

        return;
    }


    const data = riwayat[index];

    indexRiwayatYangDihapus = index;


    const pesan =
        document.getElementById("deleteMessage");

    if (pesan) {

        pesan.textContent =
            "Apakah Anda yakin ingin menghapus riwayat analisis " +
            data.nama +
            "?";

    }


    const overlay =
        document.getElementById("deleteOverlay");

    if (overlay) {

        overlay.classList.add("show");

    }
}


// =========================================================
// TUTUP POPUP HAPUS
// =========================================================

function tutupHapus() {

    const overlay =
        document.getElementById("deleteOverlay");

    if (overlay) {

        overlay.classList.remove("show");

    }

    indexRiwayatYangDihapus = null;
}


// =========================================================
// KONFIRMASI HAPUS
// =========================================================

function konfirmasiHapus() {

    if (indexRiwayatYangDihapus === null) {

        return;

    }


    const riwayat = JSON.parse(
        localStorage.getItem("edumatch_riwayat")
    ) || [];


    const index =
        indexRiwayatYangDihapus;


    if (!riwayat[index]) {

        tutupHapus();

        return;

    }


    const nama =
        riwayat[index].nama;


    // Hapus data
    riwayat.splice(index, 1);


    // Simpan kembali
    localStorage.setItem(
        "edumatch_riwayat",
        JSON.stringify(riwayat)
    );


    // Tutup popup
    tutupHapus();


    // Tampilkan ulang tabel
    tampilkanRiwayat();


    // Notifikasi
    showNotification(
        "Riwayat Dihapus",
        "Riwayat analisis " +
        nama +
        " berhasil dihapus.",
        "✓"
    );
}



// =========================================================
// LOAD RIWAYAT SAAT APLIKASI DIBUKA
// =========================================================

document.addEventListener(
    "DOMContentLoaded",
    function() {

        tampilkanRiwayat();

    }
);

// =========================================================
// TOMBOL KELUAR
// =========================================================

// =========================================================
// NOTIFIKASI KELUAR EDUMATCH
// =========================================================

// =========================================================
// NOTIFIKASI KELUAR EDUMATCH
// =========================================================

function keluarAplikasi() {

    const overlay = document.getElementById("logoutOverlay");

    if (overlay) {
        overlay.classList.add("show");
    }
}


function tutupLogout() {

    const overlay = document.getElementById("logoutOverlay");

    if (overlay) {
        overlay.classList.remove("show");
    }
}


function konfirmasiLogout() {

    const overlay = document.getElementById("logoutOverlay");

    if (overlay) {
        overlay.classList.remove("show");
    }

    // Kembali ke Dashboard
    showPage("dashboard");

    // Kembalikan tombol Dashboard menjadi aktif
    document.querySelectorAll(".menu-button").forEach(function(button) {

        button.classList.remove("active");

    });

    const dashboardButton = document.querySelector(
        '.menu-button[onclick*="dashboard"]'
    );

    if (dashboardButton) {

        dashboardButton.classList.add("active");

    }

    // Scroll ke bagian atas
    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


// =========================================================
// HAPUS RIWAYAT ANALISIS
// =========================================================

let indexRiwayatYangDihapus = null;

   