// =============================================================================
// GUPTA TRADERS — PRIVATE ADMIN PANEL CONTROLLER (4 MODULES — PHASE 4)
// =============================================================================

(async function () {
  const isDemoPreview = GT.isDemoMode && sessionStorage.getItem("gt_admin_demo_preview") === "1";
  let currentAdminEmail = "demo-preview@local";

  // ---------------------------------------------------------------------------
  // 1. STRICT SESSION & ADMIN ROLE VERIFICATION
  // ---------------------------------------------------------------------------
  if (GT.isDemoMode) {
    if (!isDemoPreview) {
      window.location.href = "login.html";
      return;
    }
    document.getElementById("adminDemoBanner").classList.remove("hidden");
  } else {
    const { data, error } = await GT.supabase.auth.getSession();
    const user = data?.session?.user;
    if (error || !user || user.app_metadata?.role !== "admin") {
      await GT.supabase.auth.signOut();
      window.location.href = "login.html";
      return;
    }
    currentAdminEmail = user.email;
  }

  document.getElementById("adminIdentity").textContent = currentAdminEmail;

  // ---------------------------------------------------------------------------
  // 2. LOCAL HELPERS
  // ---------------------------------------------------------------------------
  const state = {
    bikes: [],
    enquiries: [],
    settings: null,
    editingPhotos: [], // { id?, storage_path?, public_url?, previewUrl?, file?, angle_label, is_primary, isExisting }
    removedExistingPhotos: [],
  };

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

  function resolveAdminAsset(url) {
    if (!url) return "";
    if (/^https?:\/\//i.test(url) || url.startsWith("blob:") || url.startsWith("data:")) return url;
    return "../" + url.replace(/^\/+/, "");
  }

  function showToast(message, type = "ok") {
    const toast = document.getElementById("adminToast");
    toast.textContent = message;
    toast.className = `alert ${type === "err" ? "alert-err" : type === "warn" ? "alert-warn" : "alert-ok"}`;
    toast.classList.remove("hidden");
    clearTimeout(window.__gtToastTimer);
    window.__gtToastTimer = setTimeout(() => toast.classList.add("hidden"), 4500);
  }

  function statusBadgeClass(status) {
    if (status === "New") return "b-new";
    if (status === "Contacted") return "b-contacted";
    if (status === "Visit Scheduled") return "b-visit";
    if (status === "Converted / Sold") return "b-sold";
    return "b-closed";
  }

  // ---------------------------------------------------------------------------
  // 3. SIDEBAR NAVIGATION & LOGOUT
  // ---------------------------------------------------------------------------
  const moduleTitles = {
    dashboard: "Dashboard",
    bikes: "Manage Bikes",
    enquiries: "Enquiries, Visits & Follow-ups",
    settings: "Business Settings",
  };

  function switchModule(modKey) {
    document.querySelectorAll(".nav-item-btn[data-module]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.module === modKey);
    });
    Object.keys(moduleTitles).forEach((k) => {
      document.getElementById(`mod-${k}`).classList.toggle("hidden", k !== modKey);
    });
    document.getElementById("moduleHeading").textContent = moduleTitles[modKey] || "Admin";
  }

  document.querySelectorAll(".nav-item-btn[data-module]").forEach((btn) => {
    btn.addEventListener("click", () => switchModule(btn.dataset.module));
  });

  document.getElementById("dashAllEnqBtn").addEventListener("click", () => switchModule("enquiries"));
  document.getElementById("topViewNewEnqBtn").addEventListener("click", () => {
    document.getElementById("enqStatusFilter").value = "New";
    renderEnquiriesTable();
    switchModule("enquiries");
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    sessionStorage.removeItem("gt_admin_demo_preview");
    if (!GT.isDemoMode) await GT.supabase.auth.signOut();
    window.location.href = "login.html";
  });

  // ---------------------------------------------------------------------------
  // 4. LOAD ALL LIVE DATA
  // ---------------------------------------------------------------------------
  async function loadAllData() {
    state.settings = await GT.fetchSettings();
    state.bikes = await GT.fetchBikes();

    if (GT.isDemoMode) {
      // Strictly zero fake enquiry numbers in demo mode
      state.enquiries = [];
    } else {
      const { data, error } = await GT.supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        showToast("Could not fetch enquiries: " + error.message, "err");
      } else {
        state.enquiries = data || [];
      }
    }

    document.getElementById("navBikesCount").textContent = String(state.bikes.length);
    document.getElementById("navNewEnqCount").textContent = String(
      state.enquiries.filter((e) => e.status === "New").length
    );

    renderDashboard();
    renderBikesTable();
    renderEnquiriesTable();
    populateSettingsForm();
  }

  // ---------------------------------------------------------------------------
  // MODULE 1 — DASHBOARD OVERVIEW
  // ---------------------------------------------------------------------------
  function renderDashboard() {
    const todayStr = new Date().toISOString().split("T")[0];
    const totalBikes = state.bikes.length;
    const newBikes = state.bikes.filter((b) => b.category === "new").length;
    const usedBikes = state.bikes.filter((b) => b.category === "second-hand").length;
    const availBikes = state.bikes.filter((b) => b.availability === "Available").length;
    const soldBikes = state.bikes.filter((b) => b.availability === "Sold").length;

    const newEnq = state.enquiries.filter((e) => e.status === "New").length;
    const visitsToday = state.enquiries.filter((e) => e.visit_date === todayStr).length;
    const pendingFollow = state.enquiries.filter(
      (e) =>
        e.next_followup_date &&
        e.next_followup_date <= todayStr &&
        e.status !== "Converted / Sold" &&
        e.status !== "Not Interested"
    ).length;

    document.getElementById("kpiGrid").innerHTML = `
      <div class="kpi-card"><span>Total Bikes</span><strong>${totalBikes}</strong></div>
      <div class="kpi-card"><span>New Bikes</span><strong>${newBikes}</strong></div>
      <div class="kpi-card"><span>Second-Hand Bikes</span><strong>${usedBikes}</strong></div>
      <div class="kpi-card kpi-green"><span>Available Bikes</span><strong>${availBikes}</strong></div>
      <div class="kpi-card"><span>Sold Bikes</span><strong>${soldBikes}</strong></div>
      <div class="kpi-card kpi-red"><span>New Enquiries</span><strong>${newEnq}</strong></div>
      <div class="kpi-card kpi-amber"><span>Today's Scheduled Visits</span><strong>${visitsToday}</strong></div>
      <div class="kpi-card kpi-amber"><span>Pending Follow-ups</span><strong>${pendingFollow}</strong></div>
    `;

    const tbody = document.getElementById("dashRecentBody");
    const e = GT.escapeHtml;

    if (!state.enquiries.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--slate);padding:26px;">${
        GT.isDemoMode
          ? "[DEMO MODE] Connect Supabase in Phase 5 to view real customer enquiries here."
          : "No customer enquiries submitted yet."
      }</td></tr>`;
      return;
    }

    tbody.innerHTML = state.enquiries
      .slice(0, 8)
      .map((item) => {
        const waUrl = GT.buildWhatsAppUrl(
          item.mobile,
          `Hello ${item.customer_name}, contacting you from ${state.settings.dealership_name} regarding your enquiry (${item.ref_number}) for ${item.bike_snapshot_name}.`
        );
        return `
          <tr>
            <td><strong>${e(item.customer_name)}</strong><br><small style="color:var(--slate);">${e(item.ref_number)}</small></td>
            <td>${e(item.mobile)}</td>
            <td>${e(item.bike_snapshot_name)}</td>
            <td>${e(item.purpose)}</td>
            <td>${formatDate(item.created_at)}</td>
            <td><span class="badge ${statusBadgeClass(item.status)}">${e(item.status)}</span></td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-outline btn-xs" onclick="window.__openEnquiry('${e(item.id)}')">View</button>
              <a class="btn btn-dark btn-xs" href="tel:+91${e(item.mobile)}">Call</a>
              <a class="btn btn-green btn-xs" href="${e(waUrl)}" target="_blank" rel="noopener">WhatsApp</a>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // ---------------------------------------------------------------------------
  // MODULE 2 — MANAGE BIKES & MULTI-PHOTO UPLOADER
  // ---------------------------------------------------------------------------
  function renderBikesTable() {
    const q = (document.getElementById("bikeSearchInput").value || "").trim().toLowerCase();
    const cat = document.getElementById("bikeCatFilter").value;
    const avail = document.getElementById("bikeAvailFilter").value;
    const e = GT.escapeHtml;

    const list = state.bikes.filter((b) => {
      if (q && !b.name.toLowerCase().includes(q) && !(b.brand || "").toLowerCase().includes(q)) return false;
      if (cat !== "all" && b.category !== cat) return false;
      if (avail !== "all" && b.availability !== avail) return false;
      return true;
    });

    const tbody = document.getElementById("bikesTableBody");
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--slate);padding:26px;">No motorcycles match your filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map((b) => {
        const imgUrl = resolveAdminAsset(GT.getPrimaryImageUrl(b));
        const availBadge =
          b.availability === "Available" ? "b-sold" : b.availability === "Sold" ? "b-closed" : "b-visit";

        return `
          <tr>
            <td>
              <div class="bike-thumb-cell">
                ${
                  imgUrl
                    ? `<img src="${e(imgUrl)}" alt="${e(b.name)}" onerror="this.remove(); this.parentElement.textContent='NO IMG';" />`
                    : "NO IMG"
                }
              </div>
            </td>
            <td>
              <strong>${e(b.name)}</strong><br>
              <small style="color:var(--slate);">${e(b.brand)} &bull; ${e(b.sub_category || "")}</small>
            </td>
            <td>${b.category === "second-hand" ? "Second-Hand" : "New"}</td>
            <td><strong>${b.price !== null && b.price !== undefined ? GT.formatPrice(b.price) : "—"}</strong></td>
            <td><span class="badge ${availBadge}">${e(b.availability)}</span></td>
            <td>
              <button type="button" class="btn btn-outline btn-xs" onclick="window.__toggleFeatured('${e(b.id)}')">
                ${b.is_featured ? "★ Featured" : "☆ Normal"}
              </button>
            </td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-outline btn-xs" onclick="window.__editBike('${e(b.id)}')">Edit</button>
              <button type="button" class="btn btn-outline btn-xs" onclick="window.__toggleSold('${e(b.id)}')">
                ${b.availability === "Sold" ? "Mark Available" : "Mark Sold"}
              </button>
              <button type="button" class="btn btn-danger btn-xs" onclick="window.__deleteBike('${e(b.id)}')">Delete</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  ["bikeSearchInput", "bikeCatFilter", "bikeAvailFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderBikesTable);
  });

  // Client-side image compression before uploading to Supabase Storage
  function compressImageToWebP(file) {
    return new Promise((resolve, reject) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return reject(new Error(`Unsupported file type (${file.name}). Use JPEG, PNG, or WebP.`));
      }
      if (file.size > 10 * 1024 * 1024) {
        return reject(new Error(`File too large (${file.name}). Max 10 MB before compression.`));
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 1280;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            (blob) => {
              if (!blob) return reject(new Error("Image compression failed."));
              resolve(blob);
            },
            "image/webp",
            0.82
          );
        };
        img.onerror = () => reject(new Error("Could not decode image: " + file.name));
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const bikeModal = document.getElementById("bikeModal");
  const bikeCategoryEl = document.getElementById("bikeCategory");
  const usedFieldsWrap = document.getElementById("usedFieldsWrap");

  bikeCategoryEl.addEventListener("change", () => {
    usedFieldsWrap.classList.toggle("hidden", bikeCategoryEl.value !== "second-hand");
  });

  function renderPhotoPreviews() {
    const grid = document.getElementById("photoPreviewGrid");
    const e = GT.escapeHtml;
    if (!state.editingPhotos.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;font-size:12.5px;color:var(--slate);">No photographs selected yet. Choose one or more photos above.</div>`;
      return;
    }

    grid.innerHTML = state.editingPhotos
      .map((ph, idx) => {
        const src = ph.previewUrl || resolveAdminAsset(ph.public_url);
        return `
          <div class="photo-tile">
            <img src="${e(src)}" alt="Preview ${idx + 1}" onerror="this.style.opacity='0.25';" />
            <select class="select" style="padding:4px 6px;font-size:11.5px;" onchange="window.__setPhotoAngle(${idx}, this.value)">
              ${["Side View", "Front View", "Rear View", "Meter / Dashboard", "Other View"]
                .map((lbl) => `<option value="${lbl}" ${ph.angle_label === lbl ? "selected" : ""}>${lbl}</option>`)
                .join("")}
            </select>
            <div class="photo-tile-controls">
              <button type="button" class="btn ${ph.is_primary ? "btn-primary" : "btn-outline"} btn-xs" onclick="window.__setPrimaryPhoto(${idx})">
                ${ph.is_primary ? "Main ★" : "Set Main"}
              </button>
              ${idx > 0 ? `<button type="button" class="btn btn-outline btn-xs" onclick="window.__movePhoto(${idx}, -1)" title="Move Left">&larr;</button>` : ""}
              ${idx < state.editingPhotos.length - 1 ? `<button type="button" class="btn btn-outline btn-xs" onclick="window.__movePhoto(${idx}, 1)" title="Move Right">&rarr;</button>` : ""}
              <button type="button" class="btn btn-danger btn-xs" onclick="window.__removePhoto(${idx})" title="Remove">&times;</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  window.__setPhotoAngle = (idx, val) => {
    if (state.editingPhotos[idx]) state.editingPhotos[idx].angle_label = val;
  };

  window.__setPrimaryPhoto = (idx) => {
    state.editingPhotos.forEach((p, i) => (p.is_primary = i === idx));
    renderPhotoPreviews();
  };

  window.__movePhoto = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= state.editingPhotos.length) return;
    [state.editingPhotos[idx], state.editingPhotos[target]] = [
      state.editingPhotos[target],
      state.editingPhotos[idx],
    ];
    renderPhotoPreviews();
  };

  window.__removePhoto = (idx) => {
    const [removed] = state.editingPhotos.splice(idx, 1);
    if (removed && removed.isExisting) state.removedExistingPhotos.push(removed);
    if (state.editingPhotos.length && !state.editingPhotos.some((p) => p.is_primary)) {
      state.editingPhotos[0].is_primary = true;
    }
    renderPhotoPreviews();
  };

  document.getElementById("bikePhotoInput").addEventListener("change", (ev) => {
    const files = Array.from(ev.target.files || []);
    files.forEach((file) => {
      state.editingPhotos.push({
        file,
        previewUrl: URL.createObjectURL(file),
        angle_label: "Side View",
        is_primary: state.editingPhotos.length === 0,
        isExisting: false,
      });
    });
    ev.target.value = "";
    renderPhotoPreviews();
  });

  function openBikeModal(bike = null) {
    document.getElementById("bikeForm").reset();
    document.getElementById("bikeIdField").value = bike ? bike.id : "";
    document.getElementById("bikeModalTitle").textContent = bike ? "Edit Motorcycle" : "Add New Bike";
    state.removedExistingPhotos = [];

    if (bike) {
      bikeCategoryEl.value = bike.category;
      document.getElementById("bikeSubCat").value = bike.sub_category || "Commuter";
      document.getElementById("bikeBrand").value = bike.brand || "Hero";
      document.getElementById("bikeName").value = bike.name || "";
      document.getElementById("bikePrice").value = bike.price ?? "";
      document.getElementById("bikeAvailability").value = bike.availability || "Available";
      document.getElementById("bikeEngine").value = bike.engine_cc || "";
      document.getElementById("bikeMileage").value = bike.mileage || "";
      document.getElementById("bikeYear").value = bike.manufacturing_year ?? "";
      document.getElementById("bikeKm").value = bike.km_driven ?? "";
      document.getElementById("bikeOwner").value = bike.owner_status || "";
      document.getElementById("bikeCondition").value = bike.condition_note || "";
      document.getElementById("bikeDescription").value = bike.description || "";
      document.getElementById("bikeFeatured").checked = Boolean(bike.is_featured);

      document.getElementById("bikeColours").value = (bike.colours || [])
        .map((c) => `${c.name}:${c.hex}`)
        .join("\n");
      document.getElementById("bikeSpecs").value = (bike.specs || [])
        .map((s) => `${s.label}:${s.value}`)
        .join("\n");
      document.getElementById("bikeFeatures").value = (bike.features || []).join("\n");

      state.editingPhotos = [...(bike.bike_images || [])]
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((img) => ({ ...img, isExisting: true }));
    } else {
      state.editingPhotos = [];
    }

    usedFieldsWrap.classList.toggle("hidden", bikeCategoryEl.value !== "second-hand");
    renderPhotoPreviews();
    bikeModal.classList.remove("hidden");
  }

  document.getElementById("topAddBikeBtn").addEventListener("click", () => openBikeModal(null));
  document.getElementById("bikesAddBtn").addEventListener("click", () => openBikeModal(null));
  document.getElementById("closeBikeModal").addEventListener("click", () => bikeModal.classList.add("hidden"));
  document.getElementById("cancelBikeModal").addEventListener("click", () => bikeModal.classList.add("hidden"));

  window.__editBike = (id) => {
    const bike = state.bikes.find((b) => b.id === id);
    if (bike) openBikeModal(bike);
  };

  function generateSlug(name) {
    return (
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      Math.random().toString(36).slice(2, 6)
    );
  }

  document.getElementById("bikeForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (GT.isDemoMode) {
      showToast("Connect Supabase in Phase 5 to save motorcycles and upload photos to Storage.", "warn");
      return;
    }

    const saveBtn = document.getElementById("saveBikeBtn");
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving & Uploading...";

    try {
      const existingId = document.getElementById("bikeIdField").value;
      const name = document.getElementById("bikeName").value.trim();
      const priceRaw = document.getElementById("bikePrice").value.trim();
      const yearRaw = document.getElementById("bikeYear").value.trim();
      const kmRaw = document.getElementById("bikeKm").value.trim();

      const colours = document
        .getElementById("bikeColours")
        .value.split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [cName, hex] = line.split(":");
          return { name: (cName || "").trim(), hex: (hex || "#181A1F").trim() };
        });

      const specs = document
        .getElementById("bikeSpecs")
        .value.split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const sep = line.indexOf(":");
          return sep > 0 ? { label: line.slice(0, sep).trim(), value: line.slice(sep + 1).trim() } : null;
        })
        .filter(Boolean);

      const features = document
        .getElementById("bikeFeatures")
        .value.split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        category: bikeCategoryEl.value,
        sub_category: document.getElementById("bikeSubCat").value,
        brand: document.getElementById("bikeBrand").value.trim() || "Hero",
        name,
        price: priceRaw === "" ? null : Number(priceRaw),
        manufacturing_year: yearRaw === "" ? null : Number(yearRaw),
        km_driven: kmRaw === "" ? null : Number(kmRaw),
        owner_status: document.getElementById("bikeOwner").value.trim() || null,
        condition_note: document.getElementById("bikeCondition").value.trim() || null,
        engine_cc: document.getElementById("bikeEngine").value.trim() || null,
        mileage: document.getElementById("bikeMileage").value.trim() || null,
        colours,
        specs,
        features,
        description: document.getElementById("bikeDescription").value.trim() || null,
        availability: document.getElementById("bikeAvailability").value,
        is_featured: document.getElementById("bikeFeatured").checked,
        is_demo: false,
      };

      let bikeId = existingId;
      if (existingId) {
        const { error } = await GT.supabase.from("bikes").update(payload).eq("id", existingId);
        if (error) throw error;
      } else {
        payload.slug = generateSlug(name);
        const { data, error } = await GT.supabase.from("bikes").insert(payload).select("id").single();
        if (error) throw error;
        bikeId = data.id;
      }

      // Remove deliberately deleted existing images from Storage & DB (no orphan files)
      for (const rem of state.removedExistingPhotos) {
        if (rem.storage_path) {
          await GT.supabase.storage.from("bike-photos").remove([rem.storage_path]);
        }
        if (rem.id) {
          await GT.supabase.from("bike_images").delete().eq("id", rem.id);
        }
      }

      // Preserve & update existing images; compress and upload new images
      for (let i = 0; i < state.editingPhotos.length; i++) {
        const ph = state.editingPhotos[i];
        if (ph.isExisting && ph.id) {
          await GT.supabase
            .from("bike_images")
            .update({ angle_label: ph.angle_label, is_primary: ph.is_primary, sort_order: i })
            .eq("id", ph.id);
        } else if (ph.file) {
          const webpBlob = await compressImageToWebP(ph.file);
          const storagePath = `${bikeId}/${Date.now()}-${i}.webp`;
          const { error: upErr } = await GT.supabase.storage
            .from("bike-photos")
            .upload(storagePath, webpBlob, { contentType: "image/webp", upsert: false });
          if (upErr) throw upErr;

          const { data: pubData } = GT.supabase.storage.from("bike-photos").getPublicUrl(storagePath);
          const { error: imgRowErr } = await GT.supabase.from("bike_images").insert({
            bike_id: bikeId,
            storage_path: storagePath,
            public_url: pubData.publicUrl,
            angle_label: ph.angle_label,
            is_primary: ph.is_primary,
            sort_order: i,
          });
          if (imgRowErr) throw imgRowErr;
        }
      }

      bikeModal.classList.add("hidden");
      showToast("Motorcycle saved and synced live to the public website.");
      await loadAllData();
    } catch (err) {
      showToast("Error saving bike: " + err.message, "err");
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save Motorcycle";
    }
  });

  window.__toggleSold = async (id) => {
    if (GT.isDemoMode) return showToast("Connect Supabase in Phase 5 to update stock status.", "warn");
    const bike = state.bikes.find((b) => b.id === id);
    if (!bike) return;
    const nextStatus = bike.availability === "Sold" ? "Available" : "Sold";
    const { error } = await GT.supabase.from("bikes").update({ availability: nextStatus }).eq("id", id);
    if (error) return showToast(error.message, "err");
    showToast(`Updated "${bike.name}" to ${nextStatus}.`);
    await loadAllData();
  };

  window.__toggleFeatured = async (id) => {
    if (GT.isDemoMode) return showToast("Connect Supabase in Phase 5 to update featured bikes.", "warn");
    const bike = state.bikes.find((b) => b.id === id);
    if (!bike) return;
    const { error } = await GT.supabase.from("bikes").update({ is_featured: !bike.is_featured }).eq("id", id);
    if (error) return showToast(error.message, "err");
    await loadAllData();
  };

  window.__deleteBike = async (id) => {
    if (GT.isDemoMode) return showToast("Connect Supabase in Phase 5 to delete motorcycles.", "warn");
    const bike = state.bikes.find((b) => b.id === id);
    if (!bike || !confirm(`Delete "${bike.name}" and all its uploaded photos permanently?`)) return;

    const paths = (bike.bike_images || []).map((img) => img.storage_path).filter(Boolean);
    if (paths.length) {
      await GT.supabase.storage.from("bike-photos").remove(paths);
    }
    const { error } = await GT.supabase.from("bikes").delete().eq("id", id);
    if (error) return showToast(error.message, "err");
    showToast("Motorcycle and storage photos deleted.");
    await loadAllData();
  };

  // ---------------------------------------------------------------------------
  // MODULE 3 — ENQUIRIES, MANUAL SHOWROOM VISITS, FOLLOW-UPS & CSV EXPORT
  // ---------------------------------------------------------------------------
  function getFilteredEnquiries() {
    const q = (document.getElementById("enqSearchInput").value || "").trim().toLowerCase();
    const st = document.getElementById("enqStatusFilter").value;
    const fl = document.getElementById("enqFollowFilter").value;
    const todayStr = new Date().toISOString().split("T")[0];

    return state.enquiries.filter((item) => {
      if (
        q &&
        !item.customer_name.toLowerCase().includes(q) &&
        !item.mobile.includes(q) &&
        !item.ref_number.toLowerCase().includes(q) &&
        !item.bike_snapshot_name.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (st !== "all" && item.status !== st) return false;
      const isOpen = item.status !== "Converted / Sold" && item.status !== "Not Interested";
      if (fl === "today" && item.next_followup_date !== todayStr) return false;
      if (fl === "overdue" && !(item.next_followup_date && item.next_followup_date < todayStr && isOpen)) return false;
      if (fl === "pending" && !(item.next_followup_date && item.next_followup_date <= todayStr && isOpen)) return false;
      if (fl === "visits-today" && item.visit_date !== todayStr) return false;
      return true;
    });
  }

  function renderEnquiriesTable() {
    const list = getFilteredEnquiries();
    const tbody = document.getElementById("enquiriesTableBody");
    const e = GT.escapeHtml;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--slate);padding:26px;">${
        GT.isDemoMode
          ? "[DEMO MODE] Real enquiries submitted via book.html will appear here once Supabase is connected in Phase 5."
          : "No enquiries match your current filters."
      }</td></tr>`;
      return;
    }

    tbody.innerHTML = list
      .map((item) => {
        const waUrl = GT.buildWhatsAppUrl(
          item.mobile,
          `Hello ${item.customer_name}, contacting you from ${state.settings.dealership_name} regarding your enquiry ${item.ref_number} for ${item.bike_snapshot_name}.`
        );
        return `
          <tr>
            <td><strong>${e(item.customer_name)}</strong><br><small style="color:var(--slate);">${e(item.ref_number)}</small></td>
            <td>${e(item.mobile)}</td>
            <td>${e(item.bike_snapshot_name)}</td>
            <td>
              ${e(item.purpose)}
              ${item.visited_at ? `<br><span class="badge b-sold">Visited</span>` : ""}
            </td>
            <td>${formatDate(item.created_at)}</td>
            <td><span class="badge ${statusBadgeClass(item.status)}">${e(item.status)}</span></td>
            <td>${item.next_followup_date ? formatDate(item.next_followup_date) : "—"}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-outline btn-xs" onclick="window.__openEnquiry('${e(item.id)}')">Details</button>
              <a class="btn btn-dark btn-xs" href="tel:+91${e(item.mobile)}">Call</a>
              <a class="btn btn-green btn-xs" href="${e(waUrl)}" target="_blank" rel="noopener">WA</a>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  ["enqSearchInput", "enqStatusFilter", "enqFollowFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderEnquiriesTable);
  });

  const enquiryModal = document.getElementById("enquiryModal");
  document.getElementById("closeEnqModal").addEventListener("click", () => enquiryModal.classList.add("hidden"));

  window.__openEnquiry = async (id) => {
    const item = state.enquiries.find((x) => x.id === id);
    if (!item) return;
    const e = GT.escapeHtml;

    let history = [];
    if (!GT.isDemoMode) {
      const { data } = await GT.supabase
        .from("enquiry_history")
        .select("*")
        .eq("enquiry_id", id)
        .order("created_at", { ascending: false });
      history = data || [];
    }

    const waUrl = GT.buildWhatsAppUrl(
      item.mobile,
      `Hello ${item.customer_name}, calling from ${state.settings.dealership_name} regarding ${item.bike_snapshot_name} (Ref: ${item.ref_number}).`
    );

    document.getElementById("enqModalTitle").textContent = `${item.ref_number} — ${item.customer_name}`;
    document.getElementById("enqModalBody").innerHTML = `
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="detail-info-box">
          <h4>Customer Information</h4>
          <div>Name: <strong>${e(item.customer_name)}</strong></div>
          <div>Mobile: <strong>${e(item.mobile)}</strong></div>
          <div>Email: ${e(item.email || "—")}</div>
          <div>City / Area: ${e(item.city_area || "—")}</div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <a class="btn btn-dark btn-xs" href="tel:+91${e(item.mobile)}">Call Customer</a>
            <a class="btn btn-green btn-xs" href="${e(waUrl)}" target="_blank" rel="noopener">WhatsApp Customer</a>
          </div>
        </div>

        <div class="detail-info-box">
          <h4>Bike &amp; Enquiry Details</h4>
          <div>Bike: <strong>${e(item.bike_snapshot_name)}</strong></div>
          <div>Category: ${e(item.bike_snapshot_category)}</div>
          <div>Price Snapshot: ${item.bike_snapshot_price ? GT.formatPrice(item.bike_snapshot_price) : "—"}</div>
          <div>Purpose: <strong>${e(item.purpose)}</strong></div>
          ${item.visit_date ? `<div>Requested Visit: ${formatDate(item.visit_date)} ${e(item.visit_time || "")}</div>` : ""}
          ${item.callback_time ? `<div>Callback Preference: ${e(item.callback_time)}</div>` : ""}
          ${item.down_payment ? `<div>Down Payment: ${e(item.down_payment)} | Exchange: ${item.exchange_old_bike ? "Yes" : "No"}</div>` : ""}
          ${item.message ? `<div>Message: ${e(item.message)}</div>` : ""}
          <div>Submitted: ${formatDateTime(item.created_at)}</div>
        </div>
      </div>

      <!-- MANUAL SHOWROOM VISIT CONFIRMATION (NEVER AUTO-MARKED) -->
      <div class="visit-track-box">
        <div>
          <strong style="font-size:14px;">Showroom Visit Confirmation</strong>
          <div style="font-size:12.5px;color:var(--slate);margin-top:2px;">
            ${
              item.visited_at
                ? `Marked Visited on <strong>${formatDateTime(item.visited_at)}</strong> by ${e(item.visited_by || "Admin")}${item.visit_note ? " — " + e(item.visit_note) : ""}`
                : "Not visited yet. Click 'Mark Visited' only after the customer physically visits the showroom."
            }
          </div>
        </div>
        ${
          item.visited_at
            ? `<span class="badge b-sold">VISITED &#10003;</span>`
            : `<button type="button" class="btn btn-green btn-xs" id="markVisitedBtn">Mark Visited</button>`
        }
      </div>

      <!-- STATUS, FOLLOW-UP & PRIVATE INTERNAL NOTES -->
      <form id="enqUpdateForm" class="panel" style="padding:16px;margin-bottom:16px;">
        <div class="grid-2">
          <div class="field">
            <label for="updStatus">Enquiry Status</label>
            <select id="updStatus" class="select">
              ${["New", "Contacted", "Visit Scheduled", "Converted / Sold", "Not Interested"]
                .map((st) => `<option value="${st}" ${item.status === st ? "selected" : ""}>${st}</option>`)
                .join("")}
            </select>
          </div>
          <div class="field">
            <label for="updFollowDate">Next Follow-up Date</label>
            <input type="date" id="updFollowDate" class="input" value="${e(item.next_followup_date || "")}" />
          </div>
        </div>
        <div class="field">
          <label for="updNotes">Private Internal Staff Notes (Never exposed publicly)</label>
          <textarea id="updNotes" class="textarea" rows="3" placeholder="Call summary, finance discussion, exchange valuation...">${e(item.internal_notes || "")}</textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-xs">Save Status &amp; Notes</button>
      </form>

      <!-- STATUS & ACTIVITY HISTORY -->
      <div>
        <strong style="font-size:13px;display:block;margin-bottom:8px;">Status &amp; Visit History</strong>
        <div class="history-list">
          ${
            history.length
              ? history
                  .map(
                    (h) => `
                  <div class="history-entry">
                    <strong>${e(h.new_status)}</strong> &bull; ${formatDateTime(h.created_at)} &bull; ${e(h.changed_by)}
                    ${h.note ? `<div>${e(h.note)}</div>` : ""}
                  </div>`
                  )
                  .join("")
              : `<div>No history logged yet.</div>`
          }
        </div>
      </div>
    `;

    const visitBtn = document.getElementById("markVisitedBtn");
    if (visitBtn) {
      visitBtn.addEventListener("click", async () => {
        const note = prompt("Optional visit note (e.g. Inspected bike & discussed finance):", "") || "";
        const nowIso = new Date().toISOString();

        const { error } = await GT.supabase
          .from("enquiries")
          .update({
            visited_at: nowIso,
            visited_by: currentAdminEmail,
            visit_note: note.trim() || null,
          })
          .eq("id", id);

        if (error) return showToast("Failed to record visit: " + error.message, "err");

        await GT.supabase.from("enquiry_history").insert({
          enquiry_id: id,
          old_status: item.status,
          new_status: item.status,
          note: `Manually marked VISITED at showroom.${note.trim() ? " Note: " + note.trim() : ""}`,
          changed_by: currentAdminEmail,
        });

        showToast("Showroom visit recorded with timestamp.");
        await loadAllData();
        window.__openEnquiry(id);
      });
    }

    document.getElementById("enqUpdateForm").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const newStatus = document.getElementById("updStatus").value;
      const nextFollow = document.getElementById("updFollowDate").value || null;
      const internalNotes = document.getElementById("updNotes").value.trim() || null;

      const { error } = await GT.supabase
        .from("enquiries")
        .update({
          status: newStatus,
          next_followup_date: nextFollow,
          internal_notes: internalNotes,
        })
        .eq("id", id);

      if (error) return showToast("Update failed: " + error.message, "err");

      if (newStatus !== item.status) {
        await GT.supabase.from("enquiry_history").insert({
          enquiry_id: id,
          old_status: item.status,
          new_status: newStatus,
          note: internalNotes || "Status updated by administrator.",
          changed_by: currentAdminEmail,
        });
      }

      showToast("Enquiry updated successfully.");
      await loadAllData();
      window.__openEnquiry(id);
    });

    enquiryModal.classList.remove("hidden");
  };

  function exportCsv() {
    const rows = getFilteredEnquiries();
    if (!rows.length) {
      showToast("No enquiry records available to export.", "warn");
      return;
    }

    const headers = [
      "Reference Number",
      "Submitted At",
      "Customer Name",
      "Mobile",
      "Email",
      "City / Area",
      "Selected Bike",
      "Category",
      "Purpose",
      "Preferred Visit Date",
      "Visited At",
      "Status",
      "Next Follow-up Date",
    ];

    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        [
          r.ref_number,
          r.created_at,
          r.customer_name,
          r.mobile,
          r.email,
          r.city_area,
          r.bike_snapshot_name,
          r.bike_snapshot_category,
          r.purpose,
          r.visit_date,
          r.visited_at,
          r.status,
          r.next_followup_date,
        ]
          .map(esc)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gupta-traders-enquiries-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById("topExportCsvBtn").addEventListener("click", exportCsv);
  document.getElementById("enqExportCsvBtn").addEventListener("click", exportCsv);

  // ---------------------------------------------------------------------------
  // MODULE 4 — BUSINESS SETTINGS
  // ---------------------------------------------------------------------------
  function populateSettingsForm() {
    const s = state.settings;
    if (!s) return;
    document.getElementById("setDealerName").value = s.dealership_name || "";
    document.getElementById("setTagline").value = s.tagline || "";
    document.getElementById("setPhone").value = s.phone || "";
    document.getElementById("setWhatsapp").value = s.whatsapp_number || "";
    document.getElementById("setEmail").value = s.email || "";
    document.getElementById("setHours").value = s.opening_hours || "";
    document.getElementById("setAddress").value = s.address || "";
    document.getElementById("setMapUrl").value = s.map_embed_url || "";
  }

  document.getElementById("settingsForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (GT.isDemoMode) {
      showToast("Connect Supabase in Phase 5 to save Business Settings live.", "warn");
      return;
    }

    const saveBtn = document.getElementById("saveSettingsBtn");
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    const payload = {
      dealership_name: document.getElementById("setDealerName").value.trim(),
      tagline: document.getElementById("setTagline").value.trim(),
      phone: document.getElementById("setPhone").value.trim(),
      whatsapp_number: document.getElementById("setWhatsapp").value.trim(),
      email: document.getElementById("setEmail").value.trim(),
      opening_hours: document.getElementById("setHours").value.trim(),
      address: document.getElementById("setAddress").value.trim(),
      map_embed_url: document.getElementById("setMapUrl").value.trim(),
    };

    const { error } = await GT.supabase.from("business_settings").update(payload).eq("id", 1);
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Business Settings";

    if (error) return showToast("Failed to save settings: " + error.message, "err");
    showToast("Business Settings saved and synced across public website & PDF receipts.");
    await loadAllData();
  });

  await loadAllData();
})();
