
/* =====================================================
   CITRA WASTRA
   KOLEKSI PAGE INTERACTION
===================================================== */

/* =====================================================
   DATA KOLEKSI BATIK
   Tambahkan objek baru untuk memperbanyak koleksi.
===================================================== */

const batikCollection = window.batikCollection || [];


/* =====================================================
   ELEMENT HALAMAN
===================================================== */

const collectionGrid =
    document.getElementById("collectionGrid");

const collectionSearch =
    document.getElementById("collectionSearch");

const regionFilter =
    document.getElementById("regionFilter");

const collectionCount =
    document.getElementById("collectionCount");

const resultText =
    document.getElementById("resultText");

const collectionEmpty =
    document.getElementById("collectionEmpty");

const clearSearch =
    document.getElementById("clearSearch");

const resetCollection =
    document.getElementById("resetCollection");


/* =====================================================
   MODAL DETAIL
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


/* =====================================================
   ESCAPE HTML
   Menghindari penyisipan markup dari data teks.
===================================================== */

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


/* =====================================================
   RENDER KARTU KOLEKSI
===================================================== */

function renderCollection(items) {
    if (!collectionGrid) return;

    collectionGrid.innerHTML = items.map((batik, index) => `
        <article class="batik-card collection-card"
                 data-id="${escapeHTML(batik.id)}"
                 tabindex="0"
                 role="button"
                 aria-label="Lihat detail ${escapeHTML(batik.title)}">

            <div class="batik-image">
                <img
                    src="${escapeHTML(batik.image)}"
                    alt="${escapeHTML(batik.title)}"
                    loading="lazy"
                >

                <span class="batik-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>

                <button class="card-arrow"
                        type="button"
                        aria-label="Lihat ${escapeHTML(batik.title)}">
                    ↗
                </button>
            </div>

            <div class="batik-info">
                <span>${escapeHTML(batik.region.toUpperCase())}</span>
                <h3>${escapeHTML(batik.title)}</h3>
                <p>${escapeHTML(batik.description)}</p>
            </div>
        </article>
    `).join("");

    // Fallback untuk gambar yang belum tersedia.
    collectionGrid.querySelectorAll(".batik-image img")
        .forEach(img => {
            img.addEventListener("error", () => {
                img.hidden = true;

                const fallback =
                    document.createElement("div");

                fallback.className =
                    "collection-image-fallback";

                fallback.setAttribute("aria-hidden", "true");
                fallback.textContent = "◇";

                img.parentElement.appendChild(fallback);
            }, { once: true });
        });

    collectionCount.textContent = items.length;

    resultText.textContent =
        `Menampilkan ${items.length} dari ${batikCollection.length} koleksi`;

    collectionEmpty.hidden = items.length !== 0;
}


/* =====================================================
   SEARCH DAN FILTER DAERAH
===================================================== */

function filterCollection() {
    const keyword =
        collectionSearch?.value.trim().toLowerCase() || "";

    const selectedRegion =
        regionFilter?.value || "all";

    const filtered = batikCollection.filter(batik => {
        const searchableText = [
            batik.title,
            batik.region,
            batik.location,
            batik.description
        ].join(" ").toLowerCase();

        const matchesKeyword =
            searchableText.includes(keyword);

        const matchesRegion =
            selectedRegion === "all" ||
            batik.region === selectedRegion;

        return matchesKeyword && matchesRegion;
    });

    renderCollection(filtered);
}

collectionSearch?.addEventListener(
    "input",
    filterCollection
);

regionFilter?.addEventListener(
    "change",
    filterCollection
);

clearSearch?.addEventListener("click", () => {
    if (collectionSearch) {
        collectionSearch.value = "";
        collectionSearch.focus();
    }

    filterCollection();
});

resetCollection?.addEventListener("click", () => {
    if (collectionSearch) collectionSearch.value = "";
    if (regionFilter) regionFilter.value = "all";

    filterCollection();
});


/* =====================================================
   BUKA MODAL DETAIL
===================================================== */

function openBatikModal(batik) {
    if (!modal || !batik) return;

    modalTitle.textContent = batik.title;
    modalOrigin.textContent =
        `${batik.location} · ${batik.region}`;

    modalDescription.textContent =
        batik.description;

    modalImage.src = batik.image;
    modalImage.alt = batik.title;
    modalImage.hidden = false;

    // Tautkan ke halaman detail dengan ID koleksi.
    detailLink.href =
        `detail-koleksi.html?id=${encodeURIComponent(batik.id)}`;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    modalClose?.focus();
}

function closeBatikModal() {
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}


/* =====================================================
   EVENT KARTU — EVENT DELEGATION
===================================================== */

collectionGrid?.addEventListener("click", event => {
    const card = event.target.closest(".collection-card");
    if (!card) return;

    const batik = batikCollection.find(
        item => item.id === card.dataset.id
    );

    openBatikModal(batik);
});

collectionGrid?.addEventListener("keydown", event => {
    if (event.target.closest("button")) return;

    if (event.key !== "Enter" && event.key !== " ") {
        return;
    }

    const card = event.target.closest(".collection-card");
    if (!card) return;

    event.preventDefault();

    const batik = batikCollection.find(
        item => item.id === card.dataset.id
    );

    openBatikModal(batik);
});

modalClose?.addEventListener(
    "click",
    closeBatikModal
);

modalOverlay?.addEventListener(
    "click",
    closeBatikModal
);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeBatikModal();
    }
});


/* =====================================================
   MOBILE MENU
===================================================== */

const mobileMenu =
    document.getElementById("mobileMenu");

const navMenu =
    document.getElementById("navMenu");

mobileMenu?.addEventListener("click", () => {
    const isOpen =
        navMenu?.classList.toggle("mobile-active") || false;

    mobileMenu.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    mobileMenu.setAttribute(
        "aria-label",
        isOpen ? "Tutup menu" : "Buka menu"
    );
});

// Tutup menu setelah tautan navigasi dipilih.
navMenu?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("mobile-active");
        mobileMenu?.setAttribute("aria-expanded", "false");
    });
});


/* =====================================================
   IKON PENCARIAN HEADER
===================================================== */

document.getElementById("focusSearch")
    ?.addEventListener("click", () => {
        collectionSearch?.focus();

        document.getElementById("katalog")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    });


/* =====================================================
   TRANSISI NAVIGASI ANTAR HALAMAN
===================================================== */

document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link) return;

    // Abaikan klik khusus, link eksternal, dan anchor halaman.
    if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        link.target === "_blank" ||
        link.hasAttribute("download")
    ) {
        return;
    }

    const destination = new URL(link.href, window.location.href);

    if (
        destination.origin !== window.location.origin ||
        destination.pathname === window.location.pathname ||
        destination.hash && destination.pathname === window.location.pathname
    ) {
        return;
    }

    event.preventDefault();

    document.body.classList.add("page-leaving");

    window.setTimeout(() => {
        window.location.href = destination.href;
    }, 220);
});


/* =====================================================
   INITIALIZE
===================================================== */

renderCollection(batikCollection);