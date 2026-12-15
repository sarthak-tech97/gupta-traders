// =============================================================================
// GUPTA TRADERS — OEM BIKE DETAILS, MULTI-ANGLE GALLERY & EMI ESTIMATOR (PHASE 2)
// =============================================================================

(async function () {
  const settings = await GT_PUBLIC.initCommon("");
  const root = document.getElementById("bikeDetailRoot");
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const id = params.get("id");

  if (!slug && !id) {
    root.innerHTML = `<div class="empty-state-box">No motorcycle selected. <a href="new-bikes.html" style="color:var(--hero-red);font-weight:700;">Browse New Bikes &rarr;</a></div>`;
    return;
  }

  const bike = await GT.fetchBikeBySlugOrId({ slug, id });
  if (!bike) {
    root.innerHTML = `<div class="empty-state-box">This motorcycle could not be found. <a href="index.html" style="color:var(--hero-red);font-weight:700;">Return to Homepage</a></div>`;
    return;
  }

  document.title = `${bike.name} | ${settings.dealership_name}`;
  const e = GT.escapeHtml;
  const isUsed = bike.category === "second-hand";
  const hasPrice = bike.price !== null && bike.price !== undefined;

  const images = (
    Array.isArray(bike.bike_images) && bike.bike_images.length
      ? [...bike.bike_images].sort(
          (a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0) || (a.sort_order || 0) - (b.sort_order || 0)
        )
      : [{ public_url: "", angle_label: "Main View" }]
  ).map((img) => ({
    url: img.public_url || "",
    label: img.angle_label || "View",
  }));

  let activeIdx = 0;
  let selectedColour =
    !isUsed && Array.isArray(bike.colours) && bike.colours.length ? bike.colours[0].name : "";

  // Render ONLY verified / non-empty key highlights
  const highlights = [];
  if (isUsed) {
    if (bike.manufacturing_year) highlights.push({ k: "Manufacturing Year", v: String(bike.manufacturing_year) });
    if (bike.km_driven !== null && bike.km_driven !== undefined) {
      highlights.push({ k: "Kilometres Driven", v: Number(bike.km_driven).toLocaleString("en-IN") + " km" });
    }
    if (bike.owner_status) highlights.push({ k: "Ownership", v: bike.owner_status });
    if (bike.condition_note) highlights.push({ k: "Condition", v: bike.condition_note });
  } else {
    if (bike.engine_cc) highlights.push({ k: "Engine CC", v: bike.engine_cc });
    if (bike.mileage) highlights.push({ k: "Mileage", v: bike.mileage });
    if (bike.sub_category) highlights.push({ k: "Category", v: bike.sub_category });
    if (bike.manufacturing_year) highlights.push({ k: "Model Year", v: String(bike.manufacturing_year) });
  }

  const specsList = Array.isArray(bike.specs) ? bike.specs.filter((s) => s && s.label && s.value) : [];
  const featuresList = Array.isArray(bike.features) ? bike.features.filter(Boolean) : [];
  const coloursList = !isUsed && Array.isArray(bike.colours) ? bike.colours.filter((c) => c && c.name) : [];

  const availClass =
    bike.availability === "Sold"
      ? "avail-sold"
      : bike.availability === "Coming Soon"
      ? "avail-soon"
      : "avail-available";

  function buildBikeWaLink() {
    const colPart = selectedColour ? ` (Colour: ${selectedColour})` : "";
    const msg = `Hello ${settings.dealership_name}, I am interested in ${bike.name}${colPart}. Please share verified price and showroom availability.`;
    return GT.buildWhatsAppUrl(settings.whatsapp_number, msg);
  }

  root.innerHTML = `
    <div class="breadcrumb">
      <a href="index.html">Home</a> &rsaquo;
      <a href="${isUsed ? "second-hand.html" : "new-bikes.html"}">${isUsed ? "Second-Hand Bikes" : "New Bikes"}</a> &rsaquo;
      <span>${e(bike.name)}</span>
    </div>

    <div class="detail-grid">
      <!-- LEFT: MULTI-ANGLE OEM GALLERY -->
      <div class="gallery-layout">
        <div class="thumb-strip" id="thumbStrip">
          ${images
            .map(
              (im, idx) => `
            <button type="button" class="thumb-btn ${idx === 0 ? "active" : ""}" data-idx="${idx}">
              <img
                src="${e(im.url)}"
                alt="${e(bike.name)} ${e(im.label)}"
                onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
              />
              <div class="thumb-fallback hidden">${e(im.label.split(" ")[0])}</div>
              <span>${e(im.label)}</span>
            </button>`
            )
            .join("")}
        </div>

        <div class="main-gallery-stage" id="mainGalleryStage" title="Click to enlarge / zoom">
          <span class="gallery-angle-pill" id="activeAngleBadge">${e(images[0].label)}</span>
          <img id="mainStageImg" src="${e(images[0].url)}" alt="${e(bike.name)}" />
          <div id="mainStageFallback" class="photo-slot-fallback hidden">
            <span class="photo-slot-tag">${bike.is_demo ? "DEMO ANGLE SLOT" : "PHOTO SLOT"}</span>
            <strong>${e(bike.name)} — <span id="fallbackAngleName">${e(images[0].label)}</span></strong>
            <small id="fallbackPathText">${e(images[0].url || "Upload real photos via /admin")}</small>
          </div>
          <span class="gallery-zoom-hint">Click to Zoom / Lightbox</span>
        </div>
      </div>

      <!-- RIGHT: VEHICLE SUMMARY & ACTIONS -->
      <div class="detail-summary-card">
        <span class="avail-pill ${availClass}" style="position:static;display:inline-block;margin-bottom:8px;">
          ${e(bike.availability)}
        </span>
        <div class="bike-meta-label">${e(bike.brand)} &bull; ${isUsed ? "Pre-Owned Motorcycle" : e(bike.sub_category || "New Motorcycle")}</div>
        <h1 class="detail-title">${e(bike.name)}</h1>

        <div class="detail-price">
          ${hasPrice ? GT.formatPrice(bike.price) : "Price Available at Showroom"}
          ${
            hasPrice
              ? `<small>${isUsed ? "Asking Price" : "Indicative Ex-Showroom Price"}${bike.is_demo ? " [DEMO SAMPLE]" : ""}</small>`
              : ""
          }
        </div>

        ${
          highlights.length
            ? `<div class="highlights-grid">
                ${highlights.map((h) => `<div class="highlight-box"><span>${e(h.k)}</span><strong>${e(h.v)}</strong></div>`).join("")}
              </div>`
            : ""
        }

        ${
          coloursList.length
            ? `<div class="colour-selector-wrap">
                <div class="colour-selector-label">Available Colours: <strong id="selectedColourLabel">${e(selectedColour)}</strong></div>
                <div class="colour-chips" id="colourChipsWrap">
                  ${coloursList
                    .map(
                      (c, idx) => `
                    <button type="button" class="colour-chip ${idx === 0 ? "active" : ""}" data-colour="${e(c.name)}">
                      <span class="colour-swatch" style="background:${e(c.hex || "#181A1F")};"></span>
                      ${e(c.name)}
                    </button>`
                    )
                    .join("")}
                </div>
              </div>`
            : ""
        }

        <div class="detail-cta-stack">
          ${
            bike.availability === "Sold"
              ? `<button type="button" class="btn btn-dark btn-block" disabled>Sold Out</button>`
              : `<a href="book.html?bike=${encodeURIComponent(bike.id)}" class="btn btn-primary btn-block">Book Now / Enquire &rarr;</a>`
          }
          <a id="detailWaBtn" href="${e(buildBikeWaLink())}" target="_blank" rel="noopener" class="btn btn-whatsapp-outline btn-block">
            WhatsApp Enquiry
          </a>
        </div>
      </div>
    </div>

    <!-- LOWER TABS: SPECIFICATIONS / FEATURES / DESCRIPTION -->
    <section class="specs-tabs-box">
      <div class="specs-tab-bar">
        <button type="button" class="specs-tab-btn active" data-tab="specs">Specifications</button>
        <button type="button" class="specs-tab-btn" data-tab="features">Features</button>
        <button type="button" class="specs-tab-btn" data-tab="desc">Description</button>
      </div>

      <div class="specs-tab-panel" id="panel-specs">
        ${
          specsList.length
            ? `<div class="specs-table-grid">
                ${specsList.map((s) => `<div class="spec-row"><span>${e(s.label)}</span><span>${e(s.value)}</span></div>`).join("")}
              </div>`
            : `<p style="color:var(--slate);font-size:14px;">Verified specifications will be provided directly at the Gupta Traders showroom.</p>`
        }
      </div>

      <div class="specs-tab-panel hidden" id="panel-features">
        ${
          featuresList.length
            ? `<ul class="features-list">${featuresList.map((f) => `<li>${e(f)}</li>`).join("")}</ul>`
            : `<p style="color:var(--slate);font-size:14px;">Contact showroom for verified feature details.</p>`
        }
      </div>

      <div class="specs-tab-panel hidden" id="panel-desc">
        <p style="font-size:14.5px;color:var(--charcoal);white-space:pre-line;">
          ${e(bike.description || "Contact Gupta Traders for complete verified information about this motorcycle.")}
        </p>
      </div>
    </section>

    <!-- INDICATIVE EMI ESTIMATOR -->
    <section class="emi-box">
      <h2 style="font-size:20px;font-weight:800;">Indicative EMI Estimator</h2>
      <p style="font-size:13.5px;color:var(--slate);margin-top:4px;">
        Estimate a rough monthly instalment by adjusting approximate down payment and loan tenure.
      </p>
      ${
        hasPrice && bike.price >= 15000
          ? `<div class="emi-grid">
              <div>
                <div class="emi-control">
                  <label><span>Approximate Down Payment</span><strong id="emiDpLabel">—</strong></label>
                  <input
                    type="range"
                    id="emiDpRange"
                    class="emi-slider"
                    min="${Math.min(10000, Math.floor(bike.price * 0.15))}"
                    max="${Math.floor(bike.price * 0.75)}"
                    step="1000"
                    value="${Math.floor(bike.price * 0.25)}"
                  />
                </div>
                <div class="emi-control" style="margin-bottom:0;">
                  <label for="emiTenureSelect"><span>Loan Tenure</span></label>
                  <select id="emiTenureSelect" class="form-select">
                    <option value="12">12 Months</option>
                    <option value="24">24 Months</option>
                    <option value="36" selected>36 Months</option>
                    <option value="48">48 Months</option>
                  </select>
                </div>
              </div>

              <div class="emi-result-card">
                <div style="font-size:11.5px;font-weight:800;color:var(--slate);text-transform:uppercase;">Estimated Monthly EMI</div>
                <div class="emi-result-value" id="emiMonthlyOut">—</div>
                <div style="font-size:13px;color:var(--slate);">Estimated Loan Amount: <strong id="emiLoanOut">—</strong></div>
                <div class="emi-note">
                  *Indicative estimate only (calculated at an illustrative 10.5% p.a. reducing rate on displayed price). This is not a confirmed bank loan offer. Final EMI depends on on-road price and lender approval.
                </div>
              </div>
            </div>`
          : `<p style="margin-top:12px;font-size:14px;color:var(--slate);">
              Indicative EMI calculator is available once a verified price is entered by the dealership. Click <strong>Book Now / Enquire</strong> for finance assistance.
            </p>`
      }
    </section>

    <!-- LIGHTBOX ZOOM VIEWER -->
    <div class="lightbox-overlay hidden" id="lightboxOverlay">
      <div style="color:#E5E7EB;font-size:13px;font-weight:700;margin-bottom:10px;" id="lbCaption"></div>
      <div class="lightbox-stage">
        <img id="lbImg" src="" alt="${e(bike.name)}" />
        <div id="lbFallback" class="photo-slot-fallback hidden" style="min-width:300px;border-radius:6px;">
          <span class="photo-slot-tag">PHOTO SLOT</span>
          <strong id="lbFallbackTitle"></strong>
          <small>Real photograph will zoom here once uploaded via /admin.</small>
        </div>
      </div>
      <div class="lightbox-bar">
        <button type="button" class="btn btn-outline btn-sm" id="lbPrevBtn">&larr; Previous</button>
        <button type="button" class="btn btn-outline btn-sm" id="lbZoomBtn">Zoom In / Out</button>
        <button type="button" class="btn btn-outline btn-sm" id="lbNextBtn">Next &rarr;</button>
        <button type="button" class="btn btn-primary btn-sm" id="lbCloseBtn">Close &times;</button>
      </div>
    </div>
  `;

  // Gallery state & fallback handling
  const mainImg = document.getElementById("mainStageImg");
  const mainFallback = document.getElementById("mainStageFallback");
  const angleBadge = document.getElementById("activeAngleBadge");
  const fallbackAngleName = document.getElementById("fallbackAngleName");
  const fallbackPathText = document.getElementById("fallbackPathText");

  const lbOverlay = document.getElementById("lightboxOverlay");
  const lbImg = document.getElementById("lbImg");
  const lbFallback = document.getElementById("lbFallback");
  const lbFallbackTitle = document.getElementById("lbFallbackTitle");
  const lbCaption = document.getElementById("lbCaption");

  function showGalleryIndex(idx) {
    activeIdx = (idx + images.length) % images.length;
    const current = images[activeIdx];

    angleBadge.textContent = current.label;
    fallbackAngleName.textContent = current.label;
    fallbackPathText.textContent = current.url || "Upload real photos via /admin";
    lbCaption.textContent = `${bike.name} — ${current.label} (${activeIdx + 1}/${images.length})`;
    lbFallbackTitle.textContent = `${bike.name} (${current.label})`;

    document.querySelectorAll(".thumb-btn").forEach((btn, i) => {
      btn.classList.toggle("active", i === activeIdx);
    });

    lbImg.classList.remove("zoomed");

    if (!current.url) {
      mainImg.classList.add("hidden");
      mainFallback.classList.remove("hidden");
      lbImg.classList.add("hidden");
      lbFallback.classList.remove("hidden");
      return;
    }

    mainImg.classList.remove("hidden");
    mainFallback.classList.add("hidden");
    mainImg.onerror = () => {
      mainImg.classList.add("hidden");
      mainFallback.classList.remove("hidden");
    };
    mainImg.src = current.url;

    lbImg.classList.remove("hidden");
    lbFallback.classList.add("hidden");
    lbImg.onerror = () => {
      lbImg.classList.add("hidden");
      lbFallback.classList.remove("hidden");
    };
    lbImg.src = current.url;
  }

  document.querySelectorAll(".thumb-btn").forEach((btn) => {
    btn.addEventListener("click", () => showGalleryIndex(Number(btn.dataset.idx)));
  });

  document.getElementById("mainGalleryStage").addEventListener("click", () => {
    lbOverlay.classList.remove("hidden");
  });
  document.getElementById("lbCloseBtn").addEventListener("click", () => lbOverlay.classList.add("hidden"));
  document.getElementById("lbPrevBtn").addEventListener("click", () => showGalleryIndex(activeIdx - 1));
  document.getElementById("lbNextBtn").addEventListener("click", () => showGalleryIndex(activeIdx + 1));
  document.getElementById("lbZoomBtn").addEventListener("click", () => lbImg.classList.toggle("zoomed"));
  lbImg.addEventListener("click", () => lbImg.classList.toggle("zoomed"));

  document.addEventListener("keydown", (ev) => {
    if (lbOverlay.classList.contains("hidden")) return;
    if (ev.key === "Escape") lbOverlay.classList.add("hidden");
    if (ev.key === "ArrowLeft") showGalleryIndex(activeIdx - 1);
    if (ev.key === "ArrowRight") showGalleryIndex(activeIdx + 1);
  });

  showGalleryIndex(0);

  // Colour selector chips
  const waBtn = document.getElementById("detailWaBtn");
  const colLabel = document.getElementById("selectedColourLabel");
  document.querySelectorAll(".colour-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedColour = chip.dataset.colour || "";
      if (colLabel) colLabel.textContent = selectedColour;
      document.querySelectorAll(".colour-chip").forEach((c) => c.classList.toggle("active", c === chip));
      if (waBtn) waBtn.href = buildBikeWaLink();
    });
  });

  // Lower Tabs
  document.querySelectorAll(".specs-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".specs-tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      ["specs", "features", "desc"].forEach((t) => {
        document.getElementById(`panel-${t}`).classList.toggle("hidden", t !== btn.dataset.tab);
      });
    });
  });

  // Indicative EMI Estimator
  const dpRange = document.getElementById("emiDpRange");
  const tenureSel = document.getElementById("emiTenureSelect");
  if (dpRange && tenureSel && hasPrice) {
    function calculateEmi() {
      const dp = Number(dpRange.value);
      const n = Number(tenureSel.value);
      const principal = Math.max(0, bike.price - dp);
      const r = 0.105 / 12;
      const emi =
        principal > 0
          ? Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1))
          : 0;

      document.getElementById("emiDpLabel").textContent = GT.formatPrice(dp);
      document.getElementById("emiLoanOut").textContent = GT.formatPrice(principal);
      document.getElementById("emiMonthlyOut").textContent = `${GT.formatPrice(emi)} / mo*`;
    }
    dpRange.addEventListener("input", calculateEmi);
    tenureSel.addEventListener("change", calculateEmi);
    calculateEmi();
  }
})();