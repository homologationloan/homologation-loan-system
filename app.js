/* =====================================
HOMOLOGATION LOAN SYSTEM
FIREBASE CONNECTION
===================================== */

// 1. FIREBASE CONFIGURATION
// Ganti dengan konfigurasi dari Firebase kamu.

const firebaseConfig = {
apiKey: "AIzaSyChhMSTMy4DWYFWwzPDEanyvtGx8abH6As",
authDomain: "homologation-loan-29527.firebaseapp.com",
projectId: "homologation-loan-29527",
storageBucket: "homologation-loan-29527.firebasestorage.app",
messagingSenderId: "406005469164",
appId: "1:406005469164:web:0e801eb5b63d75df813ac9"
};

// 2. ADMIN UID
// Masukkan UID Admin yang sudah kamu simpan.

const ADMIN_UID = "KpA5wfqJBwRKMqGhp06UhCIrBI92";

// 3. INITIALIZE FIREBASE

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
const employeeApp = firebase.initializeApp(
    firebaseConfig,
    "employeeApp"
);

const employeeAuth = employeeApp.auth();

// 4. ELEMENTS

const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");

const loginForm = document.getElementById("loginForm");
const loginNik = document.getElementById("loginNik");
const loginPassword = document.getElementById("loginPassword");

const loginMessage = document.getElementById("loginMessage");

const logoutBtn = document.getElementById("logoutBtn");

// 5. LOGIN SYSTEM


loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const identity = loginNik.value.trim();
    const password = loginPassword.value;

    if (!identity || !password) {
        loginMessage.textContent =
            "Isi NIK/email dan password terlebih dahulu.";
        return;
    }

    let loginEmail = identity;

    // Jika yang dimasukkan NIK, ubah menjadi email internal.
    if (!identity.includes("@")) {
        loginEmail =
            "nik" + identity +
            "@homologation-loan-29527.firebaseapp.com";
    }

    loginMessage.textContent = "Memeriksa akun...";

    try {
        await auth.signInWithEmailAndPassword(
            loginEmail,
            password
        );

        loginMessage.textContent = "";

    } catch (error) {
        console.error(error);

        loginMessage.textContent =
            "Login gagal. Periksa NIK/email dan password.";
    }
});



// 6. AUTHENTICATION STATUS

auth.onAuthStateChanged(async function(user) {

  if (user) {

    try {
      const profileRef = db.collection("users").doc(user.uid);
      const profileSnap = await profileRef.get();

      if (!profileSnap.exists) {
        alert("Profil pengguna belum terdaftar.");
        await auth.signOut();
        return;
      }

      const profile = profileSnap.data();
      alert(JSON.stringify(profile));

      
console.log("UID cocok:", user.uid === ADMIN_UID);
console.log("Role:", profile.role);
console.log("Aktif:", profile.aktif);
console.log("Tipe aktif:", typeof profile.aktif);
      alert(
  "HASIL PEMERIKSAAN\n" +
  "UID cocok: " + (user.uid === ADMIN_UID) + "\n" +
  "Role: " + profile.role + "\n" +
  "Aktif: " + profile.aktif + "\n" +
  "Tipe aktif: " + typeof profile.aktif
);

const isAdmin = user.uid === ADMIN_UID;

const isEmployee =
  profile.role === "employee" &&
  profile.aktif === true;

if (!isAdmin && !isEmployee) {
  alert("Akun tidak aktif atau tidak memiliki akses.");
  await auth.signOut();
  return;
}

loginPage.hidden = true;
dashboardPage.hidden = false;

document.getElementById("userInformation").textContent =
  profile.nama || "Pengguna";

document.querySelectorAll(".admin-only").forEach(function(element) {
  element.hidden = !isAdmin;
});

if (isAdmin) {
  document.getElementById("contentArea").innerHTML =
    "<h3>Dashboard Admin</h3>" +
    "<p>Selamat datang, " + profile.nama + ".</p>" +
    "<p>Profil Admin terhubung dengan Firestore.</p>";
} else {
  document.getElementById("contentArea").innerHTML =
    "<h3>Dashboard Karyawan</h3>" +
    "<p>Selamat datang, " + profile.nama + ".</p>" +
    "<p>Silakan pilih menu peminjaman.</p>";
}
await updateLoanStatistics();
    } catch (error) {
      console.error("Gagal membaca profil:", error);
      alert("Tidak dapat membaca profil Admin. Periksa Firestore Rules.");
      await auth.signOut();
    }

  } else {

    loginPage.hidden = false;
    dashboardPage.hidden = true;

  }

});

// 7. LOGOUT

