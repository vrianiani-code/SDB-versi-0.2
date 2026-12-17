// ==========================================
// FILE JAVASCRIPT UTAMA (script.js)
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

  if (
    document.getElementById("dynamic-history-table") ||
    document.getElementById("completed-history-table")
  ) {
    initHistory();
  }

  if (document.getElementById("action-modal")) {
    initActionModal();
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
        icon.textContent = dropdown.classList.contains("hidden")
          ? "menu"
          : "close";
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

  const typeRadios = document.querySelectorAll(
    'input[name="booking-type"]'
  );
  const preDateSection = document.getElementById("pre-date-section");
  const samedayNoteSection = document.getElementById("sameday-note-section");
  const preDateInput = document.getElementById("pre-date");

  let bookedSlots =
    JSON.parse(localStorage.getItem("runtimeBookedSlots")) || [];
  let bookingHistory =
    JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];

  const hari = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  const bulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  const bulanSingkat = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Ags",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  const today = new Date();
  const formattedFullDate = `${
    hari[today.getDay()]
  }, ${today.getDate()} ${bulan[today.getMonth()]} ${today.getFullYear()}`;
  const formattedShortDate = `${today.getDate()} ${
    bulanSingkat[today.getMonth()]
  } ${today.getFullYear()}`;

  if (currentDateText) currentDateText.textContent = formattedFullDate;
  if (selectedDateText) selectedDateText.textContent = formattedShortDate;

  if (preDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    preDateInput.min = tomorrow.toISOString().split("T")[0];
  }

  if (preDateInput && selectedDateText) {
    preDateInput.addEventListener("change", () => {
      const val = preDateInput.value;
      if (!val) return;
      const [thn, bln, tgl] = val.split("-");
      selectedDateText.textContent = `${parseInt(tgl)} ${
        bulanSingkat[parseInt(bln) - 1]
      } ${thn}`;
    });
  }

  typeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      preDateSection.classList.add("hidden");
      samedayNoteSection.classList.add("hidden");

      if (radio.value === "pre") {
        preDateSection.classList.remove("hidden");
      } else if (radio.value === "sameday") {
        samedayNoteSection.classList.remove("hidden");
      } else if (selectedDateText) {
        selectedDateText.textContent = formattedShortDate;
      }
    });
  });

  function refreshSlots() {
    buttons.forEach((btn) => {
      const btnTime = btn.getAttribute("data-time");
      const statusTextElement = btn.querySelector(".slot-status");

      if (bookedSlots.includes(btnTime)) {
        btn.className =
          "group relative overflow-hidden bg-neutral-200/70 p-4 rounded-xl text-left cursor-not-allowed border border-neutral-300 opacity-60 pointer-events-none";
        btn.disabled = true;

        if (statusTextElement) {
          statusTextElement.textContent = "Penuh";
          statusTextElement.className =
            "slot-status text-xs mt-1 font-bold text-red-600";
        }
      } else {
        btn.className =
          "group relative overflow-hidden bg-white p-4 rounded-xl border border-neutral-200 text-left transition hover:bg-primary-container";
        btn.disabled = false;

        if (statusTextElement) {
          statusTextElement.textContent = "Tersedia";
          statusTextElement.className =
            "slot-status text-xs mt-1 font-medium text-emerald-600";
        }
      }
    });
  }

  refreshSlots();

  function updateSlotCount() {
    if (slotCountText) {
      const available = Array.from(buttons).filter(
        (b) => !b.disabled
      ).length;
      slotCountText.textContent = available + " Slot Tersedia";
    }
  }

  updateSlotCount();

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;

      selectedTime = btn.getAttribute("data-time");
      if (selectedTimeText) selectedTimeText.textContent = selectedTime;

      buttons.forEach((b) => {
        if (!b.disabled) {
          b.classList.remove(
            "bg-primary-container",
            "ring-2",
            "ring-primary"
          );
        }
      });

      btn.classList.add("bg-primary-container", "ring-2", "ring-primary");
    });
  });

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      if (!selectedTime) {
        alert("Pilih waktu terlebih dahulu!");
        return;
      }

      if (!namaInput.value.trim() || !teleponInput.value.trim()) {
        alert("Lengkapi data terlebih dahulu!");
        return;
      }

      const teleponValue = teleponInput.value.trim();

      if (!/^[0-9]+$/.test(teleponValue)) {
        alert("Nomor telepon harus berupa angka");
        return;
      }

      if (teleponValue.length < 10 || teleponValue.length > 13) {
        alert("Nomor telepon harus 10-13 digit!");
        return;
      }

      if (!/^08[1-9][0-9]{7,10}$/.test(teleponValue)) {
        alert("Format nomor telepon salah, gunakan 08xxx...");
        return;
      }

      const selectedType =
        document.querySelector('input[name="booking-type"]:checked')
          ?.value || "normal";

      let tanggalTampilan = formattedShortDate;
      let endTime;

      if (selectedType === "pre") {
        const tglTarget = preDateInput?.value;
        if (!tglTarget) {
          alert("Pilih tanggal terlebih dahulu!");
          return;
        }

        const [thn, bln, tgl] = tglTarget.split("-");
        tanggalTampilan = `${parseInt(tgl)} ${
          bulanSingkat[parseInt(bln) - 1]
        } ${thn}`;

        const targetDate = new Date(tglTarget + "T" + selectedTime);
        endTime = targetDate.getTime() + 30 * 60 * 1000;
      } else if (selectedType === "sameday") {
        const jamPilih = parseInt(selectedTime.split(":")[0]);
        if (jamPilih - new Date().getHours() < 2) {
          alert("Waktu harus minimal 2 jam dari sekarang!");
          return;
        }
        endTime = Date.now() + 30 * 60 * 1000;
      } else {
        endTime = Date.now() + 5 * 60 * 1000;
      }

      if (!bookedSlots.includes(selectedTime)) {
        bookedSlots.push(selectedTime);
        localStorage.setItem(
          "runtimeBookedSlots",
          JSON.stringify(bookedSlots)
        );
      }

      const trackingId = "A-" + Math.floor(100 + Math.random() * 900);

      const statusText =
        selectedType === "pre"
          ? "Pre-Booking Terdaftar"
          : selectedType === "sameday"
          ? "Appointment Khusus"
          : "Antrian Berhasil";

      const dataBaru = {
        id: trackingId,
        nama: namaInput.value.trim(),
        telepon: teleponValue,
        tanggal: tanggalTampilan,
        waktu: selectedTime,
        endTime: endTime,
        status: statusText,
      };

      bookingHistory.unshift(dataBaru);
      localStorage.setItem(
        "runtimeActiveBookings",
        JSON.stringify(bookingHistory)
      );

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
    modalCloseBtn.addEventListener("click", () => {
      window.location.href = "history.html";
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      selectedTime = null;

      if (selectedTimeText) selectedTimeText.textContent = "-";
      if (selectedDateText)
        selectedDateText.textContent = formattedShortDate;

      form.reset();

      buttons.forEach((b) => {
        if (!b.disabled) {
          b.classList.remove(
            "bg-primary-container",
            "ring-2",
            "ring-primary"
          );
        }
      });

      preDateSection.classList.add("hidden");
      samedayNoteSection.classList.add("hidden");

      document.querySelector(
        'input[name="booking-type"][value="normal"]'
      ).checked = true;
    });
  }
}

