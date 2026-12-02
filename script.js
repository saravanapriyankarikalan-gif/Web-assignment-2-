/* ==========================================================================
   EventSphere — Interactive Logic & visionOS Spatial Choreography
   Author: Saravanapriyan K • SRM TRP Engineering College
   ========================================================================== */

const defaultEvents = [
  {
    id: 1,
    title: "AI & Generative Systems Hackathon",
    category: "Technical",
    date: "Dec 18, 2026",
    time: "9:00 AM – 5:00 PM",
    venue: "Main Auditorium",
    coordinator: "Aravind S (CSE AI&ML)",
    seats: 80,
    description: "24-hour rapid prototyping sprint building real-world AI assistants and smart campus tools aligned with UN SDG 9.5."
  },
  {
    id: 2,
    title: "iOS 26 Liquid Glass UI Workshop",
    category: "Workshop",
    date: "Dec 18, 2026",
    time: "1:30 PM – 4:30 PM",
    venue: "CSE Lab 2",
    coordinator: "Saravanapriyan K (CSE)",
    seats: 50,
    description: "Hands-on masterclass on glassmorphism, CSS spring choreography, Bootstrap 5 grids, and responsive micro-interactions."
  },
  {
    id: 3,
    title: "Cloud Native & Cyber CTF Arena",
    category: "Technical",
    date: "Dec 19, 2026",
    time: "10:00 AM – 1:00 PM",
    venue: "IT Innovation Lab",
    coordinator: "Karthikeyan R (IT)",
    seats: 60,
    description: "Solve web exploitation, cryptography, and cloud defense challenges in a live leaderboard Capture-the-Flag arena."
  },
  {
    id: 4,
    title: "Starlight Acoustic & Cultural Night",
    category: "Cultural",
    date: "Dec 18, 2026",
    time: "6:00 PM – 9:00 PM",
    venue: "Open Air Amphitheatre",
    coordinator: "Nivedha M (ECE)",
    seats: 200,
    description: "Live student bands, solo vocals, classical fusion dance, and visual projection mapping under the stars."
  },
  {
    id: 5,
    title: "Autonomous Robotics & Drone Clinic",
    category: "Workshop",
    date: "Dec 19, 2026",
    time: "11:00 AM – 2:30 PM",
    venue: "Robotics Arena",
    coordinator: "Harish V (AI&DS)",
    seats: 45,
    description: "Assemble, calibrate, and test sensor-guided autonomous rovers and micro-drones with live obstacle trials."
  },
  {
    id: 6,
    title: "Inter-Department Futsal & E-Sports Cup",
    category: "Sports",
    date: "Dec 19, 2026",
    time: "3:00 PM – 6:30 PM",
    venue: "TRP Sports Complex",
    coordinator: "Dinesh P (IT)",
    seats: 120,
    description: "High-energy 5-a-side futsal knockouts paired with an indoor tactical mobile e-sports championship."
  }
];

const scheduleData = {
  day1: [
    { time: "09:00 AM", title: "TECHSPHERE '26 Inauguration & Keynote", venue: "Main Auditorium", tag: "Keynote" },
    { time: "10:30 AM", title: "AI & Generative Systems Hackathon Kickoff", venue: "Innovation Hub", tag: "Technical" },
    { time: "01:30 PM", title: "iOS 26 Liquid Glass UI Workshop", venue: "CSE Lab 2", tag: "Workshop" },
    { time: "06:00 PM", title: "Starlight Acoustic & Cultural Night", venue: "Open Air Amphitheatre", tag: "Cultural" }
  ],
  day2: [
    { time: "10:00 AM", title: "Cloud Native & Cyber CTF Arena", venue: "IT Innovation Lab", tag: "Technical" },
    { time: "11:00 AM", title: "Autonomous Robotics & Drone Clinic", venue: "Robotics Arena", tag: "Workshop" },
    { time: "03:00 PM", title: "Inter-Department Futsal & E-Sports Cup", venue: "TRP Sports Complex", tag: "Sports" },
    { time: "05:30 PM", title: "Valedictory Ceremony & Prize Distribution", venue: "Main Auditorium", tag: "Awards" }
  ]
};

// Safe localStorage Helpers
function loadStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStore(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore restricted storage environments
  }
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// App State
let customEvents = loadStore("es_customEvents", []);
let registrations = loadStore("es_registrations", []);
let savedIds = loadStore("es_savedIds", []);
let activeCategory = "All";
let activeDay = "day1";
let islandTimer = null;