logoutBtn.addEventListener("click", async function() {

try {

await auth.signOut();

} catch(error) {

alert("Gagal keluar dari akun.");

}

});
async function loadMyLoanHistory() {
    const historyList = document.getElementById("myLoanHistory");
    const user = auth.currentUser;

    if (!historyList) return;

    if (!user) {
        historyList.textContent = "Silakan login terlebih dahulu.";
        return;
    }

    historyList.textContent = "Memuat riwayat...";

    try {
        const snapshot = await db.collection("loanRequests")
            .where("uid", "==", user.uid)
            .get();

        historyList.innerHTML = "";

        if (snapshot.empty) {
            historyList.textContent = "Belum ada riwayat peminjaman.";
            return;
        }

        const requests = [];

snapshot.forEach(function(doc) {
    requests.push({
        id: doc.id,
        ...doc.data()
    });
});

        requests.sort(function(a, b) {
            return (b.createdAt?.seconds || 0) -
                   (a.createdAt?.seconds || 0);
        });

        requests.forEach(function(data) {
    const doc = { id: data.id };
            const card = document.createElement("div");

            card.style.padding = "12px";
            card.style.marginBottom = "12px";
            card.style.border = "1px solid #ddd";
            card.style.borderRadius = "10px";

            const detail = document.createElement("div");

detail.textContent =
  "Alat/Tempat: " + (data.item || "-") +
  "\nTanggal Mulai: " + (data.tanggalMulai || "-") +
  "\nTanggal Selesai: " + (data.tanggalSelesai || "-") +
  "\nJam Mulai: " + (data.jamMulai || "-") +
  "\nJam Selesai: " + (data.jamSelesai || "-") +
  "\nTujuan: " + (data.tujuan || "-");

detail.style.whiteSpace = "pre-line";
card.appendChild(detail);

const status = document.createElement("span");

status.textContent = "Status: " + (data.status || "-");

status.style.display = "inline-block";
status.style.padding = "7px 14px";
status.style.marginTop = "12px";
status.style.borderRadius = "20px";
status.style.fontWeight = "bold";

if (data.status === "Selesai") {
  status.style.background = "#ede9fe";
  status.style.color = "#6d28d9";
} else if (data.status === "Disetujui") {
  status.style.background = "#dcfce7";
  status.style.color = "#166534";
} else if (data.status === "Ditolak") {
  status.style.background = "#fee2e2";
  status.style.color = "#991b1b";
} else {
  status.style.background = "#fef3c7";
  status.style.color = "#92400e";
}

card.appendChild(status);
if (data.status === "Selesai") {
    const selesaiInfo = document.createElement("p");

    const waktu = data.waktuSelesaiAktual;

    selesaiInfo.textContent =
        "Peminjaman diselesaikan: " +
        (waktu
            ? waktu.toDate().toLocaleString("id-ID")
            : "Waktu tidak tersedia");

    selesaiInfo.style.color = "#166534";
    selesaiInfo.style.fontWeight = "bold";

    card.appendChild(selesaiInfo);
}
if (data.status === "Ditolak") {
  const alasan = document.createElement("p");
  alasan.textContent =
    "Alasan Penolakan: " + (data.alasanPenolakan || "-");
  card.appendChild(alasan);
}


 // TOMBOL SELESAIKAN PEMINJAMAN
if (data.status === "Disetujui") {

    const selesaiBtn = document.createElement("button");
    selesaiBtn.textContent = "Selesaikan Peminjaman";
    selesaiBtn.style.marginTop = "15px";
    selesaiBtn.style.padding = "12px";
    selesaiBtn.style.width = "100%";
    selesaiBtn.style.background = "#15803d";
    selesaiBtn.style.color = "white";
    selesaiBtn.style.border = "none";
    selesaiBtn.style.borderRadius = "8px";

    selesaiBtn.onclick = function() {

        const overlay = document.createElement("div");
        overlay.style.position = "fixed";
        overlay.style.inset = "0";
        overlay.style.background = "rgba(0,0,0,0.6)";
        overlay.style.zIndex = "999999";
        overlay.style.display = "flex";
        overlay.style.alignItems = "center";
        overlay.style.justifyContent = "center";
        overlay.style.padding = "18px";

        const box = document.createElement("div");
        box.style.background = "white";
        box.style.width = "100%";
        box.style.maxWidth = "420px";
        box.style.padding = "20px";
        box.style.borderRadius = "14px";
        box.style.maxHeight = "85vh";
        box.style.overflowY = "auto";

        const heading = document.createElement("h3");
        heading.textContent = "Checklist Pengembalian";
        box.appendChild(heading);

        const info = document.createElement("p");
        info.textContent =
            "Tekan lingkaran jika pemeriksaan sudah dilakukan:";
        box.appendChild(info);

        const pemeriksaan = [
            "Alat atau tempat sudah dikembalikan.",
            "Alat atau tempat sudah dibersihkan seperti semula.",
            "Panel sudah dimatikan.",
            "Seluruh lampu sudah dimatikan.",
            "Area sudah dirapikan dan diperiksa."
        ];

        const checklist = [];

        const sudahBtn = document.createElement("button");
        sudahBtn.textContent = "Selesaikan Peminjaman";
        sudahBtn.disabled = true;
        sudahBtn.style.width = "100%";
        sudahBtn.style.padding = "13px";
        sudahBtn.style.marginTop = "18px";
        sudahBtn.style.background = "#15803d";
        sudahBtn.style.color = "white";
        sudahBtn.style.border = "none";
        sudahBtn.style.borderRadius = "8px";
        sudahBtn.style.opacity = "0.5";

        pemeriksaan.forEach(function(item) {

            const baris = document.createElement("div");
            baris.style.display = "flex";
            baris.style.alignItems = "center";
            baris.style.gap = "12px";
            baris.style.margin = "16px 0";

            const bulat = document.createElement("button");
            bulat.type = "button";
            bulat.textContent = "";
            bulat.style.width = "28px";
            bulat.style.height = "28px";
            bulat.style.minWidth = "28px";
            bulat.style.borderRadius = "50%";
            bulat.style.border = "2px solid #9ca3af";
            bulat.style.background = "white";

            const text = document.createElement("span");
            text.textContent = item;
            text.style.flex = "1";

            const status = { sudah: false };

            bulat.onclick = function() {

                status.sudah = !status.sudah;

                bulat.textContent = status.sudah ? "✓" : "";
                bulat.style.background =
                    status.sudah ? "#16a34a" : "white";
                bulat.style.color = "white";
                bulat.style.borderColor =
                    status.sudah ? "#16a34a" : "#9ca3af";

                text.style.color =
                    status.sudah ? "#166534" : "#263746";

                const semuaSudah = checklist.every(function(x) {
                    return x.sudah;
                });

                sudahBtn.disabled = !semuaSudah;
                sudahBtn.style.opacity =
                    semuaSudah ? "1" : "0.5";
            };

            checklist.push(status);

            baris.appendChild(bulat);
            baris.appendChild(text);
            box.appendChild(baris);
        });

        const batalBtn = document.createElement("button");
        batalBtn.textContent = "Belum";
        batalBtn.style.width = "100%";
        batalBtn.style.padding = "12px";
        batalBtn.style.marginTop = "10px";

        batalBtn.onclick = function() {
            overlay.remove();
        };

        sudahBtn.onclick = async function() {

            const semuaSudah = checklist.every(function(x) {
                return x.sudah;
            });

            if (!semuaSudah) return;

            
const yakin = await new Promise(function(resolve) {

    const dialog = document.createElement("div");
    dialog.style.position = "fixed";
    dialog.style.inset = "0";
    dialog.style.background = "rgba(0,0,0,0.6)";
    dialog.style.zIndex = "1000000";
    dialog.style.display = "flex";
    dialog.style.alignItems = "center";
    dialog.style.justifyContent = "center";
    dialog.style.padding = "20px";

    const box = document.createElement("div");
    box.style.background = "white";
    box.style.padding = "22px";
    box.style.borderRadius = "14px";
    box.style.width = "100%";
    box.style.maxWidth = "380px";

    const judul = document.createElement("h3");
    judul.textContent = "Konfirmasi Penyelesaian";
    
    const pesan = document.createElement("p");
    pesan.textContent =
        "Apakah seluruh pemeriksaan sudah dilakukan dan peminjaman ini siap diselesaikan?";

    pesan.style.lineHeight = "1.5";

    const areaTombol = document.createElement("div");
    areaTombol.style.display = "flex";
    areaTombol.style.gap = "10px";
    areaTombol.style.marginTop = "20px";

    const batal = document.createElement("button");
    batal.textContent = "Batal";
    batal.style.flex = "1";
    batal.style.padding = "12px";
    batal.style.borderRadius = "8px";

    const ok = document.createElement("button");
    ok.textContent = "OK";
    ok.style.flex = "1";
    ok.style.padding = "12px";
    ok.style.background = "#15803d";
    ok.style.color = "white";
    ok.style.border = "none";
    ok.style.borderRadius = "8px";

    batal.onclick = function() {
        dialog.remove();
        resolve(false);
    };

    ok.onclick = function() {
        dialog.remove();
        resolve(true);
    };

    areaTombol.appendChild(batal);
    areaTombol.appendChild(ok);

    box.appendChild(judul);
    box.appendChild(pesan);
    box.appendChild(areaTombol);
    dialog.appendChild(box);

    document.body.appendChild(dialog);
});

if (!yakin) return;


            try {
                sudahBtn.disabled = true;
                sudahBtn.textContent = "Menyimpan...";

                await db.collection("loanRequests")
                    .doc(data.id)
                    .update({
                        status: "Selesai",
                        waktuSelesaiAktual:
                            firebase.firestore.FieldValue.serverTimestamp(),
                        checklistSelesai: {
                            alatDikembalikan: true,
                            dibersihkan: true,
                            panelDimatikan: true,
                            lampuDimatikan: true,
                            areaDirapikan: true
                        }
                    });

                overlay.remove();

                alert("Peminjaman berhasil diselesaikan.");

                await loadMyLoanHistory();
                await updateLoanStatistics();

            } catch (error) {
                console.error(error);
                alert("Gagal menyelesaikan peminjaman: " + error.message);
                sudahBtn.disabled = false;
                sudahBtn.textContent = "Selesaikan Peminjaman";
            }
        };

        box.appendChild(sudahBtn);
        box.appendChild(batalBtn);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    };

    card.appendChild(selesaiBtn);
}

          historyList.appendChild(card);
        });

    } catch (error) {
        console.error("Gagal memuat riwayat:", error);
        historyList.textContent =
            "Gagal memuat riwayat: " + error.message;
    }
}

