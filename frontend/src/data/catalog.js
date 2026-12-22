import {
  Cpu, MemoryStick, CircuitBoard, Fan, HardDrive, Monitor, Keyboard, Gauge,
  ShieldCheck, Truck, RotateCcw, BadgeCheck,
} from "lucide-react";

/* ---------------------------------------------------------------
   BENCHMARK. — catalog + content data.
   Kept in one module so product, category, and marketing copy stay
   in sync wherever they're referenced (grid, configurator, charts).
------------------------------------------------------------------*/

export const CATEGORIES = [
  { id: "gpu", label: "Graphics Cards", icon: Gauge, tag: "#FF5470" },
  { id: "cpu", label: "Processors", icon: Cpu, tag: "#3EC1D3" },
  { id: "ram", label: "Memory", icon: MemoryStick, tag: "#F7B733" },
  { id: "motherboard", label: "Motherboards", icon: CircuitBoard, tag: "#6C5CE7" },
  { id: "cooler", label: "AIO Coolers", icon: Fan, tag: "#00C2A8" },
  { id: "storage", label: "SSDs & NVMe", icon: HardDrive, tag: "#FD7F20" },
  { id: "monitor", label: "Monitors", icon: Monitor, tag: "#4C6EF5" },
  { id: "peripheral", label: "Peripherals", icon: Keyboard, tag: "#82C91E" },
];

export const catById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];

/* Logical build order for the PC Builder — this one genuinely is a
   sequence (pick a socket before a board, a board before RAM speed
   matters, etc.) so numbering it is meaningful, not decorative. */
export const BUILD_STEPS = ["cpu", "motherboard", "ram", "gpu", "storage", "cooler", "monitor", "peripheral"];

export const ACCENT_PRESETS = ["#00E5A0", "#FF5470", "#4C6EF5", "#F7B733", "#6C5CE7", "#FD7F20"];

/* Real, publicly-known products. Specs are headline figures for a demo
   catalog, not a verified live price feed — check current manufacturer
   listings before this goes anywhere near a real checkout. Prices are
   reasonable street-price placeholders, not scraped/live pricing.
   `image` is left null on purpose (see README) — ProductCard/QuickView
   fall back to the category icon treatment when it's missing, so dropping
   real photos in later needs zero code changes. */

