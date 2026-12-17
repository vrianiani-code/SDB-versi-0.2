// ==========================================
// FILE JAVASCRIPT UTAMA (script.js) - FULL LENGKAP
// ==========================================

let selectedTime = null;

document.addEventListener("DOMContentLoaded", () => {
  initLogin();
  initLogout();
  initMobileMenu();

  if (document.getElementById("booking-form")) {
    initDashboard();
    initClock();
  }

  if (document.getElementById("dynamic-history-table") || document.getElementById("completed-history-table")) {
    initHistory();
  }
});

// ==========================================
// LOGIN
// ==========================================
function initLogin() {
  const loginForm = document.getElementById("login-form");
  if (!loginForm) return;

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const errorMsg = document.getElementById("login-error");

    const VALID_USER = "admin";
    const VALID_PASS = "maybank123";

    if (username === VALID_USER && password === VALID_PASS) {
      localStorage.setItem("isLoggedIn", "true");
      window.location.href = "dashboard.html";
    } else {
      errorMsg.classList.remove("hidden");
    }
  });
}

// ==========================================
// LOGOUT
// ==========================================
function initLogout() {
  const logoutBtn = document.getElementById("logout-btn");
  const logoutMobile = document.getElementById("logout-mobile");

  function doLogout() {
    localStorage.removeItem("isLoggedIn");
    window.location.href = "login.html";
  }

  if (logoutBtn) logoutBtn.addEventListener("click", doLogout);
  if (logoutMobile) logoutMobile.addEventListener("click", doLogout);
}

// ==========================================
// HAMBURGER MENU
// ==========================================
function initMobileMenu() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const dropdown = document.getElementById("mobile-dropdown");

  if (menuBtn && dropdown) {
    menuBtn.addEventListener("click", () => {
      dropdown.classList.toggle("hidden");
      const icon = menuBtn.querySelector(".material-symbols-outlined");
      if (icon) {
        icon.textContent = dropdown.classList.contains("hidden") ? "menu" : "close";
      }
    });
  }
}

// ==========================================
// JAM DIGITAL
// ==========================================
function initClock() {
  const timeElement = document.getElementById("current-time");
  if (!timeElement) return;

  setInterval(() => {
    const now = new Date();
    const jam = now.getHours().toString().padStart(2, "0");
    const menit = now.getMinutes().toString().padStart(2, "0");
    const detik = now.getSeconds().toString().padStart(2, "0");
    timeElement.textContent = `${jam} : ${menit} : ${detik} WIB`;
  }, 1000);
}

