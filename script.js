/**
 * The Royal Dine - Hotel Dining Table Booking JavaScript
 * Fully interactive seating layout, booking management, and validation
 * Language: English
 */

// Initial tables data
const INITIAL_TABLES = [
    { id: 1, name: "Table 01", seats: 2, category: "window", type: "Window View", status: "available" },
    { id: 2, name: "Table 02", seats: 2, category: "window", type: "Window View", status: "available" },
    { id: 3, name: "Table 03", seats: 4, category: "window", type: "Window View", status: "available" },
    { id: 4, name: "Table 04", seats: 4, category: "indoor", type: "Indoor AC Hall", status: "booked" }, // Sample booked table
    { id: 5, name: "Table 05", seats: 4, category: "indoor", type: "Indoor AC Hall", status: "available" },
    { id: 6, name: "Table 06", seats: 6, category: "indoor", type: "Indoor AC Hall", status: "available" },
    { id: 7, name: "Table 07", seats: 6, category: "indoor", type: "Indoor AC Hall", status: "available" },
    { id: 8, name: "Table 08", seats: 8, category: "indoor", type: "Indoor AC Hall", status: "available" },
    { id: 9, name: "Table 09", seats: 4, category: "garden", type: "Rooftop Garden", status: "booked" }, // Sample booked table
    { id: 10, name: "Table 10", seats: 4, category: "garden", type: "Rooftop Garden", status: "available" },
    { id: 11, name: "Table 11", seats: 2, category: "garden", type: "Rooftop Garden", status: "available" },
    { id: 12, name: "Table 12", seats: 6, category: "vip", type: "VIP Cabana (Private)", status: "available" },
    { id: 13, name: "Table 13", seats: 8, category: "vip", type: "VIP Cabana (Private)", status: "available" },
    { id: 14, name: "Table 14", seats: 10, category: "vip", type: "VIP Family Lounge", status: "available" }
];

// Sample Menu items
const MENU_ITEMS = [
    {
        id: 1,
        title: "Paneer Angara (Signature Gravy)",
        category: "main",
        price: "₹340",
        desc: "Smoky charcoal-infused spiced cottage cheese cooked in rich gravy.",
        rating: "4.9",
        img: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 2,
        title: "Crispy Paneer Tikka (Tandoori)",
        category: "starter",
        price: "₹280",
        desc: "Clay-oven grilled marinated cottage cheese cubes served with mint chutney.",
        rating: "4.8",
        img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 3,
        title: "Cheese Corn Poppers",
        category: "starter",
        price: "₹240",
        desc: "Golden crunchy croquettes loaded with sweet corn and melted cheese.",
        rating: "4.7",
        img: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 4,
        title: "Dal Makhani (Slow Cooked)",
        category: "main",
        price: "₹260",
        desc: "Slow-simmered black lentils blended with butter and aromatic spices.",
        rating: "4.9",
        img: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 5,
        title: "Butter Garlic Naan",
        category: "breads",
        price: "₹70",
        desc: "Crispy oven-baked naan topped with roasted garlic and creamy butter.",
        rating: "4.8",
        img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 6,
        title: "Lachha Paratha",
        category: "breads",
        price: "₹65",
        desc: "Multi-layered flaky whole wheat bread roasted with pure desi ghee.",
        rating: "4.6",
        img: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 7,
        title: "Royal Saffron Rabdi Gulab Jamun",
        category: "dessert",
        price: "₹180",
        desc: "Warm gulab jamun soaked in sugar syrup served over chilled saffron rabdi.",
        rating: "5.0",
        img: "https://images.unsplash.com/photo-1605197148943-85e8a719c8f8?auto=format&fit=crop&w=500&q=80"
    },
    {
        id: 8,
        title: "Royal Fresh Mojito",
        category: "dessert",
        price: "₹150",
        desc: "Refreshing cooler made with fresh crushed mint, lime, and sparkling soda.",
        rating: "4.7",
        img: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=500&q=80"
    }
];

// State variables
let tablesData = [];
let selectedTableId = null;
let currentFloorFilter = "all";

