import { useState, useMemo, useRef, useEffect } from "react";
import TextEngine from "spring-text-engine";

/* ---------- Design tokens (mirror these as Figma variables) ----------
 mist #EEF3F1 | lagoon #0E3B43 | saffron #F2A93B | coral #E8574A | ink #14201F
 Type: Bricolage Grotesque (headings) + Instrument Sans (body)
 Bento grid: 4 cols desktop / 2 tablet / 1 mobile, gap 16px, radius 28 (hero) / 20 (tiles)
-----------------------------------------------------------------------*/

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300;12..96,500;12..96,700&family=Instrument+Sans:wght@400;500;600&display=swap');
.voyra { font-family: 'Instrument Sans', system-ui, sans-serif; }
.voyra h1, .voyra h2, .voyra h3, .voyra .display { font-family: 'Bricolage Grotesque', 'Instrument Sans', sans-serif; }
`;

// Every h1–h6 goes through this: Flip In, spring-driven, body copy stays static.
function H({ tag = "h2", children, center = false, className = "" }) {
  return (
    <TextEngine
      tag={tag}
      mode="once"
      letterOut={{ opacity: 0, rotateX: 90 }}
      letterIn={{ opacity: 1, rotateX: 0 }}
      letterConfig={{ tension: 200, friction: 20 }}
      letterStagger={35}
      className={(center ? "justify-center " : "") + className}
    >
      {children}
    </TextEngine>
  );
}

/* ---------------- Photos ----------------
 Wikimedia Commons, used under each file's licence; the Photo credits page lists them.
 [hash path, file name, author, licence] */
const PH = {
  lake: ["f/f7", "Lake Palace, Lake Pichola, Udaipur.jpg", "Clément Bardot", "CC BY-SA 4.0"],
  amber: ["9/98", "Amber Fort, Jaipur, 20191219 1045 9589.jpg", "Jakub Hałun", "CC BY-SA 4.0"],
  manali: ["2/21", "Grass Deodar Monsoon Mist Manali Sep20 R16 04026.jpg", "Timothy Gonsalves", "CC BY-SA 4.0"],
  alleppey: ["2/20", "Houseboat on Alleppey backwaters (Kerala, India 2023) (52704577484).jpg", "Paul Arps", "CC BY 2.0"],
  kutch: ["4/46", "'WHITE DESERT' at Dhordo in Great Rann of Kutch.JPG", "Rudolph.A.furtado", "CC0"],
  hampi: ["5/52", "People walking uphill from Virupaksha temple.jpg", "iMahesh", "CC BY-SA 4.0"],
  varkala: ["6/6d", "Varkala Cliff Sunset by KS.jpg", "Krissubh", "CC BY-SA 4.0"],
  spiti: ["d/d0", "Key Monastery - Spiti -Himachal Pradesh MG 6796.jpg", "Prasad Gaude", "CC BY-SA 4.0"],
  pichola: ["7/74", "20191207 Lake Pichola, City Palace, Udaipur, 1516 7254.jpg", "Jakub Hałun", "CC BY-SA 4.0"],
  room: ["8/8a", "Restored Shashi Kapoor Room.jpg", "Wiki.webscapeoy", "CC BY-SA 4.0"],
  samode: ["d/df", "Courtyard of Samode Haveli, Jaipur.jpg", "Richard Moross", "CC BY 2.0"],
  ambassador: ["f/f6", "Ambassador taxi (7169486137).jpg", "shankar s.", "CC BY 2.0"],
  airport: ["e/e0", "Mumbai 03-2016 114 Airport international terminal interior.jpg", "A.Savin", "FAL"],
  traveller: ["6/61", "Force Traveller, Leh-Manali Highway.jpg", "Yann Forget", "CC BY-SA 3.0"],
  kumbhalgarh: ["6/6b", "Kumbhalgarh Fort walls as viewed from the Palace.jpg", "Sreesarkar", "CC BY-SA 4.0"],
  ghat: ["1/19", "Evening Ganga Aarti Assi Ghat, Varanasi 9.jpg", "Rangan Datta Wiki", "CC BY-SA 4.0"],
  nandi: ["5/53", "Sunset on Nandi Hill.jpg", "Traveller Freak", "CC BY-SA 4.0"],
  thali: ["8/8b", "North Indian Vegetarian Thali-MB51.jpg", "Rajeeb Dutta", "CC BY-SA 4.0"],
  nightcafe: ["b/b4", "HK Sheung Wan Des Voeux Road Central night Yumemiya Japanese Cafe restaurant interior Dec-2013.JPG", "Taengeiposaim", "CC BY-SA 3.0"],
  rooftop: ["e/e3", "Udaipur-Rooftop-SDIM1768.jpg", "ArishG", "CC BY-SA 3.0"],
  hawa: ["4/41", "East facade Hawa Mahal Jaipur from ground level (July 2022) - img 01.jpg", "Chainwit.", "CC BY-SA 4.0"],
  tajlake: ["0/07", "Taj Lake Palace Udaipur from City Palace.jpg", "Navneet Sharma", "CC BY-SA 4.0"],
  haveli: ["8/81", "Courtyard of the Ranthambhore Heritage Haveli Hotel (54364280395).jpg", "Mustang Joe", "CC0"],
  taxi: ["8/88", "Taxi driver in Kolkata, Yellow taxi, India.jpg", "Vyacheslav Argenberg", "CC BY 4.0"],
  amberwide: ["f/f7", "Jaipur 03-2016 02 Amber Fort.jpg", "A.Savin", "FAL"],
  lemontree: ["1/19", "Lemon tree premier hotel Restaurant, bhubaneswar, odisha, India.jpg", "Dev Jadiya", "CC BY-SA 4.0"],
};
const commonsName = (f) => encodeURIComponent(f.replace(/ /g, "_"));
const img = (id) => {
  const [path, f] = PH[id];
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${commonsName(f)}/960px-${commonsName(f)}`;
};

const CATS = {
  hotels: { label: "Hotels", kind: "Hotel", unit: "night", solid: "#0E3B43", img: "haveli", blurb: "Stay somewhere worth the trip" },
  cabs: { label: "Cabs", kind: "Cab", unit: "trip", solid: "#8C5A10", img: "taxi", blurb: "Rides, airport transfers, day hires" },
  spots: { label: "Tourist spots", kind: "Sight", unit: "person", solid: "#A8352B", img: "amberwide", blurb: "Forts, ghats, viewpoints" },
  dine: { label: "Fine dine", kind: "Restaurant", unit: "", solid: "#3B2A4D", img: "lemontree", blurb: "Cafes and restaurants" },
};