// MEMUAT JADWAL PEMINJAMAN YANG DISETUJUI
async function loadSchedule() {
    const scheduleList = document.getElementById("scheduleList");

    if (!scheduleList) return;

    scheduleList.textContent = "Memuat jadwal peminjaman...";

    try {
        // Ambil jadwal publik tanpa data pribadi karyawan.
        const [approvedSnapshot, completedSnapshot] =
    await Promise.all([
        db.collection("loanRequests")
            .where("status", "==", "Disetujui")
            .get(),

        db.collection("loanRequests")
            .where("status", "==", "Selesai")
            .get()
    ]);

const bookings = [];

approvedSnapshot.forEach(function(doc) {
    bookings.push(doc.data());
});

completedSnapshot.forEach(function(doc) {
    bookings.push(doc.data());
});

        scheduleList.innerHTML = "";

        if (bookings.length === 0) {
    scheduleList.textContent =
        "Belum ada jadwal peminjaman.";
    return;
        }

        

        bookings.sort(function(a, b) {
            return (a.tanggalMulai || "")
                .localeCompare(b.tanggalMulai || "");
        });

        bookings.forEach(function(data) {
            const card = document.createElement("div");

            card.style.padding = "12px";
            card.style.marginBottom = "12px";
            card.style.border = "1px solid #ddd";
            card.style.borderRadius = "10px";

            const detail = document.createElement("p");

            detail.textContent =
  "ALAT / TEMPAT: " + (data.item || "-") +
  "\nNama Peminjam: " + (data.nama || "-") +
  "\nBagian: " + (data.bagian || "-") +
  "\nTanggal Mulai: " + (data.tanggalMulai || "-") +
  "\nTanggal Selesai: " + (data.tanggalSelesai || "-") +
  "\nJam Mulai: " + (data.jamMulai || "-") +
  "\nJam Selesai: " + (data.jamSelesai || "-");

detail.style.whiteSpace = "pre-line";
detail.style.lineHeight = "1.6";

card.appendChild(detail);

const status = document.createElement("span");
status.textContent = "Status: " + (data.status || "-");
status.style.display = "inline-block";
status.style.padding = "7px 14px";
status.style.marginTop = "10px";
status.style.borderRadius = "20px";
status.style.fontWeight = "bold";
if (data.status === "Selesai") {
    status.style.background = "#ede9fe";
    status.style.color = "#6d28d9";
} else if (data.status === "Disetujui") {
    status.style.background = "#dcfce7";
    status.style.color = "#166534";
}

card.appendChild(status);

            detail.style.whiteSpace = "pre-line";

            card.appendChild(detail);
            scheduleList.appendChild(card);
        });

    } catch (error) {
        console.error("Gagal memuat jadwal:", error);
        scheduleList.textContent =
            "Gagal memuat jadwal: " + error.message;
    }
}

// MEMPERBARUI STATISTIK DASHBOARD
async function updateLoanStatistics() {
    try {
        const user = auth.currentUser;

        if (!user) return;

        let query = db.collection("loanRequests");

        if (user.uid !== ADMIN_UID) {
            query = query.where("uid", "==", user.uid);
        }

        const snapshot = await query.get();

        let total = 0;
        let pending = 0;
        let active = 0;
        let completed = 0;

        snapshot.forEach(function(doc) {
            const data = doc.data();

            total++;

            if (data.status === "Menunggu Persetujuan") {
                pending++;
            }

            if (data.status === "Selesai") {
                completed++;
            }

            if (data.status === "Disetujui") {
                const waktuSelesai = new Date(
                    (data.tanggalSelesai || "") + "T" +
                    (data.jamSelesai || "23:59") + ":00"
                );

                if (
                    data.tanggalSelesai &&
                    data.jamSelesai &&
                    waktuSelesai >= new Date()
                ) {
                    active++;
                }
            }
        });

        document.getElementById("totalLoans").textContent = total;
        document.getElementById("pendingLoans").textContent = pending;
        document.getElementById("activeLoans").textContent = active;
        document.getElementById("completedLoans").textContent = completed;

    } catch (error) {
        console.error("Gagal memperbarui statistik:", error);
    }
}

// KALENDER KETERSEDIAAN PEMINJAMAN

let calendarApprovedUnsubscribe = null;
let calendarCompletedUnsubscribe = null;