const getAllEvents = () => [...defaultEvents, ...customEvents];

// DOM Refs & Bootstrap Modals
const eventsContainer = document.getElementById("eventsContainer");
const scheduleContainer = document.getElementById("scheduleContainer");
const eventSearch = document.getElementById("eventSearch");

const detailsModal = new bootstrap.Modal(document.getElementById("detailsModal"));
const registerModal = new bootstrap.Modal(document.getElementById("registerModal"));
const hostEventModal = new bootstrap.Modal(document.getElementById("hostEventModal"));
const ticketModal = new bootstrap.Modal(document.getElementById("ticketModal"));

// Top-Center Morphing Dynamic Island
function showIsland(msg) {
  const island = document.getElementById("dynamicIsland");
  document.getElementById("islandMsg").textContent = msg;
  island.classList.add("show");
  clearTimeout(islandTimer);
  islandTimer = setTimeout(() => island.classList.remove("show"), 2600);
}

// ---------- 3-Option Flagship Theme Pill Switcher ----------
function positionThumb(containerEl, thumbEl, activeSelector) {
  const activeBtn = containerEl.querySelector(activeSelector);
  if (!activeBtn || !thumbEl) return;
  const wrapped = containerEl.scrollHeight > activeBtn.offsetHeight + 24;
  if (wrapped) {
    thumbEl.style.opacity = "0";
    return;
  }
  thumbEl.style.opacity = "1";
  thumbEl.style.width = `${activeBtn.offsetWidth}px`;
  thumbEl.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
}

function applyTheme(themeId, announce = false) {
  const valid = ["aurora", "white", "black"].includes(themeId) ? themeId : "aurora";
  document.body.setAttribute("data-theme", valid);
  saveStore("es_theme", valid);

  document.querySelectorAll(".theme-opt").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.themeTarget === valid);
  });

  positionThumb(
    document.getElementById("themeSwitcher"),
    document.getElementById("themeThumb"),
    ".theme-opt.active"
  );

  if (announce) {
    const names = { aurora: "White Aurora", white: "Pure White", black: "Space Black" };
    showIsland(`Theme: ${names[valid]}`);
  }
}

document.querySelectorAll(".theme-opt").forEach((btn) => {
  btn.addEventListener("click", () => applyTheme(btn.dataset.themeTarget, true));
});

// ---------- Render Events Grid ----------
function renderEvents() {
  const query = eventSearch.value.trim().toLowerCase();
  const events = getAllEvents();
  const filtered = events.filter((ev) => {
    const matchCat = activeCategory === "All" || ev.category === activeCategory;
    const matchQ =
      ev.title.toLowerCase().includes(query) ||
      ev.description.toLowerCase().includes(query) ||
      ev.category.toLowerCase().includes(query) ||
      ev.venue.toLowerCase().includes(query);
    return matchCat && matchQ;
  });

  document.getElementById("eventCountLabel").textContent = `Showing ${filtered.length} of ${events.length} events`;

  if (filtered.length === 0) {
    eventsContainer.innerHTML = `
      <div class="col-12">
        <div class="liquid-tile p-5 text-center text-muted-glass">
          <i class="bi bi-search fs-3 d-block mb-2"></i>
          No events found matching "${escapeHTML(eventSearch.value)}".
        </div>
      </div>`;
    return;
  }

  eventsContainer.innerHTML = filtered
    .map((ev) => {
      const isReg = registrations.some((r) => r.eventId === ev.id);
      const isSaved = savedIds.includes(ev.id);
      const seatsLeft = Math.max(0, ev.seats - (isReg ? 1 : 0));

      return `
        <div class="col-md-6 col-lg-4">
          <div class="liquid-tile rim-trace tilt-card h-100 p-4 d-flex flex-column">
            <div class="d-flex justify-content-between align-items-center mb-3 gap-2">
              <span class="mini-pill">${escapeHTML(ev.category)}</span>
              <div class="d-flex align-items-center gap-2">
                <span class="small text-muted-glass">${seatsLeft} seats</span>
                <button type="button" class="bookmark-btn ${isSaved ? "saved" : ""}" data-bookmark="${ev.id}" aria-label="Bookmark event">
                  <i class="bi ${isSaved ? "bi-heart-fill" : "bi-heart"}"></i>
                </button>
              </div>
            </div>

            <h5 class="fw-bold mb-2">${escapeHTML(ev.title)}</h5>
            <p class="small text-muted-glass flex-grow-1 mb-3">${escapeHTML(ev.description)}</p>

            <div class="small text-muted-glass mb-4 d-flex flex-column gap-1">
              <div><i class="bi bi-calendar3 me-2"></i>${escapeHTML(ev.date)} • ${escapeHTML(ev.time || "10:00 AM")}</div>
              <div><i class="bi bi-geo-alt me-2"></i>${escapeHTML(ev.venue)}</div>
            </div>

            <div class="d-flex gap-2">
              <button type="button" class="btn btn-liquid-clear btn-sm rounded-pill px-3 py-2" data-view-event="${ev.id}">
                Details
              </button>
              ${
                isReg
                  ? `<button type="button" class="btn btn-liquid-success btn-sm rounded-pill flex-grow-1 py-2" data-ticket-event="${ev.id}">
                       <i class="bi bi-wallet2 me-1"></i>View Ticket
                     </button>`
                  : `<button type="button" class="btn btn-liquid-primary btn-sm rounded-pill flex-grow-1 py-2 ripple-btn" data-register-event="${ev.id}">
                       Register
                     </button>`
              }
            </div>
          </div>
        </div>`;
    })
    .join("");
}