// ==========================================
// DASHBOARD & BOOKING
// ==========================================
function initDashboard() {
  const form = document.getElementById("booking-form");
  const buttons = document.querySelectorAll("[data-time]");
  const selectedTimeText = document.getElementById("selected-time");
  const confirmBtn = document.getElementById("confirm-booking");
  const cancelBtn = document.getElementById("cancel-booking");
  const slotCountText = document.getElementById("slot-count");
  const currentDateText = document.getElementById("current-date");
  const selectedDateText = document.getElementById("selected-date");
  const namaInput = document.getElementById("nama");
  const teleponInput = document.getElementById("telepon");
  const successModal = document.getElementById("success-modal");
  const modalTrackingId = document.getElementById("modal-tracking-id");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  const typeRadios = document.querySelectorAll('input[name="booking-type"]');
  const preDateSection = document.getElementById("pre-date-section");
  const samedayNoteSection = document.getElementById("sameday-note-section");
  const preDateInput = document.getElementById("pre-date");

  let bookedSlots = JSON.parse(localStorage.getItem("runtimeBookedSlots")) || [];
  let bookingHistory = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];

  const hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const bulanSingkat = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
  const today = new Date();
  const formattedFullDate = `${hari[today.getDay()]}, ${today.getDate()} ${bulan[today.getMonth()]} ${today.getFullYear()}`;
  const formattedShortDate = `${today.getDate()} ${bulanSingkat[today.getMonth()]} ${today.getFullYear()}`;

  if (currentDateText) currentDateText.textContent = formattedFullDate;
  if (selectedDateText) selectedDateText.textContent = formattedShortDate;

  if (preDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    preDateInput.min = tomorrow.toISOString().split('T')[0];
  }

  if (preDateInput && selectedDateText) {
    preDateInput.addEventListener('change', () => {
      const val = preDateInput.value;
      if (!val) return;
      const [thn, bln, tgl] = val.split('-');
      selectedDateText.textContent = `${parseInt(tgl)} ${bulanSingkat[parseInt(bln)-1]} ${thn}`;
    });
  }

  typeRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      preDateSection.classList.add('hidden');
      samedayNoteSection.classList.add('hidden');

      if (radio.value === 'pre') preDateSection.classList.remove('hidden');
      else if (radio.value === 'sameday') samedayNoteSection.classList.remove('hidden');
      else if (selectedDateText) selectedDateText.textContent = formattedShortDate;
    });
  });

  function refreshSlots() {
    buttons.forEach((btn) => {
      const btnTime = btn.getAttribute("data-time");
      const statusTextElement = btn.querySelector(".slot-status");

      if (bookedSlots.includes(btnTime)) {
        btn.className = "group relative overflow-hidden bg-neutral-200/70 p-6 rounded-xl text-left cursor-not-allowed border border-neutral-300 opacity-60 pointer-events-none";
        btn.disabled = true;
        if (statusTextElement) {
          statusTextElement.textContent = "Penuh";
          statusTextElement.className = "slot-status text-xs mt-1 font-bold text-red-600";
        }
      } else {
        btn.className = "group relative overflow-hidden bg-surface-container-lowest p-6 rounded-xl text-left transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1 hover:bg-primary-container active:scale-95 shadow-sm border border-outline-variant/10";
        btn.disabled = false;
        if (statusTextElement) {
          statusTextElement.textContent = "Tersedia";
          statusTextElement.className = "slot-status text-xs mt-1 font-medium text-emerald-600";
        }
      }
    });
  }
  refreshSlots();

  function updateSlotCount() {
    if (slotCountText) {
      const available = Array.from(buttons).filter(b => !b.disabled).length;
      slotCountText.textContent = available + " Slot Tersedia";
    }
  }
  updateSlotCount();

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      selectedTime = btn.getAttribute("data-time");
      if (selectedTimeText) selectedTimeText.textContent = selectedTime;
      buttons.forEach(b => !b.disabled && b.classList.remove("bg-primary-container", "ring-2", "ring-primary"));
      btn.classList.add("bg-primary-container", "ring-2", "ring-primary");
    });
  });

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      if (!selectedTime) { alert("Pilih waktu dulu!"); return; }
      if (!namaInput.value.trim() || !teleponInput.value.trim()) { alert("Lengkapi data dulu!"); return; }

      const teleponValue = teleponInput.value.trim();
      if (!/^[0-9]+$/.test(teleponValue)) { alert("Nomor telepon harus berupa angka"); return; }
      if (teleponValue.length < 10 || teleponValue.length > 13) { alert("Nomor telepon 10-13 digit!"); return; }
      if (!/^08[1-9][0-9]{7,10}$/.test(teleponValue)) { alert("Format salah, gunakan 08xxx..."); return; }

      const selectedType = document.querySelector('input[name="booking-type"]:checked')?.value || 'normal';
      let tanggalTampilan = formattedShortDate;
      let endTime;

      if (selectedType === 'pre') {
        const tglTarget = preDateInput?.value;
        if (!tglTarget) { alert('Pilih tanggal dulu!'); return; }
        const [thn, bln, tgl] = tglTarget.split('-');
        tanggalTampilan = `${parseInt(tgl)} ${bulanSingkat[parseInt(bln)-1]} ${thn}`;
        const targetDate = new Date(tglTarget + 'T' + selectedTime);
        endTime = targetDate.getTime() + 30 * 60 * 1000;
      } else if (selectedType === 'sameday') {
        const jamPilih = parseInt(selectedTime.split(':')[0]);
        if (jamPilih - new Date().getHours() < 2) { alert('Minimal 2 jam dari sekarang!'); return; }
        endTime = Date.now() + 30 * 60 * 1000;
      } else {
        endTime = Date.now() + 5 * 60 * 1000;
      }

      if (!bookedSlots.includes(selectedTime)) {
        bookedSlots.push(selectedTime);
        localStorage.setItem("runtimeBookedSlots", JSON.stringify(bookedSlots));
      }

      const trackingId = "A-" + Math.floor(100 + Math.random() * 900);
      const statusText = selectedType === 'pre' ? 'Pre-Booking Terdaftar' :
                         selectedType === 'sameday' ? 'Appointment Khusus' : 'Antrian Berhasil';

      const dataBaru = {
        id: trackingId,
        nama: namaInput.value.trim(),
        telepon: teleponValue,
        tanggal: tanggalTampilan,
        waktu: selectedTime,
        endTime: endTime,
        status: statusText
      };

      bookingHistory.unshift(dataBaru);
      localStorage.setItem("runtimeActiveBookings", JSON.stringify(bookingHistory));

      if (successModal && modalTrackingId) {
        modalTrackingId.textContent = "#" + trackingId;
        successModal.classList.remove("hidden");
      } else {
        alert("Berhasil! ID: #" + trackingId);
        window.location.href = "history.html";
      }
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", () => window.location.href = "history.html");
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      selectedTime = null;
      if (selectedTimeText) selectedTimeText.textContent = "-";
      if (selectedDateText) selectedDateText.textContent = formattedShortDate;
      form.reset();
      buttons.forEach(b => !b.disabled && b.classList.remove("bg-primary-container", "ring-2", "ring-primary"));
      preDateSection.classList.add('hidden');
      samedayNoteSection.classList.add('hidden');
      document.querySelector('input[name="booking-type"][value="normal"]').checked = true;
    });
  }
}

