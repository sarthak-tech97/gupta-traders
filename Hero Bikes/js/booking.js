// =============================================================================
// GUPTA TRADERS — BOOK NOW FORM, VALIDATION & SUCCESS SCREEN (PHASE 3)
// =============================================================================

(async function () {
  const settings = await GT_PUBLIC.initCommon("book");
  const params = new URLSearchParams(window.location.search);
  const preselectedBikeId = params.get("bike");
  const refParam = params.get("ref");

  const formView = document.getElementById("bookingFormView");
  const successView = document.getElementById("bookingSuccessView");
  const summarySlot = document.getElementById("selectedBikeSummary");
  const manualPickerWrap = document.getElementById("manualBikePickerWrap");
  const manualSelect = document.getElementById("manualBikeSelect");
  const form = document.getElementById("enquiryForm");
  const errorBanner = document.getElementById("formErrorBanner");
  const submitBtn = document.getElementById("submitEnquiryBtn");

  const RECEIPT_CACHE_KEY = "gt_active_enquiry_receipt";

  function renderSuccessView(receipt) {
    formView.classList.add("hidden");
    successView.classList.remove("hidden");
    const e = GT.escapeHtml;

    const demoBanner = receipt.is_demo
      ? `<div class="alert-banner demo" style="margin-top:14px;">
           <strong>[DEMO MODE PREVIEW]</strong> Supabase is not yet connected (Phase 5). This confirmation is a local preview and has <strong>NOT</strong> been saved to the dealership database.
         </div>`
      : "";

    const waLines = [
      `Hello ${settings.dealership_name}, I submitted an enquiry on your website.`,
      `Reference: ${receipt.ref_number}`,
      `Bike: ${receipt.bike_snapshot_name}`,
      `Name: ${receipt.customer_name}`,
      `Purpose: ${receipt.purpose}`,
    ];
    if (receipt.visit_date) waLines.push(`Preferred Visit: ${GT_PDF.formatDate(receipt.visit_date)} ${receipt.visit_time || ""}`.trim());
    const waUrl = GT.buildWhatsAppUrl(settings.whatsapp_number, waLines.join("\n"));

    successView.innerHTML = `
      <div class="success-card">
        <div class="success-badge-icon">&#10003;</div>
        <h2 style="font-size:26px;font-weight:900;margin-bottom:6px;">Enquiry Successfully Submitted!</h2>
        <p style="font-size:14.5px;color:var(--slate);">Our ${e(settings.dealership_name)} team will contact you shortly.</p>
        ${demoBanner}

        <div class="receipt-box">
          <div class="receipt-row"><span>Reference Number</span><strong>${e(receipt.ref_number)}</strong></div>
          <div class="receipt-row"><span>Customer Name</span><strong>${e(receipt.customer_name)}</strong></div>
          <div class="receipt-row"><span>Mobile Number</span><strong>${e(receipt.mobile)}</strong></div>
          <div class="receipt-row"><span>Selected Bike</span><strong>${e(receipt.bike_snapshot_name)}</strong></div>
          <div class="receipt-row"><span>Enquiry Purpose</span><strong>${e(receipt.purpose)}</strong></div>
          ${
            receipt.visit_date
              ? `<div class="receipt-row"><span>Preferred Visit</span><strong>${e(GT_PDF.formatDate(receipt.visit_date))} ${e(receipt.visit_time || "")}</strong></div>`
              : ""
          }
          ${
            receipt.callback_time
              ? `<div class="receipt-row"><span>Preferred Callback</span><strong>${e(receipt.callback_time)}</strong></div>`
              : ""
          }
          ${
            receipt.down_payment
              ? `<div class="receipt-row"><span>Finance Preference</span><strong>${e(receipt.down_payment)} (Exchange: ${receipt.exchange_old_bike ? "Yes" : "No"})</strong></div>`
              : ""
          }
          <div class="receipt-row"><span>Submitted On</span><strong>${e(GT_PDF.formatDateTime(receipt.created_at))}</strong></div>
        </div>

        <p class="receipt-disclaimer">
          This is an enquiry acknowledgement slip only, not a confirmed vehicle purchase invoice or guaranteed showroom appointment.
        </p>

        <div class="success-actions">
          <button type="button" class="btn btn-primary" id="downloadPdfBtn">Download Enquiry Slip (PDF)</button>
          <a href="${e(waUrl)}" target="_blank" rel="noopener" class="btn btn-whatsapp">Send Slip on WhatsApp</a>
          <button type="button" class="btn btn-outline" id="shareRefBtn">Share Reference</button>
          <a href="index.html" class="btn btn-dark">Return to Homepage</a>
        </div>

        <div class="pdf-status-msg" id="pdfStatusMsg"></div>
      </div>
    `;

    const pdfBtn = document.getElementById("downloadPdfBtn");
    const pdfStatus = document.getElementById("pdfStatusMsg");

    pdfBtn.addEventListener("click", async () => {
      pdfBtn.disabled = true;
      pdfStatus.style.color = "var(--slate)";
      pdfStatus.textContent = "Generating PDF slip...";

      const result = await GT_PDF.downloadEnquirySlip(receipt, settings);
      pdfBtn.disabled = false;

      if (result.ok) {
        pdfStatus.style.color = "var(--green)";
        pdfStatus.textContent = `Downloaded: ${result.fileName}`;
      } else {
        pdfStatus.style.color = "var(--hero-red)";
        pdfStatus.textContent = result.error;
      }
    });

    document.getElementById("shareRefBtn").addEventListener("click", async () => {
      const shareText = `${settings.dealership_name} Enquiry Reference: ${receipt.ref_number} | Bike: ${receipt.bike_snapshot_name}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: `${settings.dealership_name} Enquiry`, text: shareText });
          return;
        } catch (_err) {}
      }
      if (navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(shareText);
          pdfStatus.style.color = "var(--green)";
          pdfStatus.textContent = `Reference copied: ${receipt.ref_number}`;
          return;
        } catch (_err) {}
      }
      alert(shareText);
    });
  }

  // Refresh-safe check: restore receipt without creating a duplicate submission
  if (refParam) {
    try {
      const cached = JSON.parse(sessionStorage.getItem(RECEIPT_CACHE_KEY) || "null");
      if (cached && cached.ref_number === refParam) {
        renderSuccessView(cached);
        return;
      }
    } catch (_err) {}
  }

  // Load bike summary (auto-attached if ?bike=id is passed)
  const availableBikes = await GT.fetchBikes({ availableOnly: true });
  let selectedBike = null;

  function renderSelectedSummary(bike) {
    const e = GT.escapeHtml;
    if (!bike) {
      summarySlot.innerHTML = `
        <span class="bike-meta-label" style="color:var(--hero-red);">Showroom Enquiry</span>
        <h2 style="font-size:20px;font-weight:800;margin:6px 0 8px;">General Motorcycle Enquiry</h2>
        <p style="font-size:13.5px;color:var(--slate);">
          Select a motorcycle from the dropdown in the form, or submit a general enquiry and our team will help you choose.
        </p>
      `;
      return;
    }

    const imgUrl = GT.getPrimaryImageUrl(bike);
    const isUsed = bike.category === "second-hand";
    const hasPrice = bike.price !== null && bike.price !== undefined;

    summarySlot.innerHTML = `
      <span class="bike-meta-label" style="color:var(--hero-red);">Selected Motorcycle</span>
      <div class="selected-bike-photo" style="margin-top:10px;">
        <img
          src="${e(imgUrl)}"
          alt="${e(bike.name)}"
          onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
        />
        <div class="photo-slot-fallback hidden">
          <span class="photo-slot-tag">${bike.is_demo ? "DEMO PHOTO" : "PHOTO"}</span>
          <span>${e(bike.name)}</span>
        </div>
      </div>
      <div class="bike-meta-label">${e(bike.brand)} &bull; ${isUsed ? "Second-Hand Bike" : e(bike.sub_category || "New Bike")}</div>
      <h2 style="font-size:20px;font-weight:800;margin:4px 0 8px;">${e(bike.name)}</h2>
      <div class="bike-card-price ${hasPrice ? "" : "unverified"}" style="margin-bottom:10px;">
        ${hasPrice ? GT.formatPrice(bike.price) : "Price Available at Showroom"}
      </div>
      <span class="avail-pill avail-available" style="position:static;display:inline-block;">${e(bike.availability)}</span>
    `;
  }

  if (preselectedBikeId) {
    selectedBike = await GT.fetchBikeBySlugOrId({ id: preselectedBikeId });
    if (selectedBike) {
      manualPickerWrap.classList.add("hidden");
      renderSelectedSummary(selectedBike);
    }
  }

  if (!selectedBike) {
    manualPickerWrap.classList.remove("hidden");
    manualSelect.innerHTML =
      `<option value="">-- General Enquiry (Or Select a Bike) --</option>` +
      availableBikes
        .map(
          (b) =>
            `<option value="${GT.escapeHtml(b.id)}">${GT.escapeHtml(b.name)} (${b.category === "second-hand" ? "Second-Hand" : "New"})</option>`
        )
        .join("");

    manualSelect.addEventListener("change", () => {
      selectedBike = availableBikes.find((b) => b.id === manualSelect.value) || null;
      renderSelectedSummary(selectedBike);
    });
    renderSelectedSummary(null);
  }

  // Conditional purpose panel toggling
  const purposeRadios = document.querySelectorAll('input[name="purpose"]');
  const panelVisit = document.getElementById("panelVisit");
  const panelCallback = document.getElementById("panelCallback");
  const panelFinance = document.getElementById("panelFinance");

  function syncPurposePanels() {
    const selected = document.querySelector('input[name="purpose"]:checked')?.value;
    document.querySelectorAll(".purpose-card").forEach((card) => {
      const inp = card.querySelector("input");
      card.classList.toggle("selected", Boolean(inp && inp.checked));
    });
    panelVisit.classList.toggle("hidden", selected !== "Showroom Visit / Test Ride");
    panelCallback.classList.toggle("hidden", selected !== "Request a Callback");
    panelFinance.classList.toggle("hidden", selected !== "Price, Finance & EMI Details");
  }

  purposeRadios.forEach((r) => r.addEventListener("change", syncPurposePanels));
  syncPurposePanels();

  // Prevent selecting past dates for Showroom Visit
  const visitDateEl = document.getElementById("visitDate");
  if (visitDateEl) visitDateEl.min = new Date().toISOString().split("T")[0];

  // Clean digits-only typing for Indian mobile input
  const mobileInput = document.getElementById("custMobile");
  mobileInput.addEventListener("input", () => {
    mobileInput.value = mobileInput.value.replace(/\D/g, "").slice(0, 10);
  });

  // Inline Validation Helpers
  function clearValidation() {
    errorBanner.classList.add("hidden");
    ["errCustName", "errCustMobile", "errCustEmail", "errConsent"].forEach((id) => {
      document.getElementById(id).classList.add("hidden");
    });
    ["custName", "custMobile", "custEmail"].forEach((id) => {
      document.getElementById(id).classList.remove("input-invalid");
    });
  }

  function setFieldError(inputId, errId, msg) {
    const errEl = document.getElementById(errId);
    errEl.textContent = msg;
    errEl.classList.remove("hidden");
    if (inputId) document.getElementById(inputId).classList.add("input-invalid");
  }

  let isSubmitting = false;

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (isSubmitting) return;
    clearValidation();

    const customer_name = document.getElementById("custName").value.trim();
    const mobile = mobileInput.value.replace(/\D/g, "");
    const city_area = document.getElementById("custCity").value.trim();
    const email = document.getElementById("custEmail").value.trim();
    const purpose = document.querySelector('input[name="purpose"]:checked')?.value || "";
    const message = document.getElementById("custMessage").value.trim();
    const consent_given = document.getElementById("consentCheck").checked;
    const website_hp = document.getElementById("websiteHp").value;

    let hasError = false;
    if (customer_name.length < 2) {
      setFieldError("custName", "errCustName", "Please enter your full name (at least 2 characters).");
      hasError = true;
    }
    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      setFieldError("custMobile", "errCustMobile", "Enter a valid 10-digit Indian mobile number starting with 6–9.");
      hasError = true;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("custEmail", "errCustEmail", "Please enter a valid email address or leave it blank.");
      hasError = true;
    }
    if (!consent_given) {
      setFieldError(null, "errConsent", "Please tick the contact consent checkbox to submit your enquiry.");
      hasError = true;
    }

    if (hasError) {
      errorBanner.textContent = "Please fix the highlighted fields before submitting.";
      errorBanner.classList.remove("hidden");
      return;
    }

    const payload = {
      bike_id: selectedBike ? selectedBike.id : null,
      customer_name,
      mobile,
      city_area: city_area || null,
      email: email || null,
      purpose,
      visit_date: purpose === "Showroom Visit / Test Ride" ? visitDateEl.value || null : null,
      visit_time: purpose === "Showroom Visit / Test Ride" ? document.getElementById("visitTime").value || null : null,
      callback_time: purpose === "Request a Callback" ? document.getElementById("callbackTime").value || null : null,
      down_payment: purpose === "Price, Finance & EMI Details" ? document.getElementById("downPayment").value || null : null,
      exchange_old_bike:
        purpose === "Price, Finance & EMI Details"
          ? document.getElementById("exchangeOldBike").value === "yes"
          : false,
      message: message || null,
      consent_given: true,
      website_hp,
    };

    isSubmitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting Enquiry...";

    try {
      let receipt = null;

      if (GT.isDemoMode) {
        // Honest Phase 3 preview until Supabase is connected in Phase 5
        await new Promise((res) => setTimeout(res, 450));
        const randCode = Math.random().toString(36).slice(2, 6).toUpperCase();
        receipt = {
          ref_number: `DEMO-${new Date().getFullYear()}-${randCode}`,
          customer_name,
          mobile,
          city_area: payload.city_area,
          bike_snapshot_name: selectedBike ? selectedBike.name : "General Showroom Enquiry [DEMO]",
          bike_snapshot_category: selectedBike ? selectedBike.category : "new",
          bike_snapshot_price: selectedBike ? selectedBike.price : null,
          purpose,
          visit_date: payload.visit_date,
          visit_time: payload.visit_time,
          callback_time: payload.callback_time,
          down_payment: payload.down_payment,
          exchange_old_bike: payload.exchange_old_bike,
          created_at: new Date().toISOString(),
          is_demo: true,
        };
      } else {
        // Real server-side validated submission (connected in Phase 5)
        const endpoint = `${GT_CONFIG.SUPABASE_URL.replace(/\/$/, "")}/functions/v1/submit-enquiry`;
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: GT_CONFIG.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${GT_CONFIG.SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!response.ok || !data.receipt) {
          throw new Error(data.error || "Could not submit your enquiry. Please try again.");
        }
        receipt = data.receipt;
      }

      sessionStorage.setItem(RECEIPT_CACHE_KEY, JSON.stringify(receipt));
      window.history.replaceState({}, "", `${window.location.pathname}?ref=${encodeURIComponent(receipt.ref_number)}`);
      renderSuccessView(receipt);
    } catch (err) {
      errorBanner.textContent = err.message || "Submission failed. Please try again or call the showroom.";
      errorBanner.classList.remove("hidden");
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Enquiry";
    }
  });
})();