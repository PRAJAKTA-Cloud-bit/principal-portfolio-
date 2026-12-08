
document.addEventListener("DOMContentLoaded", () => {
    const menuButton = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".nav-links");

    // Mobile navigation
    if (menuButton && nav) {
        menuButton.addEventListener("click", () => {
            const isOpen = nav.classList.toggle("open");
            menuButton.setAttribute("aria-expanded", String(isOpen));
            menuButton.textContent = isOpen ? "✕" : "☰";
        });

        nav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                nav.classList.remove("open");
                menuButton.setAttribute("aria-expanded", "false");
                menuButton.textContent = "☰";
            });
        });
    }

    // Highlight current navigation link
    const currentPage = location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".nav-links a").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
    });

    // Scroll reveal animations
    const revealElements = document.querySelectorAll(
        ".card, .content-panel, .stat, .timeline-item, .gallery-item, .quote-panel"
    );

    revealElements.forEach(element => element.classList.add("reveal"));

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach(element => observer.observe(element));
    } else {
        revealElements.forEach(element => element.classList.add("visible"));
    }

    // Back to top button
    const topButton = document.querySelector(".back-to-top");

    if (topButton) {
        const updateButton = () => {
            topButton.classList.toggle("visible", window.scrollY > 350);
        };

        window.addEventListener("scroll", updateButton, { passive: true });
        updateButton();

        topButton.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // Demo contact form: no email is sent
    const contactForm = document.querySelector("[data-demo-form]");

    if (contactForm) {
        contactForm.addEventListener("submit", event => {
            event.preventDefault();
            const message = document.querySelector("#form-message");

            if (message) {
                message.textContent =
                    "Demo only. Connect an email service to send this message.";
            }
        });
    }
});

/* ========================================
   ABOUT PAGE - INTERACTIVE CIRCLES
======================================== */

document.addEventListener("DOMContentLoaded", function () {
    const circleStage = document.getElementById("aboutCircleStage");
    const circleInstruction = document.getElementById("circleInstruction");

    // Run only on the About page
    if (!circleStage) return;

    const circles = circleStage.querySelectorAll(".about-circle");

    circles.forEach(function (circle) {
        circle.addEventListener("click", function () {
            const wasSelected = circle.classList.contains("is-selected");

            // Reset every circle first
            circles.forEach(function (item) {
                item.classList.remove("is-selected");
                item.setAttribute("aria-pressed", "false");
            });

            // Clicking a different circle enlarges it
            if (!wasSelected) {
                circle.classList.add("is-selected");
                circle.setAttribute("aria-pressed", "true");

                circleInstruction.textContent =
                    "Explore the selected value. Click the circle again to return.";

                // Bring the selected circle into view if needed
                circle.scrollIntoView({
                    behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "auto" : "smooth",
                    block: "center"
                });
            } else {
                circleInstruction.textContent =
                    "Select any circle to bring it into focus.";
            }
        });
    });
});

/* ========================================
   PHOTO GALLERY FILTERS AND LIGHTBOX
======================================== */

document.addEventListener("DOMContentLoaded", function () {
    const gallery = document.querySelector(".photo-gallery-grid");

    if (!gallery) return;

    const cards = Array.from(gallery.querySelectorAll(".photo-card"));
    const filters = document.querySelectorAll(".gallery-filter-btn");
    const emptyMessage = document.querySelector(".gallery-empty-message");

    const lightbox = document.getElementById("galleryLightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");

    const closeButton = document.querySelector(".gallery-lightbox-close");
    const previousButton = document.querySelector(".gallery-lightbox-prev");
    const nextButton = document.querySelector(".gallery-lightbox-next");

    if (!lightbox || !lightboxImage || !lightboxCaption) return;

    let visibleCards = [];
    let currentIndex = 0;
    let lastFocusedElement = null;

    function refreshVisibleCards() {
        visibleCards = cards.filter(function (card) {
            return !card.hidden;
        });
    }

    function applyFilter(category) {
        filters.forEach(function (button) {
            const isActive = button.dataset.filter === category;
            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        cards.forEach(function (card) {
            const matches =
                category === "all" ||
                card.dataset.category === category;

            card.hidden = !matches;
        });

        refreshVisibleCards();

        if (emptyMessage) {
            emptyMessage.hidden = visibleCards.length !== 0;
        }
    }

    filters.forEach(function (button) {
        button.setAttribute(
            "aria-pressed",
            String(button.classList.contains("active"))
        );

        button.addEventListener("click", function () {
            applyFilter(button.dataset.filter);
        });
    });

    /*
      Load the photo only when its file exists.
      Missing files remain as design placeholders.
    */
    cards.forEach(function (card) {
        const imagePath = card.dataset.image;
        const placeholder = card.querySelector(".photo-placeholder");

        if (!imagePath || !placeholder) return;

        const image = new Image();

        image.onload = function () {
            image.alt = card.dataset.caption || "Gallery photograph";
            placeholder.replaceChildren(image);
            card.classList.add("has-image");
        };

        image.onerror = function () {
            // Keep the placeholder if the image is not yet available.
        };

        image.src = imagePath;
    });

    function openLightbox(card) {
        refreshVisibleCards();

        currentIndex = visibleCards.indexOf(card);
        if (currentIndex < 0) return;

        const imagePath = card.dataset.image;

        // Open only when the image has actually loaded.
        const image = card.querySelector(".photo-placeholder img");

        if (!image || !image.complete || image.naturalWidth === 0) {
            return;
        }

        lastFocusedElement = document.activeElement;

        lightboxImage.src = imagePath;
        lightboxImage.alt = card.dataset.caption || "Gallery photograph";
        lightboxCaption.textContent = card.dataset.caption || "";

        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
        closeButton.focus();
    }

    function closeLightbox() {
        lightbox.hidden = true;
        lightboxImage.removeAttribute("src");
        document.body.style.overflow = "";

        if (lastFocusedElement) {
            lastFocusedElement.focus();
        }
    }

    function showImage(direction) {
        refreshVisibleCards();

        if (visibleCards.length < 2) return;

        currentIndex =
            (currentIndex + direction + visibleCards.length) %
            visibleCards.length;

        const card = visibleCards[currentIndex];
        const image = card.querySelector(".photo-placeholder img");

        if (!image) return;

        lightboxImage.src = card.dataset.image;
        lightboxImage.alt = card.dataset.caption || "Gallery photograph";
        lightboxCaption.textContent = card.dataset.caption || "";
    }

    cards.forEach(function (card) {
        card.addEventListener("click", function () {
            openLightbox(card);
        });
    });

    closeButton.addEventListener("click", closeLightbox);

    previousButton.addEventListener("click", function () {
        showImage(-1);
    });

    nextButton.addEventListener("click", function () {
        showImage(1);
    });

    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (lightbox.hidden) return;

        if (event.key === "Escape") {
            closeLightbox();
        } else if (event.key === "ArrowLeft") {
            showImage(-1);
        } else if (event.key === "ArrowRight") {
            showImage(1);
        }
    });

    applyFilter("all");
});