// Everything bookable. km = distance from the traveller (static demo values; wire to navigator.geolocation later).
// hl marks Highlights; c is the gradient shown while a photo loads.
const LISTINGS = [
  { id: "lagoon-house", cat: "hotels", n: "Lagoon House", p: "Udaipur", km: 2.1, open24: true, off: 20, r: 4.7, t: "Check-in any time", price: 4800, img: "pichola" },
  { id: "marigold", cat: "hotels", n: "Marigold Residency", p: "Jaipur", km: 0.8, open24: true, off: 0, r: 4.3, t: "Front desk 24/7", price: 2900, img: "room" },
  { id: "sandstone", cat: "hotels", n: "Sandstone Haveli", p: "Jaipur", km: 5.4, open24: false, off: 15, r: 4.9, t: "Check-in 12:00–22:00", price: 6500, img: "samode" },
  { id: "citygo", cat: "cabs", n: "CityGo Sedan", p: "Jaipur", km: 0.4, open24: true, off: 10, r: 4.4, t: "Available 24/7", price: 650, img: "ambassador" },
  { id: "airport-express", cat: "cabs", n: "Airport Express", p: "Udaipur", km: 1.9, open24: true, off: 0, r: 4.6, t: "Pre-book transfers", price: 1200, img: "airport" },
  { id: "day-tempo", cat: "cabs", n: "Day Hire Tempo", p: "Manali", km: 3.2, open24: false, off: 25, r: 4.1, t: "06:00–21:00", price: 4500, unit: "day", img: "traveller" },
  { id: "old-fort", cat: "spots", n: "Old Fort Ramparts", p: "Kumbhalgarh", km: 3.6, open24: false, off: 0, r: 4.8, t: "09:00–17:30", price: 200, img: "kumbhalgarh" },
  { id: "riverside-ghat", cat: "spots", n: "Riverside Ghat", p: "Varanasi", km: 1.2, open24: true, off: 0, r: 4.6, t: "Open all day and night", price: 0, img: "ghat" },
  { id: "sunset-ridge", cat: "spots", n: "Sunset Ridge", p: "Nandi Hills", km: 7.9, open24: false, off: 10, r: 4.5, t: "Best 16:30–19:00", price: 50, img: "nandi" },
  { id: "saffron-table", cat: "dine", n: "Saffron Table", p: "Jaipur", km: 1.5, open24: false, off: 15, r: 4.8, t: "12:00–23:00", price: 0, img: "thali" },
  { id: "night-owl", cat: "dine", n: "Night Owl Cafe", p: "Udaipur", km: 0.6, open24: true, off: 0, r: 4.2, t: "Open 24/7", price: 0, img: "nightcafe" },
  { id: "glass-terrace", cat: "dine", n: "The Glass Terrace", p: "Udaipur", km: 4.3, open24: false, off: 20, r: 4.9, t: "18:00–00:00", price: 0, img: "rooftop" },
  // Highlights
  { id: "lake-palace", hl: true, cat: "hotels", n: "Lake Palace Suites", p: "Udaipur", km: 3.0, open24: true, off: 0, r: 4.9, t: "Check-in from 14:00", price: 38000, img: "lake", c: "from-[#0E3B43] to-[#5FB3B3]" },
  { id: "amber-sunrise", hl: true, cat: "spots", n: "Amber Fort Sunrise", p: "Jaipur", km: 11, open24: false, off: 0, r: 4.8, t: "Sunrise entry 06:30", price: 500, img: "amber", c: "from-[#E8574A] to-[#F2A93B]" },
  { id: "cloud-kitchen", hl: true, cat: "dine", n: "Cloud Kitchen at 3,000 m", p: "Manali", km: 6.5, open24: false, off: 10, r: 4.7, t: "12:00–22:00", price: 0, img: "manali", c: "from-[#3B2A4D] to-[#9B7EBD]" },
  { id: "backwater-villa", hl: true, cat: "hotels", n: "Backwater Villa", p: "Alleppey", km: 4.2, open24: true, off: 15, r: 4.8, t: "Check-in from 12:00", price: 9500, img: "alleppey", c: "from-[#1F6F5B] to-[#9AD5B2]" },
  { id: "rann-camp", hl: true, cat: "spots", n: "Rann Moonlight Camp", p: "Kutch", km: 8.0, open24: false, off: 0, r: 4.6, t: "Tours 17:00–21:00", price: 1200, img: "kutch", c: "from-[#2B2F55] to-[#C9CCF2]" },
  { id: "boulder-sunrise", hl: true, cat: "spots", n: "Boulder Sunrise Walk", p: "Hampi", km: 1.5, open24: false, off: 0, r: 4.7, t: "Walks from 05:45", price: 800, img: "hampi", c: "from-[#7A2E1D] to-[#F2A93B]" },
  { id: "cliffside-cafe", hl: true, cat: "dine", n: "Cliffside Cafe", p: "Varkala", km: 0.9, open24: false, off: 0, r: 4.5, t: "08:00–23:00", price: 0, img: "varkala", c: "from-[#0B4F6C] to-[#F59A7C]" },
  { id: "cave-monastery", hl: true, cat: "hotels", n: "Cave Monastery Stay", p: "Spiti", km: 12, open24: false, off: 0, r: 4.8, t: "Check-in from 13:00", price: 1800, img: "spiti", c: "from-[#1B1B3A] to-[#E8574A]" },
];
const HL = LISTINGS.filter((l) => l.hl);
const CITIES = [...new Set(LISTINGS.map((l) => l.p))].sort();

const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const unitOf = (x) => x.unit || CATS[x.cat].unit;
const priceOf = (x) => x.price * (1 - x.off / 100);
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDays = (s, n) => { const d = new Date(s + "T00:00"); d.setDate(d.getDate() + n); return iso(d); };
const nightsBetween = (a, b) => Math.round((new Date(b + "T00:00") - new Date(a + "T00:00")) / 86400000);
const fmtDate = (s) => new Date(s + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

const inputCls = "mt-1 w-full rounded-xl border border-[#14201F]/20 bg-white p-3 outline-none focus:border-[#0E3B43] focus:ring-2 focus:ring-[#0E3B43]/15";

function Icon({ d, className = "h-5 w-5" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {d}
    </svg>
  );
}
const SEARCH = <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>;
const PIN = <><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>;

/* ---------------- Login ---------------- */
function Login({ onLogin }) {
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email)) return setErr("Enter a valid email address.");
    if (pw.length < 6) return setErr("Password needs at least 6 characters.");
    onLogin({ role, email }); // demo only: replace with real auth (JWT/OAuth) on your backend
  };
  return (
    <main className="voyra min-h-screen bg-[#EEF3F1] p-4 grid gap-4 md:grid-cols-5 text-[#14201F]">
      <section className="relative md:col-span-3 overflow-hidden rounded-[28px] p-8 md:p-12 flex flex-col justify-end min-h-[320px] text-white">
        <img src={img("hawa")} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B43] via-[#0E3B43]/60 to-[#0E3B43]/10" />
        <div className="relative">
          <p className="display text-xl font-bold">Voyra</p>
          <H tag="h1" className="mt-3 text-4xl md:text-6xl font-bold leading-tight">Go somewhere beautiful</H>
          <p className="mt-4 max-w-md text-white/80">Hotels, rides, sights and tables in one place. Sign in to see what is near you.</p>
        </div>
      </section>
      <form onSubmit={submit} className="md:col-span-2 rounded-[28px] bg-white p-8 flex flex-col gap-4 justify-center">
        <H tag="h2" className="text-2xl font-bold">Sign in</H>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#EEF3F1] p-1">
          {["user", "business"].map((r) => (
            <button type="button" key={r} onClick={() => setRole(r)} aria-pressed={role === r} className={"rounded-xl py-2 font-medium " + (role === r ? "bg-[#0E3B43] text-white" : "")}>
              {r === "user" ? "Traveller" : "Business"}
            </button>
          ))}
        </div>
        <label className="text-sm font-medium">{role === "user" ? "Email" : "Business email"}
          <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} type="email" autoComplete="email" />
        </label>
        <label className="text-sm font-medium">Password
          <input value={pw} onChange={(e) => setPw(e.target.value)} className={inputCls} type="password" autoComplete="current-password" />
        </label>
        {err && <p role="alert" className="text-sm text-[#E8574A]">{err}</p>}
        <button className="rounded-xl bg-[#F2A93B] py-3 font-semibold">Sign in as {role === "user" ? "traveller" : "business"}</button>
      </form>
    </main>
  );
}