export const DEFAULT_PRODUCTS = [
  { id: "gpu-1", category: "gpu", sku: "RTX4090", name: "NVIDIA GeForce RTX 4090", price: 1599, prevPrice: 1699, stock: true, isNew: true, specs: "24GB GDDR6X · ~2.5GHz boost · 450W TDP", description: "NVIDIA's flagship Ada Lovelace card — built for 4K/high-refresh gaming and serious creative or AI workloads.", image: null },
  { id: "gpu-2", category: "gpu", sku: "RTX4070S", name: "NVIDIA GeForce RTX 4070 Super", price: 599, prevPrice: 599, stock: true, isNew: false, specs: "12GB GDDR6X · ~2.48GHz boost · 220W TDP", description: "The sweet spot for 1440p gaming — strong ray-tracing performance without flagship power draw.", image: null },
  { id: "gpu-3", category: "gpu", sku: "RTX4060", name: "NVIDIA GeForce RTX 4060", price: 299, prevPrice: 299, stock: true, isNew: false, specs: "8GB GDDR6 · ~2.46GHz boost · 115W TDP", description: "A compact, power-efficient entry point into ray tracing and DLSS for 1080p builds.", image: null },
  { id: "gpu-4", category: "gpu", sku: "RX7900XTX", name: "AMD Radeon RX 7900 XTX", price: 899, prevPrice: 949, stock: true, isNew: false, specs: "24GB GDDR6 · ~2.5GHz boost · 355W TDP", description: "AMD's top RDNA 3 card — 24GB of VRAM makes it a strong pick for 4K gaming and video work alike.", image: null },
  { id: "gpu-5", category: "gpu", sku: "RX7600", name: "AMD Radeon RX 7600", price: 269, prevPrice: 269, stock: false, isNew: false, specs: "8GB GDDR6 · ~2.66GHz boost · 165W TDP", description: "A budget-friendly 1080p card with enough headroom for high refresh rates in most titles.", image: null },
  { id: "gpu-6", category: "gpu", sku: "ARCA750", name: "Intel Arc A750", price: 199, prevPrice: 219, stock: true, isNew: false, specs: "8GB GDDR6 · ~2.05GHz boost · 225W TDP", description: "Intel's value play — solid 1080p performance and has improved steadily through driver updates.", image: null },

  { id: "cpu-1", category: "cpu", sku: "7950X3D", name: "AMD Ryzen 9 7950X3D", price: 599, prevPrice: 649, stock: true, isNew: true, specs: "16-core / 32-thread · up to 5.7GHz · AM5", description: "3D V-Cache flagship — dominant in gaming while still handling heavy multi-threaded work.", image: null },
  { id: "cpu-2", category: "cpu", sku: "7800X3D", name: "AMD Ryzen 7 7800X3D", price: 359, prevPrice: 399, stock: true, isNew: false, specs: "8-core / 16-thread · up to 5.0GHz · AM5", description: "The go-to gaming CPU on AM5 right now — excellent frame rates at a sane price.", image: null },
  { id: "cpu-3", category: "cpu", sku: "R5-7600", name: "AMD Ryzen 5 7600", price: 199, prevPrice: 199, stock: true, isNew: false, specs: "6-core / 12-thread · up to 5.1GHz · AM5", description: "A capable, efficient mid-range chip for builders who don't need the X3D premium.", image: null },
  { id: "cpu-4", category: "cpu", sku: "I9-14900K", name: "Intel Core i9-14900K", price: 549, prevPrice: 589, stock: true, isNew: false, specs: "24-core (8P+16E) · up to 6.0GHz · LGA1700", description: "Intel's highest clocking consumer chip — strong in single-thread and productivity workloads.", image: null },
  { id: "cpu-5", category: "cpu", sku: "I5-14600K", name: "Intel Core i5-14600K", price: 319, prevPrice: 319, stock: true, isNew: false, specs: "14-core (6P+8E) · up to 5.3GHz · LGA1700", description: "Excellent price-to-performance for gaming rigs built around Intel's 14th-gen platform.", image: null },
  { id: "cpu-6", category: "cpu", sku: "I5-13400F", name: "Intel Core i5-13400F", price: 199, prevPrice: 219, stock: false, isNew: false, specs: "10-core (6P+4E) · up to 4.6GHz · LGA1700", description: "A budget-conscious workhorse for everyday builds and 1080p gaming.", image: null },

  { id: "ram-1", category: "ram", sku: "VENG-6000-32", name: "Corsair Vengeance RGB DDR5-6000 32GB", price: 109, prevPrice: 129, stock: true, isNew: false, specs: "2x16GB · CL36 · RGB heat spreader", description: "Reliable, well-binned DDR5 with clean RGB — a safe default for most AM5/LGA1700 builds.", image: null },
  { id: "ram-2", category: "ram", sku: "TZ5N-6000-32", name: "G.Skill Trident Z5 Neo DDR5-6000 32GB", price: 119, prevPrice: 119, stock: true, isNew: true, specs: "2x16GB · CL30 · AMD EXPO tuned", description: "Tight timings out of the box and EXPO profiles tuned specifically for Ryzen platforms.", image: null },
  { id: "ram-3", category: "ram", sku: "FURY-5200-16", name: "Kingston FURY Beast DDR5-5200 16GB", price: 54, prevPrice: 54, stock: true, isNew: false, specs: "2x8GB · CL40 · low-profile", description: "A no-frills, budget-friendly DDR5 kit for first builds and everyday desktops.", image: null },
  { id: "ram-4", category: "ram", sku: "CT-3200-16", name: "Crucial DDR4-3200 16GB", price: 39, prevPrice: 44, stock: true, isNew: false, specs: "2x8GB · CL22 · low-profile", description: "The dependable choice for upgrading or building on an older DDR4 platform.", image: null },
  { id: "ram-5", category: "ram", sku: "DOM-6400-64", name: "Corsair Dominator Platinum DDR5-6400 64GB", price: 279, prevPrice: 279, stock: false, isNew: false, specs: "2x32GB · CL32 · aluminum heat spreader", description: "High-capacity kit built for content creators and heavy multitaskers.", image: null },

  { id: "mobo-1", category: "motherboard", sku: "STRIX-B650E", name: "ASUS ROG Strix B650E-F Gaming WiFi", price: 259, prevPrice: 279, stock: true, isNew: true, specs: "ATX · AM5 · DDR5 · PCIe 5.0 · Wi-Fi 6E", description: "A well-rounded AM5 board with strong VRMs for Ryzen 7000/9000-series builds.", image: null },
  { id: "mobo-2", category: "motherboard", sku: "TOMA-B760", name: "MSI MAG B760 Tomahawk WiFi", price: 189, prevPrice: 189, stock: true, isNew: false, specs: "ATX · LGA1700 · DDR5 · PCIe 4.0 · Wi-Fi 6E", description: "MSI's dependable mid-range Intel board — solid power delivery at a fair price.", image: null },
  { id: "mobo-3", category: "motherboard", sku: "X670E-ELITE", name: "Gigabyte X670E Aorus Elite AX", price: 299, prevPrice: 329, stock: false, isNew: false, specs: "ATX · AM5 · DDR5 · PCIe 5.0 · dual LAN", description: "Full-featured AM5 flagship-adjacent board with PCIe 5.0 across GPU and storage.", image: null },
  { id: "mobo-4", category: "motherboard", sku: "B550-STEEL", name: "ASRock B550 Steel Legend", price: 129, prevPrice: 129, stock: true, isNew: false, specs: "ATX · AM4 · DDR4 · PCIe 4.0", description: "One of the most popular AM4 boards ever made — great for budget Ryzen builds.", image: null },
  { id: "mobo-5", category: "motherboard", sku: "PRO-Z790A", name: "MSI PRO Z790-A WiFi", price: 219, prevPrice: 219, stock: true, isNew: false, specs: "ATX · LGA1700 · DDR5 · PCIe 5.0", description: "Clean, business-friendly styling with enthusiast-grade connectivity underneath.", image: null },

  { id: "cool-1", category: "cooler", sku: "KRAKEN-360", name: "NZXT Kraken 360 RGB", price: 189, prevPrice: 209, stock: true, isNew: true, specs: "360mm AIO · 3x120mm PWM · LCD pump cap", description: "A striking, customizable LCD display on the pump head plus serious cooling headroom.", image: null },
  { id: "cool-2", category: "cooler", sku: "H150I-ELITE", name: "Corsair iCUE H150i Elite LCD", price: 219, prevPrice: 219, stock: true, isNew: false, specs: "360mm AIO · 3x120mm PWM · ARGB pump", description: "Deep iCUE software integration for builders already in the Corsair ecosystem.", image: null },
  { id: "cool-3", category: "cooler", sku: "NHD15", name: "Noctua NH-D15", price: 109, prevPrice: 109, stock: true, isNew: false, specs: "Dual-tower air · 2x140mm fans", description: "The benchmark air cooler — near-AIO performance with zero pump to fail.", image: null },
  { id: "cool-4", category: "cooler", sku: "HYPER212", name: "Cooler Master Hyper 212 Black Edition", price: 39, prevPrice: 45, stock: true, isNew: false, specs: "Single-tower air · 1x120mm fan", description: "The classic budget cooler that punches well above its price point.", image: null },
  { id: "cool-5", category: "cooler", sku: "LFII-280", name: "Arctic Liquid Freezer II 280", price: 99, prevPrice: 99, stock: false, isNew: false, specs: "280mm AIO · 2x140mm PWM · VRM fan", description: "Exceptional cooling-per-dollar with a bonus fan aimed at VRM airflow.", image: null },

  { id: "ssd-1", category: "storage", sku: "990PRO-2TB", name: "Samsung 990 Pro 2TB NVMe", price: 149, prevPrice: 179, stock: true, isNew: true, specs: "PCIe 4.0 x4 · ~7,450MB/s read", description: "Samsung's flagship NVMe drive — consistently at the top of Gen4 performance charts.", image: null },
  { id: "ssd-2", category: "storage", sku: "SN850X-1TB", name: "WD Black SN850X 1TB NVMe", price: 79, prevPrice: 79, stock: true, isNew: false, specs: "PCIe 4.0 x4 · ~7,300MB/s read", description: "A gaming-tuned drive with Game Mode 2.0 for faster load-ins on supported titles.", image: null },
  { id: "ssd-3", category: "storage", sku: "P3PLUS-1TB", name: "Crucial P3 Plus 1TB NVMe", price: 59, prevPrice: 69, stock: true, isNew: false, specs: "PCIe 4.0 x4 · ~5,000MB/s read", description: "Reliable everyday storage at one of the better price-per-gigabyte points around.", image: null },
  { id: "ssd-4", category: "storage", sku: "NV2-500GB", name: "Kingston NV2 500GB NVMe", price: 34, prevPrice: 34, stock: false, isNew: false, specs: "PCIe 4.0 x4 · ~3,500MB/s read", description: "A no-nonsense boot drive for budget builds that still want Gen4 speeds.", image: null },
  { id: "ssd-5", category: "storage", sku: "870EVO-1TB", name: "Samsung 870 EVO 1TB SATA", price: 64, prevPrice: 64, stock: true, isNew: false, specs: "SATA III · ~560MB/s read", description: "The dependable SATA choice for older boards or bulk secondary storage.", image: null },

  { id: "mon-1", category: "monitor", sku: "27GP850", name: "LG UltraGear 27GP850-B", price: 379, prevPrice: 429, stock: true, isNew: true, specs: "27\" QHD · 165Hz · Nano IPS · 1ms", description: "Vivid, fast IPS panel that's become a favorite for competitive and casual play alike.", image: null },
  { id: "mon-2", category: "monitor", sku: "ODYSSEY-G7", name: "Samsung Odyssey G7 32\"", price: 549, prevPrice: 599, stock: true, isNew: false, specs: "32\" QHD · 240Hz · 1000R curved · 1ms", description: "An aggressively curved, high-refresh panel built for fast-paced games.", image: null },
  { id: "mon-3", category: "monitor", sku: "VG27AQ", name: "ASUS TUF Gaming VG27AQ", price: 269, prevPrice: 269, stock: true, isNew: false, specs: "27\" QHD · 165Hz · IPS · G-SYNC compatible", description: "A well-balanced all-rounder at a price that doesn't demand compromise.", image: null },
  { id: "mon-4", category: "monitor", sku: "S2721DGF", name: "Dell S2721DGF", price: 299, prevPrice: 299, stock: false, isNew: false, specs: "27\" QHD · 165Hz · IPS · 1ms", description: "Dell's long-running gaming favorite — accurate colors plus genuinely fast response times.", image: null },
  { id: "mon-5", category: "monitor", sku: "34WN80C", name: "LG UltraWide 34WN80C-B", price: 449, prevPrice: 449, stock: true, isNew: false, specs: "34\" UWQHD · 60Hz · IPS · USB-C 60W", description: "A productivity-first ultrawide with USB-C power delivery for single-cable laptop setups.", image: null },

  { id: "peri-1", category: "peripheral", sku: "GPROX-SL", name: "Logitech G Pro X Superlight", price: 149, prevPrice: 159, stock: true, isNew: true, specs: "Wireless · 63g · 25,600 DPI HERO sensor", description: "One of the lightest, most trusted wireless mice in competitive gaming.", image: null },
  { id: "peri-2", category: "peripheral", sku: "DAV3", name: "Razer DeathAdder V3", price: 69, prevPrice: 69, stock: true, isNew: false, specs: "Wired · 59g · 30,000 DPI Focus Pro sensor", description: "An ergonomic classic shape refined with a genuinely lightweight shell.", image: null },
  { id: "peri-3", category: "peripheral", sku: "APEXPRO", name: "SteelSeries Apex Pro", price: 199, prevPrice: 219, stock: true, isNew: false, specs: "Adjustable actuation · OLED smart display", description: "Per-key adjustable actuation lets you tune each switch to your exact playstyle.", image: null },
  { id: "peri-4", category: "peripheral", sku: "K8PRO", name: "Keychron K8 Pro", price: 99, prevPrice: 99, stock: true, isNew: false, specs: "Hot-swap · wireless/wired · QMK/VIA", description: "A hobbyist-friendly hot-swap board that bridges gaming and productivity typing.", image: null },
  { id: "peri-5", category: "peripheral", sku: "CLOUD2", name: "HyperX Cloud II", price: 79, prevPrice: 89, stock: false, isNew: false, specs: "53mm drivers · detachable mic · 7.1 virtual surround", description: "A long-standing headset favorite for comfort during marathon sessions.", image: null },
  { id: "peri-6", category: "peripheral", sku: "G915TKL", name: "Logitech G915 TKL", price: 179, prevPrice: 199, stock: true, isNew: false, specs: "Low-profile mechanical · wireless · TKL layout", description: "A slim, desk-friendly wireless board without giving up mechanical feel.", image: null },
];