// ==========================================
// DATA PENYIMPANAN TAMBAHAN
// ==========================================
let preBookingData = JSON.parse(localStorage.getItem('preBookingList')) || [];
let canceledData = JSON.parse(localStorage.getItem('canceledList')) || [];
let rescheduleData = JSON.parse(localStorage.getItem('rescheduleList')) || [];

function saveAllData() {
  localStorage.setItem('preBookingList', JSON.stringify(preBookingData));
  localStorage.setItem('canceledList', JSON.stringify(canceledData));
  localStorage.setItem('rescheduleList', JSON.stringify(rescheduleData));
}

// ==========================================
// HALAMAN HISTORY
// ==========================================
function initHistory() {
  const activeTableBody = document.getElementById("dynamic-history-table");
  const completedTableBody = document.getElementById("completed-history-table");
  const statActive = document.getElementById("stat-active-count");
  const statCompleted = document.getElementById("stat-completed-count");
  const statTotal = document.getElementById("stat-total-count");

  function renderTables() {
    const allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
    const now = Date.now();

    const activeList = allBookings.filter(item => now < item.endTime);
    const completedList = allBookings.filter(item => now >= item.endTime);

    if (statActive) statActive.textContent = activeList.length;
    if (statCompleted) statCompleted.textContent = completedList.length + 1;
    if (statTotal) statTotal.textContent = activeList.length + completedList.length + 1;

    // TABEL AKTIF
    if (!activeTableBody) return;
    if (activeList.length === 0) {
      activeTableBody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-neutral-400 bg-white/50 italic">Belum ada data antrian terbaru saat ini.</td></tr>`;
    } else {
      let activeHtml = "";
      activeList.forEach(item => {
        const sisa = Math.max(0, Math.ceil((item.endTime - now) / 1000));
        const m = Math.floor(sisa / 60);
        const d = sisa % 60;
        const countdownText = `${m}:${d<10?'0':''}${d}`;

        activeHtml += `
          <tr class="hover:bg-yellow-50/20 transition bg-white/80 text-center">
            <td class="p-4 font-bold text-yellow-700">#${item.id}</td>
            <td class="p-4 font-semibold text-on-surface">${item.nama}</td>
            <td class="p-4 text-neutral-600 font-mono">${item.telepon}</td>
            <td class="p-4">
              <div class="font-medium text-on-surface">${item.tanggal}</div>
              <div class="text-xs text-neutral-400">${item.waktu} WIB</div>
            </td>
            <td class="p-4 flex flex-col items-center justify-center gap-2">
              <span class="bg-yellow-100 text-yellow-800 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider w-max">${item.status}</span>
              <span class="text-xs text-red-500 font-mono font-bold animate-pulse">⏱️ Selesai dalam ${countdownText}</span>
              <div class="flex gap-1 mt-1">
                <button class="cancel-btn text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600" data-id="${item.id}">Batalkan</button>
                <button class="reschedule-btn text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600" data-id="${item.id}">Ubah Jadwal</button>
                <button class="rebook-btn text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600" data-id="${item.id}">Re-Book</button>
              </div>
            </td>
          </tr>`;
      });
      activeTableBody.innerHTML = activeHtml;
    }

    // TABEL SELESAI
        if (completedTableBody) {
      let completedHtml = `
        <tr class="hover:bg-neutral-50/50 transition opacity-75 bg-white/60 text-center">
          <td class="p-4 font-bold text-neutral-400">#A-882</td>
          <td class="p-4 font-medium text-neutral-500">Budi Santoso</td>
          <td class="p-4 text-neutral-400 font-mono">081234567890</td>
          <td class="p-4">
            <div class="font-medium text-neutral-500">12 Des 2026</div>
            <div class="text-xs text-neutral-400">09:00 WIB</div>
          </td>
          <td class="p-4">
            <span class="bg-green-100 text-green-700 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider">Selesai</span>
          </td>
        </tr>`;

      completedList.forEach(item => {
        completedHtml += `
          <tr class="hover:bg-neutral-50/50 transition opacity-75 bg-white/60 text-center">
            <td class="p-4 font-bold text-neutral-400">#${item.id}</td>
            <td class="p-4 font-medium text-neutral-500">${item.nama}</td>
            <td class="p-4 text-neutral-400 font-mono">${item.telepon}</td>
            <td class="p-4">
              <div class="font-medium text-neutral-500">${item.tanggal}</div>
              <div class="text-xs text-neutral-400">${item.waktu} WIB</div>
            </td>
            <td class="p-4">
              <span class="bg-green-100 text-green-700 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider">Selesai</span>
            </td>
          </tr>`;
      });

      completedTableBody.innerHTML = completedHtml;
    }

    // TOMBOL BATALKAN
    document.querySelectorAll(".cancel-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        if (!confirm("Yakin mau batalkan antrian ini?")) return;

        let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
        const itemIndex = allBookings.findIndex(b => b.id === id);

        if (itemIndex !== -1) {
          const item = allBookings[itemIndex];
          canceledData.push({
            ...item,
            canceledAt: new Date().toISOString()
          });
          saveAllData();

          allBookings.splice(itemIndex, 1);
          localStorage.setItem("runtimeActiveBookings", JSON.stringify(allBookings));

          alert("Antrian berhasil dibatalkan!");
          renderTables();
        }
      });
    });

    // TOMBOL UBAH JADWAL
    document.querySelectorAll(".reschedule-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const newTime = prompt("Masukkan jam baru (contoh: 14:00):");
        if (!newTime) return;

        if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(newTime)) {
          alert("Format jam salah! Contoh: 14:00");
          return;
        }

        let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
        const itemIndex = allBookings.findIndex(b => b.id === id);

        if (itemIndex !== -1) {
          const item = allBookings[itemIndex];
          rescheduleData.push({
            ...item,
            oldTime: item.waktu,
            newTime: newTime,
            rescheduleAt: new Date().toISOString()
          });
          saveAllData();

          allBookings[itemIndex].waktu = newTime;
          const targetDate = new Date();
          const [jam, menit] = newTime.split(":");
          targetDate.setHours(parseInt(jam), parseInt(menit), 0, 0);
          allBookings[itemIndex].endTime = targetDate.getTime() + 30 * 60 * 1000;

          localStorage.setItem("runtimeActiveBookings", JSON.stringify(allBookings));
          alert("Jadwal berhasil diubah!");
          renderTables();
        }
      });
    });

    // TOMBOL RE-BOOK
    document.querySelectorAll(".rebook-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
        const item = allBookings.find(b => b.id === id);

        if (item) {
          localStorage.setItem("nama", item.nama);
          localStorage.setItem("telepon", item.telepon);
          window.location.href = "dashboard.html";
        }
      });
    });
  }

  renderTables();
}

// ==========================================
// CEK LOGIN DI HALAMAN
// ==========================================
function checkLogin() {
  if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
  }
}

checkLogin();