// DOM Elements
const tablesGrid = document.getElementById("tablesGrid");
const custTableSelect = document.getElementById("custTableSelect");
const selectedTableNotice = document.getElementById("selectedTableNotice");
const diningBookingForm = document.getElementById("diningBookingForm");
const quickDate = document.getElementById("quickDate");
const quickTime = document.getElementById("quickTime");
const quickGuests = document.getElementById("quickGuests");
const quickFindBtn = document.getElementById("quickFindBtn");
const custDate = document.getElementById("custDate");
const custTime = document.getElementById("custTime");
const custGuests = document.getElementById("custGuests");
const custOccasion = document.getElementById("custOccasion");
const myBookingsBadge = document.getElementById("myBookingsBadge");
const viewMyBookingsBtn = document.getElementById("viewMyBookingsBtn");
const myBookingsModal = document.getElementById("myBookingsModal");
const closeBookingsModal = document.getElementById("closeBookingsModal");
const closeBookingsBottomBtn = document.getElementById("closeBookingsBottomBtn");
const bookingsListContainer = document.getElementById("bookingsListContainer");
const bookingSuccessModal = document.getElementById("bookingSuccessModal");
const closeSuccessModal = document.getElementById("closeSuccessModal");
const doneModalBtn = document.getElementById("doneModalBtn");
const printReceiptBtn = document.getElementById("printReceiptBtn");
const toastBox = document.getElementById("toastBox");
const toastMsg = document.getElementById("toastMsg");
const toastIcon = document.getElementById("toastIcon");
const menuGrid = document.getElementById("menuGrid");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navMenu = document.getElementById("navMenu");

// Summary elements
const sumTable = document.getElementById("sumTable");
const sumArea = document.getElementById("sumArea");
const sumDate = document.getElementById("sumDate");
const sumTime = document.getElementById("sumTime");
const sumGuests = document.getElementById("sumGuests");
const sumOccasion = document.getElementById("sumOccasion");

// Receipt elements
const receiptBookingId = document.getElementById("receiptBookingId");
const receiptName = document.getElementById("receiptName");
const receiptPhone = document.getElementById("receiptPhone");
const receiptTable = document.getElementById("receiptTable");
const receiptArea = document.getElementById("receiptArea");
const receiptDate = document.getElementById("receiptDate");
const receiptTime = document.getElementById("receiptTime");
const receiptGuests = document.getElementById("receiptGuests");
const receiptOccasion = document.getElementById("receiptOccasion");
const receiptFood = document.getElementById("receiptFood");

// LocalStorage Keys
const STORAGE_BOOKINGS_KEY = "royalDineBookings_v1";

// --------------------------------------------------------------------------
// Initialization
// --------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
    initDates();
    loadTables();
    renderFloorPlan();
    populateTableDropdown();
    renderMenuItems("all");
    updateBookingsCount();
    setupEventListeners();
    updateLiveSummary();
});

// Set Minimum Dates to Today
function initDates() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayFormatted = `${yyyy}-${mm}-${dd}`;

    if (quickDate) {
        quickDate.value = todayFormatted;
        quickDate.min = todayFormatted;
    }

    if (custDate) {
        custDate.value = todayFormatted;
        custDate.min = todayFormatted;
        sumDate.textContent = formatDateEnglish(todayFormatted);
    }
}

// Format date into readable English string (e.g. October 27, 2026)
function formatDateEnglish(dateStr) {
    if (!dateStr) return "-";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    const year = parts[0];
    const month = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10);
    
    const monthsEng = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    return `${monthsEng[month - 1]} ${day}, ${year}`;
}

// Load Tables & sync with stored bookings
function loadTables() {
    tablesData = JSON.parse(JSON.stringify(INITIAL_TABLES));
    const userBookings = getStoredBookings();

    // Mark tables booked by user as booked
    userBookings.forEach(booking => {
        const table = tablesData.find(t => t.id === booking.tableId);
        if (table) {
            table.status = "booked";
        }
    });
}

// Get Bookings from LocalStorage
function getStoredBookings() {
    const data = localStorage.getItem(STORAGE_BOOKINGS_KEY);
    return data ? JSON.parse(data) : [];
}