export const TRUST_BADGES = [
  { icon: ShieldCheck, label: "Encrypted checkout", detail: "256-bit secured payments" },
  { icon: Truck, label: "24h dispatch", detail: "Same-day on in-stock parts" },
  { icon: RotateCcw, label: "30-day returns", detail: "No restocking fee" },
  { icon: BadgeCheck, label: "2-year warranty", detail: "On every part we sell" },
];

export const BRAND_STATS = [
  { label: "Avg. dispatch time", value: 24, suffix: "h", decimals: 0 },
  { label: "Builds shipped", value: 12400, suffix: "+", decimals: 0 },
  { label: "Builder rating", value: 4.9, suffix: "/5", decimals: 1 },
];

export const TESTIMONIALS = [
  {
    id: "t1",
    name: "Priya N.",
    role: "Streaming rig · 2024 build",
    quote: "Stock updated live while I was mid-checkout — the price dropped and the page just changed. Small thing, but it's the first storefront that's felt honest about what's actually in the warehouse.",
    rating: 5,
  },
  {
    id: "t2",
    name: "Marcus O.",
    role: "Home lab · virtualization host",
    quote: "Used the PC Builder to plan a full server rebuild in one sitting. The running total kept me from finding out I was $400 over budget at checkout.",
    rating: 5,
  },
  {
    id: "t3",
    name: "Dev K.",
    role: "First build",
    quote: "Specs were readable without a glossary open in another tab. Ordered a GPU and a cooler together and both showed up correctly matched.",
    rating: 4,
  },
];

export const NAV_LINKS = {
  shop: CATEGORIES,
  company: ["About BENCHMARK.", "Careers", "Press kit"],
  support: ["Shipping & dispatch", "Returns policy", "Warranty claims", "Contact support"],
};

export function fmtPrice(n) {
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 0 });
}

export function uid(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 8);
}

export function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
