// =============================================================================
// GUPTA TRADERS — CLIENT-SIDE PDF ENQUIRY SLIP GENERATOR (PHASE 3)
// =============================================================================

window.GT_PDF = (function () {
  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  function formatDateTime(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Safely attempts to load assets/hero-logo.png as PNG Data URL without crashing if absent
  function loadLogoDataUrl(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          resolve({
            dataUrl: canvas.toDataURL("image/png"),
            ratio: img.naturalWidth / Math.max(1, img.naturalHeight),
          });
        } catch (_e) {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function downloadEnquirySlip(receipt, settings) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      return { ok: false, error: "PDF generator library could not load. Please check your internet connection." };
    }

    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();

      // Header Banner (Deep Charcoal + Hero Crimson Accent)
      doc.setFillColor(24, 26, 31);
      doc.rect(0, 0, pageW, 96, "F");
      doc.setFillColor(217, 27, 36);
      doc.rect(0, 96, pageW, 5, "F");

      const logo = await loadLogoDataUrl(window.GT_CONFIG?.LOGO_PATH);
      let textStartX = 40;
      if (logo && logo.dataUrl) {
        const logoH = 34;
        const logoW = Math.min(95, logoH * logo.ratio);
        doc.addImage(logo.dataUrl, "PNG", 40, 28, logoW, logoH);
        textStartX = 40 + logoW + 14;
      }

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text(settings.dealership_name || "GUPTA TRADERS", textStartX, 44);

      doc.setFont("helvetica", "italic");
      doc.setFontSize(11);
      doc.setTextColor(252, 165, 165);
      doc.text(settings.tagline || "Ride Your Dream...", textStartX, 62);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(203, 210, 223);
      doc.text("Hero Motorcycle Dealership & Pre-Owned Sales", textStartX, 78);

      // Right Side Reference Block
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text("ENQUIRY ACKNOWLEDGEMENT SLIP", pageW - 40, 44, { align: "right" });
      doc.setFontSize(12);
      doc.setTextColor(253, 224, 71);
      doc.text(`Ref: ${receipt.ref_number}`, pageW - 40, 64, { align: "right" });

      let y = 130;

      if (receipt.is_demo) {
        doc.setFillColor(254, 243, 199);
        doc.rect(40, y - 14, pageW - 80, 28, "F");
        doc.setTextColor(120, 53, 15);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.text(
          "[DEMO MODE SLIP] — Development preview only. Not submitted to live Gupta Traders database.",
          50,
          y + 4
        );
        y += 34;
      }

      function drawSection(title) {
        doc.setFillColor(244, 245, 247);
        doc.rect(40, y, pageW - 80, 24, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(24, 26, 31);
        doc.text(title, 50, y + 16);
        y += 38;
      }

      function drawField(label, value) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(92, 98, 112);
        doc.text(label, 50, y);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(24, 26, 31);
        const lines = doc.splitTextToSize(String(value || "—"), pageW - 255);
        doc.text(lines, 215, y);
        y += Math.max(20, lines.length * 14 + 6);
      }

      drawSection("1. Customer & Reference Information");
      drawField("Reference Number:", receipt.ref_number);
      drawField("Submitted Date & Time:", formatDateTime(receipt.created_at));
      drawField("Customer Name:", receipt.customer_name);
      drawField("Mobile Number:", receipt.mobile);
      if (receipt.city_area) drawField("City / Area:", receipt.city_area);

      y += 8;
      drawSection("2. Selected Motorcycle & Enquiry Purpose");
      drawField("Selected Bike:", receipt.bike_snapshot_name);
      drawField(
        "Category:",
        receipt.bike_snapshot_category === "second-hand" ? "Second-Hand / Pre-Owned" : "New Bike"
      );
      if (receipt.bike_snapshot_price !== null && receipt.bike_snapshot_price !== undefined) {
        drawField("Displayed Price:", GT.formatPrice(receipt.bike_snapshot_price));
      }
      drawField("Enquiry Purpose:", receipt.purpose);

      if (receipt.visit_date || receipt.visit_time) {
        drawField("Preferred Visit Date:", receipt.visit_date ? formatDate(receipt.visit_date) : "Not specified");
        drawField("Preferred Time Slot:", receipt.visit_time || "Not specified");
      }
      if (receipt.callback_time) {
        drawField("Preferred Callback Time:", receipt.callback_time);
      }
      if (receipt.down_payment) {
        drawField("Approx. Down Payment:", receipt.down_payment);
        drawField("Old Bike Exchange:", receipt.exchange_old_bike ? "Yes" : "No");
      }

      y += 8;
      drawSection("3. Showroom Contact Details");
      drawField("Dealership:", settings.dealership_name || "GUPTA TRADERS");
      drawField("Showroom Phone:", settings.phone || "—");
      drawField("Showroom Address:", settings.address || "—");
      drawField("Opening Hours:", settings.opening_hours || "—");

      // Mandatory Prominent Disclaimer
      y += 18;
      doc.setDrawColor(217, 27, 36);
      doc.setLineWidth(1.2);
      doc.rect(40, y, pageW - 80, 56);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(181, 18, 26);
      doc.text("IMPORTANT DISCLAIMER:", 52, y + 18);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(24, 26, 31);
      const disclaimer =
        "This is an enquiry acknowledgement slip only, not a confirmed vehicle purchase invoice or guaranteed showroom appointment.";
      doc.text(doc.splitTextToSize(disclaimer, pageW - 104), 52, y + 34);

      const fileName = `${receipt.ref_number}-Gupta-Traders-Enquiry.pdf`;
      doc.save(fileName);
      return { ok: true, fileName };
    } catch (err) {
      return { ok: false, error: err?.message || "Failed to generate PDF slip." };
    }
  }

  return {
    formatDate,
    formatDateTime,
    downloadEnquirySlip,
  };
})();