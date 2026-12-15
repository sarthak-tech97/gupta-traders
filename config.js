// =============================================================================
// GUPTA TRADERS — CONFIGURATION, DEMO DATA & SHARED UTILITIES (PHASE 2)
// =============================================================================
// Phase 5 mein yahan apna Supabase Project URL aur Anon Key paste karenge.
// NEVER put SUPABASE_SERVICE_ROLE_KEY or admin passwords in frontend code.

window.GT_CONFIG = {
  SUPABASE_URL: "https://rnlrppwgxdvhhdsrljox.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJubHJwcHdneGR2aGhkc3Jsam94Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMDQxNDksImV4cCI6MjExMjg4MDE0OX0.b8yIo5ZfK1WHxR0Rda9N-W6o78siIdeP_2sifegTF4E",
  LOGO_PATH: "assets/hero-logo.png",
  HERO_BANNER_IMAGE: "assets/showroom/hero-banner.jpg",
  NEW_CATEGORY_IMAGE: "assets/showroom/new-bikes-entry.jpg",
  USED_CATEGORY_IMAGE: "assets/showroom/used-bikes-entry.jpg",
};


// Clearly labelled [DEMO] records used ONLY while Supabase is not configured.
// Sample prices are strictly for testing price sort and indicative EMI calculation.
window.GT_DEMO_DATA = {
  settings: {
    dealership_name: "GUPTA TRADERS",
    tagline: "Ride Your Dream...",
    phone: "+91 9720328225",
    whatsapp_number: "919720328225",
    email: "contact@guptatraders.in",
    address: "Showroom Address [DEMO — Update in Admin Settings]",
    opening_hours: "Mon – Sun: 9:30 AM – 7:30 PM",
    map_embed_url: "",
  },

  bikes: [
    // --- NEW BIKES [DEMO] ---
    {
      id: "demo-splendor-xtec",
      slug: "demo-hero-splendor-plus-xtec",
      category: "new",
      sub_category: "Commuter",
      brand: "Hero",
      name: "Hero Splendor+ XTEC [DEMO]",
      price: 80000,
      manufacturing_year: 2026,
      km_driven: null,
      owner_status: null,
      condition_note: null,
      engine_cc: "97.2 cc",
      mileage: "Confirm at showroom",
      colours: [
        { name: "Black Silver", hex: "#1E2025" },
        { name: "Sports Red", hex: "#D91B24" },
        { name: "Matte Grey", hex: "#5C6270" },
      ],
      specs: [
        { label: "Engine CC", value: "97.2 cc [DEMO]" },
        { label: "Transmission", value: "4-Speed" },
        { label: "Brakes", value: "Integrated Braking System (IBS)" },
        { label: "Fuel Tank", value: "9.8 Litres" },
      ],
      features: [
        "Digital Instrument Console [DEMO]",
        "i3S Start-Stop Technology",
        "USB Charging Port",
        "Side-Stand Engine Cut-off",
      ],
      description:
        "[DEMO RECORD] Sample new motorcycle listing for testing the catalogue, multi-angle gallery, and EMI estimator. Replace with verified dealership details via /admin in Phase 5.",
      availability: "Available",
      is_featured: true,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-splendor-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
        { public_url: "assets/bikes/demo-splendor-front.jpg", angle_label: "Front View", is_primary: false, sort_order: 2 },
        { public_url: "assets/bikes/demo-splendor-rear.jpg", angle_label: "Rear View", is_primary: false, sort_order: 3 },
        { public_url: "assets/bikes/demo-splendor-meter.jpg", angle_label: "Meter / Dashboard", is_primary: false, sort_order: 4 },
      ],
    },
    {
      id: "demo-hf-deluxe",
      slug: "demo-hero-hf-deluxe",
      category: "new",
      sub_category: "Commuter",
      brand: "Hero",
      name: "Hero HF Deluxe i3S [DEMO]",
      price: 68000,
      manufacturing_year: 2026,
      km_driven: null,
      owner_status: null,
      condition_note: null,
      engine_cc: "97.2 cc",
      mileage: "Confirm at showroom",
      colours: [
        { name: "Canvas Black", hex: "#181A1F" },
        { name: "Black Red", hex: "#B91C1C" },
      ],
      specs: [
        { label: "Engine CC", value: "97.2 cc [DEMO]" },
        { label: "Transmission", value: "4-Speed" },
        { label: "Brakes", value: "Drum with IBS" },
      ],
      features: [
        "All-Black Styling [DEMO]",
        "i3S Start-Stop System",
        "Tubeless Tyres",
      ],
      description:
        "[DEMO RECORD] Sample commuter model. Update with real dealership data via /admin.",
      availability: "Available",
      is_featured: true,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-hf-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
        { public_url: "assets/bikes/demo-hf-front.jpg", angle_label: "Front View", is_primary: false, sort_order: 2 },
      ],
    },
    {
      id: "demo-xtreme-125r",
      slug: "demo-hero-xtreme-125r",
      category: "new",
      sub_category: "Sports",
      brand: "Hero",
      name: "Hero Xtreme 125R [DEMO]",
      price: 95000,
      manufacturing_year: 2026,
      km_driven: null,
      owner_status: null,
      condition_note: null,
      engine_cc: "124.7 cc",
      mileage: "Confirm at showroom",
      colours: [
        { name: "Firestorm Red", hex: "#D91B24" },
        { name: "Stallion Black", hex: "#181A1F" },
      ],
      specs: [
        { label: "Engine CC", value: "124.7 cc [DEMO]" },
        { label: "Transmission", value: "5-Speed" },
        { label: "Front Brake", value: "Disc with Single-Channel ABS" },
      ],
      features: [
        "Projector LED Headlamp [DEMO]",
        "Wide Rear Tyre",
        "LCD Digital Meter",
      ],
      description:
        "[DEMO RECORD] Sample 125cc sports motorcycle entry.",
      availability: "Available",
      is_featured: true,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-xtreme-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
        { public_url: "assets/bikes/demo-xtreme-front.jpg", angle_label: "Front View", is_primary: false, sort_order: 2 },
      ],
    },
    {
      id: "demo-destini-125",
      slug: "demo-hero-destini-125",
      category: "new",
      sub_category: "Scooter",
      brand: "Hero",
      name: "Hero Destini 125 [DEMO]",
      price: 82000,
      manufacturing_year: 2026,
      km_driven: null,
      owner_status: null,
      condition_note: null,
      engine_cc: "124.6 cc",
      mileage: "Confirm at showroom",
      colours: [
        { name: "Pearl White", hex: "#F3F4F6" },
        { name: "Slate Grey", hex: "#475569" },
      ],
      specs: [
        { label: "Engine CC", value: "124.6 cc [DEMO]" },
        { label: "Segment", value: "125cc Scooter" },
      ],
      features: [
        "LED Headlamp [DEMO]",
        "External Fuel Filling",
        "Long Family Seat",
      ],
      description:
        "[DEMO RECORD] Sample scooter listing for testing segment filters.",
      availability: "Coming Soon",
      is_featured: false,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-destini-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
      ],
    },

    // --- SECOND-HAND BIKES [DEMO] (Multi-Brand Support) ---
    {
      id: "demo-used-hero-splendor",
      slug: "demo-used-hero-splendor-2023",
      category: "second-hand",
      sub_category: "Commuter",
      brand: "Hero",
      name: "Hero Splendor Plus (2023) [DEMO]",
      price: 56000,
      manufacturing_year: 2023,
      km_driven: 14200,
      owner_status: "1st Owner",
      condition_note: "Good Condition",
      engine_cc: "97.2 cc",
      mileage: null,
      colours: [],
      specs: [
        { label: "Brand", value: "Hero" },
        { label: "Manufacturing Year", value: "2023" },
        { label: "Kilometres Driven", value: "14,200 km" },
        { label: "Ownership", value: "1st Owner" },
      ],
      features: [
        "Dealership Inspected Unit [DEMO]",
        "RC Transfer Assistance",
        "Exchange Facility Available",
      ],
      description:
        "[DEMO RECORD] Sample pre-owned motorcycle entry. Only admin-verified bikes appear in production.",
      availability: "Available",
      is_featured: true,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-used-splendor-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
        { public_url: "assets/bikes/demo-used-splendor-meter.jpg", angle_label: "Meter / Dashboard", is_primary: false, sort_order: 2 },
      ],
    },
    {
      id: "demo-used-bajaj-pulsar",
      slug: "demo-used-bajaj-pulsar-125-2022",
      category: "second-hand",
      sub_category: "Sports",
      brand: "Bajaj",
      name: "Bajaj Pulsar 125 (2022) [DEMO]",
      price: 54000,
      manufacturing_year: 2022,
      km_driven: 18500,
      owner_status: "1st Owner",
      condition_note: "Well Maintained",
      engine_cc: "124.4 cc",
      mileage: null,
      colours: [],
      specs: [
        { label: "Brand", value: "Bajaj" },
        { label: "Manufacturing Year", value: "2022" },
        { label: "Kilometres Driven", value: "18,500 km" },
        { label: "Ownership", value: "1st Owner" },
      ],
      features: [
        "Multi-Brand Pre-Owned Stock [DEMO]",
        "Old Bike Exchange Accepted",
      ],
      description:
        "[DEMO RECORD] Demonstrates multi-brand pre-owned inventory support.",
      availability: "Available",
      is_featured: false,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-used-pulsar-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
      ],
    },
    {
      id: "demo-used-honda-shine",
      slug: "demo-used-honda-shine-2021",
      category: "second-hand",
      sub_category: "Commuter",
      brand: "Honda",
      name: "Honda CB Shine (2021) [DEMO]",
      price: 46000,
      manufacturing_year: 2021,
      km_driven: 23000,
      owner_status: "1st Owner",
      condition_note: "Clean Condition",
      engine_cc: "124 cc",
      mileage: null,
      colours: [],
      specs: [
        { label: "Brand", value: "Honda" },
        { label: "Manufacturing Year", value: "2021" },
        { label: "Kilometres Driven", value: "23,000 km" },
      ],
      features: ["Inspected Unit [DEMO]"],
      description: "[DEMO RECORD] Sample Honda second-hand motorcycle.",
      availability: "Available",
      is_featured: false,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-used-honda-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
      ],
    },
    {
      id: "demo-used-tvs-apache",
      slug: "demo-used-tvs-apache-2021",
      category: "second-hand",
      sub_category: "Sports",
      brand: "TVS",
      name: "TVS Apache RTR 160 (2021) [DEMO]",
      price: 64000,
      manufacturing_year: 2021,
      km_driven: 21400,
      owner_status: "2nd Owner",
      condition_note: "Sold Unit Sample",
      engine_cc: "159.7 cc",
      mileage: null,
      colours: [],
      specs: [
        { label: "Brand", value: "TVS" },
        { label: "Manufacturing Year", value: "2021" },
      ],
      features: ["Sample Sold Unit [DEMO]"],
      description: "[DEMO RECORD] Sample sold unit to verify sold bikes do not appear under Available filter.",
      availability: "Sold",
      is_featured: false,
      is_demo: true,
      bike_images: [
        { public_url: "assets/bikes/demo-used-tvs-side.jpg", angle_label: "Side View", is_primary: true, sort_order: 1 },
      ],
    },
  ],
};