// ==========================================
// DATA PENYIMPANAN
// ==========================================
let preBookingData =
  JSON.parse(localStorage.getItem("preBookingList")) || [];
let canceledData =
  JSON.parse(localStorage.getItem("canceledList")) || [];
let rescheduleData =
  JSON.parse(localStorage.getItem("rescheduleList")) || [];

function saveAllData() {
  localStorage.setItem("preBookingList", JSON.stringify(preBookingData));
  localStorage.setItem("canceledList", JSON.stringify(canceledData));
  localStorage.setItem("rescheduleList", JSON.stringify(rescheduleData));
}

// ==========================================
// HALAMAN HISTORY
// ==========================================
function initHistory() {
  const activeTableBody = document.getElementById(
    "dynamic-history-table"
  );
  const completedTableBody = document.getElementById(
    "completed-history-table"
  );
  const statActive = document.getElementById("stat-active-count");
  const statCompleted = document.getElementById("stat-completed-count");
  const statTotal = document.getElementById("stat-total-count");

  function renderTables() {
    const allBookings =
      JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
    const now = Date.now();

    const activeList = allBookings.filter((item) => now < item.endTime);
    const completedList = allBookings.filter(
      (item) => now >= item.endTime
    );

    if (statActive) statActive.textContent = activeList.length;
    if (statCompleted)
      statCompleted.textContent = completedList.length + 1;
    if (statTotal)
      statTotal.textContent = activeList.length + completedList.length + 1;

    // TABEL AKTIF
    if (activeList.length === 0) {
      activeTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="p-8 text-center text-neutral-400 bg-white/50 italic">
            Belum ada data antrian terbaru saat ini.
          </td>
        </tr>`;
    } else {
      let activeHtml = "";

      activeList.forEach((item) => {
        const sisa = Math.max(0, Math.ceil((item.endTime - now) / 1000));
        const m = Math.floor(sisa / 60);
        const d = sisa % 60;
        const countdownText = `${m}:${d < 10 ? "0" : ""}${d}`;

        activeHtml += `
          <tr class="hover:bg-yellow-50/20 transition bg-white/80 text-center">
            <td class="p-4 font-bold text-yellow-700">#${item.id}</td>
            <td class="p-4 font-semibold text-neutral-800">${item.nama}</td>
            <td class="p-4 text-neutral-600 font-mono">${item.telepon}</td>
            <td class="p-4">
              <div class="font-medium text-neutral-800">${item.tanggal}</div>
              <div class="text-xs text-neutral-400">${item.waktu} WIB</div>
            </td>
            <td class="p-4 flex flex-col items-center justify-center gap-2">
                          <div class="text-xs text-neutral-500 mb-1">Sisa: ${countdownText}</div>
              <div class="flex gap-2">
                <button class="reschedule-btn text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 transition" data-id="${item.id}">
                  Ubah Jadwal
                </button>
                <button class="cancel-btn text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-700 font-semibold hover:bg-red-100 transition" data-id="${item.id}">
                  Batalkan
                </button>
              </div>
            </td>
          </tr>
        `;
      });

      activeTableBody.innerHTML = activeHtml;
    }

    // TABEL SELESAI
    if (completedList.length === 0) {
      completedTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="p-8 text-center text-neutral-400 bg-white/50 italic">
            Belum ada riwayat.
          </td>
        </tr>`;
    } else {
      let completedHtml = "";

      completedList.forEach((item) => {
        completedHtml += `
          <tr class="hover:bg-yellow-50/20 transition bg-white/80 text-center">
            <td class="p-4 font-bold text-neutral-600">#${item.id}</td>
            <td class="p-4 font-semibold text-neutral-700">${item.nama}</td>
            <td class="p-4 text-neutral-500 font-mono">${item.telepon}</td>
            <td class="p-4">
              <div class="font-medium text-neutral-700">${item.tanggal}</div>
              <div class="text-xs text-neutral-400">${item.waktu} WIB</div>
            </td>
            <td class="p-4">
              <span class="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                Selesai
              </span>
              <div class="mt-2">
                <button class="rebook-btn text-xs px-3 py-1.5 rounded-lg bg-primary-container text-primary font-semibold hover:brightness-95 transition" data-id="${item.id}">
                  Re-Book
                </button>
              </div>
            </td>
          </tr>
        `;
      });

      completedTableBody.innerHTML = completedHtml;
    }

    // PASANG EVENT TOMBOL
    attachHistoryEvents();
  }

  renderTables();

  // Auto refresh tiap detik biar countdown jalan
  setInterval(renderTables, 1000);
}