async function renderAvailabilityCalendar() {
    const calendar =
        document.getElementById("availabilityCalendar");

    if (!calendar) return;

    calendar.textContent = "Memuat kalender...";

    // Hentikan listener lama agar tidak menumpuk.
    if (calendarApprovedUnsubscribe) {
        calendarApprovedUnsubscribe();
    }

    if (calendarCompletedUnsubscribe) {
        calendarCompletedUnsubscribe();
    }

    let approvedBookings = [];
    let completedBookings = [];
    let approvedReady = false;
    let completedReady = false;

let displayedDate = new Date();

    function tampilkanKalender() {
        if (!approvedReady || !completedReady) return;

        const year = displayedDate.getFullYear();
const month = displayedDate.getMonth();

        const firstDay =
            new Date(year, month, 1).getDay();

        const totalDays =
            new Date(year, month + 1, 0).getDate();

        const monthNames = [
            "Januari", "Februari", "Maret", "April",
            "Mei", "Juni", "Juli", "Agustus",
            "September", "Oktober", "November", "Desember"
        ];

        let html = `
<div style="
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:10px;
    margin-bottom:15px;
">
    <button id="prevCalendarMonth" type="button"
        style="
            padding:10px 16px;
            border:none;
            border-radius:8px;
            background:#102b50;
            color:white;
            font-size:18px;
        ">
        &#10094;
    </button>

    <h3 style="margin:0;text-align:center;">
        ${monthNames[month]} ${year}
    </h3>

    <button id="nextCalendarMonth" type="button"
        style="
            padding:10px 16px;
            border:none;
            border-radius:8px;
            background:#102b50;
            color:white;
            font-size:18px;
        ">
        &#10095;
    </button>
</div>
`;

        html += "<div class='calendar-grid'>";

        ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]
            .forEach(function(day) {
                html +=
                    "<div class='calendar-day'>" + day + "</div>";
            });

        for (let i = 0; i < firstDay; i++) {
            html += "<div></div>";
        }

        for (let day = 1; day <= totalDays; day++) {

            const dateText = year + "-" +
                String(month + 1).padStart(2, "0") + "-" +
                String(day).padStart(2, "0");

         const selesai = completedBookings.some(function(item) {
    return dateText >= item.tanggalMulai &&
           dateText <= item.tanggalSelesai;
});

const aktif = approvedBookings.some(function(item) {
    return dateText >= item.tanggalMulai &&
           dateText <= item.tanggalSelesai;
});

let warna = "#dcfce7";

if (selesai && aktif) {
    warna = "linear-gradient(135deg, #ddd6fe 50%, #fecaca 50%)";
} else if (selesai) {
    warna = "#ddd6fe";
} else if (aktif) {
    warna = "#fecaca";
}

            html +=
                "<div class='calendar-date' " +
                "style='background:" + warna + ";'>" +
                day +
                "</div>";
        }

        html += "</div>";

        

        calendar.innerHTML = html;
// NAVIGASI BULAN KALENDER

function ubahBulan(jumlah) {
    displayedDate = new Date(
        displayedDate.getFullYear(),
        displayedDate.getMonth() + jumlah,
        1
    );

    tampilkanKalender();
}

document.getElementById("prevCalendarMonth")
    .addEventListener("click", function() {
        ubahBulan(-1);
    });

document.getElementById("nextCalendarMonth")
    .addEventListener("click", function() {
        ubahBulan(1);
    });

// GESER KALENDER DI HP

if (!calendar.dataset.swipeReady) {

    let posisiAwal = 0;

    calendar.addEventListener("touchstart", function(event) {
        posisiAwal = event.changedTouches[0].screenX;
    }, { passive: true });

    calendar.addEventListener("touchend", function(event) {
        const posisiAkhir = event.changedTouches[0].screenX;
        const jarak = posisiAkhir - posisiAwal;

        if (Math.abs(jarak) < 50) return;

        if (jarak < 0) {
            ubahBulan(1);
        } else {
            ubahBulan(-1);
        }
    }, { passive: true });

    calendar.dataset.swipeReady = "true";
}
      const legenda = document.createElement("div");

legenda.style.display = "flex";
legenda.style.flexWrap = "wrap";
legenda.style.gap = "12px";
legenda.style.marginTop = "15px";
legenda.style.fontSize = "12px";

legenda.innerHTML = `
  <div>🟩 Hijau: Tidak ada peminjaman</div>
  <div>🟥 Merah: Peminjaman masih aktif</div>
  <div>🟪 Ungu: Semua peminjaman selesai</div>
  <div>
    <span style="display:inline-block;width:12px;height:12px;
    background:linear-gradient(135deg,#ddd6fe 50%,#fecaca 50%);
    border-radius:3px;"></span>
    Kombinasi: Ada peminjaman selesai dan masih aktif
  </div>
`;

calendar.appendChild(legenda);
    }

    calendarApprovedUnsubscribe =
        db.collection("loanRequests")
        .where("status", "==", "Disetujui")
        .onSnapshot(function(snapshot) {

            approvedBookings = [];

            snapshot.forEach(function(doc) {
                approvedBookings.push(doc.data());
            });

            approvedReady = true;
            tampilkanKalender();

        }, function(error) {
            console.error(error);
            calendar.textContent =
                "Gagal memuat jadwal aktif: " + error.message;
        });

    calendarCompletedUnsubscribe =
        db.collection("loanRequests")
        .where("status", "==", "Selesai")
        .onSnapshot(function(snapshot) {

            completedBookings = [];

            snapshot.forEach(function(doc) {
                completedBookings.push(doc.data());
            });

            completedReady = true;
            tampilkanKalender();

        }, function(error) {
            console.error(error);
            calendar.textContent =
                "Gagal memuat jadwal selesai: " + error.message;
        });
}
function showDeleteConfirmation(nama, nik) {
    return new Promise(function(resolve) {
        const overlay = document.createElement("div");

        overlay.style.position = "fixed";
        overlay.style.inset = "0";
        overlay.style.background = "rgba(0,0,0,0.6)";
        overlay.style.display = "flex";
        overlay.style.alignItems = "center";
        overlay.style.justifyContent = "center";
        overlay.style.zIndex = "99999";
        overlay.style.padding = "20px";

        const box = document.createElement("div");
        box.style.background = "white";
        box.style.padding = "22px";
        box.style.borderRadius = "12px";
        box.style.width = "100%";
        box.style.maxWidth = "350px";

        const title = document.createElement("h3");
        title.textContent = "Konfirmasi Hapus Akun";

        const detail = document.createElement("p");
        detail.textContent =
            "Hapus akun karyawan berikut beserta seluruh riwayat peminjamannya?\n\n" +
            "Nama: " + nama +
            "\nNIK: " + nik +
            "\n\nData yang dihapus tidak dapat dipulihkan.";

        detail.style.whiteSpace = "pre-line";

        const buttons = document.createElement("div");
        buttons.style.display = "flex";
        buttons.style.gap = "10px";
        buttons.style.marginTop = "20px";

        const cancelBtn = document.createElement("button");
        cancelBtn.textContent = "Batal";
        cancelBtn.style.flex = "1";
        cancelBtn.style.padding = "12px";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Hapus";
        deleteBtn.style.flex = "1";
        deleteBtn.style.padding = "12px";
        deleteBtn.style.background = "#b42318";
        deleteBtn.style.color = "white";

        function close(result) {
            overlay.remove();
            resolve(result);
        }

        cancelBtn.addEventListener("click", function() {
            close(false);
        });

        deleteBtn.addEventListener("click", function() {
            close(true);
        });

        buttons.appendChild(cancelBtn);
        buttons.appendChild(deleteBtn);

        box.appendChild(title);
        box.appendChild(detail);
        box.appendChild(buttons);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
    });
}


