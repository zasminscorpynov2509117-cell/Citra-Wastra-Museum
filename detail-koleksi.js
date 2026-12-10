document.addEventListener("DOMContentLoaded", () => {
    const items = window.batikCollection || [];
    const id = new URLSearchParams(window.location.search).get("id");
    const batik = items.find(item => item.id === id);
    const $ = id => document.getElementById(id);

    const put = (id, value, fallback = "Informasi belum tersedia") => {
        const element = $(id);
        if (element) element.textContent = value || fallback;
    };

    if (!batik) {
        const main = document.querySelector(".detail-main");
        if (main) {
            main.innerHTML = `
                <section class="detail-not-found">
                    <h1>Koleksi tidak ditemukan</h1>
                    <p>Periksa tautan atau pilih koleksi dari katalog.</p>
                    <a href="koleksi.html" class="detail-back-link">
                        Kembali ke Katalog Koleksi
                    </a>
                </section>`;
        }
        document.title = "Koleksi Tidak Ditemukan | Citra Wastra Museum";
        return;
    }

    document.title = `${batik.title} | Citra Wastra Museum`;

    put("breadcrumbTitle", batik.title);
    put("detailRegion", batik.region);
    put("detailTitle", batik.title);
    put("detailLocation", batik.location || batik.region);
    put("detailMeaning", batik.meaning);
    put("detailDescription", batik.description);
    put("detailTechnique", batik.technique);
    put("detailMotif", batik.motif);
    put("detailMaterial", batik.material);
    put("detailPeriod", batik.period);

    const image = $("detailImage");
    if (image) {
        image.src = batik.image || "";
        image.alt = `Foto koleksi ${batik.title}`;
        image.onerror = () => {
            image.removeAttribute("src");
            image.alt = `Foto ${batik.title} belum tersedia`;
        };
    }

    const sourceSection = document.querySelector(".detail-source");
    const sourceText = $("detailSource");
    const sourceLink = $("detailSourceLink");

    if (batik.sourceName) {
        if (sourceText) sourceText.textContent = batik.sourceName;

        if (batik.sourceUrl && sourceLink) {
            sourceLink.href = batik.sourceUrl;
            sourceLink.hidden = false;
        }
    } else if (sourceSection) {
        sourceSection.hidden = true;
    }

    // Sembunyikan fakta yang memang belum memiliki informasi.
    document.querySelectorAll(".detail-fact").forEach(card => {
        const value = card.querySelector("p")?.textContent.trim();
        if (!value || value === "Informasi belum tersedia") {
            card.hidden = true;
        }
    });

    // Menu navigasi seluler.
    const mobileMenu = $("mobileMenu");
    const navMenu = document.querySelector(".nav-menu");

    mobileMenu?.addEventListener("click", () => {
        const isOpen = navMenu?.classList.toggle("mobile-active") || false;
        mobileMenu.setAttribute("aria-expanded", String(isOpen));
        mobileMenu.setAttribute(
            "aria-label",
            isOpen ? "Tutup menu" : "Buka menu"
        );
    });
});
