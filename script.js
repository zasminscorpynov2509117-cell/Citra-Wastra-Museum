/* =====================================================
   CITRA WASTRA
   HOME INTERACTION
===================================================== */


/* =====================================================
   HISTORY SLIDER
===================================================== */

const slider = document.getElementById("historySlider");

const nextButton = document.getElementById("historyNext");

const prevButton = document.getElementById("historyPrev");

const currentNumber =
    document.getElementById("historyCurrent");


let currentSlide = 0;


function updateHistorySlider() {

    const cards =
        document.querySelectorAll(".history-card");

    if (!cards.length) return;


    const cardWidth =
        cards[0].getBoundingClientRect().width + 20;


    slider.style.transform =
        `translateX(-${currentSlide * cardWidth}px)`;


    currentNumber.textContent =
        String(currentSlide + 1).padStart(2, "0");

}


nextButton.addEventListener("click", () => {

    const totalSlides =
        document.querySelectorAll(".history-card").length;


    if (currentSlide < totalSlides - 1) {

        currentSlide++;

        updateHistorySlider();

    }

});


prevButton.addEventListener("click", () => {

    if (currentSlide > 0) {

        currentSlide--;

        updateHistorySlider();

    }

});


window.addEventListener(
    "resize",
    updateHistorySlider
);



/* =====================================================
   BATIK MODAL
===================================================== */

const modal =
    document.getElementById("batikModal");

const modalClose =
    document.getElementById("modalClose");

const modalOverlay =
    document.getElementById("modalOverlay");


const modalTitle =
    document.getElementById("modalTitle");

const modalOrigin =
    document.getElementById("modalOrigin");

const modalDescription =
    document.getElementById("modalDescription");

const modalImage =
    document.getElementById("modalImage");

const detailLink =
    document.getElementById("detailLink");


const batikCards =
    document.querySelectorAll(".batik-card");


document.querySelectorAll("img").forEach(image => {
    image.addEventListener("error", () => {
        image.classList.add("image-unavailable");
        image.removeAttribute("src");
    }, { once: true });
});


batikCards.forEach(card => {

    card.addEventListener("click", () => {

        const title =
            card.dataset.title;

        const origin =
            card.dataset.origin;

        const description =
            card.dataset.description;

        const image =
            card.dataset.image;


        modalTitle.textContent =
            title;

        modalOrigin.textContent =
            origin;

        modalDescription.textContent =
            description;

        modalImage.src =
            image;

        modalImage.alt =
            title;

        if (detailLink) {
            // Gunakan ID koleksi dari data kartu agar selalu sama
            // dengan data utama di batik-data.js.
            const id = card.dataset.id;
            detailLink.href = id
                ? `pages/detail-koleksi.html?id=${encodeURIComponent(id)}`
                : "pages/koleksi.html";
        }

        modal.classList.add("active");

        document.body.style.overflow =
            "hidden";

    });

});



/* =====================================================
   CLOSE MODAL
===================================================== */

function closeModal() {

    modal.classList.remove("active");

    document.body.style.overflow =
        "";

}


modalClose.addEventListener(
    "click",
    closeModal
);


modalOverlay.addEventListener(
    "click",
    closeModal
);


document.addEventListener(
    "keydown",
    event => {

        if (event.key === "Escape") {

            closeModal();

        }

    }
);



/* =====================================================
   MOBILE MENU
===================================================== */

const mobileMenu =
    document.getElementById("mobileMenu");


const navMenu =
    document.querySelector(".nav-menu");


mobileMenu.addEventListener(
    "click",
    () => {

        navMenu.classList.toggle("mobile-active");

    }
);


/* =====================================================
   SCROLL REVEAL
===================================================== */

const revealElements =
    document.querySelectorAll(
        ".history, .international, .quote-section, .batik-card"
    );


revealElements.forEach(element => {

    element.classList.add("scroll-reveal");

});


const revealObserver =
    new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target
                        .classList
                        .add("visible");

                    revealObserver
                        .unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.12
        }
    );


revealElements.forEach(element => {

    revealObserver.observe(element);

});

/* =====================================================
   HERO PARALLAX
===================================================== */

const heroImage =
    document.getElementById("heroImage");


if (heroImage) {

    heroImage.addEventListener(
        "mousemove",
        event => {

            if (
                window.innerWidth < 900
            ) return;


            const rect =
                heroImage.getBoundingClientRect();


            const x =
                event.clientX - rect.left;

            const y =
                event.clientY - rect.top;


            const centerX =
                rect.width / 2;

            const centerY =
                rect.height / 2;


            const rotateX =
                (y - centerY) / 80;

            const rotateY =
                (centerX - x) / 80;


            heroImage.style.transform =
                `perspective(900px)
                 rotateX(${rotateX}deg)
                 rotateY(${rotateY}deg)
                 scale(1.01)`;

        }
    );


    heroImage.addEventListener(
        "mouseleave",
        () => {

            heroImage.style.transform =
                "";

        }
    );

}