/* ---------------- Site shell: one header + footer for every page ---------------- */
function Shell({ user, view, setView, tripsCount, onLogout, children }) {
  const traveller = user.role === "user";
  const navBtn = (on) => "rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors " + (on ? "bg-[#0E3B43] text-white" : "hover:bg-[#14201F]/5");
  const catNav = Object.entries(CATS).map(([id, c]) => (
    <button key={id} onClick={() => setView({ name: "category", id })} className={navBtn(view.name === "category" && view.id === id)}>{c.label}</button>
  ));
  return (
    <div className="voyra min-h-screen bg-[#EEF3F1] text-[#14201F]">
      <header className="sticky top-0 z-40 border-b border-[#14201F]/5 bg-[#EEF3F1]/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-6">
          <button onClick={() => setView({ name: "home" })} className="display text-2xl font-bold tracking-tight">Voyra</button>
          {traveller && <nav aria-label="Categories" className="ml-4 hidden items-center gap-1 md:flex">{catNav}</nav>}
          <div className="ml-auto flex items-center gap-2">
            {traveller && (
              <button onClick={() => setView({ name: "trips" })} className={navBtn(view.name === "trips") + " flex items-center gap-2"}>
                My trips
                {tripsCount > 0 && <span className="rounded-full bg-[#F2A93B] px-2 text-xs font-semibold text-[#14201F]">{tripsCount}</span>}
              </button>
            )}
            <button onClick={onLogout} className="rounded-full px-3 py-2 text-sm underline-offset-4 hover:underline">Sign out</button>
          </div>
        </div>
        {traveller && <nav aria-label="Categories" className="flex gap-1 overflow-x-auto px-4 pb-3 md:hidden">{catNav}</nav>}
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:px-6">{children}</main>

      <footer className="mx-auto max-w-7xl px-4 pb-6 md:px-6">
        <div className="grid gap-8 rounded-[28px] bg-[#14201F] p-8 text-white/75 md:grid-cols-4 md:p-10">
          <div className="md:col-span-2">
            <p className="display text-2xl font-bold text-white">Voyra</p>
            <p className="mt-3 max-w-sm text-sm">Hotels, rides, sights and tables across India, booked in one place.</p>
          </div>
          {traveller && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F2A93B]">Explore</p>
              <ul className="mt-3 space-y-2 text-sm">
                {Object.entries(CATS).map(([id, c]) => (
                  <li key={id}><button onClick={() => setView({ name: "category", id })} className="hover:text-white">{c.label}</button></li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F2A93B]">Account</p>
            <ul className="mt-3 space-y-2 text-sm">
              {traveller && <li><button onClick={() => setView({ name: "trips" })} className="hover:text-white">My trips</button></li>}
              <li><button onClick={() => setView({ name: "credits" })} className="hover:text-white">Photo credits</button></li>
              <li className="text-white/45">Signed in as {user.email}</li>
            </ul>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-[#14201F]/50">© 2026 Voyra · Demo site: bookings are not real reservations.</p>
      </footer>
    </div>
  );
}

/* ---------------- Location search (used on home and results) ---------------- */
function suggestionsFor(q) {
  const s = q.trim().toLowerCase();
  const cities = CITIES.filter((c) => !s || c.toLowerCase().includes(s)).map((c) => ({
    key: "c-" + c, value: c, label: c, icon: PIN, sub: plural(LISTINGS.filter((l) => l.p === c).length, "place") + " to book",
  }));
  const places = !s ? [] : LISTINGS.filter((l) => l.n.toLowerCase().includes(s)).map((l) => ({
    key: "p-" + l.id, value: l.n, label: l.n, icon: SEARCH, sub: `${CATS[l.cat].kind} · ${l.p}`,
  }));
  return [...cities.slice(0, s ? 5 : 6), ...places.slice(0, 4)];
}

function SearchBox({ initial = "", onSearch, inputRef, id = "where" }) {
  const [q, setQ] = useState(initial);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const own = useRef(null);
  const input = inputRef || own;
  const sugg = useMemo(() => suggestionsFor(q), [q]);
  const show = open && sugg.length > 0;

  const pick = (s) => { setQ(s.value); setOpen(false); setHi(-1); onSearch(s.value); };
  const submit = (e) => {
    e.preventDefault();
    if (show && hi >= 0) return pick(sugg[hi]);
    if (!q.trim()) return input.current.focus();
    setOpen(false);
    onSearch(q.trim());
  };
  const keys = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => (h + 1) % sugg.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => (h <= 0 ? sugg.length - 1 : h - 1)); }
    else if (e.key === "Escape") { setOpen(false); setHi(-1); }
  };

  return (
    <form role="search" onSubmit={submit} className="relative" onClick={(e) => e.stopPropagation()}>
      <label htmlFor={id} className="sr-only">Search a city or place</label>
      <div className="flex items-center gap-2 rounded-2xl bg-white p-1.5 pl-4 text-[#14201F] shadow-lg ring-1 ring-[#14201F]/10">
        <Icon d={SEARCH} className="h-5 w-5 shrink-0 text-[#14201F]/45" />
        <input
          id={id}
          ref={input}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(-1); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={keys}
          placeholder="Type a city or place, e.g. Jaipur"
          autoComplete="off"
          role="combobox"
          aria-expanded={show}
          aria-controls={id + "-list"}
          aria-autocomplete="list"
          aria-activedescendant={show && hi >= 0 ? `${id}-opt-${hi}` : undefined}
          className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-[#14201F]/40"
        />
        <button type="submit" className="shrink-0 rounded-xl bg-[#F2A93B] px-4 py-2 font-semibold">Search</button>
      </div>
      {show && (
        <ul id={id + "-list"} role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl bg-white py-2 text-[#14201F] shadow-xl ring-1 ring-[#14201F]/10">
          {!q.trim() && <li role="presentation" className="px-4 pb-1 pt-1 text-xs font-semibold uppercase tracking-wider text-[#14201F]/45">Popular destinations</li>}
          {sugg.map((s, i) => (
            <li
              key={s.key}
              id={`${id}-opt-${i}`}
              role="option"
              aria-selected={i === hi}
              onMouseDown={(e) => { e.preventDefault(); pick(s); }}
              onMouseEnter={() => setHi(i)}
              className={"flex cursor-pointer items-center gap-3 px-4 py-2.5 " + (i === hi ? "bg-[#EEF3F1]" : "")}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0E3B43]/10 text-[#0E3B43]"><Icon d={s.icon} className="h-4 w-4" /></span>
              <span>
                <span className="block font-medium">{s.label}</span>
                <span className="block text-xs text-[#14201F]/55">{s.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

/* ---------------- Home: search hero + category tiles ---------------- */
function HomeHero({ onSearch, onOpen }) {
  const input = useRef(null);
  return (
    <section aria-label="Plan your trip" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
      {/* the whole tile is a target: clicking "Where to today?" puts the cursor in the search box */}
      <div onClick={() => input.current.focus()} className="relative min-h-[340px] cursor-text rounded-[28px] sm:col-span-2 lg:row-span-2">
        <div className="absolute inset-0 overflow-hidden rounded-[28px]">
          <img src={img("tajlake")} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B43] via-[#0E3B43]/55 to-[#0E3B43]/5" />
        </div>
        <div className="relative flex h-full flex-col justify-end p-6 text-white md:p-8">
          <H tag="h1" className="text-4xl font-bold leading-tight md:text-5xl">Where to today?</H>
          <p className="mt-2 max-w-sm text-white/80">Type a city or place, then filter by distance, hours, offers and ratings.</p>
          <div className="mt-5"><SearchBox onSearch={onSearch} inputRef={input} /></div>
        </div>
      </div>
      {Object.entries(CATS).map(([id, c]) => (
        <button key={id} onClick={() => onOpen(id)} className="group relative flex min-h-[170px] flex-col justify-end overflow-hidden rounded-[20px] p-5 text-left text-white">
          <img src={img(c.img)} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <span className="absolute inset-0" style={{ background: `linear-gradient(to top, ${c.solid} 5%, ${c.solid}a6 45%, transparent)` }} />
          <H tag="span" className="display relative text-xl font-semibold">{c.label}</H>
          <span className="relative text-sm opacity-85">{c.blurb}</span>
        </button>
      ))}
    </section>
  );
}

/* ---------------- Listing card (categories + search results) ---------------- */
function Price({ x, light = false }) {
  const muted = light ? "text-white/70" : "text-[#14201F]/55";
  if (x.cat === "dine") return <p className="text-sm"><span className="font-semibold">Free</span> <span className={muted}>table booking</span></p>;
  if (!x.price) return <p className="text-sm"><span className="font-semibold">Free</span> <span className={muted}>entry, reserve a slot</span></p>;
  return (
    <p className="text-sm">
      {x.off > 0 && <span className={"mr-1 line-through " + muted}>{money(x.price)}</span>}
      <span className="font-semibold">{money(priceOf(x))}</span> <span className={muted}>/ {unitOf(x)}</span>
    </p>
  );
}

function ListingCard({ x, onBook }) {
  const c = CATS[x.cat];
  return (
    <li className="group flex flex-col overflow-hidden rounded-[20px] border border-[#14201F]/10 bg-white">
      <div onClick={() => onBook(x)} className="relative h-44 cursor-pointer overflow-hidden" style={{ background: c.solid }}>
        <img src={img(x.img)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {x.off > 0 && <span className="rounded-full bg-[#E8574A] px-3 py-1 text-xs font-semibold text-white">{x.off}% off</span>}
          {x.open24 && <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold">24/7</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-wider text-[#14201F]/50">{c.kind} · {x.p}</p>
        <H tag="h3" className="mt-1 text-lg font-semibold">{x.n}</H>
        <p className="text-sm text-[#14201F]/70">{x.t}</p>
        <p className="mt-1 text-sm">{x.km} km away · ★ {x.r.toFixed(1)}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Price x={x} />
          <button onClick={() => onBook(x)} className="shrink-0 rounded-xl bg-[#0E3B43] px-4 py-2 text-sm font-semibold text-white">Book</button>
        </div>
      </div>
    </li>
  );
}

const chipCls = (on) => "rounded-full px-4 py-2 text-sm font-medium border " + (on ? "bg-[#0E3B43] text-white border-[#0E3B43]" : "border-[#14201F]/20 bg-white");

/* ---------------- Category list with filters ---------------- */
function Category({ id, onBack, onBook }) {
  const [sort, setSort] = useState("rating"); // "near" | "rating"
  const [only24, setOnly24] = useState(false);
  const [onlyOff, setOnlyOff] = useState(false);
  const rows = useMemo(() => {
    const l = LISTINGS.filter((x) => x.cat === id && (!only24 || x.open24) && (!onlyOff || x.off > 0));
    return [...l].sort((a, b) => (sort === "near" ? a.km - b.km : b.r - a.r));
  }, [id, sort, only24, onlyOff]);
  return (
    <section className="rounded-[28px] bg-white p-6 md:p-8">
      <button onClick={onBack} className="text-sm underline underline-offset-4">Back to home</button>
      <H tag="h1" className="mt-2 text-3xl font-bold">{CATS[id].label}</H>
      <p className="mt-1 text-[#14201F]/60">{CATS[id].blurb}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className={chipCls(sort === "near")} onClick={() => setSort("near")} aria-pressed={sort === "near"}>Nearest me</button>
        <button className={chipCls(sort === "rating")} onClick={() => setSort("rating")} aria-pressed={sort === "rating"}>Top rated</button>
        <button className={chipCls(only24)} onClick={() => setOnly24(!only24)} aria-pressed={only24}>Open 24/7</button>
        <button className={chipCls(onlyOff)} onClick={() => setOnlyOff(!onlyOff)} aria-pressed={onlyOff}>Discounts</button>
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((x) => <ListingCard key={x.id} x={x} onBook={onBook} />)}
        {rows.length === 0 && <li className="text-[#14201F]/70 sm:col-span-2 lg:col-span-3">Nothing matches these filters. Turn one off to see more.</li>}
      </ul>
    </section>
  );
}

/* ---------------- Search results ---------------- */
function SearchResults({ q, onSearch, onBack, onBook }) {
  const [cat, setCat] = useState("all");
  const s = q.toLowerCase();
  const found = LISTINGS.filter((l) => [l.n, l.p, CATS[l.cat].label, CATS[l.cat].kind].some((f) => f.toLowerCase().includes(s)));
  const rows = found.filter((l) => cat === "all" || l.cat === cat);
  return (
    <section className="rounded-[28px] bg-white p-6 md:p-8">
      <button onClick={onBack} className="text-sm underline underline-offset-4">Back to home</button>
      <H tag="h1" className="mt-2 text-3xl font-bold">{`Results for “${q}”`}</H>
      <p className="mt-1 text-[#14201F]/60">{plural(found.length, "place")} you can book</p>
      <div className="mt-5 max-w-xl"><SearchBox key={q} initial={q} onSearch={onSearch} id="where-results" /></div>
      {found.length > 0 ? (
        <>
          <div className="mt-5 flex flex-wrap gap-2">
            {[["all", "All"], ...Object.entries(CATS).map(([k, c]) => [k, c.label])].map(([k, label]) => {
              const n = k === "all" ? found.length : found.filter((l) => l.cat === k).length;
              return n > 0 && <button key={k} className={chipCls(cat === k)} aria-pressed={cat === k} onClick={() => setCat(k)}>{label} · {n}</button>;
            })}
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((x) => <ListingCard key={x.id} x={x} onBook={onBook} />)}
          </ul>
        </>
      ) : (
        <div className="mt-6 rounded-2xl bg-[#EEF3F1] p-6">
          <p className="font-medium">Nothing in “{q}” yet.</p>
          <p className="mt-1 text-sm text-[#14201F]/60">Try one of these destinations:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {CITIES.map((c) => <button key={c} className={chipCls(false)} onClick={() => onSearch(c)}>{c}</button>)}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- Highlights (reflective carousel over water) ---------------- */
const mod = (a, n) => ((a % n) + n) % n;

// Card artwork: the photo, over its gradient while it loads. Used for the card and its reflection.
function Art({ x }) {
  return (
    <div className={"absolute inset-0 overflow-hidden rounded-xl bg-gradient-to-br " + x.c}>
      <img src={img(x.img)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
    </div>
  );
}

// One expanding ring on the water, removed when its animation ends
function Ring({ x, y, size, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    const a = ref.current.animate(
      [
        { transform: "translate(-50%,-50%) scale(.08)", opacity: 0.9 },
        { transform: "translate(-50%,-50%) scale(1)", opacity: 0 },
      ],
      { duration: 2000, easing: "cubic-bezier(.2,.6,.3,1)" }
    );
    a.onfinish = onDone;
    return () => a.cancel();
  }, []);
  return (
    <div
      ref={ref}
      className="absolute rounded-full"
      style={{
        left: x,
        top: y,
        width: size,
        height: size * 0.3, // flattened: we look at the water at a low angle
        opacity: 0,
        border: "1.5px solid rgba(210,240,236,.7)",
        boxShadow: "0 0 16px rgba(150,215,210,.35), inset 0 0 12px rgba(150,215,210,.3)",
        mixBlendMode: "screen",
      }}
    />
  );
}

function Highlights({ onBook }) {
  const N = HL.length;
  const [pos, setPos] = useState(2); // fractional index of the card in the centre
  const [w, setW] = useState(900);
  const stage = useRef(null);
  const cur = useRef(2);
  const target = useRef(2);
  const drag = useRef(null);
  const moved = useRef(false);
  const raf = useRef(0);
  const reduce = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    const ro = new ResizeObserver(() => setW(stage.current.clientWidth));
    ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const cardW = Math.max(110, Math.min(190, w / 6.3));
  const cardH = cardW * 1.55;
  const spacing = cardW * 1.02;
  const labelRoom = 84;
  const stageH = labelRoom + cardH * 1.7;
  const eyeY = stageH * 0.35; // perspective origin, in stage px
  const gap = 4; // cards stand this far above the water line
  const surface = labelRoom + cardH + gap; // water line, in stage px

  // Water follows the cursor: a lagging point (--mx/--my) and strength (--ms) drive the masks below
  const water = useRef(null);
  const wv = useRef({ tx: 0, ty: 0, x: 0, y: 0, s: 0, on: false, run: false, last: null });
  const wraf = useRef(0);
  const ringId = useRef(0);
  const [rings, setRings] = useState([]);
  useEffect(() => () => cancelAnimationFrame(wraf.current), []);

  const waterTick = () => {
    const v = wv.current;
    v.x += (v.tx - v.x) * 0.1;
    v.y += (v.ty - v.y) * 0.1;
    v.s += ((v.on ? 1 : 0) - v.s) * 0.05;
    const el = water.current;
    if (el) {
      el.style.setProperty("--mx", v.x + "px");
      el.style.setProperty("--my", v.y + "px");
      el.style.setProperty("--ms", v.s.toFixed(3));
    }
    if (v.on || v.s > 0.002) wraf.current = requestAnimationFrame(waterTick);
    else v.run = false;
  };
  const stir = (e) => {
    if (reduce || !water.current) return;
    const r = water.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    // above the surface, disturb the point's reflection instead
    const y = Math.min(Math.abs(e.clientY - r.top), r.height - 8);
    const v = wv.current;
    if (v.s < 0.01) { v.x = x; v.y = y; }
    v.tx = x; v.ty = y; v.on = true;
    if (!v.run) { v.run = true; wraf.current = requestAnimationFrame(waterTick); }
    const now = performance.now();
    if (!v.last || (now - v.last.t > 90 && Math.hypot(x - v.last.x, y - v.last.y) > 18)) {
      v.last = { t: now, x, y };
      const id = ++ringId.current;
      const size = 110 + y * 0.9; // nearer water (lower) gets bigger rings
      setRings((rs) => [...rs.slice(-14), { id, x, y, size }]);
    }
  };
  const settle = () => { wv.current.on = false; };
  const zone = (inside, outside) =>
    `radial-gradient(ellipse calc(var(--ms,0) * 190px + 1px) calc(var(--ms,0) * 70px + 1px) at var(--mx,50%) var(--my,0px), ${inside} 20%, ${outside} 100%)`;

  const apply = (v) => { cur.current = v; setPos(v); };
  const go = (t) => {
    target.current = t;
    cancelAnimationFrame(raf.current);
    const step = () => {
      const d = target.current - cur.current;
      if (reduce || Math.abs(d) < 0.001) return apply(target.current);
      apply(cur.current + d * 0.14);
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const down = (e) => { cancelAnimationFrame(raf.current); moved.current = false; drag.current = { x: e.clientX, p: cur.current }; };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) moved.current = true;
    apply(d.p - dx / spacing);
  };
  const up = () => { if (drag.current) { drag.current = null; go(Math.round(cur.current)); } };

  const active = mod(Math.round(pos), N);
  const pad = (n) => String(n).padStart(2, "0");
  const book = (x, d) => { go(Math.round(cur.current + d)); onBook(x); };

  return (
    <section
      aria-labelledby="highlights-title"
      className="relative overflow-hidden rounded-[28px] px-4 pt-10 pb-8 text-white"
      style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(95,179,179,.32), transparent 60%), linear-gradient(#0E3B43, #0A2F35 40%, #061E23 68%)" }}
    >
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter id="mirror-ripple" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.06" numOctaves="2" seed="3" result="n">
            {!reduce && <animate attributeName="baseFrequency" dur="10s" values="0.01 0.06;0.016 0.09;0.01 0.06" repeatCount="indefinite" />}
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* rougher, faster water used only around the cursor */}
        <filter id="mirror-stir" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="turbulence" baseFrequency="0.018 0.11" numOctaves="2" seed="9" result="n">
            {!reduce && <animate attributeName="baseFrequency" dur="2.4s" values="0.018 0.11;0.026 0.15;0.018 0.11" repeatCount="indefinite" />}
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="34" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <header className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[.3em] text-[#F2A93B]">Voyra picks · this season</p>
        <span id="highlights-title" className="sr-only">Highlights</span>
        <H tag="h2" center className="mt-2 text-4xl font-light md:text-6xl">Highlights</H>
        <p className="mt-3 text-sm text-white/60">The most beautiful, popular and unusual places right now. Tap one to book it.</p>
      </header>

      <div
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Highlights"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(Math.round(target.current) + 1);
          if (e.key === "ArrowLeft") go(Math.round(target.current) - 1);
          if (e.key === "Enter" && e.target === e.currentTarget) onBook(HL[active]);
        }}
        onPointerDown={down}
        onPointerMove={(e) => { move(e); stir(e); }}
        onPointerUp={up}
        onPointerLeave={() => { up(); settle(); }}
        className="relative -mx-4 mt-2 select-none cursor-grab active:cursor-grabbing outline-none"
        style={{ height: stageH, perspective: "1100px", perspectiveOrigin: `50% ${eyeY}px`, touchAction: "pan-y", overflow: "hidden" }}
      >
        {/* Water: reflections mirrored about the surface. A calm copy everywhere, a stirred copy around the cursor. */}
        <div ref={water} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ top: surface, zIndex: 0 }}>
          {[
            { filter: "url(#mirror-ripple)", mask: zone("transparent", "#000") },
            ...(reduce ? [] : [{ filter: "url(#mirror-stir)", mask: zone("#000", "transparent") }]),
          ].map((layer, li) => (
            <div
              key={li}
              className="absolute inset-0"
              style={{
                perspective: "1100px",
                perspectiveOrigin: `50% ${surface - eyeY}px`, // the eye, mirrored below the surface
                filter: layer.filter,
                WebkitMaskImage: layer.mask,
                maskImage: layer.mask,
              }}
            >
              {HL.map((x, i) => {
                const d = mod(i - pos + N / 2, N) - N / 2;
                const a = Math.abs(d);
                if (a > 3.6) return null;
                return (
                  <div
                    key={x.id}
                    className="absolute left-1/2"
                    style={{
                      top: gap,
                      width: cardW,
                      height: cardH,
                      marginLeft: -cardW / 2,
                      opacity: Math.min(1, 3.6 - a),
                      zIndex: Math.round(a * 10),
                      transform: `translateX(${d * spacing}px) translateZ(${a * a * 26}px) rotateY(${-d * 15}deg)`,
                    }}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        transform: "scaleY(-1)",
                        WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,.5), transparent 70%)",
                        maskImage: "linear-gradient(to top, rgba(0,0,0,.5), transparent 70%)",
                      }}
                    >
                      <Art x={x} />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
          {rings.map((r) => (
            <Ring key={r.id} {...r} onDone={() => setRings((rs) => rs.filter((q) => q.id !== r.id))} />
          ))}
          {/* depth: water darkens away from the surface, no hard edge */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent, rgba(6,30,35,.45) 40%, #061E23 92%)" }} />
          {/* soft glint that trails the cursor */}
          <div
            className="absolute inset-0"
            style={{
              mixBlendMode: "screen",
              background: "radial-gradient(ellipse 220px 60px at var(--mx,50%) var(--my,0px), rgba(150,215,210,calc(var(--ms,0) * .22)), transparent 70%)",
            }}
          />
        </div>

        {HL.map((x, i) => {
          const d = mod(i - pos + N / 2, N) - N / 2; // signed distance from centre, wraps around
          const a = Math.abs(d);
          if (a > 3.6) return null;
          return (
            <article
              key={x.id}
              role="button"
              tabIndex={i === active ? 0 : -1}
              aria-label={`Book ${x.n}, ${CATS[x.cat].kind.toLowerCase()} in ${x.p}`}
              onClick={() => { if (!moved.current) book(x, d); }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); book(x, d); } }}
              className="group absolute left-1/2 outline-none"
              style={{
                top: labelRoom,
                width: cardW,
                height: cardH,
                marginLeft: -cardW / 2,
                opacity: Math.min(1, 3.6 - a),
                zIndex: 1 + Math.round(a * 10),
                transform: `translateX(${d * spacing}px) translateZ(${a * a * 26}px) rotateY(${-d * 15}deg)`,
              }}
            >
              <div className="absolute bottom-full mb-3 w-full text-center">
                <H tag="span" center className="text-[10px] font-medium uppercase tracking-[.18em] text-white/85">{x.n}</H>
                <p className="mt-0.5 text-[9px] tracking-wider text-white/40">{CATS[x.cat].kind} · {x.p}</p>
              </div>
              <Art x={x} />
              {/* book bar on the card face */}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 rounded-b-xl bg-gradient-to-t from-black/75 to-transparent p-2.5 pt-8">
                <span className="text-[10px] leading-tight text-white/85">
                  {x.cat === "dine" ? "Free table" : x.price ? <>from <b className="text-white">{money(priceOf(x))}</b></> : "Free entry"}
                </span>
                <span className="rounded-full bg-[#F2A93B] px-2.5 py-1 text-[10px] font-semibold text-[#14201F] transition-transform group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-white">Book</span>
              </div>
            </article>
          );
        })}
      </div>

      <footer className="mt-1 flex flex-col items-center gap-3">
        <p className="font-mono text-xs">
          <span className="text-[#F2A93B]">{pad(active + 1)}</span>
          <span className="text-white/40"> / {pad(N)}</span>
        </p>
        <div className="flex gap-1.5">
          {HL.map((x, i) => (
            <button
              key={x.id}
              aria-label={`Show ${x.n}`}
              aria-current={i === active}
              onClick={() => go(Math.round(cur.current) + (mod(i - active + N / 2, N) - N / 2))}
              className={"h-1 rounded-full transition-all " + (i === active ? "w-5 bg-[#F2A93B]" : "w-1.5 bg-white/25")}
            />
          ))}
        </div>
      </footer>
    </section>
  );
}

/* ---------------- Booking sheet ---------------- */
const SLOTS = ["12:30", "13:30", "19:00", "20:00", "21:00", "22:00"];

function Stepper({ label, value, set, min = 1, max = 10 }) {
  const btn = "grid h-8 w-8 place-items-center rounded-full border border-[#14201F]/20 text-lg leading-none disabled:opacity-30";
  return (
    <div className="flex items-center justify-between rounded-xl border border-[#14201F]/15 px-3 py-2">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= min} onClick={() => set(value - 1)}>−</button>
        <span aria-live="polite" className="w-5 text-center font-semibold">{value}</span>
        <button type="button" className={btn} aria-label={`More ${label.toLowerCase()}`} disabled={value >= max} onClick={() => set(value + 1)}>+</button>
      </div>
    </div>
  );
}

function BookingSheet({ item, user, onClose, onConfirm, onViewTrips }) {
  const { cat } = item;
  const kind = CATS[cat].kind;
  const today = iso(new Date());
  const [f, setF] = useState({
    name: "", from: today, to: addDays(today, 1), date: today, time: cat === "dine" ? "20:00" : "10:00",
    guests: 2, rooms: 1, people: 2, pickup: "", drop: item.n.includes("Airport") ? "Airport" : "",
  });
  const [err, setErr] = useState("");
  const [done, setDone] = useState(null);
  const set = (k) => (v) => { setErr(""); setF((s) => ({ ...s, [k]: v })); };
  const first = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    first.current?.focus();
    const onKey = (e) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, []);

  const nights = Math.max(0, nightsBetween(f.from, f.to));
  const unit = priceOf(item);
  const qty = cat === "hotels" ? nights * f.rooms : cat === "spots" ? f.people : 1;
  const total = cat === "dine" ? 0 : unit * qty;
  const breakdown =
    cat === "hotels" ? `${money(unit)} × ${plural(nights, "night")} × ${plural(f.rooms, "room")}`
    : cat === "spots" ? `${money(unit)} × ${plural(f.people, "ticket")}`
    : cat === "cabs" ? `${money(unit)} per ${unitOf(item)}`
    : "No booking fee";
  const summary =
    cat === "hotels" ? `${fmtDate(f.from)} – ${fmtDate(f.to)} · ${plural(nights, "night")} · ${plural(f.guests, "guest")} · ${plural(f.rooms, "room")}`
    : cat === "cabs" ? `${fmtDate(f.date)} at ${f.time} · from ${f.pickup.trim()}${f.drop.trim() ? ` to ${f.drop.trim()}` : ""}`
    : cat === "spots" ? `${fmtDate(f.date)} · ${plural(f.people, "ticket")}`
    : `${fmtDate(f.date)} at ${f.time} · table for ${f.people}`;

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr("Add the name the booking should be under.");
    if (cat === "hotels") {
      if (f.from < today) return setErr("Check-in can't be in the past.");
      if (nights < 1) return setErr("Check-out has to be after check-in.");
    } else if (f.date < today) return setErr("Pick today or a later date.");
    if (cat === "cabs" && !f.pickup.trim()) return setErr("Add a pickup address.");
    const b = {
      ref: "VY-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
      item, guest: f.name.trim(), summary, total, status: "Confirmed",
    };
    onConfirm(b);
    setDone(b);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#14201F]/60 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={`Book ${item.n}`} className="voyra flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[28px] bg-white text-[#14201F] sm:rounded-[28px] md:flex-row">
        <div className="relative h-48 shrink-0 md:h-auto md:w-5/12" style={{ background: CATS[cat].solid }}>
          <img src={img(item.img)} alt={item.n} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E3B43] via-[#0E3B43]/30 to-transparent" />
          <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-xl leading-none">×</button>
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-xs uppercase tracking-wider text-white/70">{kind} · {item.p}</p>
            <H tag="h2" className="text-2xl font-bold leading-tight">{item.n}</H>
            <p className="mt-1 text-sm text-white/80">{item.t} · ★ {item.r.toFixed(1)}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {done ? (
            <div className="flex h-full flex-col justify-center gap-3 py-6">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[#0E3B43] text-xl text-white" aria-hidden="true">✓</span>
              <H tag="h3" className="text-2xl font-bold">You're booked</H>
              <p className="text-[#14201F]/70">{done.summary}</p>
              <dl className="grid grid-cols-2 gap-2 rounded-2xl bg-[#EEF3F1] p-4 text-sm">
                <dt className="text-[#14201F]/60">Reference</dt><dd className="text-right font-mono font-semibold">{done.ref}</dd>
                <dt className="text-[#14201F]/60">Name</dt><dd className="text-right">{done.guest}</dd>
                <dt className="text-[#14201F]/60">Pay at venue</dt><dd className="text-right font-semibold">{done.total ? money(done.total) : "Free"}</dd>
              </dl>
              <p className="text-xs text-[#14201F]/55">Confirmation sent to {user.email}.</p>
              <div className="mt-2 flex gap-2">
                <button onClick={onViewTrips} className="flex-1 rounded-xl bg-[#0E3B43] py-3 font-semibold text-white">View my trips</button>
                <button onClick={onClose} className="flex-1 rounded-xl border border-[#14201F]/20 py-3 font-semibold">Done</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-3" noValidate>
              <label className="text-sm font-medium">Booking name
                <input ref={first} value={f.name} onChange={(e) => set("name")(e.target.value)} className={inputCls} autoComplete="name" placeholder="Who is this for?" />
              </label>

              {cat === "hotels" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm font-medium">Check-in
                      <input type="date" min={today} value={f.from} onChange={(e) => { const v = e.target.value; set("from")(v); if (v >= f.to) set("to")(addDays(v, 1)); }} className={inputCls} />
                    </label>
                    <label className="text-sm font-medium">Check-out
                      <input type="date" min={addDays(f.from, 1)} value={f.to} onChange={(e) => set("to")(e.target.value)} className={inputCls} />
                    </label>
                  </div>
                  <Stepper label="Guests" value={f.guests} set={set("guests")} max={8} />
                  <Stepper label="Rooms" value={f.rooms} set={set("rooms")} max={4} />
                </>
              )}

              {cat === "cabs" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm font-medium">Date
                      <input type="date" min={today} value={f.date} onChange={(e) => set("date")(e.target.value)} className={inputCls} />
                    </label>
                    <label className="text-sm font-medium">Pickup time
                      <input type="time" value={f.time} onChange={(e) => set("time")(e.target.value)} className={inputCls} />
                    </label>
                  </div>
                  <label className="text-sm font-medium">Pickup address
                    <input value={f.pickup} onChange={(e) => set("pickup")(e.target.value)} className={inputCls} placeholder={`Hotel or street in ${item.p}`} />
                  </label>
                  <label className="text-sm font-medium">Drop-off <span className="font-normal text-[#14201F]/50">(optional)</span>
                    <input value={f.drop} onChange={(e) => set("drop")(e.target.value)} className={inputCls} />
                  </label>
                </>
              )}

              {(cat === "spots" || cat === "dine") && (
                <label className="text-sm font-medium">Date
                  <input type="date" min={today} value={f.date} onChange={(e) => set("date")(e.target.value)} className={inputCls} />
                </label>
              )}
              {cat === "dine" && (
                <fieldset>
                  <legend className="text-sm font-medium">Time</legend>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {SLOTS.map((s) => (
                      <button type="button" key={s} aria-pressed={f.time === s} onClick={() => set("time")(s)} className={chipCls(f.time === s)}>{s}</button>
                    ))}
                  </div>
                </fieldset>
              )}
              {cat === "spots" && <Stepper label="Tickets" value={f.people} set={set("people")} />}
              {cat === "dine" && <Stepper label="Guests" value={f.people} set={set("people")} max={12} />}

              <div className="mt-1 rounded-2xl bg-[#EEF3F1] p-4 text-sm">
                <div className="flex justify-between text-[#14201F]/70"><span>{breakdown}</span>{item.off > 0 && cat !== "dine" && <span className="text-[#E8574A]">{item.off}% off applied</span>}</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-medium">Total</span>
                  <span className="display text-2xl font-bold">{total ? money(total) : "Free"}</span>
                </div>
                <p className="mt-1 text-xs text-[#14201F]/55">No payment now. You pay at the venue, and you can cancel any time from My trips.</p>
              </div>

              {err && <p role="alert" className="text-sm text-[#E8574A]">{err}</p>}
              <button className="rounded-xl bg-[#F2A93B] py-3 font-semibold">Confirm booking</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- My trips ---------------- */
function TripRow({ b, action }) {
  return (
    <li className="flex flex-col gap-3 rounded-[20px] border border-[#14201F]/10 p-3 sm:flex-row sm:items-center">
      <img src={img(b.item.img)} alt="" className="h-24 w-full rounded-xl object-cover sm:w-32" />
      <div className="flex-1">
        <p className="text-xs uppercase tracking-wider text-[#14201F]/50">{CATS[b.item.cat].kind} · {b.item.p}</p>
        <p className="display text-lg font-semibold">{b.item.n}</p>
        <p className="text-sm text-[#14201F]/70">{b.summary}</p>
        <p className="text-xs text-[#14201F]/50">Ref <span className="font-mono">{b.ref}</span> · for {b.guest}</p>
      </div>
      <div className="flex items-center gap-3 sm:flex-col sm:items-end">
        <span className={"rounded-full px-3 py-1 text-xs font-semibold " + (b.status === "Confirmed" ? "bg-[#0E3B43]/10 text-[#0E3B43]" : "bg-[#E8574A]/10 text-[#E8574A]")}>{b.status}</span>
        <span className="font-semibold">{b.total ? money(b.total) : "Free"}</span>
        {action}
      </div>
    </li>
  );
}

function Trips({ bookings, onCancel, onBrowse }) {
  return (
    <section className="rounded-[28px] bg-white p-6 md:p-8">
      <H tag="h1" className="text-3xl font-bold">My trips</H>
      {bookings.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-[#EEF3F1] p-6">
          <p className="font-medium">No bookings yet.</p>
          <p className="mt-1 text-sm text-[#14201F]/60">Pick a highlight or search a city to book your first stay, ride, sight or table.</p>
          <button onClick={onBrowse} className="mt-4 rounded-xl bg-[#0E3B43] px-4 py-2 font-semibold text-white">Find somewhere to go</button>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {bookings.map((b) => (
            <TripRow
              key={b.ref}
              b={b}
              action={b.status === "Confirmed" && <button onClick={() => onCancel(b.ref)} className="text-sm underline underline-offset-4">Cancel</button>}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/* ---------------- Photo credits ---------------- */
function Credits({ onBack }) {
  return (
    <section className="rounded-[28px] bg-white p-6 md:p-8">
      <button onClick={onBack} className="text-sm underline underline-offset-4">Back to home</button>
      <H tag="h1" className="mt-2 text-3xl font-bold">Photo credits</H>
      <p className="mt-1 text-[#14201F]/60">All photos come from Wikimedia Commons and are used under the licence shown.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(PH).map(([id, [, file, by, lic]]) => (
          <li key={id} className="flex gap-3 rounded-2xl border border-[#14201F]/10 p-2">
            <img src={img(id)} alt="" loading="lazy" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 text-sm">
              <a href={`https://commons.wikimedia.org/wiki/File:${commonsName(file)}`} target="_blank" rel="noopener noreferrer" className="block truncate font-medium underline-offset-4 hover:underline">{file.replace(/\.[^.]+$/, "")}</a>
              <p className="truncate text-[#14201F]/60">{by} · {lic}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Traveller site ---------------- */
function TravellerApp({ user, bookings, setBookings, onLogout }) {
  const [view, setView] = useState({ name: "home" });
  const [booking, setBooking] = useState(null); // listing being booked
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);
  const home = () => setView({ name: "home" });
  const search = (q) => setView({ name: "search", q });

  return (
    <Shell user={user} view={view} setView={setView} tripsCount={bookings.filter((b) => b.status === "Confirmed").length} onLogout={onLogout}>
      {view.name === "home" && (
        <>
          <HomeHero onSearch={search} onOpen={(id) => setView({ name: "category", id })} />
          <Highlights onBook={setBooking} />
        </>
      )}
      {view.name === "category" && <Category key={view.id} id={view.id} onBack={home} onBook={setBooking} />}
      {view.name === "search" && <SearchResults key={view.q} q={view.q} onSearch={search} onBack={home} onBook={setBooking} />}
      {view.name === "trips" && (
        <Trips
          bookings={bookings}
          onBrowse={home}
          onCancel={(ref) => setBookings((bs) => bs.map((b) => (b.ref === ref ? { ...b, status: "Cancelled" } : b)))}
        />
      )}
      {view.name === "credits" && <Credits onBack={home} />}
      {booking && (
        <BookingSheet
          item={booking}
          user={user}
          onClose={() => setBooking(null)}
          onConfirm={(b) => setBookings((bs) => [b, ...bs])}
          onViewTrips={() => { setBooking(null); setView({ name: "trips" }); }}
        />
      )}
    </Shell>
  );
}

/* ---------------- Business site ---------------- */
function BusinessApp({ user, bookings, onLogout }) {
  const [view, setView] = useState({ name: "home" });
  const live = bookings.filter((b) => b.status === "Confirmed");
  return (
    <Shell user={user} view={view} setView={setView} onLogout={onLogout}>
      {view.name === "credits" ? (
        <Credits onBack={() => setView({ name: "home" })} />
      ) : (
        <section className="rounded-[28px] bg-white p-6 md:p-8">
          <H tag="h1" className="text-3xl font-bold">Business dashboard</H>
          <p className="mt-1 text-[#14201F]/60">Bookings travellers made in this session.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[["Confirmed bookings", live.length], ["Expected revenue", money(live.reduce((s, b) => s + b.total, 0))], ["Cancelled", bookings.length - live.length]].map(([k, v]) => (
              <div key={k} className="rounded-[20px] bg-[#EEF3F1] p-5">
                <p className="text-sm text-[#14201F]/60">{k}</p>
                <p className="display mt-1 text-3xl font-bold">{v}</p>
              </div>
            ))}
          </div>
          {bookings.length === 0 ? (
            <p className="mt-6 text-[#14201F]/60">No bookings yet. Sign in as a traveller, book something, then come back.</p>
          ) : (
            <ul className="mt-6 flex flex-col gap-3">{bookings.map((b) => <TripRow key={b.ref} b={b} />)}</ul>
          )}
        </section>
      )}
    </Shell>
  );
}

export default function App() {
  const [user, setUser] = useState(null); // { role, email }
  const [bookings, setBookings] = useState([]); // shared so the business side sees traveller bookings
  const logout = () => setUser(null);
  return (
    <>
      <style>{FONT_CSS}</style>
      {!user ? (
        <Login onLogin={setUser} />
      ) : user.role === "business" ? (
        <BusinessApp user={user} bookings={bookings} onLogout={logout} />
      ) : (
        <TravellerApp user={user} bookings={bookings} setBookings={setBookings} onLogout={logout} />
      )}
    </>
  );
}