async function showLoanDetails(type) {
  const user = auth.currentUser;
  if (!user) return;

  let query = db.collection("loanRequests");

  if (user.uid !== ADMIN_UID) {
    query = query.where("uid", "==", user.uid);
  }

  if (type === "pending") {
    query = query.where("status", "==", "Menunggu Persetujuan");
  } else if (type === "active") {
    query = query.where("status", "==", "Disetujui");
} else if (type === "completed") {
    query = query.where("status", "==", "Selesai");
  }

  const snapshot = await query.get();

let loanDocs = [];

snapshot.forEach(function(doc) {
    const data = doc.data();

    if (type === "active") {
        const waktuSelesai = new Date(
            data.tanggalSelesai + "T" +
            (data.jamSelesai || "23:59") + ":00"
        );

        if (waktuSelesai < new Date()) {
            return;
        }
    }

    loanDocs.push(doc);
});

  let title = "Total Peminjaman";
  if (type === "pending") title = "Menunggu Persetujuan";
  if (type === "active") title = "Peminjaman Aktif";
  if (type === "completed") title = "Peminjaman Selesai";

  const slide = document.createElement("div");

  slide.style.position = "fixed";
  slide.style.inset = "0";
  slide.style.zIndex = "99999";
  slide.style.background = "#f0f5fb";
  slide.style.overflowY = "auto";
  slide.style.padding = "20px";
  slide.style.boxSizing = "border-box";

  const header = document.createElement("div");
  header.style.background = "#062b50";
  header.style.color = "white";
  header.style.padding = "18px";
  header.style.borderRadius = "12px";
  header.style.marginBottom = "20px";

  const back = document.createElement("button");
  back.textContent = "← Kembali";
  back.style.padding = "10px 16px";
  back.style.border = "0";
  back.style.borderRadius = "8px";
  back.style.marginBottom = "15px";

  back.onclick = function() {
    slide.remove();
  };

  const heading = document.createElement("h2");
  heading.textContent = title;
  heading.style.margin = "0";

  header.appendChild(back);
  header.appendChild(heading);
  slide.appendChild(header);

  const count = document.createElement("p");
  count.textContent = "Jumlah data: " + loanDocs.length;
  count.style.fontWeight = "bold";
  slide.appendChild(count);

  if (snapshot.empty) {
    const empty = document.createElement("p");
    empty.textContent = "Belum ada data peminjaman.";
    slide.appendChild(empty);
  }

  
let nomor = 0;

loanDocs.forEach(function(doc) {
  nomor++;

  const data = doc.data();
  const card = document.createElement("div");

  card.style.background = "#ffffff";
card.style.padding = "20px";
card.style.marginBottom = "18px";
card.style.borderRadius = "16px";
card.style.border = "1px solid #e2e8f0";
card.style.boxShadow = "0 3px 12px rgba(0,0,0,0.05)";
card.style.whiteSpace = "pre-line";
card.style.lineHeight = "1.7";
card.style.color = "#263746";

  const detail = document.createElement("div");

  detail.textContent =
  "Peminjaman #" + nomor +
  "\nNama: " + (data.nama || "-") +
  "\nBagian: " + (data.bagian || "-") +
  "\nAlat/Tempat: " + (data.item || "-") +
  "\nTanggal: " + (data.tanggalMulai || "-") +
  " sampai " + (data.tanggalSelesai || "-") +
  "\nJam: " + (data.jamMulai || "-") +
  " sampai " + (data.jamSelesai || "-");

  detail.style.whiteSpace = "pre-line";
  detail.style.lineHeight = "1.5";

  const status = document.createElement("span");
  status.textContent = data.status || "-";

  status.style.display = "block";
status.style.width = "fit-content";
status.style.marginTop = "12px";
status.style.padding = "7px 14px";
status.style.borderRadius = "20px";
status.style.fontSize = "13px";
  status.style.padding = "7px 12px";
  status.style.marginTop = "12px";
  status.style.borderRadius = "20px";
  status.style.fontWeight = "bold";

  if (data.status === "Selesai") {
    status.style.background = "#ede9fe";
    status.style.color = "#6d28d9";

} else if (data.status === "Disetujui") {
    status.style.background = "#dcfce7";
    status.style.color = "#166534";

} else if (data.status === "Ditolak") {
    status.style.background = "#fee2e2";
    status.style.color = "#991b1b";

} else {
    status.style.background = "#fef3c7";
    status.style.color = "#92400e";
}

  card.appendChild(detail);

const garis = document.createElement("hr");
garis.style.border = "0";
garis.style.borderTop = "1px solid #e2e8f0";
garis.style.margin = "16px 0 12px";
card.appendChild(garis);

card.appendChild(status);
if (data.status === "Selesai") {
    const selesaiInfo = document.createElement("p");
    const waktu = data.waktuSelesaiAktual;

    selesaiInfo.textContent =
        "Waktu penyelesaian: " +
        (waktu && waktu.toDate
            ? waktu.toDate().toLocaleString("id-ID")
            : "Tidak tersedia");

    selesaiInfo.style.color = "#166534";
    selesaiInfo.style.fontWeight = "bold";

    card.appendChild(selesaiInfo);
}
if (data.status === "Ditolak" && data.alasanPenolakan) {
  const alasan = document.createElement("p");

  alasan.textContent =
    "Alasan Penolakan: " + data.alasanPenolakan;

  alasan.style.background = "#fff1f2";
  alasan.style.color = "#991b1b";
  alasan.style.padding = "12px 14px";
alasan.style.borderRadius = "10px";
alasan.style.marginTop = "12px";
alasan.style.fontSize = "14px";
alasan.style.lineHeight = "1.5";

  card.appendChild(alasan);
}
// Tombol tindakan khusus Admin
if (
  auth.currentUser.uid === ADMIN_UID &&
  type === "pending" &&
  data.status === "Menunggu Persetujuan"
) {
  const tombolArea = document.createElement("div");
  tombolArea.style.display = "flex";
  tombolArea.style.gap = "10px";
  tombolArea.style.marginTop = "16px";

  const setujuiBtn = document.createElement("button");
  setujuiBtn.textContent = "Setujui";
  setujuiBtn.style.flex = "1";
  setujuiBtn.style.padding = "12px";
  setujuiBtn.style.background = "#16a34a";
  setujuiBtn.style.color = "white";
  setujuiBtn.style.border = "none";
  setujuiBtn.style.borderRadius = "8px";

  setujuiBtn.onclick = async function() {
    if (!confirm("Setujui pengajuan ini?")) return;

    try {
      await doc.ref.update({
        status: "Disetujui"
      });

      alert("Pengajuan berhasil disetujui.");
      slide.remove();
      await updateLoanStatistics();
      await showLoanDetails("pending");
    } catch (error) {
      alert("Gagal menyetujui: " + error.message);
    }
  };

  const tolakBtn = document.createElement("button");
  tolakBtn.textContent = "Tolak";
  tolakBtn.style.flex = "1";
  tolakBtn.style.padding = "12px";
  tolakBtn.style.background = "#dc2626";
  tolakBtn.style.color = "white";
  tolakBtn.style.border = "none";
  tolakBtn.style.borderRadius = "8px";

  tolakBtn.onclick = async function() {
    const alasan = prompt("Masukkan alasan penolakan:");
    if (!alasan || !alasan.trim()) {
      alert("Alasan penolakan wajib diisi.");
      return;
    }

    try {
      await doc.ref.update({
        status: "Ditolak",
        alasanPenolakan: alasan.trim()
      });

      alert("Pengajuan berhasil ditolak.");
      slide.remove();
      await updateLoanStatistics();
      await showLoanDetails("pending");
    } catch (error) {
      alert("Gagal menolak: " + error.message);
    }
  };

  tombolArea.appendChild(setujuiBtn);
  tombolArea.appendChild(tolakBtn);
  card.appendChild(tombolArea);
}
slide.appendChild(card);
});


  document.body.appendChild(slide);
}