// Save Bookings to LocalStorage
function saveStoredBookings(bookings) {
    localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
    updateBookingsCount();
}

// Update Bookings Badge
function updateBookingsCount() {
    const bookings = getStoredBookings();
    if (myBookingsBadge) {
        myBookingsBadge.textContent = bookings.length;
    }
}

// --------------------------------------------------------------------------
// Floor Plan Rendering & Selection
// --------------------------------------------------------------------------
function renderFloorPlan() {
    if (!tablesGrid) return;
    tablesGrid.innerHTML = "";

    const filtered = tablesData.filter(table => {
        if (currentFloorFilter === "all") return true;
        return table.category === currentFloorFilter;
    });

    if (filtered.length === 0) {
        tablesGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #888; padding: 20px;">No tables available in this category.</p>`;
        return;
    }

    filtered.forEach(table => {
        const isSelected = selectedTableId === table.id;
        const isBooked = table.status === "booked";

        let statusClass = "is-available";
        let statusText = "Available";

        if (isBooked) {
            statusClass = "is-booked";
            statusText = "Reserved";
        } else if (isSelected) {
            statusClass = "is-selected";
            statusText = "Selected";
        }

        const card = document.createElement("div");
        card.className = `table-card ${statusClass}`;
        card.setAttribute("data-id", table.id);

        card.innerHTML = `
            <span class="table-status-pill">${statusText}</span>
            <div class="table-drawing-box">
                <span class="chair-dot chair-top"></span>
                <span class="chair-dot chair-bottom"></span>
                <span class="chair-dot chair-left"></span>
                <span class="chair-dot chair-right"></span>
                <div class="table-surface">
                    <i class="fa-solid fa-utensils"></i>
                </div>
            </div>
            <div class="table-info-meta">
                <h4 class="table-title">${table.name}</h4>
                <div class="table-specs">
                    <span><i class="fa-solid fa-users"></i> ${table.seats} Seats</span>
                </div>
                <span class="table-zone-tag">${table.type}</span>
            </div>
        `;

        card.addEventListener("click", () => handleTableClick(table));
        tablesGrid.appendChild(card);
    });
}

// Handle clicking on a table
function handleTableClick(table) {
    if (table.status === "booked") {
        showToast(`${table.name} is already reserved. Please choose another table.`, "warning");
        return;
    }

    // Toggle or select
    if (selectedTableId === table.id) {
        selectedTableId = null;
        custTableSelect.value = "";
        selectedTableNotice.textContent = "No table selected yet. Please click on any available table above.";
        showToast("Table selection removed.", "info");
    } else {
        selectedTableId = table.id;
        custTableSelect.value = table.id;
        selectedTableNotice.innerHTML = `<strong>${table.name} (${table.seats} Seats - ${table.type})</strong> selected! Please fill the booking form below to confirm.`;
        showToast(`${table.name} selected!`, "success");
    }

    renderFloorPlan();
    updateLiveSummary();
}

// Populate the <select> element in the form
function populateTableDropdown() {
    if (!custTableSelect) return;
    custTableSelect.innerHTML = `<option value="" disabled selected>Select a table</option>`;

    tablesData.forEach(t => {
        const option = document.createElement("option");
        option.value = t.id;
        option.disabled = (t.status === "booked");
        const statusLabel = t.status === "booked" ? "(Reserved)" : `(${t.seats} Seats - ${t.type})`;
        option.textContent = `${t.name} ${statusLabel}`;
        custTableSelect.appendChild(option);
    });
}

// --------------------------------------------------------------------------
// Live Summary Sync
// --------------------------------------------------------------------------
function updateLiveSummary() {
    // Selected Table
    const table = tablesData.find(t => t.id === selectedTableId);
    if (table) {
        sumTable.textContent = `${table.name} (${table.seats} Seats)`;
        sumArea.textContent = table.type;
    } else {
        sumTable.textContent = "Not Selected";
        sumArea.textContent = "-";
    }

    // Date
    if (custDate && custDate.value) {
        sumDate.textContent = formatDateEnglish(custDate.value);
    }

    // Time
    if (custTime && custTime.value) {
        sumTime.textContent = custTime.value;
    }

    // Guests
    if (custGuests && custGuests.value) {
        sumGuests.textContent = `${custGuests.value} Guest(s)`;
    }

    // Occasion
    if (custOccasion && custOccasion.value) {
        sumOccasion.textContent = custOccasion.value;
    }
}

