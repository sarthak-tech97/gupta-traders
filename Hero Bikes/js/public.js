// =============================================================================
// GUPTA TRADERS — SHARED PUBLIC LAYOUT, HOMEPAGE & CATALOGUES (PHASE 1 + 2)
// =============================================================================

window.GT_PUBLIC = (function () {
  function renderDemoBanner() {
    const slot = document.getElementById("demoBannerSlot");
    if (!slot || !GT.isDemoMode) return;
    slot.innerHTML = `
      <div class="demo-strip">
        <strong>[DEMO MODE]</strong> Displaying clearly labelled sample records for testing. Real dealership inventory will load after Supabase setup in Phase 5.
      </div>
    `;
  }

  function renderHeaderAndFooter(activePage, settings) {
    const e = GT.escapeHtml;
    const tel = GT.cleanTel(settings.phone);
    const waUrl = GT.buildWhatsAppUrl(
      settings.whatsapp_number,
      `Hello ${settings.dealership_name}, I visited your website and would like motorcycle details.`
    );

    const headerSlot = document.getElementById("siteHeaderSlot");
    if (headerSlot) {
      headerSlot.innerHTML = `
        <div class="utility-bar">
          <div class="container utility-inner">
            <div class="utility-left">
              <span class="utility-item">${e(settings.address)}</span>
              <span class="utility-item">${e(settings.opening_hours)}</span>
            </div>
            <div class="utility-right">
              <span class="utility-item"><a href="tel:${e(tel)}">Call: ${e(settings.phone)}</a></span>
              <span class="utility-item"><a class="utility-wa" href="${e(waUrl)}" target="_blank" rel="noopener">WhatsApp</a></span>
            </div>
          </div>
        </div>

        <header class="site-header">
          <div class="container header-inner">
            <a href="index.html" class="brand-lockup" aria-label="${e(settings.dealership_name)} Home">
              <img
                src="${e(GT_CONFIG.LOGO_PATH)}"
                alt="Hero Logo"
                class="brand-logo-img"
                onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
              />
              <span class="brand-logo-placeholder hidden">HERO LOGO</span>
              <span class="brand-divider"></span>
              <div class="brand-name-group">
                <strong>${e(settings.dealership_name)}</strong>
                <span>${e(settings.tagline)}</span>
              </div>
            </a>

            <button type="button" class="mobile-menu-btn" id="mobileMenuToggle" aria-label="Toggle Menu">&#9776;</button>

            <nav class="main-nav" id="primaryNav">
              <a href="index.html" class="${activePage === "home" ? "active" : ""}">Home</a>
              <a href="new-bikes.html" class="${activePage === "new" ? "active" : ""}">New Bikes</a>
              <a href="second-hand.html" class="${activePage === "used" ? "active" : ""}">Old Bikes</a>
              <a href="contact.html" class="${activePage === "contact" ? "active" : ""}">About &amp; Contact</a>
              <a href="book.html" class="nav-book-btn">Book Now &rarr;</a>
            </nav>
          </div>
        </header>
      `;

      const menuBtn = document.getElementById("mobileMenuToggle");
      const navEl = document.getElementById("primaryNav");
      if (menuBtn && navEl) {
        menuBtn.addEventListener("click", () => navEl.classList.toggle("open"));
      }
    }

    const footerSlot = document.getElementById("siteFooterSlot");
    if (footerSlot) {
      footerSlot.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div class="footer-col">
                <h4>${e(settings.dealership_name)}</h4>
                <div class="footer-tagline">${e(settings.tagline)}</div>
                <p style="font-size:13.5px;max-width:340px;">
                  Hero MotoCorp motorcycle dealership and pre-owned two-wheeler sales.
                </p>
              </div>

              <div class="footer-col">
                <h4>Navigation</h4>
                <ul class="footer-links">
                  <li><a href="index.html">Home</a></li>
                  <li><a href="new-bikes.html">New Bikes</a></li>
                  <li><a href="second-hand.html">Second-Hand Bikes</a></li>
                  <li><a href="book.html">Book Now / Enquiry</a></li>
                  <li><a href="contact.html">About &amp; Contact</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Dealership Contact</h4>
                <ul class="footer-links">
                  <li>${e(settings.address)}</li>
                  <li><a href="tel:${e(tel)}">Phone: ${e(settings.phone)}</a></li>
                  <li><a href="${e(waUrl)}" target="_blank" rel="noopener">WhatsApp Enquiry</a></li>
                  <li>${e(settings.opening_hours)}</li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <span>&copy; ${new Date().getFullYear()} ${e(settings.dealership_name)}. All rights reserved.</span>
              <span>Built &amp; Powered by Tech Astraa</span>
            </div>
          </div>
        </footer>
      `;
    }
  }

  function renderBikeCard(bike) {
    const e = GT.escapeHtml;
    const imgUrl = GT.getPrimaryImageUrl(bike);
    const isUsed = bike.category === "second-hand";
    const hasPrice = bike.price !== null && bike.price !== undefined;

    const availClass =
      bike.availability === "Sold"
        ? "avail-sold"
        : bike.availability === "Coming Soon"
        ? "avail-soon"
        : "avail-available";

    const coloursHtml =
      !isUsed && Array.isArray(bike.colours) && bike.colours.length
        ? `<div class="colour-swatches" aria-label="Available colours">
            ${bike.colours
              .map((c) => `<span class="colour-swatch" style="background:${e(c.hex || "#181A1F")};" title="${e(c.name || "")}"></span>`)
              .join("")}
          </div>`
        : "";

    const usedMetaHtml = isUsed
      ? `<div class="used-meta-pills">
          ${bike.manufacturing_year ? `<span class="used-pill">${e(bike.manufacturing_year)}</span>` : ""}
          ${bike.km_driven !== null && bike.km_driven !== undefined ? `<span class="used-pill">${Number(bike.km_driven).toLocaleString("en-IN")} km</span>` : ""}
          ${bike.owner_status ? `<span class="used-pill">${e(bike.owner_status)}</span>` : ""}
          ${bike.condition_note ? `<span class="used-pill">${e(bike.condition_note)}</span>` : ""}
        </div>`
      : "";

    const priceLabel = isUsed ? "Asking Price" : "Ex-Showroom";
    const demoSuffix = bike.is_demo ? " [DEMO]" : "";

    return `
      <article class="bike-card">
        <a href="bike.html?slug=${encodeURIComponent(bike.slug)}" class="bike-card-photo">
          <span class="avail-pill ${availClass}">${e(bike.availability)}</span>
          <img
            src="${e(imgUrl)}"
            alt="${e(bike.name)}"
            loading="lazy"
            onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
          />
          <div class="photo-slot-fallback hidden">
            <span class="photo-slot-tag">${bike.is_demo ? "DEMO PHOTO" : "PHOTO SLOT"}</span>
            <span>${e(bike.name)}</span>
            <small>${e(imgUrl || "assets/bikes/")}</small>
          </div>
        </a>

        <div class="bike-card-content">
          <span class="bike-meta-label">${e(bike.brand)} &bull; ${e(isUsed ? "Pre-Owned" : bike.sub_category || "New Bike")}</span>
          <h3 class="bike-card-name">${e(bike.name)}</h3>
          <div class="bike-card-price ${hasPrice ? "" : "unverified"}">
            ${hasPrice ? `${GT.formatPrice(bike.price)} <small>${priceLabel}${demoSuffix}</small>` : "Price Available at Showroom"}
          </div>
          ${coloursHtml}
          ${usedMetaHtml}
          <div class="bike-card-cta">
            <a href="bike.html?slug=${encodeURIComponent(bike.slug)}" class="btn btn-primary btn-sm btn-block">
              View Details &rarr;
            </a>
          </div>
        </div>
      </article>
    `;
  }

  async function initCommon(activePage) {
    renderDemoBanner();
    const settings = await GT.fetchSettings();
    renderHeaderAndFooter(activePage, settings);
    return settings;
  }

  async function initHomepage() {
    const settings = await initCommon("home");

    const heroImg = document.getElementById("heroBannerImg");
    if (heroImg) heroImg.src = GT_CONFIG.HERO_BANNER_IMAGE;

    const newCatImg = document.getElementById("newEntryImg");
    if (newCatImg) newCatImg.src = GT_CONFIG.NEW_CATEGORY_IMAGE;

    const usedCatImg = document.getElementById("usedEntryImg");
    if (usedCatImg) usedCatImg.src = GT_CONFIG.USED_CATEGORY_IMAGE;

    const showcaseGrid = document.getElementById("exploreShowcaseGrid");
    if (showcaseGrid) {
      const featuredNew = await GT.fetchBikes({ category: "new", featuredOnly: true });
      const cardsHtml = featuredNew.slice(0, 3).map(renderBikeCard).join("");

      const spotlightHtml = `
        <aside class="used-spotlight-card">
          <div>
            <span class="used-spotlight-tag">Pre-Owned Collection</span>
            <h3>Second-Hand Bikes</h3>
            <p>Explore multi-brand pre-owned motorcycles inspected at ${GT.escapeHtml(settings.dealership_name)}.</p>
            <ul class="used-spotlight-list">
              <li>&bull; Hero, Bajaj, TVS &amp; Honda stock</li>
              <li>&bull; Verified year, KM &amp; owner details</li>
              <li>&bull; Old bike exchange assistance</li>
            </ul>
          </div>
          <a href="second-hand.html" class="btn btn-white-outline btn-sm btn-block">Explore Now &rarr;</a>
        </aside>
      `;

      showcaseGrid.innerHTML = cardsHtml + spotlightHtml;
    }
  }

  async function initNewBikesPage() {
    await initCommon("new");
    const grid = document.getElementById("newBikesGrid");
    const countEl = document.getElementById("newBikesCount");
    const searchEl = document.getElementById("newSearchInput");
    const segmentEl = document.getElementById("newSegmentFilter");
    const availEl = document.getElementById("newAvailFilter");
    const sortEl = document.getElementById("newPriceSort");

    const allNew = await GT.fetchBikes({ category: "new" });

    function applyFilters() {
      const q = (searchEl.value || "").trim().toLowerCase();
      const seg = segmentEl.value;
      const avail = availEl.value;
      const sort = sortEl.value;

      let list = allNew.filter((b) => {
        if (q && !b.name.toLowerCase().includes(q) && !(b.brand || "").toLowerCase().includes(q)) return false;
        if (seg !== "all" && (b.sub_category || "").toLowerCase() !== seg.toLowerCase()) return false;
        if (avail !== "all" && b.availability !== avail) return false;
        return true;
      });

      if (sort === "low") {
        list.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
      } else if (sort === "high") {
        list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      }

      if (countEl) {
        countEl.textContent = `Showing ${list.length} of ${allNew.length} new models`;
      }

      grid.innerHTML = list.length
        ? list.map(renderBikeCard).join("")
        : `<div class="empty-state-box">No new motorcycles match your current search or filter.</div>`;
    }

    [searchEl, segmentEl, availEl, sortEl].forEach((el) => {
      if (el) el.addEventListener("input", applyFilters);
    });
    applyFilters();
  }

  async function initSecondHandPage() {
    await initCommon("used");
    const grid = document.getElementById("usedBikesGrid");
    const countEl = document.getElementById("usedBikesCount");
    const brandEl = document.getElementById("usedBrandFilter");
    const priceEl = document.getElementById("usedPriceFilter");
    const availEl = document.getElementById("usedAvailFilter");

    const allUsed = await GT.fetchBikes({ category: "second-hand" });

    // Dynamically populate brands from inventory (Hero, Bajaj, TVS, Honda, etc.)
    const brands = [...new Set(allUsed.map((b) => b.brand).filter(Boolean))].sort();
    brands.forEach((br) => {
      const opt = document.createElement("option");
      opt.value = br;
      opt.textContent = br;
      brandEl.appendChild(opt);
    });

    function applyFilters() {
      const brand = brandEl.value;
      const priceRange = priceEl.value;
      const avail = availEl.value;

      const list = allUsed.filter((b) => {
        if (brand !== "all" && b.brand !== brand) return false;
        // Sold bikes never appear when "Available" is selected
        if (avail === "Available" && b.availability !== "Available") return false;
        if (avail === "Sold" && b.availability !== "Sold") return false;
        if (priceRange === "under50" && (b.price === null || b.price > 50000)) return false;
        if (priceRange === "50to75" && (b.price === null || b.price < 50000 || b.price > 75000)) return false;
        if (priceRange === "above75" && (b.price === null || b.price < 75000)) return false;
        return true;
      });

      if (countEl) {
        countEl.textContent = `Showing ${list.length} pre-owned motorcycle${list.length === 1 ? "" : "s"}`;
      }

      grid.innerHTML = list.length
        ? list.map(renderBikeCard).join("")
        : `<div class="empty-state-box">No second-hand motorcycles match your selected filters.</div>`;
    }

    [brandEl, priceEl, availEl].forEach((el) => {
      if (el) el.addEventListener("change", applyFilters);
    });
    applyFilters();
  }

  return {
    initCommon,
    initHomepage,
    initNewBikesPage,
    initSecondHandPage,
  };
})();