document.querySelectorAll(".stat-card").forEach(function(card) {
    card.addEventListener("click", async function() {
        const type = card.dataset.stat;
        try {
            await showLoanDetails(type);
        } catch (error) {
            console.error("Gagal memuat rincian:", error);
            alert("Gagal memuat rincian peminjaman: " + error.message);
        }
    });
});

// 8. MENU NAVIGATION

document.querySelectorAll(".menu-card").forEach(function(button) {

button.addEventListener("click", function() {
  

const page = button.dataset.page;  

const content = document.getElementById("contentArea");  
document.querySelector(".welcome").style.display = "none";
document.querySelector(".statistics").style.display = "none";
document.querySelector(".menu-grid").parentElement.style.display = "none";
const pages = {  

  schedule: `  
    <h3>Jadwal Peminjaman</h3>
    <div id="availabilityCalendar"></div>
    <div id="scheduleList">
    Memuat jadwal peminjaman...
</div>  
  `,  

request: `
<h3>Formulir Pengajuan Peminjaman</h3>

<form id="loanRequestForm">

<label>Nama Peminjam</label>
<input id="loanName" required placeholder="Nama lengkap">

<label>NIK</label>
<input id="loanNik" required placeholder="Nomor NIK">

<label>Bagian</label>
<input id="loanSection" required placeholder="Nama bagian">

<label>Alat atau Tempat yang Dipinjam</label>
<input id="loanItem" required placeholder="Nama alat atau tempat">

<label>Tanggal Mulai</label>
<input id="loanStart" type="date" required>

<label>Tanggal Selesai</label>
<input id="loanEnd" type="date" required>
<label>Jam Mulai</label>
<input id="loanTimeStart" type="time" required>

<label>Jam Selesai</label>
<input id="loanTimeEnd" type="time" required>

<label>Tujuan Peminjaman</label>
<textarea id="loanPurpose" required placeholder="Tuliskan tujuan peminjaman"></textarea>

<button type="submit">Kirim Pengajuan</button>

<p id="loanMessage"></p>

</form>
`,

  history: `
    <h3>Riwayat Peminjaman</h3>
    <div id="myLoanHistory">
        Memuat riwayat peminjaman...
    </div>
`,

  
admin: `
  <h3>Panel Admin</h3>
  <p>Pengelolaan akun karyawan Homologation.</p>

  <div class="admin-panel">
    <h4>Tambah Profil Karyawan</h4>

    <label>Nama Karyawan</label>
<input id="employeeName" placeholder="Nama lengkap">

<label>NIK</label>
<input id="employeeNik" placeholder="Nomor NIK">

<label>Bagian</label>
<input id="employeeSection" placeholder="Nama bagian">

<label>Password Karyawan</label>
<input id="employeePassword"
       type="password"
       placeholder="Buat password"
       minlength="6">

    <button id="saveEmployee" type="button">
      Simpan Profil Karyawan
    </button>

    <p id="employeeMessage"></p>
  </div>

  <hr>
  <h4>Daftar Akun Karyawan</h4>
  <div id="employeeList">Memuat data...</div>

<hr>

<div class="admin-panel">
    <h4>Download Laporan Peminjaman</h4>

    <label>Tanggal Awal Peminjaman</label>
    <input type="date" id="reportStartDate">

    <label>Tanggal Akhir Peminjaman</label>
    <input type="date" id="reportEndDate">

    <button id="downloadExcelBtn" type="button">
        Download Excel
    </button>

    <button id="downloadPdfBtn" type="button">
        Download PDF
    </button>

    <p id="reportMessage"></p>
</div>

<hr>

<h4>Daftar Pengajuan Peminjaman</h4>
<div id="loanRequestList">
  Memuat pengajuan...
</div>
`,


};  

if (page === "admin" && auth.currentUser.uid !== ADMIN_UID) {  
  return;  
}  

content.innerHTML = pages[page] || "<h3>Halaman tidak ditemukan</h3>";
const backButton = document.createElement("button");
backButton.textContent = "← Kembali";
backButton.style.padding = "10px 18px";
backButton.style.marginBottom = "15px";
backButton.onclick = function() {
    content.innerHTML = "";

    document.querySelector(".welcome").style.display = "";
    document.querySelector(".statistics").style.display = "";
    document.querySelector(".menu-grid").parentElement.style.display = "";
};

content.prepend(backButton); 
  if (page === "schedule") {
    loadSchedule();
    renderAvailabilityCalendar();
  }
  if (page === "history") {
    loadMyLoanHistory();
  }
if (page === "admin") {
  const saveBtn = document.getElementById("saveEmployee");
  const message = document.getElementById("employeeMessage");
  const employeeList = document.getElementById("employeeList");

  
async function loadEmployees() {
    const snapshot = await db.collection("users").get();
    employeeList.innerHTML = "";

    let jumlahKaryawan = 0;

    if (snapshot.empty) {
        employeeList.textContent = "Belum ada akun karyawan.";
        return;
    }

    for (const doc of snapshot.docs) {
        if (doc.id === ADMIN_UID) continue;

        const data = doc.data();

        const item = document.createElement("div");
        item.style.padding = "10px";
        item.style.marginBottom = "8px";
        item.style.border = "1px solid #ddd";
        item.style.borderRadius = "8px";

        const detail = document.createElement("p");

        detail.textContent =
            (data.nama || "-") +
            " | NIK: " + (data.nik || "-") +
            " | " + (data.bagian || "-");

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Hapus Akun";
        deleteBtn.style.background = "#b42318";
        deleteBtn.style.color = "white";
        deleteBtn.style.marginTop = "5px";

        deleteBtn.addEventListener("click", async function() {
            const yakin = await showDeleteConfirmation(
    data.nama || "-",
    data.nik || "-"
);

if (!yakin) return;

            try {
                deleteBtn.disabled = true;
                deleteBtn.textContent = "Menghapus...";

                // Cari seluruh riwayat milik karyawan.
                const loans = await db.collection("loanRequests")
                    .where("uid", "==", doc.id)
                    .get();

                // Hapus riwayat secara bertahap.
                const docs = loans.docs;

                for (let i = 0; i < docs.length; i += 450) {
                    const batch = db.batch();
                    const bagianDocs = docs.slice(i, i + 450);

                    bagianDocs.forEach(function(loanDoc) {
                        batch.delete(loanDoc.ref);
                    });

                    await batch.commit();
                }

                // Hapus profil karyawan.
                await db.collection("users").doc(doc.id).delete();

                alert(
                    "Data karyawan berhasil dihapus.\n" +
                    "Profil dan riwayat peminjaman sudah dibersihkan."
                );

                await loadEmployees();
                await updateLoanStatistics();

            } catch (error) {
                console.error("Gagal menghapus karyawan:", error);

                alert(
                    "Gagal menghapus data karyawan: " +
                    error.message
                );

                await loadEmployees();
            }
        });

        item.appendChild(detail);
        item.appendChild(deleteBtn);
        employeeList.appendChild(item);

        jumlahKaryawan++;
    }

    if (jumlahKaryawan === 0) {
        employeeList.textContent = "Belum ada akun karyawan.";
    }
}

async function loadLoanRequests() {
    const loanRequestList = document.getElementById("loanRequestList");

    const snapshot = await db.collection("loanRequests")
        .orderBy("createdAt", "desc")
        .get();

    loanRequestList.innerHTML = "";

    if (snapshot.empty) {
        loanRequestList.textContent = "Belum ada pengajuan peminjaman.";
        return;
    }

    loanDocs.forEach(function(doc) {
  nomor++;
        const data = doc.data();

        const card = document.createElement("div");
        card.style.padding = "12px";
        card.style.marginBottom = "12px";
        card.style.border = "1px solid #ddd";
        card.style.borderRadius = "10px";

        const detail = document.createElement("p");

        detail.textContent =
            "Nama: " + (data.nama || "-") +
            " | NIK: " + (data.nik || "-") +
            " | Bagian: " + (data.bagian || "-") +
            " | Alat/Tempat: " + (data.item || "-") +
            " | Tanggal Mulai: " + (data.tanggalMulai || "-") +
" | Tanggal Selesai: " + (data.tanggalSelesai || "-") +
" | Jam Mulai: " + (data.jamMulai || "-") +
" | Jam Selesai: " + (data.jamSelesai || "-") +
" | Tujuan: " + (data.tujuan || "-") +
            " | Status: " + (data.status || "-");

        card.appendChild(detail);



if (data.status === "Menunggu Persetujuan") {
    const approveBtn = document.createElement("button");
    approveBtn.textContent = "Setujui";
    approveBtn.style.marginRight = "8px";

    approveBtn.addEventListener("click", async function() {
        if (!confirm("Setujui pengajuan ini?")) return;

        try {
          const konflikSnap = await db.collection("loanRequests")
    .where("status", "==", "Disetujui")
    .get();

const bentrok = konflikSnap.docs.some(function(p) {
    if (p.id === doc.id) return false;

    const booking = p.data();

    const alatSama =
        (booking.item || "").trim().toLowerCase() ===
        (data.item || "").trim().toLowerCase();

    const tanggalBentrok =
        booking.tanggalMulai <= data.tanggalSelesai &&
        booking.tanggalSelesai >= data.tanggalMulai;

    const jamLengkap =
        booking.jamMulai &&
        booking.jamSelesai &&
        data.jamMulai &&
        data.jamSelesai;

    const jamBentrok = !jamLengkap ||
        (
            booking.jamMulai < data.jamSelesai &&
            booking.jamSelesai > data.jamMulai
        );

    return alatSama && tanggalBentrok && jamBentrok;
});

if (bentrok) {
    alert("Jadwal peminjaman berbenturan dengan pengajuan yang sudah disetujui.");
    return;
}
            await doc.ref.update({
    status: "Disetujui"
});


            alert("Pengajuan berhasil disetujui.");
            await loadLoanRequests();
        } catch (error) {
            alert("Gagal menyetujui: " + error.message);
        }
    });

    const rejectBtn = document.createElement("button");
    rejectBtn.textContent = "Tolak";

    
rejectBtn.addEventListener("click", async function() {
    if (!confirm("Tolak pengajuan ini?")) return;

    const alasan = prompt("Masukkan alasan penolakan:");

    if (alasan === null) return;

    if (!alasan.trim()) {
        alert("Alasan penolakan wajib diisi.");
        return;
    }

    try {
        await doc.ref.update({
            status: "Ditolak",
            alasanPenolakan: alasan.trim()
        });

        alert("Pengajuan berhasil ditolak.");
        await loadLoanRequests();

    } catch (error) {
        alert("Gagal menolak: " + error.message);
    }
});


    card.appendChild(approveBtn);
    card.appendChild(rejectBtn);
}


loanRequestList.appendChild(card);
    });
}

loadLoanRequests().catch(function(error) {
    console.error("Gagal memuat pengajuan:", error);
    document.getElementById("loanRequestList").textContent =
        "Gagal memuat pengajuan: " + error.message;
});
  
saveBtn.addEventListener("click", async function() {
    const nama = document.getElementById("employeeName").value.trim();
    const nik = document.getElementById("employeeNik").value.trim();
    const bagian = document.getElementById("employeeSection").value.trim();
    const password = document.getElementById("employeePassword").value;

    if (!nama || !nik || !bagian || !password) {
        message.textContent = "Semua data wajib diisi.";
        return;
    }

    if (password.length < 6) {
        message.textContent = "Password minimal 6 karakter.";
        return;
    }

    const email = "nik" + nik +
        "@homologation-loan-29527.firebaseapp.com";

    try {
        message.textContent = "Memeriksa NIK...";

        const existing = await db.collection("users")
            .where("nik", "==", nik)
            .limit(1)
            .get();

        if (!existing.empty) {
            message.textContent = "NIK sudah terdaftar.";
            return;
        }

        message.textContent = "Membuat akun karyawan...";

        const credential =
            await employeeAuth.createUserWithEmailAndPassword(
                email,
                password
            );

        const newUid = credential.user.uid;

        await db.collection("users").doc(newUid).set({
            nama: nama,
            nik: nik,
            bagian: bagian,
            email: email,
            role: "employee",
            aktif: true,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        await employeeAuth.signOut();

        message.textContent =
            "Akun karyawan berhasil dibuat. NIK: " + nik;

        document.getElementById("employeeName").value = "";
        document.getElementById("employeeNik").value = "";
        document.getElementById("employeeSection").value = "";
        document.getElementById("employeePassword").value = "";

        await loadEmployees();

    } catch (error) {
        console.error(error);

        if (employeeAuth.currentUser) {
            try {
                await employeeAuth.currentUser.delete();
            } catch (cleanupError) {
                console.error("Pembersihan akun gagal:", cleanupError);
            }
        }

        message.textContent =
            "Gagal membuat akun: " + error.message;
    }
});


// =====================================
// LAPORAN PEMINJAMAN EXCEL DAN PDF
// =====================================

async function ambilDataLaporan() {
    const tanggalAwal = document.getElementById("reportStartDate").value;
    const tanggalAkhir = document.getElementById("reportEndDate").value;
    const pesan = document.getElementById("reportMessage");

    if (!tanggalAwal || !tanggalAkhir) {
        alert("Silakan pilih tanggal awal dan tanggal akhir.");
        return null;
    }

    if (tanggalAwal > tanggalAkhir) {
        alert("Tanggal awal tidak boleh melebihi tanggal akhir.");
        return null;
    }

    pesan.textContent = "Sedang mengambil data peminjaman...";

    try {
        const snapshot = await db.collection("loanRequests").get();

        const hasil = snapshot.docs
            .map(function(doc) {
                return doc.data();
            })
            .filter(function(data) {
                const mulai = data.tanggalMulai || "";
                const selesai = data.tanggalSelesai || "";

                // Ambil peminjaman yang tanggalnya bersinggungan
                // dengan rentang laporan yang dipilih.
                return mulai && selesai &&
                    mulai <= tanggalAkhir &&
                    selesai >= tanggalAwal;
            });

        if (hasil.length === 0) {
            pesan.textContent = "Tidak ada data pada rentang tanggal tersebut.";
            alert("Tidak ada data peminjaman pada rentang tanggal tersebut.");
            return null;
        }

        pesan.textContent = hasil.length + " data ditemukan.";
        return hasil;

    } catch (error) {
        console.error("Gagal mengambil laporan:", error);
        pesan.textContent = "Gagal mengambil data: " + error.message;
        return null;
    }
}


// DOWNLOAD EXCEL
document.getElementById("downloadExcelBtn")
    .addEventListener("click", async function() {

    const data = await ambilDataLaporan();
    if (!data) return;

    const baris = data.map(function(d) {
        return {
            "Nama": d.nama || "-",
            "NIK": d.nik || "-",
            "Bagian": d.bagian || "-",
            "Alat / Tempat": d.namaAlat || d.alat || d.item || d.barang || "-",
            "Tanggal Mulai": d.tanggalMulai || "-",
            "Tanggal Selesai": d.tanggalSelesai || "-",
            "Jam Mulai": d.jamMulai || "-",
            "Jam Selesai": d.jamSelesai || "-",
            "Tujuan": d.tujuan || "-",
            "Status": d.status || "-",
            "Alasan Penolakan": d.alasanPenolakan || "-",
            "Waktu Selesai Aktual": d.waktuSelesaiAktual &&
                d.waktuSelesaiAktual.toDate
                ? d.waktuSelesaiAktual.toDate().toLocaleString("id-ID")
                : "-"
        };
    });

    const worksheet = XLSX.utils.json_to_sheet(baris);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Riwayat Peminjaman");

    XLSX.writeFile(workbook, "Laporan_Peminjaman.xlsx");
});


// DOWNLOAD PDF
document.getElementById("downloadPdfBtn")
    .addEventListener("click", async function() {

    const data = await ambilDataLaporan();
    if (!data) return;

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("landscape", "mm", "a4");

    pdf.setFontSize(15);
    pdf.text("LAPORAN PEMINJAMAN HOMOLOGATION", 14, 15);

    pdf.setFontSize(9);
    pdf.text(
        "Periode peminjaman: " +
        document.getElementById("reportStartDate").value +
        " sampai " +
        document.getElementById("reportEndDate").value,
        14,
        22
    );

    const baris = data.map(function(d) {
        const waktuSelesai = d.waktuSelesaiAktual &&
            d.waktuSelesaiAktual.toDate
            ? d.waktuSelesaiAktual.toDate().toLocaleString("id-ID")
            : "-";

        return [
            d.nama || "-",
            d.nik || "-",
            d.bagian || "-",
            d.namaAlat || d.alat || d.item || d.barang || "-",
            d.tanggalMulai || "-",
            d.tanggalSelesai || "-",
            (d.jamMulai || "-") + " - " + (d.jamSelesai || "-"),
            d.tujuan || "-",
            d.status || "-",
            d.alasanPenolakan || "-",
            waktuSelesai
        ];
    });

    pdf.autoTable({
        startY: 28,
        head: [[
            "Nama", "NIK", "Bagian", "Alat/Tempat",
            "Tgl Mulai", "Tgl Selesai", "Jam",
            "Tujuan", "Status", "Alasan Ditolak", "Waktu Selesai"
        ]],
        body: baris,
        styles: {
            fontSize: 6,
            cellPadding: 2,
            overflow: "linebreak"
        },
        theme: "grid"
    });

    pdf.save("Laporan_Peminjaman.pdf");
});

  loadEmployees().catch(function(error) {
    employeeList.textContent = "Gagal memuat data: " + error.message;
  });
}

});

});

console.log("Homologation Loan System siap dijalankan.");


// =====================================
// 9. SIMPAN PENGAJUAN PEMINJAMAN
// =====================================

document.addEventListener("submit", async function(event) {
  if (event.target.id !== "loanRequestForm") return;

  event.preventDefault();

  const form = event.target;
  const user = auth.currentUser;
  const message = document.getElementById("loanMessage");

  if (!user) {
    message.textContent = "Silakan login terlebih dahulu.";
    return;
  }

  const nama = document.getElementById("loanName").value.trim();
  const nik = document.getElementById("loanNik").value.trim();
  const bagian = document.getElementById("loanSection").value.trim();
  const item = document.getElementById("loanItem").value.trim();
  const mulai = document.getElementById("loanStart").value;
  const selesai = document.getElementById("loanEnd").value;
  const jamMulai = document.getElementById("loanTimeStart").value;
const jamSelesai = document.getElementById("loanTimeEnd").value;
  const tujuan = document.getElementById("loanPurpose").value.trim();

  if (!nama || !nik || !bagian || !item ||
    !mulai || !selesai || !jamMulai || !jamSelesai || !tujuan) {
    message.textContent = "Semua kolom wajib diisi.";
    return;
  }

  if (selesai < mulai) {
    message.textContent =
      "Tanggal selesai tidak boleh sebelum tanggal mulai.";
    return;
  }
  if (mulai === selesai && jamSelesai <= jamMulai) {
    message.textContent =
        "Jam selesai harus lebih akhir dari jam mulai.";
    return;
  }

  const tombol = form.querySelector('button[type="submit"]');
  tombol.disabled = true;
  message.textContent = "Menyimpan pengajuan...";

  try {
    const profilSnap = await db.collection("users")
      .doc(user.uid).get();

    if (!profilSnap.exists) {
      throw new Error("Profil karyawan tidak ditemukan.");
    }

    const profil = profilSnap.data();

    if (profil.aktif !== true ||
        profil.nik !== nik ||
        profil.nama !== nama ||
        profil.bagian !== bagian) {
      throw new Error("Data karyawan tidak sesuai profil.");
    }

    await db.collection("loanRequests").add({
      uid: user.uid,
      nama: profil.nama,
      nik: profil.nik,
      bagian: profil.bagian,
      item: item,
      tanggalMulai: mulai,
      tanggalSelesai: selesai,
      jamMulai: jamMulai,
jamSelesai: jamSelesai,
      tujuan: tujuan,
      status: "Menunggu Persetujuan",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    message.textContent =
      "Pengajuan berhasil dikirim dan menunggu persetujuan Admin.";

    form.reset();

  } catch (error) {
    console.error("Gagal mengirim pengajuan:", error);
    message.textContent = "Gagal mengirim: " + error.message;
  } finally {
    tombol.disabled = false;
  }
});