// --------------------------------------------------------------------------
// Menu Section Rendering
// --------------------------------------------------------------------------
function renderMenuItems(category) {
    if (!menuGrid) return;
    menuGrid.innerHTML = "";

    const items = MENU_ITEMS.filter(item => {
        if (category === "all") return true;
        return item.category === category;
    });

    items.forEach(dish => {
        const card = document.createElement("div");
        card.className = "menu-card";
        card.innerHTML = `
            <div class="menu-img-wrap">
                <img src="${dish.img}" alt="${dish.title}" loading="lazy">
                <span class="menu-tag"><i class="fa-solid fa-leaf text-success"></i> Pure Veg</span>
            </div>
            <div class="menu-card-body">
                <div>
                    <div class="menu-title-row">
                        <h4>${dish.title}</h4>
                        <span class="menu-price">${dish.price}</span>
                    </div>
                    <p>${dish.desc}</p>
                </div>
                <div class="menu-rating">
                    <i class="fa-solid fa-star"></i>
                    <span>${dish.rating} / 5.0</span>
                </div>
            </div>
        `;
        menuGrid.appendChild(card);
    });
}

// --------------------------------------------------------------------------
// Booking Form Submission & Validation
// --------------------------------------------------------------------------
function setupEventListeners() {

    // Floor plan filter tabs
    const floorTabs = document.querySelectorAll(".floor-tab");
    floorTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            floorTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            currentFloorFilter = tab.getAttribute("data-filter");
            renderFloorPlan();
        });
    });

    // Menu category filter buttons
    const menuButtons = document.querySelectorAll(".menu-filter-btn");
    menuButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            menuButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            renderMenuItems(btn.getAttribute("data-category"));
        });
    });

    // Form Dropdown Change -> sync with map
    custTableSelect.addEventListener("change", (e) => {
        const val = parseInt(e.target.value, 10);
        if (val) {
            selectedTableId = val;
            const table = tablesData.find(t => t.id === val);
            if (table) {
                selectedTableNotice.innerHTML = `<strong>${table.name} (${table.seats} Seats - ${table.type})</strong> selected!`;
            }
            renderFloorPlan();
            updateLiveSummary();
        }
    });

    // Form inputs change -> live summary update
    custDate.addEventListener("change", updateLiveSummary);
    custTime.addEventListener("change", updateLiveSummary);
    custGuests.addEventListener("change", updateLiveSummary);
    custOccasion.addEventListener("change", updateLiveSummary);

    // Quick Find Bar
    if (quickFindBtn) {
        quickFindBtn.addEventListener("click", () => {
            if (quickDate.value) {
                custDate.value = quickDate.value;
            }
            if (quickTime.value) {
                custTime.value = quickTime.value;
            }
            if (quickGuests.value) {
                custGuests.value = quickGuests.value;
            }
            updateLiveSummary();

            // Smooth scroll to seating plan
            const seatingSection = document.getElementById("seating-plan");
            if (seatingSection) {
                seatingSection.scrollIntoView({ behavior: "smooth" });
                showToast("Please choose an available table matching your guest count.", "info");
            }
        });
    }

    // Booking Form Submit
    diningBookingForm.addEventListener("submit", handleBookingSubmit);

    // View My Bookings Modal
    if (viewMyBookingsBtn) {
        viewMyBookingsBtn.addEventListener("click", openMyBookingsModal);
    }
    if (closeBookingsModal) {
        closeBookingsModal.addEventListener("click", () => myBookingsModal.classList.remove("is-open"));
    }
    if (closeBookingsBottomBtn) {
        closeBookingsBottomBtn.addEventListener("click", () => myBookingsModal.classList.remove("is-open"));
    }

    // Success Modal Close
    if (closeSuccessModal) {
        closeSuccessModal.addEventListener("click", () => bookingSuccessModal.classList.remove("is-open"));
    }
    if (doneModalBtn) {
        doneModalBtn.addEventListener("click", () => bookingSuccessModal.classList.remove("is-open"));
    }

    // Print Receipt
    if (printReceiptBtn) {
        printReceiptBtn.addEventListener("click", () => {
            window.print();
        });
    }

    // Mobile Hamburger Menu
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener("click", () => {
            navMenu.classList.toggle("is-active");
        });

        // Close when clicking nav links
        document.querySelectorAll(".nav-link").forEach(link => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("is-active");
            });
        });
    }

    // Close modals on backdrop click
    window.addEventListener("click", (e) => {
        if (e.target === bookingSuccessModal) {
            bookingSuccessModal.classList.remove("is-open");
        }
        if (e.target === myBookingsModal) {
            myBookingsModal.classList.remove("is-open");
        }
    });
}

