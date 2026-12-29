import { useState, useEffect, useRef, useMemo } from "react";
import {
  Luggage,
  Backpack,
  Briefcase,
  Sun,
  CloudRain,
  Snowflake,
  Thermometer,
  Waves,
  Mountain,
  Building2,
  PartyPopper,
  Dumbbell,
  Check,
  Plane,
  Search,
  Loader2,
  History,
  CloudSun,
  Plus,
  X,
  Printer,
  ClipboardCopy,
  MapPin,
} from "lucide-react";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800&family=IBM+Plex+Mono:wght@500&family=Inter:wght@400;500;600;700&display=swap');
`;

const INK = "#20302C";
const PAPER = "#EDE3CB";
const PAPER_DARK = "#E2D5B4";
const TEAL = "#2F6E63";
const TEAL_DARK = "#1F4A42";
const MUSTARD = "#D9A441";
const RUST = "#B5482F";

const LUGGAGE_TYPES = [
  { id: "mochila-cabina", label: "Mochila de cabina", sub: "18–25 L", icon: Backpack, capacity: 14 },
  { id: "maleta-cabina", label: "Maleta de cabina", sub: "30–40 L", icon: Luggage, capacity: 22 },
  { id: "mochila-trekking", label: "Mochila de trekking", sub: "45–60 L", icon: Backpack, capacity: 30 },
  { id: "maleta-mediana", label: "Maleta mediana", sub: "60–70 L", icon: Luggage, capacity: 38 },
  { id: "maleta-grande", label: "Maleta grande", sub: "90 L +", icon: Luggage, capacity: 52 },
];

const CLIMATES = [
  { id: "frio", label: "Frío", icon: Thermometer },
  { id: "templado", label: "Templado", icon: Sun },
  { id: "calor", label: "Calor", icon: Sun },
  { id: "lluvia", label: "Lluvioso", icon: CloudRain },
  { id: "nieve", label: "Nieve", icon: Snowflake },
];

const ACTIVITIES = [
  { id: "playa", label: "Playa / piscina", icon: Waves },
  { id: "ciudad", label: "Ciudad y turismo", icon: Building2 },
  { id: "senderismo", label: "Senderismo", icon: Mountain },
  { id: "negocios", label: "Trabajo / negocios", icon: Briefcase },
  { id: "fiesta", label: "Fiesta o eventos", icon: PartyPopper },
  { id: "deporte", label: "Deporte", icon: Dumbbell },
];

const CATEGORY_ORDER = ["Ropa", "Calzado", "Aseo", "Electrónica", "Documentos", "Extras"];

const CATEGORY_COLORS = {
  Ropa: "#2F6E63",
  Calzado: "#B5482F",
  Aseo: "#4C7A9C",
  Electrónica: "#D9A441",
  Documentos: "#6B6357",
  Extras: "#8A6FB0",
};

function getLuggageKind(luggageId) {
  return luggageId.startsWith("mochila") ? "mochila" : "maleta";
}

const ZONES_BY_KIND = {
  mochila: [
    { key: "superior", label: "Arriba y bolsillos", hint: "acceso rápido, ligero", flex: 15 },
    { key: "nucleo", label: "Núcleo — pegado a la espalda", hint: "lo más pesado, altura de los omóplatos", flex: 25 },
    { key: "relleno", label: "Alrededor del núcleo", hint: "ropa doblada, peso medio", flex: 35 },
    { key: "fondo", label: "Fondo", hint: "voluminoso y ligero, no urge", flex: 25 },
  ],
  maleta: [
    { key: "bolsillo", label: "Bolsillo superior/frontal", hint: "acceso rápido", flex: 15 },
    { key: "superior", label: "Capa superior", hint: "ropa que se arruga, doblada plana", flex: 25 },
    { key: "media", label: "Capa media", hint: "ropa enrollada", flex: 35 },
    { key: "fondo", label: "Fondo, junto a las ruedas", hint: "zapatos y objetos rígidos", flex: 25 },
  ],
};

const MOCHILA_TIPS = [
  "Lo más pesado y denso (zapatos, neceser, chaqueta gruesa, portátil) va pegado a la espalda y centrado, a la altura de los omóplatos — ni arriba del todo ni en el fondo.",
  "Lo voluminoso y ligero que no necesitas hasta llegar (pijama, chanclas, toalla) va en el fondo, como base.",
  "La ropa doblada de peso medio rellena los huecos alrededor del núcleo, por delante y a los lados.",
  "Documentos, cargador, gafas de sol y el chubasquero van arriba o en los bolsillos, para sacarlos sin deshacer la mochila.",
];

const MALETA_TIPS = [
  "Zapatos y neceser van abajo, junto a las ruedas — es lo más rígido y así no aplastan el resto.",
  "La ropa enrollada (camisetas, ropa interior, calcetines) ocupa menos espacio y arruga menos que doblada.",
  "La ropa que se arruga con facilidad (formal, blazers) va doblada plana en la capa de arriba.",
  "Documentos y cargador en el bolsillo frontal, para sacarlos rápido en el control de seguridad.",
];

function assignZone(category, item, kind) {
  const name = item.name.toLowerCase();
  const heavy = (item.weight ?? 1) >= 1.8;
  if (kind === "mochila") {
    if (/pijama|chancla|toalla de playa|bañador/.test(name)) return "fondo";
    if (category === "Calzado") return "nucleo";
    if (category === "Aseo") return "nucleo";
    if (category === "Electrónica" && /portátil/.test(name)) return "nucleo";
    if (heavy) return "nucleo";
    if (category === "Documentos") return "superior";
    if (category === "Electrónica") return "superior";
    if (category === "Extras") return "superior";
    return "relleno";
  }
  if (category === "Calzado") return "fondo";
  if (category === "Aseo") return "fondo";
  if (category === "Ropa" && /formal|traje|fiesta|blazer|americana|vestido|abrigo|chaqueta|cortavientos|sudadera|impermeable|chubasquero|pantalon|falda/.test(name)) return "superior";
  if (category === "Ropa") return "media";
  if (category === "Documentos") return "bolsillo";
  if (category === "Electrónica") return "bolsillo";
  if (category === "Extras") return "bolsillo";
  return "media";
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
function isoDate(d) {
  return d.toISOString().slice(0, 10);
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + n);
  return isoDate(d);
}
function daysBetween(a, b) {
  const d1 = new Date(a + "T00:00:00");
  const d2 = new Date(b + "T00:00:00");
  return Math.round((d2 - d1) / 86400000);
}
function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function climateFromStats(stats) {
  if (!stats) return [];
  const tags = [];
  if (stats.tminAvg < 8) tags.push("frio");
  if (stats.tmaxAvg >= 8 && stats.tmaxAvg <= 23) tags.push("templado");
  if (stats.tmaxAvg > 23) tags.push("calor");
  if (stats.rainDaysRatio > 0.25) tags.push("lluvia");
  if (stats.snowTotal > 0) tags.push("nieve");
  if (tags.length === 0) tags.push("templado");
  return tags;
}

async function geocode(query) {
  if (!query || query.trim().length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=5&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.results || [];
}

async function fetchForecastRange(lat, lon, start, end) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum&timezone=auto&start_date=${start}&end_date=${end}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("forecast_failed");
  const data = await res.json();
  const daily = data.daily;
  if (!daily || !daily.time || daily.time.length === 0) throw new Error("no_data");
  return aggregateDaily([daily]);
}

async function fetchForecastStats(lat, lon, start, end) {
  try {
    return await fetchForecastRange(lat, lon, start, end);
  } catch (e) {
    // A single requested day can come back with null values (model gap).
    // Widen the window a couple of days and average over that instead of failing.
    const widenedEnd = addDays(end, 2);
    return await fetchForecastRange(lat, lon, start, widenedEnd);
  }
}

async function fetchHistoricalStats(lat, lon, start, end) {
  const startYear = new Date(start + "T00:00:00").getFullYear();
  // For very short trips, widen the window a couple of days so a single
  // missing day in one of the reference years doesn't kill the average.
  const paddedEnd = daysBetween(start, end) < 2 ? addDays(end, 2) : end;
  const offsets = [1, 2, 3];
  const results = [];
  for (const off of offsets) {
    const y = startYear - off;
    const s = start.replace(String(startYear), String(y));
    const e = paddedEnd.replace(String(new Date(paddedEnd + "T00:00:00").getFullYear()), String(y));
    try {
      const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${s}&end_date=${e}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      if (data.daily && data.daily.time && data.daily.time.length) {
        results.push(data.daily);
      }
    } catch (e) {
      /* skip failed year */
    }
  }
  if (results.length === 0) throw new Error("no_historical");
  return aggregateDaily(results);
}

function aggregateDaily(dailyArrays) {
  let tmaxSum = 0, tminSum = 0, precipSum = 0, snowSum = 0, rainDays = 0, n = 0;
  for (const daily of dailyArrays) {
    const len = daily.time.length;
    for (let i = 0; i < len; i++) {
      const tmax = daily.temperature_2m_max?.[i];
      const tmin = daily.temperature_2m_min?.[i];
      const precip = daily.precipitation_sum?.[i] ?? 0;
      const snow = daily.snowfall_sum?.[i] ?? 0;
      if (tmax == null || tmin == null) continue;
      tmaxSum += tmax;
      tminSum += tmin;
      precipSum += precip;
      snowSum += snow;
      if (precip >= 1) rainDays++;
      n++;
    }
  }
  if (n === 0) throw new Error("no_valid_days");
  return {
    tmaxAvg: tmaxSum / n,
    tminAvg: tminSum / n,
    precipTotal: precipSum,
    snowTotal: snowSum,
    rainDaysRatio: rainDays / n,
    rainDays,
    sampleDays: n,
  };
}

function buildGeneratedList({ dias, clima, actividades, lavaRopa = true }) {
  const d = clamp(dias, 1, 90);
  const topeCiclos = lavaRopa ? 7 : 12;
  const ciclos = Math.min(d, topeCiclos);

  const cat = { Ropa: [], Calzado: [], Aseo: [], Electrónica: [], Documentos: [], Extras: [] };
  // weight = volumen relativo dentro de la maleta. Los documentos pesan 0
  // (no ocupan espacio real) y no cuentan para si "cabe o no cabe".
  const add = (category, name, qty, weight = 1) => {
    const existing = cat[category].find((i) => i.name === name);
    if (existing) existing.qty = Math.max(existing.qty, qty);
    else cat[category].push({ name, qty, weight });
  };

  add("Ropa", "Camisetas / tops", ciclos, 1);
  add("Ropa", "Ropa interior", ciclos + 1, 0.4);
  add("Ropa", "Calcetines", ciclos + 1, 0.3);
  add("Ropa", "Pantalones o faldas", Math.min(3, Math.ceil(d / 4) + 1), 1.3);
  add("Ropa", "Pijama", d <= 10 ? 1 : 2, 1);
  add("Calzado", "Calzado cómodo del día a día", 1, 2);
  add("Aseo", "Cepillo y pasta de dientes", 1, 0.2);
  add("Aseo", "Desodorante", 1, 0.15);
  add("Aseo", "Neceser básico (champú, gel)", 1, 0.5);
  add("Electrónica", "Cargador de móvil", 1, 0.2);
  add("Electrónica", "Móvil y auriculares", 1, 0.2);
  add("Documentos", "DNI / pasaporte", 1, 0);
  add("Documentos", "Tarjetas y algo de efectivo", 1, 0);
  add("Documentos", "Reservas de vuelos/alojamientos", 1, 0);
  add("Extras", "Botella de agua reutilizable", 1, 0.3);

  if (clima.includes("frio")) {
    add("Ropa", "Chaqueta de abrigo", 1, 3);
    add("Ropa", "Jersey o sudadera gruesa", d <= 4 ? 1 : 2, 1.5);
    add("Ropa", "Gorro, bufanda y guantes", 1, 0.4);
    add("Ropa", "Camisetas térmicas", 2, 0.4);
  }
  if (clima.includes("templado")) {
    add("Ropa", "Chaqueta ligera o cortavientos", 1, 1.3);
    add("Ropa", "Sudadera fina", 1, 0.8);
  }
  if (clima.includes("calor")) {
    add("Ropa", "Ropa ligera y transpirable extra", 2, 0.6);
    add("Extras", "Gafas de sol", 1, 0.1);
    add("Extras", "Gorra o sombrero", 1, 0.3);
    add("Aseo", "Protector solar", 1, 0.2);
  }
  if (clima.includes("lluvia")) {
    add("Ropa", "Chubasquero o paraguas plegable", 1, 1);
    add("Calzado", "Calzado impermeable", 1, 2);
  }
  if (clima.includes("nieve")) {
    add("Ropa", "Ropa técnica térmica (base layer)", 2, 0.5);
    add("Ropa", "Guantes de nieve", 1, 0.3);
    add("Calzado", "Botas impermeables para nieve", 1, 2.5);
    add("Extras", "Crema solar de alta protección", 1, 0.2);
  }

  if (actividades.includes("playa")) {
    add("Ropa", "Bañador", 2, 0.3);
    add("Extras", "Toalla de playa", 1, 1.2);
    add("Calzado", "Chanclas", 1, 0.6);
  }
  if (actividades.includes("ciudad")) {
    add("Extras", "Mochila pequeña para el día", 1, 0);
  }
  if (actividades.includes("senderismo")) {
    add("Calzado", "Botas de trekking", 1, 2.5);
    add("Ropa", "Calcetines técnicos", Math.min(3, ciclos), 0.3);
    add("Extras", "Mochila de senderismo", 1, 0);
  }
  if (actividades.includes("negocios")) {
    add("Ropa", "Ropa formal (camisa/blusa)", Math.min(d, 3), 0.8);
    add("Ropa", "Pantalón o traje formal", 1, 2);
    add("Calzado", "Zapatos formales", 1, 2);
    add("Electrónica", "Portátil y cargador", 1, 1);
  }
  if (actividades.includes("fiesta")) {
    add("Ropa", "Outfit de fiesta", d <= 7 ? 1 : 2, 1.3);
    add("Calzado", "Zapatos elegantes", 1, 2);
  }
  if (actividades.includes("deporte")) {
    add("Ropa", "Ropa deportiva", Math.min(ciclos, 3), 0.6);
    add("Calzado", "Zapatillas de deporte", 1, 2);
  }

  return cat;
}

function Chip({ active, onClick, icon: Icon, label, accent, small }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: small ? 6 : 8,
        padding: small ? "6px 11px" : "9px 14px",
        borderRadius: 999,
        border: `1.5px solid ${active ? accent : "rgba(32,48,44,0.25)"}`,
        background: active ? accent : "transparent",
        color: active ? PAPER : INK,
        fontFamily: "Inter, sans-serif",
        fontWeight: 600,
        fontSize: small ? 12.5 : 14,
        cursor: "pointer",
        transition: "all 0.15s ease",
        whiteSpace: "nowrap",
      }}
    >
      <Icon size={small ? 13 : 16} strokeWidth={2.2} />
      {label}
    </button>
  );
}

const todayIso = isoDate(new Date());

function hexToRgba(hex, alpha) {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

const DARK_BG = "#20302C";
const CREAM_TXT = "#F4ECD8";
const MUSTARD_LIGHT = "#E8B24A";
const CAT_DARK = {
  Ropa: "#3C9482",
  Calzado: "#D2603F",
  Aseo: "#5E9BC4",
  Electrónica: "#E8B24A",
  Documentos: "#8C8273",
  Extras: "#A689CF",
};

const ICON_PATHS = {
  doc: ["M7 3h7l4 4v14H7z", "M14 3v4h4M10 12h5M10 16h5"],
  plug: ["M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"],
  glasses: ["M3.5 14 5 8M20.5 14 19 8M10.5 14h3", "M7 10.5a3.5 3.5 0 1 0 .01 0M17 10.5a3.5 3.5 0 1 0 .01 0"],
  boot: ["M5 3h6v7l7 2.5c1.5.5 2 1.5 2 3V19H5z", "M5 16h15"],
  pouch: ["M4 8h16v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z", "M8 8V6a4 4 0 0 1 8 0v2M4 13h16"],
  jacket: ["M8 3 3 6l1 6 3-1v10h10V11l3 1 1-6-5-3-4 3z", "M12 6v15"],
  shirt: ["M8 3 3 6l2.5 4L8 9v12h8V9l2.5 1L21 6l-5-3a4 4 0 0 1-8 0z"],
  trousers: ["M7 3h10l1 18h-5l-1-9-1 9H6z"],
  sock: ["M9 3h6v8l4 5a3 3 0 0 1-2 5H9a3 3 0 0 1-3-3z"],
  bottle: ["M10 2h4v3l1.5 2.5V21a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V7.5L10 5z", "M8.5 12h7"],
  moon: ["M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"],
  flip: ["M12 3c3 0 4.5 2 4.5 5s-1 5-1 8-1.5 5-3.5 5-3.5-2-3.5-5-1-5-1-8 1.5-5 4.5-5z", "M12 8v4M12 12 9 9M12 12l3-3"],
  towel: ["M5 3h14v18H5z", "M5 8h14M5 16h14"],
};

function iconFor(category, name) {
  const n = name.toLowerCase();
  if (/pijama/.test(n)) return "moon";
  if (/chancla|sandalia/.test(n)) return "flip";
  if (/toalla/.test(n)) return "towel";
  if (/gafas/.test(n)) return "glasses";
  if (/pantal|short|falda|bañador|mallas/.test(n)) return "trousers";
  if (/calcet|interior|boxer|braga|slip/.test(n)) return "sock";
  if (/abrigo|chaqueta|sudadera|cortavientos|impermeable|chubasquero|polar|plumas|blazer|americana/.test(n)) return "jacket";
  if (/botella|cantimplora/.test(n)) return "bottle";
  if (/zapat|bota|zapatilla/.test(n)) return "boot";
  if (/cargador|adaptador|enchufe|bater|móvil|movil|portátil|portatil|auricular|cámara|camara/.test(n)) return "plug";
  if (/pasaporte|dni|documento|billete|seguro|tarjeta|reserva|carnet|licencia/.test(n)) return "doc";
  if (/neceser|cepillo|champú|champu|crema|desodorante|aseo|protector/.test(n)) return "pouch";
  const byCat = { Ropa: "shirt", Calzado: "boot", Aseo: "pouch", Electrónica: "plug", Documentos: "doc", Extras: "bottle" };
  return byCat[category] || "shirt";
}

function SilIcon({ id, size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[id].map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

function PackingSilhouette({ kind, zoneDefs, zoneCategoryVolumes }) {
  const isBackpack = kind === "mochila";
  const [run, setRun] = useState(0);
  const TOTAL = 470;
  const GAP = 6;
  const totalFlex = zoneDefs.reduce((s, z) => s + z.flex, 0);
  const heights = zoneDefs.map((z) => Math.round((z.flex / totalFlex) * TOTAL));
  const zoneVol = zoneDefs.map((z) => (zoneCategoryVolumes[z.key] || []).reduce((s, c) => s + c.volume, 0));
  const sumVol = zoneVol.reduce((s, v) => s + v, 0) || 1;
  const pipsFor = (v) => (v <= 0 ? 0 : v / sumVol < 0.2 ? 1 : v / sumVol < 0.4 ? 2 : 3);
  const n = zoneDefs.length;
  const shellH = TOTAL + GAP * (n - 1) + 16;
  const outline = "rgba(244,236,216,.85)";
  const faint = "rgba(244,236,216,.3)";

  return (
    <div style={{ width: 350, maxWidth: "100%", color: CREAM_TXT, flexShrink: 0 }}>
      <style>{`
        @keyframes sil-drop { from { opacity: 0; transform: translateY(-44px) scale(.95); } }
        @keyframes sil-rise { from { opacity: 0; transform: translateX(10px); } }
        @media (prefers-reduced-motion: reduce) { [data-sil] { animation: none !important; } }
      `}</style>
      <div key={run} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        <div style={{ width: 22, flex: "none", height: 24 + shellH, boxSizing: "border-box", paddingTop: 30, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true"><path d="M8 0 15 12H1z" fill={MUSTARD_LIGHT} /></svg>
          <div style={{ flex: 1, width: 2, background: "rgba(244,236,216,.35)" }} />
          <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", padding: "8px 0", font: "600 10px 'IBM Plex Mono', monospace", letterSpacing: 1.6, color: MUSTARD_LIGHT, whiteSpace: "nowrap" }}>ORDEN DE LLENADO</span>
          <div style={{ flex: 1, width: 2, background: "rgba(244,236,216,.35)" }} />
        </div>

        <div style={{ width: 176, flex: "none" }}>
          {isBackpack ? (
            <div style={{ margin: "0 auto", width: 52, height: 22, border: `5px solid ${outline}`, borderBottom: "none", borderRadius: "30px 30px 0 0", boxSizing: "border-box" }} />
          ) : (
            <div style={{ margin: "0 auto", width: 70, height: 22, position: "relative" }}>
              <div style={{ position: "absolute", left: 10, bottom: 0, width: 5, height: 22, background: outline, borderRadius: "3px 3px 0 0" }} />
              <div style={{ position: "absolute", right: 10, bottom: 0, width: 5, height: 22, background: outline, borderRadius: "3px 3px 0 0" }} />
              <div style={{ position: "absolute", left: 10, right: 10, top: 0, height: 7, background: outline, borderRadius: 4 }} />
            </div>
          )}
          <div style={{ width: 176, boxSizing: "border-box", border: `2px solid ${outline}`, background: "rgba(255,255,255,.04)", borderRadius: isBackpack ? "46px 46px 30px 30px" : 16, padding: 6, boxShadow: "0 0 44px rgba(232,178,74,.16)", display: "flex", flexDirection: "column", gap: GAP }}>
            {zoneDefs.map((z, i) => {
              const segments = zoneCategoryVolumes[z.key] || [];
              const first = i === 0, last = i === n - 1;
              const rad = isBackpack
                ? `${first ? 30 : 10}px ${first ? 30 : 10}px ${last ? 24 : 10}px ${last ? 24 : 10}px`
                : "8px";
              const delay = (n - 1 - i) * 0.25;
              return (
                <div
                  key={z.key}
                  data-sil
                  style={{ height: heights[i], borderRadius: rad, border: `1.5px ${segments.length ? "solid" : "dashed"} ${faint}`, background: "rgba(255,255,255,.05)", display: "flex", gap: 3, padding: 4, boxSizing: "border-box", animation: "sil-drop .6s cubic-bezier(.2,.9,.3,1.15) backwards", animationDelay: `${delay}s` }}
                >
                  {segments.map(({ category, volume, items }) => {
                    const col = CAT_DARK[category];
                    const icons = [...new Set(items.map((it) => iconFor(category, it)))].slice(0, 4);
                    const inkOnIt = category === "Electrónica" ? DARK_BG : CREAM_TXT;
                    return (
                      <div
                        key={category}
                        title={`${category}: ${items.join(", ")}`}
                        style={{ flexGrow: Math.max(volume, 0.5), flexBasis: 0, minWidth: 26, borderRadius: 6, background: `linear-gradient(180deg, ${hexToRgba(col, 0.97)}, ${hexToRgba(col, 0.55)})`, boxShadow: `0 0 14px ${hexToRgba(col, 0.5)}`, display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: 4, padding: 4, boxSizing: "border-box", overflow: "hidden" }}
                      >
                        {icons.map((id) => <SilIcon key={id} id={id} size={icons.length > 2 ? 18 : 22} color={inkOnIt} />)}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
          {!isBackpack && (
            <div style={{ display: "flex", justifyContent: "space-between", padding: "0 26px" }}>
              <div style={{ width: 14, height: 14, borderRadius: "50%", border: `2px solid ${outline}`, boxSizing: "border-box", marginTop: 2 }} />
              <div style={{ width: 14, height: 14, borderRadius: "50%", border: `2px solid ${outline}`, boxSizing: "border-box", marginTop: 2 }} />
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: GAP, paddingTop: 30 }}>
          {zoneDefs.map((z, i) => {
            const pips = pipsFor(zoneVol[i]);
            return (
              <div key={z.key} data-sil style={{ height: heights[i], display: "flex", alignItems: "center", gap: 5, animation: "sil-rise .5s ease-out backwards", animationDelay: `${(n - 1 - i) * 0.25 + 0.5}s` }}>
                <div style={{ width: 6, flex: "none", borderTop: "1.5px dashed rgba(244,236,216,.5)" }} />
                <div style={{ width: 20, flex: "none", font: "800 30px/1 'Big Shoulders Display', sans-serif", color: MUSTARD_LIGHT }}>{n - i}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 12.5, lineHeight: 1.2 }}>{z.label.split(" — ")[0]}</div>
                  <div style={{ font: "500 10px/1.25 'IBM Plex Mono', monospace", color: "rgba(244,236,216,.72)", marginTop: 2 }}>{z.hint}</div>
                  <div style={{ display: "flex", gap: 3, marginTop: 5 }}>
                    {[0, 1, 2].map((k) => (
                      <span key={k} style={{ width: 7, height: 7, borderRadius: "50%", boxSizing: "border-box", background: k < pips ? MUSTARD_LIGHT : "transparent", border: k < pips ? "none" : "1.2px solid rgba(244,236,216,.5)" }} />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => setRun((r) => r + 1)}
        style={{ marginTop: 16, width: "100%", height: 44, border: "none", borderRadius: 999, background: MUSTARD_LIGHT, color: DARK_BG, font: "700 13.5px Inter, sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={DARK_BG} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4" /></svg>
        Volver a llenar {isBackpack ? "la mochila" : "la maleta"}
      </button>
    </div>
  );
}


function LegCard({ index, total, defaultStartDate, onUpdate, onRemove }) {
  const [destinoInput, setDestinoInput] = useState("");
  const [place, setPlace] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const debounceRef = useRef(null);

  const [startDate, setStartDate] = useState(defaultStartDate);
  const [dias, setDias] = useState(index === 0 ? 5 : 3);
  const [actividades, setActividades] = useState(index === 0 ? ["ciudad"] : []);
  const [clima, setClima] = useState(["templado"]);

  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(null);

  const runSearch = async (query) => {
    setSearching(true);
    setSearchError(null);
    try {
      const results = await geocode(query);
      setSuggestions(results);
      setShowSuggestions(true);
      if (results.length === 0) {
        setSearchError("Sin resultados para ese nombre. Prueba con otra grafía o añade el país.");
      }
    } catch (e) {
      setSuggestions([]);
      setSearchError("No se pudo buscar destinos ahora mismo. Comprueba tu conexión y vuelve a intentarlo.");
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (place && destinoInput === place.label) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (destinoInput.trim().length < 2) {
      setSuggestions([]);
      setSearchError(null);
      return;
    }
    debounceRef.current = setTimeout(() => runSearch(destinoInput), 500);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinoInput]);

  const pickPlace = (r) => {
    const label = [r.name, r.admin1, r.country].filter(Boolean).join(", ");
    setPlace({ label, lat: r.latitude, lon: r.longitude, name: r.name });
    setDestinoInput(label);
    setShowSuggestions(false);
  };

  useEffect(() => {
    if (!place) {
      setWeather(null);
      return;
    }
    const tripLen = clamp(dias, 1, 90);
    const endDate = addDays(startDate, tripLen - 1);
    const daysAhead = daysBetween(todayIso, startDate);

    let cancelled = false;
    setWeatherLoading(true);
    setWeatherError(null);

    (async () => {
      try {
        let stats, source;
        if (daysAhead >= -1 && daysAhead + tripLen <= 16) {
          stats = await fetchForecastStats(place.lat, place.lon, startDate, endDate);
          source = "forecast";
        } else {
          stats = await fetchHistoricalStats(place.lat, place.lon, startDate, endDate);
          source = "historical";
        }
        if (cancelled) return;
        setWeather({ stats, source });
        setClima(climateFromStats(stats));
      } catch (e) {
        if (cancelled) return;
        setWeather(null);
        setWeatherError("No se pudo consultar el clima para ese destino/fechas.");
      } finally {
        if (!cancelled) setWeatherLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, startDate, dias]);

  useEffect(() => {
    onUpdate({
      label: place ? place.name : destinoInput || `Destino ${index + 1}`,
      startDate,
      dias: clamp(dias, 1, 90),
      actividades,
      clima,
      weather,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, destinoInput, startDate, dias, actividades, clima, weather]);

  const toggleAct = (id) =>
    setActividades((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  return (
    <div
      style={{
        border: "1.5px solid rgba(32,48,44,0.18)",
        borderRadius: 14,
        padding: 16,
        marginBottom: 14,
        background: "rgba(255,255,255,0.25)",
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, fontWeight: 600, color: TEAL_DARK, letterSpacing: 0.4 }}>
          DESTINO {index + 1}
        </span>
        {total > 1 && (
          <button onClick={onRemove} style={{ background: "transparent", border: "none", cursor: "pointer", color: RUST, display: "flex", alignItems: "center", padding: 2 }} title="Quitar este destino">
            <X size={15} />
          </button>
        )}
      </div>

      <div style={{ position: "relative", marginBottom: 4 }}>
        <div style={{ position: "relative", display: "flex", gap: 6 }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", opacity: 0.45 }} />
            <input
              value={destinoInput}
              onChange={(e) => {
                setDestinoInput(e.target.value);
                if (place) setPlace(null);
              }}
              onFocus={() => suggestions.length && setShowSuggestions(true)}
              onKeyDown={(e) => e.key === "Enter" && runSearch(destinoInput)}
              placeholder="Ciudad de este tramo…"
              style={{ ...inputStyle, paddingLeft: 34, marginBottom: 0, padding: "9px 12px 9px 34px", fontSize: 14 }}
            />
            {searching && (
              <Loader2 size={15} className="spin" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", opacity: 0.5 }} />
            )}
          </div>
          <button
            onClick={() => runSearch(destinoInput)}
            disabled={destinoInput.trim().length < 2}
            style={{
              background: TEAL_DARK, color: PAPER, border: "none", borderRadius: 10,
              padding: "0 14px", fontSize: 13, fontWeight: 700, cursor: "pointer",
              opacity: destinoInput.trim().length < 2 ? 0.4 : 1, flexShrink: 0,
            }}
          >
            Buscar
          </button>
        </div>
        {showSuggestions && suggestions.length > 0 && (
          <div
            style={{
              position: "absolute", zIndex: 30, top: "calc(100% + 4px)", left: 0, right: 0,
              background: "#F4ECD8", border: "1.5px solid rgba(32,48,44,0.2)", borderRadius: 10,
              overflow: "hidden", boxShadow: "0 6px 18px rgba(32,48,44,0.18)",
            }}
          >
            {suggestions.map((r, i) => (
              <button
                key={i}
                onClick={() => pickPlace(r)}
                style={{
                  display: "block", width: "100%", textAlign: "left", padding: "8px 12px",
                  background: "transparent", border: "none",
                  borderBottom: i < suggestions.length - 1 ? "1px solid rgba(32,48,44,0.1)" : "none",
                  cursor: "pointer", fontSize: 13, color: INK,
                }}
              >
                {[r.name, r.admin1, r.country].filter(Boolean).join(", ")}
              </button>
            ))}
          </div>
        )}
        {searchError && !searching && (
          <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: RUST, marginTop: 5 }}>
            {searchError}
          </div>
        )}
      </div>
      <div style={{ marginBottom: 6 }} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        <div>
          <label style={{ ...labelStyle, fontSize: 10.5, marginBottom: 5 }}>Llegada a este tramo</label>
          <input
            type="date"
            value={startDate}
            min={todayIso}
            onChange={(e) => setStartDate(e.target.value)}
            style={{ ...inputStyle, marginBottom: 0, padding: "8px 10px", fontSize: 13.5 }}
          />
        </div>
        <div>
          <label style={{ ...labelStyle, fontSize: 10.5, marginBottom: 5 }}>Noches aquí</label>
          <div style={{ display: "flex", alignItems: "center", gap: 8, height: 38 }}>
            <input type="range" min={1} max={21} value={dias} onChange={(e) => setDias(Number(e.target.value))} style={{ flex: 1, accentColor: TEAL }} />
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, fontSize: 13.5, minWidth: 30, textAlign: "right" }}>{dias}d</div>
          </div>
        </div>
      </div>

      <label style={{ ...labelStyle, fontSize: 10.5 }}>
        Clima {place ? "(detectado automáticamente)" : "(elige destino arriba, o marca a mano)"}
      </label>
      <div style={{ ...chipRow, marginBottom: 8 }}>
        {place ? (
          clima.map((id) => {
            const c = CLIMATES.find((x) => x.id === id);
            if (!c) return null;
            const Icon = c.icon;
            return (
              <span key={id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 11px", borderRadius: 999, border: `1.5px solid ${TEAL_DARK}`, background: TEAL_DARK, color: PAPER, fontFamily: "Inter, sans-serif", fontWeight: 600, fontSize: 12.5 }}>
                <Icon size={13} strokeWidth={2.2} />
                {c.label}
              </span>
            );
          })
        ) : (
          CLIMATES.map((c) => (
            <Chip
              key={c.id}
              small
              active={clima.includes(c.id)}
              onClick={() => setClima((cur) => (cur.includes(c.id) ? cur.filter((x) => x !== c.id) : [...cur, c.id]))}
              icon={c.icon}
              label={c.label}
              accent={TEAL_DARK}
            />
          ))
        )}
      </div>

      <label style={{ ...labelStyle, fontSize: 10.5 }}>Actividades en este tramo</label>
      <div style={chipRow}>
        {ACTIVITIES.map((a) => (
          <Chip key={a.id} small active={actividades.includes(a.id)} onClick={() => toggleAct(a.id)} icon={a.icon} label={a.label} accent={MUSTARD} />
        ))}
      </div>

      {place && (
        <div style={{ marginTop: 10, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "rgba(32,48,44,0.7)" }}>
          {weatherLoading && (
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <Loader2 size={12} className="spin" /> consultando clima…
            </span>
          )}
          {weatherError && !weatherLoading && <span style={{ color: RUST }}>{weatherError}</span>}
          {weather && !weatherLoading && (
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
              {weather.source === "forecast" ? <CloudSun size={12} /> : <History size={12} />}
              {Math.round(weather.stats.tmaxAvg)}° / {Math.round(weather.stats.tminAvg)}° · {weather.stats.rainDays} días de lluvia
              {weather.source === "historical" ? " (media histórica)" : ""}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Main App ---------------- */
export default function PackingApp() {
  const [legIds, setLegIds] = useState([uid()]);
  const [legData, setLegData] = useState({});
  const [luggage, setLuggage] = useState("maleta-cabina");
  const [lavaRopa, setLavaRopa] = useState(true);
  const [checked, setChecked] = useState({});
  const [removed, setRemoved] = useState({});
  const [customItems, setCustomItems] = useState([]);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemCat, setNewItemCat] = useState("Extras");
  const [copyFeedback, setCopyFeedback] = useState(false);

  const addLeg = () => {
    if (legIds.length >= 6) return;
    setLegIds((ids) => [...ids, uid()]);
  };
  const removeLeg = (id) => {
    setLegIds((ids) => ids.filter((x) => x !== id));
    setLegData((d) => {
      const copy = { ...d };
      delete copy[id];
      return copy;
    });
  };
  const updateLeg = (id, data) => setLegData((d) => ({ ...d, [id]: data }));

  const legsArr = legIds.map((id) => legData[id]).filter(Boolean);

  const aggregated = useMemo(() => {
    const totalDias = legsArr.reduce((s, l) => s + (l.dias || 0), 0) || 5;
    const climaSet = new Set();
    const actSet = new Set();
    legsArr.forEach((l) => {
      (l.clima || []).forEach((c) => climaSet.add(c));
      (l.actividades || []).forEach((a) => actSet.add(a));
    });
    if (climaSet.size === 0) climaSet.add("templado");
    return { totalDias, clima: Array.from(climaSet), actividades: Array.from(actSet) };
  }, [legsArr]);

  const generatedCat = useMemo(
    () => buildGeneratedList({ dias: aggregated.totalDias, clima: aggregated.clima, actividades: aggregated.actividades, lavaRopa }),
    [aggregated, lavaRopa]
  );

  const finalCat = useMemo(() => {
    const out = {};
    CATEGORY_ORDER.forEach((c) => (out[c] = []));
    for (const c of CATEGORY_ORDER) {
      (generatedCat[c] || []).forEach((item) => {
        if (!removed[item.name]) out[c].push({ ...item, custom: false });
      });
    }
    customItems.forEach((item) => {
      if (!out[item.category]) out[item.category] = [];
      out[item.category].push({ name: item.name, qty: item.qty, custom: true, id: item.id });
    });
    return out;
  }, [generatedCat, removed, customItems]);

  const luggageMeta = LUGGAGE_TYPES.find((l) => l.id === luggage);
  const capacity = luggageMeta?.capacity ?? 30;
  const total = Object.values(finalCat).reduce((s, items) => s + items.reduce((a, i) => a + i.qty, 0), 0);
  const volume = Object.values(finalCat).reduce(
    (s, items) => s + items.reduce((a, i) => a + i.qty * (i.weight ?? 1), 0),
    0
  );
  const ratio = volume / capacity;
  let status, statusColor;
  if (ratio <= 0.75) { status = "Cabe holgado"; statusColor = TEAL; }
  else if (ratio <= 1.05) { status = "Justo, pero cabe"; statusColor = MUSTARD; }
  else { status = "No entra — reduce o cambia de equipaje"; statusColor = RUST; }

  const luggageKind = getLuggageKind(luggage);
  const zoneDefs = ZONES_BY_KIND[luggageKind];
  const zoneCategoryVolumes = useMemo(() => {
    const map = {};
    zoneDefs.forEach((z) => (map[z.key] = {}));
    CATEGORY_ORDER.forEach((category) => {
      (finalCat[category] || []).forEach((item) => {
        const zoneKey = assignZone(category, item, luggageKind);
        const units = item.qty * (item.weight || 0.3);
        if (!map[zoneKey][category]) map[zoneKey][category] = { volume: 0, items: [] };
        map[zoneKey][category].volume += units;
        map[zoneKey][category].items.push(item.name);
      });
    });
    const result = {};
    zoneDefs.forEach((z) => {
      result[z.key] = CATEGORY_ORDER.filter((c) => map[z.key][c]).map((c) => ({
        category: c,
        volume: map[z.key][c].volume,
        items: map[z.key][c].items,
      }));
    });
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalCat, luggageKind]);

  const toggleCheck = (name) => setChecked((c) => ({ ...c, [name]: !c[name] }));
  const removeGeneratedItem = (name) => setRemoved((r) => ({ ...r, [name]: true }));
  const removeCustomItem = (id) => setCustomItems((items) => items.filter((i) => i.id !== id));
  const packedCount = Object.values(checked).filter(Boolean).length;

  const addCustomItem = () => {
    const name = newItemName.trim();
    if (!name) return;
    setCustomItems((items) => [...items, { id: uid(), name, qty: clamp(newItemQty || 1, 1, 20), category: newItemCat }]);
    setNewItemName("");
    setNewItemQty(1);
  };

  const tripTitle = legsArr.length ? legsArr.map((l) => l.label).filter(Boolean).join("  →  ") : "Tu próximo viaje";

  const copyAsText = async () => {
    let text = `MALETA: ${tripTitle}\n`;
    text += `${aggregated.totalDias} días en total · ${luggageMeta?.label}\n\n`;
    for (const cat of CATEGORY_ORDER) {
      const items = finalCat[cat];
      if (!items || !items.length) continue;
      text += `${cat.toUpperCase()}\n`;
      items.forEach((item) => {
        text += `${item.name}${item.qty > 1 ? ` x${item.qty}` : ""}\n`;
      });
      text += "\n";
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2200);
    } catch (e) {
      /* clipboard not available */
    }
  };

  const handlePrint = () => window.print();

  return (
    <div style={{ minHeight: "100%", background: PAPER, color: INK, fontFamily: "Inter, sans-serif", padding: "28px 16px" }}>
      <style>{FONTS}</style>
      <div style={{ maxWidth: 940, margin: "0 auto" }}>
        <div className="no-print" style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 28 }}>
          <div style={{ width: 46, height: 46, borderRadius: "50%", background: TEAL_DARK, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Luggage size={24} color={PAPER} strokeWidth={2} />
          </div>
          <div>
            <h1 style={{ fontFamily: "'Big Shoulders Display', sans-serif", fontWeight: 800, fontSize: 34, letterSpacing: 0.3, margin: 0, lineHeight: 1, color: TEAL_DARK }}>
              LA MALETA PERFECTA
            </h1>
            <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, margin: "4px 0 0", color: "rgba(32,48,44,0.65)", letterSpacing: 0.4 }}>
              varios destinos · clima real · ítems propios · exportable
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 24 }} className="packing-grid">
          <div className="no-print" style={{ background: PAPER_DARK, border: "1.5px solid rgba(32,48,44,0.15)", borderRadius: 18, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ ...labelStyle, marginBottom: 0 }}>Ruta del viaje ({legIds.length} {legIds.length === 1 ? "destino" : "destinos"})</span>
              {legIds.length < 6 && (
                <button onClick={addLeg} style={{ display: "flex", alignItems: "center", gap: 6, background: TEAL_DARK, color: PAPER, border: "none", borderRadius: 999, padding: "6px 12px", fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
                  <Plus size={14} /> Añadir destino
                </button>
              )}
            </div>

            {legIds.map((id, i) => (
              <LegCard
                key={id}
                index={i}
                total={legIds.length}
                defaultStartDate={i === 0 ? addDays(todayIso, 14) : legsArr[i - 1] ? addDays(legsArr[i - 1].startDate, legsArr[i - 1].dias) : addDays(todayIso, 14)}
                onUpdate={(data) => updateLeg(id, data)}
                onRemove={() => removeLeg(id)}
              />
            ))}

            {aggregated.totalDias > 7 && (
              <>
                <label style={{ ...labelStyle, marginTop: 8 }}>¿Vas a lavar ropa durante el viaje?</label>
                <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
                  <button
                    onClick={() => setLavaRopa(true)}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px 12px",
                      borderRadius: 10, border: `1.5px solid ${lavaRopa ? TEAL_DARK : "rgba(32,48,44,0.2)"}`,
                      background: lavaRopa ? TEAL_DARK : "transparent", color: lavaRopa ? PAPER : INK, fontWeight: 700, fontSize: 13, cursor: "pointer",
                    }}
                  >
                    Sí, lavaré ropa
                  </button>
                  <button
                    onClick={() => setLavaRopa(false)}
                    style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px 12px",
                      borderRadius: 10, border: `1.5px solid ${!lavaRopa ? TEAL_DARK : "rgba(32,48,44,0.2)"}`,
                      background: !lavaRopa ? TEAL_DARK : "transparent", color: !lavaRopa ? PAPER : INK, fontWeight: 700, fontSize: 13, cursor: "pointer",
                    }}
                  >
                    No voy a lavar
                  </button>
                </div>
                <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, opacity: 0.55, margin: "0 0 16px" }}>
                  {lavaRopa
                    ? "Se calcula ropa para 1 semana como máximo, asumiendo que lavas a partir de ahí."
                    : "Se calcula más ropa para no depender de lavar (hasta 12 días de tops/interior antes de repetir)."}
                </p>
              </>
            )}

            <label style={{ ...labelStyle, marginTop: 8 }}>¿Qué equipaje llevas para todo el viaje?</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
              {LUGGAGE_TYPES.map((l) => {
                const Icon = l.icon;
                const active = luggage === l.id;
                return (
                  <button key={l.id} onClick={() => setLuggage(l.id)} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${active ? TEAL_DARK : "rgba(32,48,44,0.2)"}`, background: active ? TEAL_DARK : "transparent", color: active ? PAPER : INK, cursor: "pointer", textAlign: "left" }}>
                    <Icon size={20} strokeWidth={2} />
                    <span style={{ fontWeight: 700, fontSize: 13.5 }}>{l.label}</span>
                    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, opacity: 0.75 }}>{l.sub}</span>
                  </button>
                );
              })}
            </div>

            <label style={{ ...labelStyle, marginTop: 20 }}>Añadir algo a mano</label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input value={newItemName} onChange={(e) => setNewItemName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCustomItem()} placeholder="Ej. medicación, cámara, regalo…" style={{ ...inputStyle, marginBottom: 0, flex: "1 1 180px", padding: "9px 12px", fontSize: 14 }} />
              <input type="number" min={1} max={20} value={newItemQty} onChange={(e) => setNewItemQty(Number(e.target.value))} style={{ ...inputStyle, marginBottom: 0, width: 60, padding: "9px 8px", fontSize: 14, textAlign: "center" }} />
              <select value={newItemCat} onChange={(e) => setNewItemCat(e.target.value)} style={{ ...inputStyle, marginBottom: 0, width: 140, padding: "9px 8px", fontSize: 13.5 }}>
                {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={addCustomItem} style={{ display: "flex", alignItems: "center", gap: 6, background: MUSTARD, color: INK, border: "none", borderRadius: 10, padding: "9px 14px", fontWeight: 700, fontSize: 13.5, cursor: "pointer" }}>
                <Plus size={15} /> Añadir
              </button>
            </div>
          </div>

          <div className="result-card" style={{ background: INK, color: PAPER, borderRadius: 18, padding: 24, position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6, gap: 10 }}>
              <div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, opacity: 0.6, letterSpacing: 0.5 }}>manifiesto de equipaje</div>
                <h2 style={{ fontFamily: "'Big Shoulders Display', sans-serif", fontWeight: 800, fontSize: 23, margin: "2px 0 0", lineHeight: 1.15 }}>{tripTitle}</h2>
              </div>
              <Plane size={22} style={{ opacity: 0.5, transform: "rotate(45deg)", flexShrink: 0 }} className="no-print" />
            </div>

            <div className="no-print" style={{ display: "flex", gap: 8, margin: "14px 0 4px", flexWrap: "wrap" }}>
              <button onClick={copyAsText} style={exportBtnStyle}>
                <ClipboardCopy size={14} /> {copyFeedback ? "¡Copiado!" : "Copiar para Notas / Keep"}
              </button>
              <button onClick={handlePrint} style={exportBtnStyle}>
                <Printer size={14} /> Descargar como PDF
              </button>
            </div>
            {copyFeedback && (
              <div className="no-print" style={{ fontSize: 11.5, opacity: 0.65, marginBottom: 6, fontFamily: "'IBM Plex Mono', monospace" }}>
                Tip: en Google Keep, crea antes una nota de tipo <strong>Lista</strong> (no de texto) y pega ahí — cada línea se convierte en su propia casilla. En Apple Notas, pega y luego usa Formato → Casillas.
              </div>
            )}

            {legsArr.filter((l) => l.weather).length > 0 && (
              <div style={{ marginTop: 12, marginBottom: 4, display: "flex", flexDirection: "column", gap: 6 }}>
                {legsArr.map((l, i) =>
                  l.weather ? (
                    <div key={i} style={{ padding: "9px 12px", borderRadius: 10, background: "rgba(237,227,203,0.08)", border: "1px solid rgba(237,227,203,0.15)", fontSize: 12.5, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      {l.weather.source === "forecast" ? <CloudSun size={13} /> : <History size={13} />}
                      <strong>{l.label}</strong>
                      <span style={{ opacity: 0.8 }}>
                        {Math.round(l.weather.stats.tmaxAvg)}° / {Math.round(l.weather.stats.tminAvg)}° · {l.weather.stats.rainDays}d lluvia
                        {l.weather.source === "historical" ? " · media histórica" : ""}
                      </span>
                    </div>
                  ) : null
                )}
              </div>
            )}

            <div style={{ margin: "18px 0 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, marginBottom: 6, opacity: 0.85 }}>
                <span>{total} prendas / objetos · {aggregated.totalDias} días en total</span>
                <span style={{ color: statusColor }}>{status}</span>
              </div>
              <div className="capacity-bar-track" style={{ height: 10, borderRadius: 6, background: "rgba(237,227,203,0.15)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${clamp(ratio * 100, 3, 100)}%`, background: statusColor, borderRadius: 6, transition: "width 0.25s ease" }} />
              </div>
            </div>

            {packedCount > 0 && (
              <div className="no-print" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, opacity: 0.65, marginBottom: 12 }}>
                {packedCount} / {total} ya en la maleta
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {CATEGORY_ORDER.map((category) => {
                const items = finalCat[category];
                if (!items || !items.length) return null;
                return (
                  <div key={category}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: MUSTARD, marginBottom: 8, borderBottom: "1px dashed rgba(237,227,203,0.25)", paddingBottom: 4 }}>{category}</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {items.map((item) => {
                        const isChecked = !!checked[item.name];
                        return (
                          <div key={item.id || item.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <button onClick={() => toggleCheck(item.name)} style={{ display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", padding: "3px 0", cursor: "pointer", textAlign: "left", color: PAPER, flex: 1 }}>
                              <span className="checkbox-mark" style={{ width: 17, height: 17, borderRadius: 5, border: `1.5px solid ${isChecked ? TEAL : "rgba(237,227,203,0.4)"}`, background: isChecked ? TEAL : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                {isChecked && <Check size={12} color={INK} strokeWidth={3} />}
                              </span>
                              <span style={{ fontSize: 14, opacity: isChecked ? 0.5 : 1, textDecoration: isChecked ? "line-through" : "none" }}>{item.name}</span>
                              {item.qty > 1 && <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, opacity: 0.55, marginLeft: "auto" }}>x{item.qty}</span>}
                            </button>
                            <button className="no-print" onClick={() => (item.custom ? removeCustomItem(item.id) : removeGeneratedItem(item.name))} title="Quitar de la lista" style={{ background: "transparent", border: "none", cursor: "pointer", opacity: 0.35, display: "flex", padding: 2, color: PAPER }}>
                              <X size={13} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="no-print" style={{ background: DARK_BG, color: CREAM_TXT, borderRadius: 18, padding: 24, marginTop: 24 }}>
          <h3 style={{ fontFamily: "'Big Shoulders Display', sans-serif", fontWeight: 800, fontSize: 30, color: CREAM_TXT, margin: "0 0 4px", letterSpacing: 0.3 }}>
            CÓMO REPARTIRLO
          </h3>
          <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, color: "rgba(244,236,216,0.72)", margin: "0 0 18px" }}>
            guía visual para {luggageKind === "mochila" ? "tu mochila" : "tu maleta"}, según lo que llevas
          </p>
          <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "flex-start" }}>
            <PackingSilhouette kind={luggageKind} zoneDefs={zoneDefs} zoneCategoryVolumes={zoneCategoryVolumes} />
            <div style={{ flex: "1 1 240px", minWidth: 240 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
                {CATEGORY_ORDER.map((c) => (
                  <span key={c} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", border: "1px solid rgba(244,236,216,.3)", borderRadius: 999, fontSize: 12.5, fontWeight: 600 }}>
                    <span style={{ width: 10, height: 10, borderRadius: "50%", background: CAT_DARK[c], display: "inline-block" }} />
                    {c}
                  </span>
                ))}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 8, fontSize: 13.5, lineHeight: 1.45 }}>
                {(luggageKind === "mochila" ? MOCHILA_TIPS : MALETA_TIPS).map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
              <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, opacity: 0.6, marginTop: 14 }}>
                Basado en pautas habituales de mochilas de trekking (peso pesado cerca de la espalda y centrado, ligero-voluminoso al fondo) adaptadas a equipaje de viaje. Es una guía orientativa, no una ciencia exacta.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 800px) {
          .packing-grid { grid-template-columns: 1fr 1fr !important; align-items: start; }
        }
        input[type="text"]::placeholder { color: rgba(32,48,44,0.4); }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        @media print {
          .no-print { display: none !important; }
          body, html { background: #fff !important; }
          .result-card { background: #fff !important; color: #000 !important; box-shadow: none !important; border: none !important; }
          .result-card * { color: #000 !important; }
          .capacity-bar-track { background: #ddd !important; }
          .checkbox-mark { border-color: #000 !important; }
        }
      `}</style>
    </div>
  );
}

const labelStyle = {
  display: "block",
  fontFamily: "'IBM Plex Mono', monospace",
  fontSize: 11.5,
  letterSpacing: 0.3,
  color: "rgba(32,48,44,0.7)",
  marginBottom: 8,
  marginTop: 4,
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 14px",
  borderRadius: 10,
  border: "1.5px solid rgba(32,48,44,0.2)",
  background: "#F4ECD8",
  color: "#20302C",
  fontFamily: "Inter, sans-serif",
  fontSize: 15,
  marginBottom: 18,
  outline: "none",
};

const chipRow = { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 4 };

const exportBtnStyle = {
  display: "flex",
  alignItems: "center",
  gap: 7,
  background: "rgba(237,227,203,0.1)",
  border: "1.5px solid rgba(237,227,203,0.25)",
  color: PAPER,
  borderRadius: 999,
  padding: "8px 14px",
  fontSize: 12.5,
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "Inter, sans-serif",
};
