document.addEventListener("DOMContentLoaded", () => {
    const WHATSAPP_NUMBER = "255658443203";

    // 1. Mobile Navigation Toggle
    const mobileToggle = document.getElementById("mobileToggle");
    const navLinks = document.getElementById("navLinks");

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("active");
            mobileToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("active");
                mobileToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // 2. Auto-select Tour & Scroll to Booking Form
    const tourSelect = document.getElementById("tourSelect");
    const bookingSection = document.getElementById("booking");
    const selectTourButtons = document.querySelectorAll(".select-tour-btn, .btn-book-mini");

    if (tourSelect) {
        const requestedTour = new URLSearchParams(window.location.search).get("tour");
        if (requestedTour && Array.from(tourSelect.options).some(option => option.value === requestedTour)) {
            tourSelect.value = requestedTour;
        }
    }

    selectTourButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const chosenTour = btn.getAttribute("data-tour");
            if (tourSelect && chosenTour) {
                tourSelect.value = chosenTour;
            }
            if (bookingSection) {
                bookingSection.scrollIntoView({ behavior: "smooth" });
            } else if (chosenTour) {
                window.location.href = `index.html?tour=${encodeURIComponent(chosenTour)}#booking`;
            }
        });
    });

    // 3. Gallery Category Filtering
    const filterButtons = document.querySelectorAll(".filter-btn");
    const galleryItems = document.querySelectorAll(".gallery-item");

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const filterValue = btn.getAttribute("data-filter");
            galleryItems.forEach(item => {
                const category = item.getAttribute("data-category");
                if (filterValue === "all" || category === filterValue) {
                    item.classList.remove("hide");
                } else {
                    item.classList.add("hide");
                }
            });
        });
    });

    // 4. Gallery Lightbox Preview
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = document.getElementById("lightboxClose");

    galleryItems.forEach(item => {
        item.addEventListener("click", () => {
            const img = item.querySelector("img");
            const title = item.querySelector("h4")?.textContent || img.alt;
            lightboxImg.src = img.src;
            lightboxCaption.textContent = title;
            lightbox.classList.add("open");
        });
    });

    if (lightboxClose) {
        lightboxClose.addEventListener("click", () => lightbox.classList.remove("open"));
    }

    if (lightbox) {
        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) lightbox.classList.remove("open");
        });
    }

    // 5. WhatsApp Booking Form Submission
    const bookingForm = document.getElementById("whatsappBookingForm");

    if (bookingForm) {
        bookingForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const fullName = document.getElementById("fullName").value.trim();
            const tour = document.getElementById("tourSelect").value;
            const date = document.getElementById("tourDate").value;
            const guests = document.getElementById("guestsCount").value;
            const notes = document.getElementById("specialNotes").value.trim() || "None";

            const bookingData = { fullName, tour, date, guests, notes };

            // Optional: Log booking to Python Flask backend
            try {
                await fetch("/api/log-booking", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(bookingData)
                });
            } catch (err) {
                console.log("Running in static mode.");
            }

            // Format clean WhatsApp message
            const message =
                `*NEW BOOKING REQUEST - YAHYA WZ ADVENTURES & SAFARIS*\n\n` +
                `*Name:* ${fullName}\n` +
                `*Service / Tour:* ${tour}\n` +
                `*Date:* ${date}\n` +
                `*Guests / Passengers:* ${guests}\n` +
                `*Pickup / Notes:* ${notes}`;

            const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
            window.open(whatsappURL, "_blank");
        });
    }
});