// Form Submission Handler
function handleBookingSubmit(e) {
    e.preventDefault();

    const nameInput = document.getElementById("custName");
    const phoneInput = document.getElementById("custPhone");
    const emailInput = document.getElementById("custEmail");
    const notesInput = document.getElementById("custNotes");
    const foodPrefInput = document.querySelector('input[name="foodPref"]:checked');

    let isValid = true;

    // Name validation
    if (!nameInput.value.trim()) {
        nameInput.parentElement.classList.add("has-error");
        isValid = false;
    } else {
        nameInput.parentElement.classList.remove("has-error");
    }

    // Phone validation (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    const cleanPhone = phoneInput.value.trim().replace(/\D/g, "");
    if (!phoneRegex.test(cleanPhone)) {
        phoneInput.parentElement.classList.add("has-error");
        isValid = false;
    } else {
        phoneInput.parentElement.classList.remove("has-error");
    }

    // Date validation
    if (!custDate.value) {
        custDate.parentElement.classList.add("has-error");
        isValid = false;
    } else {
        custDate.parentElement.classList.remove("has-error");
    }

    // Table selection validation
    if (!selectedTableId) {
        custTableSelect.parentElement.classList.add("has-error");
        showToast("Please select a table from the floor plan!", "warning");
        isValid = false;
    } else {
        custTableSelect.parentElement.classList.remove("has-error");
    }

    if (!isValid) {
        return;
    }

    // Find table details
    const table = tablesData.find(t => t.id === selectedTableId);
    if (!table || table.status === "booked") {
        showToast("Sorry, this table is already booked. Please choose another table.", "danger");
        return;
    }

    // Generate unique booking ID
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const bookingId = `#RD-${randomNum}`;

    // Create booking object
    const newBooking = {
        id: bookingId,
        customerName: nameInput.value.trim(),
        phone: cleanPhone,
        email: emailInput.value.trim() || "-",
        tableId: table.id,
        tableName: table.name,
        tableSeats: table.seats,
        tableArea: table.type,
        date: custDate.value,
        time: custTime.value,
        guests: custGuests.value,
        occasion: custOccasion.value,
        foodPref: foodPrefInput ? foodPrefInput.value : "100% Pure Vegetarian",
        notes: notesInput.value.trim() || "-",
        createdAt: new Date().toISOString()
    };

    // Save to storage
    const currentBookings = getStoredBookings();
    currentBookings.unshift(newBooking);
    saveStoredBookings(currentBookings);

    // Update table status in memory and UI
    table.status = "booked";
    selectedTableId = null;
    custTableSelect.value = "";

    // Re-render
    renderFloorPlan();
    populateTableDropdown();
    updateLiveSummary();

    // Reset Form
    diningBookingForm.reset();
    initDates();

    // Populate Printable Confirmation Modal
    receiptBookingId.textContent = newBooking.id;
    receiptName.textContent = newBooking.customerName;
    receiptPhone.textContent = `+91 ${newBooking.phone}`;
    receiptTable.textContent = `${newBooking.tableName} (${newBooking.tableSeats} Seats)`;
    receiptArea.textContent = newBooking.tableArea;
    receiptDate.textContent = formatDateEnglish(newBooking.date);
    receiptTime.textContent = newBooking.time;
    receiptGuests.textContent = `${newBooking.guests} Guest(s)`;
    receiptOccasion.textContent = newBooking.occasion;
    receiptFood.textContent = newBooking.foodPref;

    // Play subtle audio tone
    playChimeSound();

    // Open confirmation modal
    bookingSuccessModal.classList.add("is-open");
    showToast("Your table has been reserved successfully!", "success");
}