// ==========================================
// EVENT TOMBOL HISTORY
// ==========================================
function attachHistoryEvents() {
  const cancelButtons = document.querySelectorAll(".cancel-btn");
  const rescheduleButtons = document.querySelectorAll(".reschedule-btn");
  const rebookButtons = document.querySelectorAll(".rebook-btn");

  cancelButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      openActionModal("Batalkan Reservasi", `Yakin mau batalkan reservasi #${id}?`, "cancel", id);
    });
  });

  rescheduleButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      openRescheduleModal(id);
    });
  });

  rebookButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const id = this.getAttribute("data-id");
      const allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
      const item = allBookings.find((b) => b.id === id);

      if (item) {
        localStorage.setItem("rebookData", JSON.stringify(item));
        window.location.href = "dashboard.html";
      }
    });
  });
}

// ==========================================
// MODAL AKSI
// ==========================================
let currentAction = null;
let currentId = null;

function initActionModal() {
  const modal = document.getElementById("action-modal");
  const closeBtn = document.getElementById("modal-action-close");
  const cancelBtn = document.getElementById("modal-action-cancel");
  const confirmBtn = document.getElementById("modal-action-confirm");

  function closeModal() {
    modal.classList.add("hidden");
    currentAction = null;
    currentId = null;
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

  if (confirmBtn) {
    confirmBtn.addEventListener("click", function () {
      if (currentAction === "cancel") {
        doCancelBooking(currentId);
      } else if (currentAction === "reschedule") {
        doReschedule(currentId);
      }
      closeModal();
    });
  }
}

function openActionModal(title, content, action, id) {
  const modal = document.getElementById("action-modal");
  const titleEl = document.getElementById("modal-action-title");
  const contentEl = document.getElementById("modal-action-content");

  titleEl.textContent = title;
  contentEl.innerHTML = `<p>${content}</p>`;

  currentAction = action;
  currentId = id;
  modal.classList.remove("hidden");
}

// ==========================================
// BATALKAN BOOKING
// ==========================================
function doCancelBooking(id) {
  let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
  const item = allBookings.find((b) => b.id === id);

  if (item) {
    canceledData.push(item);
    saveAllData();

    allBookings = allBookings.filter((b) => b.id !== id);
    localStorage.setItem("runtimeActiveBookings", JSON.stringify(allBookings));

    let bookedSlots = JSON.parse(localStorage.getItem("runtimeBookedSlots")) || [];
    bookedSlots = bookedSlots.filter((s) => s !== item.waktu);
    localStorage.setItem("runtimeBookedSlots", JSON.stringify(bookedSlots));

    alert("Reservasi berhasil dibatalkan!");
    window.location.reload();
  }
}

// ==========================================
// UBAH JADWAL
// ==========================================
function openRescheduleModal(id) {
  const allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
  const item = allBookings.find((b) => b.id === id);
  if (!item) return;

  const modal = document.getElementById("action-modal");
  const titleEl = document.getElementById("modal-action-title");
  const contentEl = document.getElementById("modal-action-content");

  titleEl.textContent = "Ubah Jadwal";
  contentEl.innerHTML = `
    <div class="space-y-4">
      <div class="bg-neutral-50 rounded-xl p-3">
        <p class="text-xs text-neutral-500">Jadwal Lama</p>
        <p class="font-bold text-neutral-800">${item.tanggal} • ${item.waktu} WIB</p>
      </div>

      <div>
        <label class="block text-sm font-semibold text-neutral-700 mb-2">Tanggal Baru</label>
        <input type="date" id="reschedule-date" class="w-full px-4 py-2.5 rounded-xl bg-neutral-100 border border-transparent focus:ring-2 focus:ring-primary outline-none">
      </div>

      <div>
        <label class="block text-sm font-semibold text-neutral-700 mb-2">Waktu Baru</label>
        <select id="reschedule-time" class="w-full px-4 py-2.5 rounded-xl bg-neutral-100 border border-transparent focus:ring-2 focus:ring-primary outline-none">
          <option value="08:00">08:00</option>
          <option value="09:00">09:00</option>
          <option value="10:00">10:00</option>
          <option value="11:00">11:00</option>
          <option value="13:00">13:00</option>
          <option value="14:00">14:00</option>
        </select>
      </div>
    </div>
  `;

  currentAction = "reschedule";
  currentId = id;
  modal.classList.remove("hidden");
}

function doReschedule(id) {
  const newDate = document.getElementById("reschedule-date").value;
  const newTime = document.getElementById("reschedule-time").value;

  if (!newDate) {
    alert("Pilih tanggal baru dulu!");
    return;
  }

  let allBookings = JSON.parse(localStorage.getItem("runtimeActiveBookings")) || [];
  const index = allBookings.findIndex((b) => b.id === id);

  if (index !== -1) {
    const oldItem = allBookings[index];

    rescheduleData.push({
      ...oldItem,
      jadwalLama: oldItem.tanggal + " " + oldItem.waktu,
    });
    saveAllData();

    const [thn, bln, tgl] = newDate.split("-");
    const bulanSingkat = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Ags","Sep","Okt","Nov","Des"];
    const tanggalBaru = `${parseInt(tgl)} ${bulanSingkat[parseInt(bln)-1]} ${thn}`;

    allBookings[index].tanggal = tanggalBaru;
    allBookings[index].waktu = newTime;
    allBookings[index].endTime = new Date(newDate + "T" + newTime).getTime() + 30 * 60 * 1000;

    localStorage.setItem("runtimeActiveBookings", JSON.stringify(allBookings));

    let bookedSlots = JSON.parse(localStorage.getItem("runtimeBookedSlots")) || [];
    bookedSlots = bookedSlots.filter((s) => s !== oldItem.waktu);
    if (!bookedSlots.includes(newTime)) bookedSlots.push(newTime);
    localStorage.setItem("runtimeBookedSlots", JSON.stringify(bookedSlots));

    alert("Jadwal berhasil diubah!");
    window.location.reload();
  }
}

// ==========================================
// RE-BOOK
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  const rebookData = localStorage.getItem("rebookData");
  if (rebookData && document.getElementById("nama")) {
    const data = JSON.parse(rebookData);
    document.getElementById("nama").value = data.nama || "";
    document.getElementById("telepon").value = data.telepon || "";
    localStorage.removeItem("rebookData");
  }
});