window.GT = (function () {
  const cfg = window.GT_CONFIG;
  const isConfigured =
    Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_URL.startsWith("https://")) &&
    Boolean(cfg.SUPABASE_ANON_KEY && cfg.SUPABASE_ANON_KEY.length > 20);

  let supabaseClient = null;
  if (isConfigured && window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(val) {
    if (val === null || val === undefined || val === "" || Number.isNaN(Number(val))) {
      return "Price Available at Showroom";
    }
    return "₹" + Number(val).toLocaleString("en-IN");
  }

  function cleanTel(phone) {
    return String(phone || "").replace(/[^+\d]/g, "");
  }

  function cleanWa(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    return digits.length === 10 ? "91" + digits : digits;
  }

  function buildWhatsAppUrl(whatsappNumber, message) {
    return `https://wa.me/${cleanWa(whatsappNumber)}?text=${encodeURIComponent(message)}`;
  }

  function getPrimaryImageUrl(bike) {
    const imgs = Array.isArray(bike?.bike_images) ? bike.bike_images : [];
    const sorted = [...imgs].sort(
      (a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0) || (a.sort_order || 0) - (b.sort_order || 0)
    );
    return sorted.length ? sorted[0].public_url : "";
  }

  async function fetchSettings() {
    if (!isConfigured || !supabaseClient) {
      return { ...window.GT_DEMO_DATA.settings };
    }
    const { data, error } = await supabaseClient
      .from("business_settings")
      .select("dealership_name, tagline, phone, whatsapp_number, email, address, opening_hours, map_embed_url")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return { ...window.GT_DEMO_DATA.settings };
    return data;
  }

  async function fetchBikes(filters = {}) {
    if (!isConfigured || !supabaseClient) {
      let list = [...window.GT_DEMO_DATA.bikes];
      if (filters.category) list = list.filter((b) => b.category === filters.category);
      if (filters.featuredOnly) list = list.filter((b) => b.is_featured && b.availability === "Available");
      if (filters.availableOnly) list = list.filter((b) => b.availability === "Available");
      return list;
    }

    let query = supabaseClient
      .from("bikes")
      .select("*, bike_images(id, storage_path, public_url, angle_label, is_primary, sort_order)")
      .order("created_at", { ascending: false });

    if (filters.category) query = query.eq("category", filters.category);
    if (filters.featuredOnly) query = query.eq("is_featured", true).eq("availability", "Available");
    if (filters.availableOnly) query = query.eq("availability", "Available");

    const { data, error } = await query;
    if (error) {
      console.error("Failed to fetch bikes:", error);
      return [];
    }
    return data || [];
  }

  async function fetchBikeBySlugOrId({ slug, id }) {
    if (!isConfigured || !supabaseClient) {
      return (
        window.GT_DEMO_DATA.bikes.find(
          (b) => (slug && b.slug === slug) || (id && b.id === id)
        ) || null
      );
    }

    let query = supabaseClient
      .from("bikes")
      .select("*, bike_images(id, storage_path, public_url, angle_label, is_primary, sort_order)");

    if (slug) query = query.eq("slug", slug);
    else if (id) query = query.eq("id", id);
    else return null;

    const { data, error } = await query.maybeSingle();
    if (error) {
      console.error("Failed to fetch bike details:", error);
      return null;
    }
    return data || null;
  }

  return {
    isDemoMode: !isConfigured,
    supabase: supabaseClient,
    escapeHtml,
    formatPrice,
    cleanTel,
    cleanWa,
    buildWhatsAppUrl,
    getPrimaryImageUrl,
    fetchSettings,
    fetchBikes,
    fetchBikeBySlugOrId,
  };
})();