// --------------------------------------------------------------------------
// My Bookings Manager
// --------------------------------------------------------------------------
function openMyBookingsModal() {
    const bookings = getStoredBookings();
    bookingsListContainer.innerHTML = "";

    if (bookings.length === 0) {
        bookingsListContainer.innerHTML = `
            <div class="empty-bookings-notice">
                <i class="fa-solid fa-chair"></i>
                <h4>No Bookings Found</h4>
                <p>You have not made any table reservations yet. Select an available table from the home page to book.</p>
            </div>
        `;
    } else {
        bookings.forEach(item => {
            const itemCard = document.createElement("div");
            itemCard.className = "booking-item-card";
            itemCard.innerHTML = `
                <div class="booking-item-left">
                    <span class="b-title"><i class="fa-solid fa-chair text-gold"></i> ${item.tableName} (${item.tableSeats} Seats) - ${item.tableArea}</span>
                    <div class="b-meta">
                        <span><i class="fa-solid fa-receipt"></i> ID: ${item.id}</span>
                        <span><i class="fa-regular fa-calendar"></i> ${formatDateEnglish(item.date)}</span>
                        <span><i class="fa-regular fa-clock"></i> ${item.time}</span>
                        <span><i class="fa-solid fa-users"></i> ${item.guests} Guest(s)</span>
                        <span><i class="fa-solid fa-user"></i> ${item.customerName}</span>
                    </div>
                </div>
                <button class="cancel-booking-btn" data-id="${item.id}">
                    <i class="fa-solid fa-xmark"></i> Cancel
                </button>
            `;

            // Cancel button event
            const cancelBtn = itemCard.querySelector(".cancel-booking-btn");
            cancelBtn.addEventListener("click", () => cancelBooking(item.id, item.tableId));

            bookingsListContainer.appendChild(itemCard);
        });
    }

    myBookingsModal.classList.add("is-open");
}

// Cancel Booking & Free Table
function cancelBooking(bookingId, tableId) {
    if (!confirm("Are you sure you want to cancel this table reservation?")) {
        return;
    }

    let bookings = getStoredBookings();
    bookings = bookings.filter(b => b.id !== bookingId);
    saveStoredBookings(bookings);

    // Free table if not reserved in another booking
    const stillBooked = bookings.some(b => b.tableId === tableId);
    if (!stillBooked) {
        const table = tablesData.find(t => t.id === tableId);
        if (table) {
            table.status = "available";
        }
    }

    renderFloorPlan();
    populateTableDropdown();
    openMyBookingsModal();
    showToast("Booking cancelled successfully.", "info");
}

// --------------------------------------------------------------------------
// Toast Notification Utility
// --------------------------------------------------------------------------
let toastTimeout;
function showToast(message, type = "info") {
    if (!toastBox) return;

    clearTimeout(toastTimeout);
    toastMsg.textContent = message;

    if (type === "success") {
        toastIcon.className = "fa-solid fa-circle-check text-success";
    } else if (type === "warning") {
        toastIcon.className = "fa-solid fa-triangle-exclamation text-warning";
    } else if (type === "danger") {
        toastIcon.className = "fa-solid fa-circle-xmark text-danger";
    } else {
        toastIcon.className = "fa-solid fa-circle-info text-gold";
    }

    toastBox.classList.add("show");

    toastTimeout = setTimeout(() => {
        toastBox.classList.remove("show");
    }, 3500);
}

// Pleasant Synthetic Audio Chime using Web Audio API
function playChimeSound() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();

        // 2-tone melodic chime
        const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12);

            gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.4);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(ctx.currentTime + i * 0.12);
            osc.stop(ctx.currentTime + i * 0.12 + 0.45);
        });
    } catch (e) {
        // Fallback gracefully if Web Audio is blocked or unsupported
    }
}