// ---------- Render 2-Day Symposium Schedule ----------
function renderSchedule() {
  const items = scheduleData[activeDay] || [];
  scheduleContainer.innerHTML = items
    .map(
      (item) => `
      <div class="col-md-6">
        <div class="liquid-tile rim-trace p-4 h-100 d-flex align-items-start gap-3">
          <div class="mini-pill flex-shrink-0 mt-1">${item.time}</div>
          <div class="flex-grow-1">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
              <h6 class="fw-bold mb-0">${item.title}</h6>
              <span class="mini-pill">${item.tag}</span>
            </div>
            <div class="small text-muted-glass"><i class="bi bi-geo-alt me-1"></i>${item.venue}</div>
          </div>
        </div>
      </div>`
    )
    .join("");
}

// ---------- Render My Events Drawer & Live Stats ----------
function renderDrawerAndStats() {
  const myTicketsList = document.getElementById("myTicketsList");
  const mySavedList = document.getElementById("mySavedList");

  myTicketsList.innerHTML = registrations.length
    ? registrations
        .map(
          (reg) => `
          <div class="drawer-card d-flex justify-content-between align-items-center gap-2">
            <div>
              <div class="fw-semibold small">${escapeHTML(reg.eventTitle)}</div>
              <div class="text-muted-glass" style="font-size: 0.75rem;">${escapeHTML(reg.name)} • ${escapeHTML(reg.dept)}</div>
            </div>
            <div class="d-flex gap-1">
              <button type="button" class="btn btn-sm btn-liquid-primary rounded-pill px-3" data-ticket-event="${reg.eventId}">Ticket</button>
              <button type="button" class="btn btn-sm btn-liquid-clear rounded-pill px-2" data-cancel-reg="${reg.eventId}" title="Cancel Registration">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </div>`
        )
        .join("")
    : `<p class="small text-muted-glass">No event tickets registered yet.</p>`;

  const allEvents = getAllEvents();
  const savedItems = allEvents.filter((ev) => savedIds.includes(ev.id));
  mySavedList.innerHTML = savedItems.length
    ? savedItems
        .map(
          (ev) => `
          <div class="drawer-card d-flex justify-content-between align-items-center gap-2">
            <div>
              <div class="fw-semibold small">${escapeHTML(ev.title)}</div>
              <div class="text-muted-glass" style="font-size: 0.75rem;">${escapeHTML(ev.date)} • ${escapeHTML(ev.venue)}</div>
            </div>
            <button type="button" class="btn btn-sm btn-liquid-clear rounded-pill px-2" data-bookmark="${ev.id}" title="Remove">
              <i class="bi bi-heart-fill text-danger"></i>
            </button>
          </div>`
        )
        .join("")
    : `<p class="small text-muted-glass">Tap the heart on any event to bookmark it here.</p>`;

  document.getElementById("statTotalEvents").textContent = allEvents.length;
  document.getElementById("statSaved").textContent = savedIds.length;
  document.getElementById("statRegistered").textContent = registrations.length;
  document.getElementById("myEventsBadge").textContent = registrations.length + savedIds.length;
}

function updateUI() {
  renderEvents();
  renderSchedule();
  renderDrawerAndStats();
}

// ---------- Strictly Contained Mechanical Roller-Flip Countdown ----------
let prevSec = "";
function updateCountdown() {
  const target = new Date("2026-12-18T09:00:00").getTime();
  const diff = Math.max(0, target - Date.now());

  const d = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0");
  const h = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0");
  const m = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
  const s = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");

  document.getElementById("cdDays").textContent = d;
  document.getElementById("cdHours").textContent = h;
  document.getElementById("cdMins").textContent = m;

  const secEl = document.getElementById("cdSecs");
  if (s !== prevSec) {
    secEl.textContent = s;
    secEl.classList.remove("tick");
    void secEl.offsetWidth;
    secEl.classList.add("tick");
    prevSec = s;
  }
}

setInterval(updateCountdown, 1000);
updateCountdown();

// ---------- Event Delegation ----------
document.addEventListener("click", (e) => {
  // Ripple Shockwave
  const rBtn = e.target.closest(".ripple-btn");
  if (rBtn) {
    const rect = rBtn.getBoundingClientRect();
    const wave = document.createElement("span");
    wave.className = "ripple-wave";
    const size = Math.max(rect.width, rect.height);
    wave.style.width = wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - rect.left - size / 2}px`;
    wave.style.top = `${e.clientY - rect.top - size / 2}px`;
    rBtn.appendChild(wave);
    setTimeout(() => wave.remove(), 600);
  }

  // Bookmark Toggle
  const bmBtn = e.target.closest("[data-bookmark]");
  if (bmBtn) {
    const id = Number(bmBtn.dataset.bookmark);
    if (savedIds.includes(id)) {
      savedIds = savedIds.filter((x) => x !== id);
      showIsland("Removed from Saved Events");
    } else {
      savedIds.push(id);
      showIsland("Saved to My Events");
    }
    saveStore("es_savedIds", savedIds);
    updateUI();
    return;
  }

  // View Details Modal
  const viewBtn = e.target.closest("[data-view-event]");
  if (viewBtn) {
    const ev = getAllEvents().find((x) => x.id === Number(viewBtn.dataset.viewEvent));
    if (!ev) return;
    const isReg = registrations.some((r) => r.eventId === ev.id);

    document.getElementById("detailCategory").textContent = ev.category;
    document.getElementById("detailTitle").textContent = ev.title;
    document.getElementById("detailDesc").textContent = ev.description;
    document.getElementById("detailDateTime").textContent = `${ev.date} • ${ev.time || "10:00 AM"}`;
    document.getElementById("detailVenue").textContent = ev.venue;
    document.getElementById("detailCoordinator").textContent = ev.coordinator || "Saravanapriyan K";
    document.getElementById("detailSeats").textContent = `${Math.max(0, ev.seats - (isReg ? 1 : 0))} remaining`;

    const regBtn = document.getElementById("detailRegisterBtn");
    regBtn.disabled = isReg;
    regBtn.textContent = isReg ? "Already Registered" : "Register Now";
    regBtn.onclick = () => {
      detailsModal.hide();
      document.getElementById("regEventId").value = ev.id;
      document.getElementById("regEventTitle").textContent = ev.title;
      registerModal.show();
    };

    detailsModal.show();
    return;
  }

  // Open Register Modal
  const regTrigger = e.target.closest("[data-register-event]");
  if (regTrigger) {
    const ev = getAllEvents().find((x) => x.id === Number(regTrigger.dataset.registerEvent));
    if (!ev) return;
    document.getElementById("regEventId").value = ev.id;
    document.getElementById("regEventTitle").textContent = ev.title;
    registerModal.show();
    return;
  }

  // Open Ticket Modal
  const ticketBtn = e.target.closest("[data-ticket-event]");
  if (ticketBtn) {
    const reg = registrations.find((r) => r.eventId === Number(ticketBtn.dataset.ticketEvent));
    if (!reg) return;
    document.getElementById("ticketEventTitle").textContent = reg.eventTitle;
    document.getElementById("ticketAttendee").textContent = reg.name;
    document.getElementById("ticketDept").textContent = reg.dept;
    document.getElementById("ticketVenue").textContent = `${reg.date} • ${reg.venue}`;
    document.getElementById("ticketRegNo").textContent = reg.regNo;
    document.getElementById("ticketCode").textContent = reg.ticketCode;
    ticketModal.show();
    return;
  }

  // Cancel Registration
  const cancelBtn = e.target.closest("[data-cancel-reg]");
  if (cancelBtn) {
    const id = Number(cancelBtn.dataset.cancelReg);
    registrations = registrations.filter((r) => r.eventId !== id);
    saveStore("es_registrations", registrations);
    updateUI();
    showIsland("Registration Cancelled");
  }
});

// Registration Form Submit
document.getElementById("registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const eventId = Number(document.getElementById("regEventId").value);
  const ev = getAllEvents().find((x) => x.id === eventId);
  if (!ev) return;

  const entry = {
    eventId,
    eventTitle: ev.title,
    date: ev.date,
    venue: ev.venue,
    name: document.getElementById("regName").value.trim(),
    regNo: document.getElementById("regNo").value.trim(),
    dept: document.getElementById("regDept").value,
    ticketCode: `ES26-${String(eventId).slice(-3).padStart(3, "0")}-${Math.floor(1000 + Math.random() * 9000)}`
  };

  if (!registrations.some((r) => r.eventId === eventId)) {
    registrations.push(entry);
    saveStore("es_registrations", registrations);
  }

  e.target.reset();
  document.getElementById("regName").value = "Saravanapriyan K";
  registerModal.hide();
  updateUI();
  showIsland(`Ticket Confirmed: ${ev.title}`);
});

// Host Event Form Submit
document.getElementById("hostEventForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newEv = {
    id: Date.now(),
    title: document.getElementById("hostTitle").value.trim(),
    category: document.getElementById("hostCategory").value,
    seats: Number(document.getElementById("hostSeats").value) || 60,
    date: document.getElementById("hostDate").value.trim(),
    time: "10:00 AM – 1:00 PM",
    venue: document.getElementById("hostVenue").value.trim(),
    coordinator: "Saravanapriyan K",
    description: document.getElementById("hostDesc").value.trim()
  };

  customEvents.push(newEv);
  saveStore("es_customEvents", customEvents);
  e.target.reset();
  hostEventModal.hide();
  updateUI();
  showIsland(`Published "${newEv.title}"`);
});

// Print Ticket
document.getElementById("printTicketBtn").addEventListener("click", () => window.print());

// Category Filter & Search
document.querySelectorAll("#categoryFilters .segment-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#categoryFilters .segment-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    positionThumb(document.getElementById("categoryFilters"), document.getElementById("catThumb"), ".segment-btn.active");
    renderEvents();
  });
});

document.querySelectorAll("#scheduleTabs .segment-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#scheduleTabs .segment-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeDay = btn.dataset.day;
    positionThumb(document.getElementById("scheduleTabs"), document.getElementById("schedThumb"), ".segment-btn.active");
    renderSchedule();
  });
});

eventSearch.addEventListener("input", renderEvents);

// iOS Sheet-Depth Scaling on Modal Open/Close
document.querySelectorAll(".modal").forEach((modalEl) => {
  modalEl.addEventListener("show.bs.modal", () => document.body.classList.add("sheet-active"));
  modalEl.addEventListener("hidden.bs.modal", () => {
    if (!document.querySelector(".modal.show")) document.body.classList.remove("sheet-active");
  });
});

// Subtle 3D Spatial Tilt + Magnetic CTA Gravity
document.addEventListener("mousemove", (e) => {
  const card = e.target.closest(".tilt-card");
  if (card) {
    const r = card.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
    card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
  }

  const mag = e.target.closest(".magnetic");
  if (mag) {
    const r = mag.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
    mag.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }
});

document.addEventListener("mouseout", (e) => {
  const card = e.target.closest(".tilt-card");
  if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
  const mag = e.target.closest(".magnetic");
  if (mag && !mag.contains(e.relatedTarget)) mag.style.transform = "";
});

// Scroll Progress Hairline & 3D Z-Depth Unfold
window.addEventListener("scroll", () => {
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
  document.getElementById("scrollProgress").style.width = `${pct}%`;
}, { passive: true });

const zObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        zObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll(".reveal-z").forEach((el) => zObserver.observe(el));

// Reposition all sliding thumbs on resize
function syncAllThumbs() {
  positionThumb(document.getElementById("themeSwitcher"), document.getElementById("themeThumb"), ".theme-opt.active");
  positionThumb(document.getElementById("categoryFilters"), document.getElementById("catThumb"), ".segment-btn.active");
  positionThumb(document.getElementById("scheduleTabs"), document.getElementById("schedThumb"), ".segment-btn.active");
}
window.addEventListener("resize", syncAllThumbs);

// Initial Boot
applyTheme(loadStore("es_theme", "aurora"), false);
updateUI();
requestAnimationFrame(syncAllThumbs);
