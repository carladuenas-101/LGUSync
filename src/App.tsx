import { createPortal } from "react-dom";
import { ChangeEvent, DragEvent, FormEvent, KeyboardEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";

type Page = "home" | "login" | "workspace";
import ormocPhoto from "./assets/ormoc.jpg";
import maasinPhoto from "./assets/maasin.jpg";
import candijayPhoto from "./assets/candijay.jpg";
import isabelPhoto from "./assets/isabel.png";

type CityKey = "Ormoc City" | "Maasin City" | "Candijay" | "Isabel";
type IconName =
  | "arrow"
  | "building"
  | "check"
  | "chevron"
  | "clock"
  | "close"
  | "eye"
  | "eyeOff"
  | "file"
  | "heart"
  | "help"
  | "info"
  | "menu"
  | "message"
  | "paper"
  | "pencil"
  | "pin"
  | "plus"
  | "print"
  | "search"
  | "send"
  | "trash"
  | "upload"
  | "user"
  | "sun"
  | "moon";

type Service = {
  name: string;
  description?: string;
  requirements: string[];
  fee: string;
  time: string;
  office: string;
  updated: string;
};

const serviceTemplates = [
  {
    name: "Barangay Clearance",
    requirements: ["Valid government ID", "Proof of address", "Community Tax Certificate (Cedula)", "Completed request form"],
    fee: "₱50–₱100",
    time: "15–30 minutes",
    office: "Barangay Hall",
  },
  {
    name: "Birth Certificate",
    requirements: ["Valid government ID", "Completed request form", "Authorization letter, if requested by a representative"],
    fee: "₱155 per copy",
    time: "1–3 working days",
    office: "City Civil Registry",
  },
  {
    name: "Building Permit",
    requirements: ["Certified land title or tax declaration", "Locational clearance", "Signed building plans", "Bill of materials", "Barangay clearance"],
    fee: "Based on project cost",
    time: "5–10 working days",
    office: "Office of the Building Official",
  },
  {
    name: "Business Permit",
    requirements: ["Barangay business clearance", "DTI, SEC, or CDA registration", "Proof of business address", "Community Tax Certificate", "Fire safety inspection certificate", "Completed application form"],
    fee: "Based on business type",
    time: "1–3 working days",
    office: "Business Permits and Licensing Office",
  },
  {
    name: "Cedula (Community Tax Certificate)",
    requirements: ["Valid government ID", "Proof of income or occupation", "Completed information slip"],
    fee: "Starts at ₱5 + income tax",
    time: "10–15 minutes",
    office: "City Treasurer's Office",
  },
  {
    name: "Health Certificate",
    requirements: ["Valid government ID", "1×1 ID photo", "Laboratory test results", "Completed health declaration"],
    fee: "₱100–₱200",
    time: "1 working day",
    office: "City Health Office",
  },
  {
    name: "Marriage License",
    requirements: ["PSA birth certificates", "Certificate of No Marriage", "Barangay certificates", "Pre-marriage counseling certificate", "Valid IDs of both applicants"],
    fee: "₱200–₱500",
    time: "10-day posting period",
    office: "City Civil Registry",
  },
  {
    name: "Mayor's Permit",
    requirements: ["Valid government ID", "Barangay clearance", "Proof of residency", "Police clearance", "Completed request form"],
    fee: "₱100–₱300",
    time: "1–2 working days",
    office: "Mayor's Office",
  },
  {
    name: "PWD ID",
    requirements: ["Medical certificate stating disability", "Valid government ID", "Proof of residency", "Two 1×1 ID photos", "Completed application form"],
    fee: "Free",
    time: "3–5 working days",
    office: "Persons with Disability Affairs Office",
  },
  {
    name: "Senior Citizen ID",
    requirements: ["Proof of age (60 years or older)", "Valid government ID", "Proof of residency", "Two 1×1 ID photos", "Completed application form"],
    fee: "Free",
    time: "3–5 working days",
    office: "Office of Senior Citizens Affairs",
  },
] as const;

const cityDetails: Record<CityKey, { province: string; updated: string; hall: string; intro: string }> = {
  "Ormoc City": {
    province: "Leyte",
    updated: "June 18, 2025",
    hall: "Ormoc City Hall",
    intro: "Clear requirements. Fewer return trips.",
  },
  "Maasin City": {
    province: "Southern Leyte",
    updated: "June 12, 2025",
    hall: "Maasin City Hall",
    intro: "Plan your visit with confidence.",
  },
  Candijay: {
    province: "Bohol",
    updated: "June 10, 2025",
    hall: "Candijay Municipal Hall",
    intro: "Local service information made simple.",
  },
  Isabel: {
    province: "Leyte",
    updated: "June 14, 2025",
    hall: "Isabel Municipal Hall",
    intro: "Prepare your papers before you travel.",
  },
};

const cityData = Object.fromEntries(
  (Object.keys(cityDetails) as CityKey[]).map((city) => [
    city,
    serviceTemplates.map((service, index) => ({
      ...service,
      requirements:
        city === "Candijay" && index === 0
          ? [...service.requirements, "Latest barangay residence record"]
          : [...service.requirements],
      office: service.office.replace("City", city === "Candijay" || city === "Isabel" ? "Municipal" : "City"),
      updated: cityDetails[city].updated,
    })),
  ]),
) as Record<CityKey, Service[]>;

const cities = Object.keys(cityDetails) as CityKey[];
// Hero photo for each city. "position" decides which part of the photo stays visible when it is cropped.
const cityPhotos: Record<CityKey, { src: string; position: string }> = {
  "Ormoc City": { src: ormocPhoto, position: "50% 60%" },
  "Maasin City": { src: maasinPhoto, position: "50% 85%" },
  "Candijay": { src: candijayPhoto, position: "50% 55%" },
  "Isabel": { src: isabelPhoto, position: "50% 50%" },
};

function useDialogFocus(ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const returnTo = document.activeElement as HTMLElement | null;
    const focusable = () => Array.from(panel.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"));
    window.requestAnimationFrame(() => focusable()[0]?.focus());
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        closeRef.current();
      }
      if (event.key === "Tab") {
        const items = focusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    panel.addEventListener("keydown", handleKey);
    return () => {
      panel.removeEventListener("keydown", handleKey);
      returnTo?.focus();
    };
  }, [ref]);
}

function Icon({ name, size = 20, className = "" }: { name: IconName; size?: number; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    building: <><path d="M3 21h18" /><path d="M6 21V7l6-4 6 4v14" /><path d="M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 21v-3h4v3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m7 10 5 5 5-5" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    close: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    eyeOff: <><path d="m3 3 18 18" /><path d="M10.6 6.2A11 11 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-2 2.7M6.7 6.8C3.7 8.6 2 12 2 12s3.5 6 10 6a10 10 0 0 0 4-.8" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h6" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.6 2.6 0 1 1 3.4 2.5c-.9.4-.9 1.2-.9 2M12 17h.01" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    message: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />,
    paper: <><path d="M5 3h11l3 3v15H5Z" /><path d="M16 3v4h4M8 11h8M8 15h6" /></>,
    pencil: <><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10Z" /><path d="m14 7 3 3" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    print: <><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v7H6z" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6" /></>,
    upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5" /><path d="M4 15v5h16v-5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
  };
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Logo({ onClick, hideMark = false, wordClass = "" }: { onClick?: () => void; hideMark?: boolean; wordClass?: string }) {
  return (
    <button className="logo" onClick={onClick} aria-label="LGUSync home">
      {!hideMark && <span className="logo-mark"><Icon name="building" size={21} /></span>}
      <span className={wordClass}>LGU<span>Sync</span></span>
    </button>
  );
}

function CityDropdown({ city, setCity, className = "", placeholder = "Choose a city" }: { city?: CityKey; setCity: (city: CityKey) => void; className?: string; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, cities.indexOf(city as CityKey)));
  const rootRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (open) optionRefs.current[activeIndex]?.focus();
  }, [activeIndex, open]);

  const choose = (nextCity: CityKey) => {
    setCity(nextCity);
    setActiveIndex(cities.indexOf(nextCity));
    setOpen(false);
  };

  const handleKeys = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setOpen(false);
      rootRef.current?.querySelector<HTMLButtonElement>(".city-trigger")?.focus();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(Math.max(0, cities.indexOf(city as CityKey)));
      } else {
        setActiveIndex((current) => event.key === "ArrowDown" ? (current + 1) % cities.length : (current - 1 + cities.length) % cities.length);
      }
    }
    if (event.key === "Enter" && open) {
      event.preventDefault();
      choose(cities[activeIndex]);
    }
  };

  return (
    <div className={`city-dropdown ${className}`} ref={rootRef} onKeyDown={handleKeys}>
      <button
        className="city-trigger"
        onClick={() => {
          setActiveIndex(Math.max(0, cities.indexOf(city as CityKey)));
          setOpen((current) => !current);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Icon name="building" size={17} />
        <span>{city || placeholder}</span>
        <Icon name="chevron" size={16} className={open ? "rotated" : ""} />
      </button>
      {open && (
        <div className="city-menu" role="listbox" aria-label="Choose your city or municipality" aria-activedescendant={`city-option-${activeIndex}`}>
          {cities.map((item, index) => (
            <button
              id={`city-option-${index}`}
              ref={(node) => { optionRefs.current[index] = node; }}
              key={item}
              role="option"
              aria-selected={city === item}
              className={`city-option ${city === item ? "selected" : ""}`}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => choose(item)}
            >
              <Icon name="pin" size={18} />
              <span><strong>{item}</strong><small>{cityDetails[item].province}</small></span>
              {city === item && <Icon name="check" size={18} className="option-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const scrollToId = (id: string) => {
  if (id === "top") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

type Theme = "light" | "dark";
const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getTheme);
  useEffect(() => {
    const sync = () => setTheme(getTheme());
    window.addEventListener("themechange", sync);
    return () => window.removeEventListener("themechange", sync);
  }, []);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const change = () => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("lgusync-theme", next); } catch {}
    window.dispatchEvent(new Event("themechange"));
  };
  return (
    <button className="theme-toggle" onClick={change} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      <Icon name={theme === "dark" ? "sun" : "moon"} size={20} />
    </button>
  );
}

function Header({ city, setCity, onHome, onNav, simple = false }: { city: CityKey; setCity: (city: CityKey) => void; onHome: () => void; onNav?: (id: string) => void; simple?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent) => { if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false); };
    const esc = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [menuOpen]);
  const go = (id: string) => { setMenuOpen(false); onNav?.(id); };
  const links = [["how-it-works", "How it works"], ["services", "Services"], ["contact", "Contact"]];

  return (
    <header className="site-header">
      <div className="shell header-inner" ref={headerRef}>
        <Logo onClick={onHome} hideMark={!simple} wordClass={!simple ? "home-logo-word" : ""} />
        {!simple ? (
          <div className="header-right">
            <ThemeToggle />
            <nav className="nav-pill" aria-label="Main">
              {links.map(([id, label]) => <button key={id} onClick={() => go(id)}>{label}</button>)}
              <CityDropdown city={city} setCity={setCity} className="in-pill" />
            </nav>
            <button className="menu-toggle" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
            {menuOpen && <div className="mobile-menu">{links.map(([id, label]) => <button key={id} onClick={() => go(id)}>{label}</button>)}</div>}
          </div>
        ) : (
          <div className="header-right"><ThemeToggle /><button className="header-home-link" onClick={onHome}>Back to home</button></div>
        )}
      </div>
    </header>
  );
}

function Footer({ onHome, onNav, onLogin, onSupport }: { onHome: () => void; onNav: (id: string) => void; onLogin: () => void; onSupport: () => void }) {
  return (
    <footer className="footer2" id="contact">
      <div className="shell footer2-grid">
        <div className="footer2-brand">
          <span className="footer2-logo"><span className="logo-mark"><Icon name="building" size={26} /></span><span className="footer2-word">LGU<span>Sync</span></span></span>
          <p>Know what you need before you go.</p>
        </div>
        <nav className="footer2-links" aria-label="Footer">
          <button onClick={onHome}>Home</button>
          <button onClick={() => onNav("how-it-works")}>How it works</button>
          <button onClick={() => onNav("services")}>Services</button>
          <button onClick={onLogin}>Staff login</button>
        </nav>
        <div className="footer2-contact">
          <span className="mono-tag">Contact</span>
          <a href="mailto:support@lgusync.ph">Email</a>
          <span>Phone</span>
          <button onClick={onSupport}><Icon name="heart" size={16} /> Support us</button>
        </div>
      </div>
      <div className="shell footer2-base">
        <span>© 2026 LGUSync · Information for everyone</span>
      </div>
    </footer>
  );
}

function ProcessSteps() {
  const steps = [
    { title: "Choose your service", text: "Pick your city, then search or browse the list to find the permit, clearance or certificate you need." },
    { title: "Check the requirements", text: "See every document, fee and processing time for your city in one clear checklist." },
    { title: "Prepare your documents", text: "Tick off each item as you get it ready, then print or save your checklist." },
    { title: "Visit the office", text: "Arrive with everything in one trip. Not sure about something? Ask an LGU representative first." },
  ];
  return (
    <section className="how" id="how-it-works" aria-labelledby="process-title">
      <h2 id="process-title">How to process papers</h2>
      <div className="how-grid">
        {steps.map((step, index) => (
          <article className="how-card" key={step.title}>
            <span className="how-tag"><b>{index + 1}</b>{step.title}</span>
            <p>{step.text}</p>
          </article>
        ))}
      </div>
      <button className="pill-link" onClick={() => scrollToId("services")}>Find a service <span className="chip"><Icon name="arrow" size={16} /></span></button>
    </section>
  );
}

function ScrollImage({ photo, alt }: { photo?: { src: string; position: string }; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const full = document.documentElement.clientWidth;
      const base = parent.clientWidth;
      const docTop = parent.getBoundingClientRect().top + window.scrollY;
      const range = Math.max(docTop - 120, 1);
      const p = Math.min(1, Math.max(0, window.scrollY / range));
      el.style.width = `${full + (base - full) * p}px`;
      el.style.borderRadius = `${28 * p}px`;
    };
    const queue = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className="img-ph scroll-img">
      {photo && <img src={photo.src} alt={alt} style={{ objectPosition: photo.position }} decoding="async" />}
    </div>
  );
}

function ServicesBrowser({ services, city, onChat }: { services: Service[]; city: CityKey; onChat: () => void }) {
  const sorted = useMemo(() => [...services].sort((a, b) => a.name.localeCompare(b.name)), [services]);
  const [index, setIndex] = useState(0);
  const [checked, setChecked] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const count = sorted.length;
  const safeIndex = Math.min(index, Math.max(count - 1, 0));
  const service = sorted[safeIndex] ?? null;
  const matches = useMemo(
    () => sorted.map((item, i) => ({ item, i })).filter(({ item }) => item.name.toLowerCase().includes(query.trim().toLowerCase())),
    [sorted, query],
  );

  useEffect(() => {
    const tab = tabRefs.current[safeIndex];
    const box = tabsRef.current;
    if (tab && box) box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [safeIndex]);

  useEffect(() => {
    const close = (event: MouseEvent) => { if (!searchRef.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (open) document.getElementById(`svc-option-${hi}`)?.scrollIntoView({ block: "nearest" });
  }, [hi, open]);

  const choose = (i: number) => { setIndex(i); setChecked([]); setOpen(false); setQuery(""); setHi(0); };
  const step = (direction: number) => { if (count) choose((safeIndex + direction + count) % count); };
  const toggle = (i: number) => setChecked((current) => current.includes(i) ? current.filter((item) => item !== i) : [...current, i]);
  const onSearchKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, matches.length - 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (event.key === "Enter" && open && matches[hi]) { event.preventDefault(); choose(matches[hi].i); }
    else if (event.key === "Escape") setOpen(false);
  };

  if (!service) {
    return (
      <section className="services-shell" id="services" aria-labelledby="services-title">
        <h2 id="services-title">Find your service</h2>
        <div className="req-panel"><p>No services have been published for {city} yet.</p></div>
      </section>
    );
  }

  const total = service.requirements.length;
  const done = checked.length;
  const progress = total ? Math.round((done / total) * 100) : 0;

  return (
    <section className="services-shell" id="services" aria-labelledby="services-title">
      <h2 id="services-title">Find your service</h2>
      <div className="svc-bar">
        <div className="svc-tablist" role="tablist" aria-label="Services" ref={tabsRef}>
          {sorted.map((item, i) => (
            <button key={item.name} ref={(node) => { tabRefs.current[i] = node; }} role="tab" aria-selected={i === safeIndex} className={`svc-tab ${i === safeIndex ? "active" : ""}`} onClick={() => choose(i)}>{item.name}</button>
          ))}
        </div>
        <div className="svc-arrows">
          <button className="arrow-btn flip" aria-label="Previous service" onClick={() => step(-1)}><Icon name="arrow" size={18} /></button>
          <button className="arrow-btn" aria-label="Next service" onClick={() => step(1)}><Icon name="arrow" size={18} /></button>
        </div>
      </div>

      <div className="svc-search" ref={searchRef}>
        <label className="svc-search-field">
          <Icon name="search" size={18} />
          <span className="sr-only">Search for services</span>
          <input
            value={query}
            onChange={(event) => { setQuery(event.target.value); setHi(0); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={onSearchKey}
            placeholder="Search for services"
            role="combobox"
            aria-expanded={open}
            aria-controls="svc-results"
            autoComplete="off"
          />
          {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); setHi(0); }}><Icon name="close" size={16} /></button>}
        </label>
        {open && (
          <ul className="svc-results" id="svc-results" role="listbox" aria-label="Matching services">
            {matches.length ? matches.map(({ item, i }, k) => (
              <li key={item.name}>
                <button id={`svc-option-${k}`} role="option" aria-selected={i === safeIndex} className={k === hi ? "hi" : ""} onMouseEnter={() => setHi(k)} onClick={() => choose(i)}>
                  <span>{item.name}</span><small>{item.fee}</small>
                </button>
              </li>
            )) : <li className="none">No services match “{query}”.</li>}
          </ul>
        )}
      </div>

      <div className="svc-body">
        <div className="svc-left" key={service.name}>
          <div>
            <p className="svc-lead">{service.description || <>Prepare the documents on the <span className="dir-right">right</span><span className="dir-top">top</span>, then visit the {service.office} in {city}.</>}</p>
            <dl className="svc-facts">
              <div><dt>Estimated fee</dt><dd>{service.fee}</dd></div>
              <div><dt>Processing time</dt><dd>{service.time}</dd></div>
              <div><dt>Office to visit</dt><dd>{service.office}</dd></div>
              <div><dt>Last updated</dt><dd>{service.updated}</dd></div>
            </dl>
            <p className="svc-tip"><Icon name="info" size={18} /><span>Bring the original and one photocopy of each document. Requirements can change, so ask your LGU if you are unsure.</span></p>
            <div className="svc-actions">
              <button className="pill-link" onClick={onChat}>Ask an LGU representative <span className="chip"><Icon name="message" size={16} /></span></button>
              <button className="pill-link" onClick={() => window.print()}>Print checklist <span className="chip"><Icon name="print" size={16} /></span></button>
            </div>
          </div>
        </div>

        <div className="req-panel" key={`${service.name}-panel`}>
          <div className="req-head">
            <div><h3>Requirements</h3><small>{service.name} · {city}</small></div>
            <span className="req-count">{done}/{total}</span>
          </div>
          <div className="progress-copy"><strong>{done} of {total} ready</strong><span>{progress}%</span></div>
          <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
          <div className="requirements">
            {service.requirements.map((item, i) => {
              const isChecked = checked.includes(i);
              return (
                <button key={item} className={`requirement ${isChecked ? "done" : ""}`} onClick={() => toggle(i)} aria-pressed={isChecked}>
                  <span className="checkbox">{isChecked && <Icon name="check" size={17} />}</span>
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}



function ChatDrawer({ open, onClose, city }: { open: boolean; onClose: () => void; city: CityKey }) {
  const [messages, setMessages] = useState<{ from: "rep" | "user"; text: string }[]>([
    { from: "rep", text: "Maayong adlaw! How can we help you prepare for your visit?" },
  ]);
  const [message, setMessage] = useState("");
  const [typing, setTyping] = useState(false);

  const send = (text: string) => {
    if (!text.trim() || typing) return;
    setMessages((items) => [...items, { from: "user", text: text.trim() }]);
    setMessage("");
    setTyping(true);
    window.setTimeout(() => {
      setMessages((items) => [...items, { from: "rep", text: `Thanks for asking. A ${city} representative will confirm the details. For now, please select the service on the home page to view its latest requirements.` }]);
      setTyping(false);
    }, 1100);
  };

  return (
    <>
      {open && <button className="drawer-backdrop" onClick={onClose} aria-label="Close chat" />}
      <aside className={`chat-drawer ${open ? "open" : ""}`} aria-label={`Chat with a ${city} representative`} aria-hidden={!open}>
        <div className="chat-head">
          <div className="rep-avatar"><Icon name="user" /></div>
          <div><strong>Ask an LGU representative</strong><span><i /> {city} assistance desk</span></div>
          <button className="icon-button" onClick={onClose} aria-label="Close chat"><Icon name="close" /></button>
        </div>
        <div className="chat-body">
          <p className="chat-date">Today</p>
          {messages.map((item, index) => <div className={`bubble ${item.from}`} key={index}>{item.text}</div>)}
          {typing && <div className="bubble rep typing" aria-label="Representative is typing"><i /><i /><i /></div>}
        </div>
        <div className="quick-replies">
          {["What documents do I need?", "Office hours?"].map((item) => <button key={item} onClick={() => send(item)}>{item}</button>)}
        </div>
        <form className="chat-form" onSubmit={(event) => { event.preventDefault(); send(message); }}>
          <label className="sr-only" htmlFor="chat-message">Your message</label>
          <input id="chat-message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Type your question…" />
          <button aria-label="Send message" disabled={!message.trim()}><Icon name="send" /></button>
        </form>
      </aside>
    </>
  );
}

function HomePage({ city, setCity, services, onLogin, onSupport }: { city: CityKey; setCity: (city: CityKey) => void; services: Service[]; onLogin: () => void; onSupport: () => void }) {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="app" id="top">
      <Header city={city} setCity={setCity} onHome={() => scrollToId("top")} onNav={scrollToId} />
      <main>
        <section className="hero2" key={city}>
          <div className="shell hero2-inner">
            <h1><span>{city}</span><span className="h-tag">Know before you go.</span></h1>
            <div className="hero2-side">
              <p>Requirements, fees and steps for every {city} government service, in one place.</p>
              <button className="pill-link" onClick={() => scrollToId("services")}>Find a service <span className="chip"><Icon name="arrow" size={16} /></span></button>
            </div>
          </div>
          <div className="shell hero-ph"><ScrollImage photo={cityPhotos[city]} alt={`View of ${city}`} /></div>
        </section>
        <div className="shell content">
          <ProcessSteps />
          <ServicesBrowser key={city} services={services} city={city} onChat={() => setChatOpen(true)} />
        </div>
      </main>
      <button className="chat-fab" onClick={() => setChatOpen(true)} aria-label="Ask an LGU representative">
        <span><Icon name="message" /></span><span>Ask an LGU representative</span>
      </button>
      <ChatDrawer open={chatOpen} onClose={() => setChatOpen(false)} city={city} />
      <Footer onHome={() => scrollToId("top")} onNav={scrollToId} onLogin={onLogin} onSupport={onSupport} />
    </div>
  );
}

function FieldError({ children }: { children: ReactNode }) {
  return <small className="field-error"><Icon name="info" size={15} />{children}</small>;
}

function PasskeyRequest({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const lastRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState({ first: "", middle: "", last: "", phone: "" });
  const [city, setCity] = useState<CityKey>();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  useDialogFocus(panelRef, onClose);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const phoneDigits = values.phone.replace(/\D/g, "").replace(/^0/, "");
  const validate = (key: string) => {
    let error = "";
    if (key === "first" && !values.first.trim()) error = "First name is required.";
    if (key === "last" && !values.last.trim()) error = "Last name is required.";
    if (key === "phone" && !/^9\d{9}$/.test(phoneDigits)) error = "Enter a valid Philippine mobile number.";
    if (key === "city" && !city) error = "Choose your city or municipality.";
    if (key === "file" && !file) error = "Upload a valid government ID.";
    setErrors((current) => ({ ...current, [key]: error }));
    return !error;
  };

  const chooseFile = (candidate?: File) => {
    if (!candidate) return;
    const allowed = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowed.includes(candidate.type)) return setErrors((current) => ({ ...current, file: "Choose a JPG, PNG, or PDF file." }));
    if (candidate.size > 5 * 1024 * 1024) return setErrors((current) => ({ ...current, file: "The file must be 5 MB or smaller." }));
    setFile(candidate);
    setErrors((current) => ({ ...current, file: "" }));
  };

  const isValid = Boolean(values.first.trim() && values.last.trim() && /^9\d{9}$/.test(phoneDigits) && city && file);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const checks = ["first", "last", "phone", "city", "file"];
    const valid = checks.map(validate).every(Boolean);
    if (!valid) {
      if (!values.first.trim()) firstRef.current?.focus();
      else if (!values.last.trim()) lastRef.current?.focus();
      else if (!/^9\d{9}$/.test(phoneDigits)) phoneRef.current?.focus();
      else if (!file) fileRef.current?.focus();
      return;
    }
    setLoading(true);
    window.setTimeout(() => { setLoading(false); setSent(true); }, 900);
  };

  return (
    <div className="modal-layer" role="presentation">
      <button className="modal-backdrop" onClick={onClose} aria-label="Close request form" />
      <div ref={panelRef} className="modal request-modal" role="dialog" aria-modal="true" aria-labelledby="request-title">
        <button className="modal-close icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        {sent ? (
          <div className="confirmation request-success">
            <span><Icon name="check" size={28} /></span>
            <h2 id="request-title">Request sent</h2>
            <p>An administrator will review your details and contact you at +63 {phoneDigits}.</p>
            <button className="primary-button" onClick={onClose}>Back to login</button>
          </div>
        ) : (
          <>
            <h2 id="request-title">Ask for pass key</h2>
            <p>Pass keys are issued to verified LGU officials.</p>
            <form className="request-form" onSubmit={submit} noValidate>
              <div className="name-fields">
                <label>First name<input ref={firstRef} value={values.first} onChange={(e) => setValues({ ...values, first: e.target.value })} onBlur={() => validate("first")} />{errors.first && <FieldError>{errors.first}</FieldError>}</label>
                <label>Middle name (optional)<input value={values.middle} onChange={(e) => setValues({ ...values, middle: e.target.value })} /></label>
                <label>Last name<input ref={lastRef} value={values.last} onChange={(e) => setValues({ ...values, last: e.target.value })} onBlur={() => validate("last")} />{errors.last && <FieldError>{errors.last}</FieldError>}</label>
              </div>
              <label>Phone number
                <div className="phone-field"><span>+63</span><input ref={phoneRef} inputMode="numeric" value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} onBlur={() => validate("phone")} placeholder="9XX XXX XXXX" /></div>
                {errors.phone && <FieldError>{errors.phone}</FieldError>}
              </label>
              <div className="form-field">
                <span className="field-label">City</span>
                <CityDropdown city={city} setCity={(next) => { setCity(next); setErrors((current) => ({ ...current, city: "" })); }} className="form-city-dropdown" />
                {errors.city && <FieldError>{errors.city}</FieldError>}
              </div>
              <div className="form-field">
                <span className="field-label">Upload valid government ID</span>
                {!file ? (
                  <button
                    type="button"
                    className={`upload-zone ${dragging ? "dragging" : ""}`}
                    onClick={() => fileRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => { e.preventDefault(); setDragging(false); chooseFile(e.dataTransfer.files[0]); }}
                  >
                    <span><Icon name="plus" /></span><strong>Upload valid government ID</strong>
                    <small>Drag a file here or click to browse. JPG, PNG or PDF, up to 5 MB.</small>
                  </button>
                ) : (
                  <div className="file-chip">
                    <span className="file-preview">{preview ? <img src={preview} alt="" /> : <Icon name="file" />}</span>
                    <span><strong>{file.name}</strong><small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></span>
                    <button type="button" onClick={() => setFile(null)}>Remove</button>
                  </div>
                )}
                <input ref={fileRef} className="sr-only" type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e: ChangeEvent<HTMLInputElement>) => chooseFile(e.target.files?.[0])} onBlur={() => validate("file")} />
                {errors.file && <FieldError>{errors.file}</FieldError>}
                <small className="privacy-tip"><Icon name="info" size={15} />Your ID is used only to verify your identity.</small>
              </div>
              <button className="primary-button request-submit" disabled={!isValid || loading}>{loading ? <><span className="spinner" /> Submitting…</> : "Submit"}</button>
              <button type="button" className="request-cancel" onClick={onClose}>Cancel</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function LoginPage({ city, setCity, onHome, onNav, onSupport, onSuccess }: { city: CityKey; setCity: (city: CityKey) => void; onHome: () => void; onNav: (id: string) => void; onSupport: () => void; onSuccess: (name: string) => void }) {
  const [name, setName] = useState("");
  const [passkey, setPasskey] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; passkey?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = { name: name.trim() ? undefined : "Please enter your name.", passkey: passkey.trim() ? undefined : "Please enter your pass key." };
    if (nextErrors.name || nextErrors.passkey) return setErrors(nextErrors);
    if (["wrong", "invalid"].includes(passkey.toLowerCase())) return setErrors({ form: "Invalid name or pass key" });
    setErrors({});
    setLoading(true);
    window.setTimeout(() => { setLoading(false); onSuccess(name.trim()); }, 900);
  };

  return (
    <div className="app login-page">
      <Header city={city} setCity={setCity} onHome={onHome} simple />
      <main className="login-main">
        <div className="shell login-shell">
            <div className="login-intro">
              <h1><span>Staff login</span><span className="h-tag">Keep requirements up to date.</span></h1>
              <p>Pass keys are given to LGU officials.</p>
            </div>
            <form className="login-card" onSubmit={submit} noValidate>
              <h2>Sign in</h2>
              {errors.form && <div className="form-error" role="alert"><Icon name="info" size={18} /> {errors.form}</div>}
              <label className={errors.name ? "has-error" : ""}>Name
                <div className="input-wrap"><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" autoComplete="name" /></div>
                {errors.name && <small>{errors.name}</small>}
              </label>
              <label className={errors.passkey ? "has-error" : ""}>Pass key
                <div className="input-wrap"><input type={show ? "text" : "password"} value={passkey} onChange={(event) => setPasskey(event.target.value)} placeholder="Enter your pass key" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide pass key" : "Show pass key"}><Icon name={show ? "eyeOff" : "eye"} size={19} /></button></div>
                {errors.passkey && <small>{errors.passkey}</small>}
              </label>
              <button className="primary-button login-button" disabled={loading}>{loading ? <><span className="spinner" /> Signing in…</> : <>Login <Icon name="arrow" /></>}</button>
              <button type="button" className="text-button" onClick={() => setRequestOpen(true)}>Ask for pass key</button>
            </form>
        </div>
      </main>
      <Footer onHome={onHome} onNav={onNav} onLogin={() => window.scrollTo({ top: 0, behavior: "smooth" })} onSupport={onSupport} />
      {requestOpen && <PasskeyRequest onClose={() => setRequestOpen(false)} />}
    </div>
  );
}

function ConfirmDialog({ title, message, confirmLabel, danger = false, onConfirm, onClose }: { title: string; message?: string; confirmLabel: string; danger?: boolean; onConfirm: () => void; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogFocus(panelRef, onClose);
  return createPortal(
    <div className="modal-layer nested-modal" role="presentation">
      <button className="modal-backdrop" onClick={onClose} aria-label="Close confirmation" />
      <div ref={panelRef} className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">{title}</h2>
        {message && <p>{message}</p>}
        <div><button className="secondary-button" onClick={onClose}>Cancel</button><button className={danger ? "danger-button" : "primary-button"} onClick={onConfirm}>{confirmLabel}</button></div>
      </div>
    </div>,
    document.body,
  );
}

function ServiceFormModal({ service, city, onSave, onClose }: { service: Service | null; city: CityKey; onSave: (service: Service) => void; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const requirementRefs = useRef<(HTMLInputElement | null)[]>([]);
  const dragIndex = useRef<number | null>(null);
  const [name, setName] = useState(service?.name || "");
  const [description, setDescription] = useState(service?.description || "");
  const [requirements, setRequirements] = useState(service ? [...service.requirements] : ["", "", ""]);
  const [errors, setErrors] = useState<{ name?: string; requirements?: string }>({});
  const [saving, setSaving] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const initial = useRef(JSON.stringify({ name, description, requirements }));
  const dirty = initial.current !== JSON.stringify({ name, description, requirements });
  const attemptClose = () => dirty ? setDiscarding(true) : onClose();
  useDialogFocus(panelRef, attemptClose);

  const addRequirement = () => {
    const nextIndex = requirements.length;
    setRequirements((items) => [...items, ""]);
    window.setTimeout(() => requirementRefs.current[nextIndex]?.focus(), 0);
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= requirements.length || from === to) return;
    setRequirements((items) => {
      const next = [...items];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    window.setTimeout(() => requirementRefs.current[to]?.focus(), 0);
  };
  const drop = (event: DragEvent, to: number) => {
    event.preventDefault();
    if (dragIndex.current !== null) move(dragIndex.current, to);
    dragIndex.current = null;
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanRequirements = requirements.map((item) => item.trim()).filter(Boolean);
    const nextErrors = {
      name: name.trim() ? undefined : "Enter a service name.",
      requirements: cleanRequirements.length ? undefined : "Add at least one checklist requirement.",
    };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.requirements) return;
    setSaving(true);
    const today = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date());
    window.setTimeout(() => onSave({
      name: name.trim(),
      description: description.trim(),
      requirements: cleanRequirements,
      fee: service?.fee || "Contact the LGU",
      time: service?.time || "Varies by request",
      office: service?.office || cityDetails[city].hall,
      updated: today,
    }), 750);
  };

  return (
    <div className="modal-layer" role="presentation">
      <button className="modal-backdrop" onClick={attemptClose} aria-label="Close service form" />
      <div ref={panelRef} className="service-form-modal" role="dialog" aria-modal="true" aria-labelledby="service-form-title">
        <div className="service-form-head"><div><span className="eyebrow">{service ? "Update portal information" : "Add portal information"}</span><h2 id="service-form-title">{service ? "Edit service" : "New service"}</h2></div><button className="icon-button" onClick={attemptClose} aria-label="Close"><Icon name="close" /></button></div>
        <form onSubmit={submit} noValidate>
          <div className="service-form-body">
            <label>Service name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Barangay Clearance" />{errors.name && <FieldError>{errors.name}</FieldError>}</label>
            <label>Service description<textarea rows={4} maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe this service in plain language." /><span className="field-helper"><small>A brief explanation citizens will see.</small><small>{description.length}/300</small></span></label>
            <section className="checklist-editor" aria-labelledby="editor-checklist-title">
              <div className="checklist-editor-head"><div><h3 id="editor-checklist-title">Checklist</h3><p>List every document or requirement a citizen needs to bring.</p></div><span>{requirements.filter((item) => item.trim()).length} requirements</span></div>
              <div className="requirement-editor-list">
                {requirements.map((item, index) => (
                  <div className="requirement-editor-row" draggable onDragStart={() => { dragIndex.current = index; }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(e, index)} key={index}>
                    <span className="drag-handle" aria-hidden="true">⠿</span>
                    <input
                      ref={(node) => { requirementRefs.current[index] = node; }}
                      value={item}
                      onChange={(e) => setRequirements((items) => items.map((entry, itemIndex) => itemIndex === index ? e.target.value : entry))}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addRequirement(); } }}
                      placeholder={`Requirement ${index + 1}`}
                      aria-label={`Requirement ${index + 1}`}
                    />
                    <div className="reorder-buttons"><button type="button" onClick={() => move(index, index - 1)} disabled={index === 0} aria-label="Move requirement up">↑</button><button type="button" onClick={() => move(index, index + 1)} disabled={index === requirements.length - 1} aria-label="Move requirement down">↓</button></div>
                    <button type="button" className="remove-requirement" onClick={() => setRequirements((items) => items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove requirement ${index + 1}`}><Icon name="close" size={17} /></button>
                  </div>
                ))}
              </div>
              {errors.requirements && <FieldError>{errors.requirements}</FieldError>}
              <button type="button" className="add-requirement" onClick={addRequirement}><Icon name="plus" size={17} /> Add requirement</button>
            </section>
          </div>
          <div className="service-form-actions"><button type="button" className="secondary-button" onClick={attemptClose}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? <><span className="spinner" /> Saving…</> : "Save"}</button></div>
        </form>
        {discarding && <ConfirmDialog title="Discard changes?" confirmLabel="Discard" onClose={() => setDiscarding(false)} onConfirm={onClose} />}
      </div>
    </div>
  );
}

function Workspace({ city, staffName, services, onServicesChange, onHome, onLogout }: { city: CityKey; staffName: string; services: Service[]; onServicesChange: (services: Service[]) => void; onHome: () => void; onLogout: () => void }) {
  const [search, setSearch] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ service: Service | null; originalName?: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const filtered = services.filter((service) => service.name.toLowerCase().includes(search.trim().toLowerCase()));
  const initials = staffName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "LG";

  useEffect(() => {
    const close = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".account-area")) setAccountOpen(false);
      if (!target.closest(".staff-row-actions")) setOpenMenu(null);
    };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { setAccountOpen(false); setOpenMenu(null); } };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const save = (nextService: Service) => {
    const next = editing?.originalName
      ? services.map((service) => service.name === editing.originalName ? nextService : service)
      : [...services, nextService].sort((a, b) => a.name.localeCompare(b.name));
    onServicesChange(next);
    setEditing(null);
    setToast("Service saved");
    setHighlight(nextService.name);
    window.setTimeout(() => setHighlight(null), 1100);
  };
  const remove = () => {
    if (!deleteTarget) return;
    const name = deleteTarget.name;
    setDeleteTarget(null);
    setRemoving(name);
    window.setTimeout(() => {
      onServicesChange(services.filter((service) => service.name !== name));
      setRemoving(null);
      setToast("Service deleted");
    }, 220);
  };
  const menuKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      items[event.key === "ArrowDown" ? (index + 1) % items.length : (index - 1 + items.length) % items.length]?.focus();
    }
  };

  return (
    <div className="staff-page">
      <header className="staff-topbar"><div className="staff-shell"><Logo onClick={onHome} /><div className="header-right"><ThemeToggle /><div className="account-area">
        <button className="account-chip" onClick={() => setAccountOpen((value) => !value)} aria-expanded={accountOpen}><span>{initials}</span><span><strong>{staffName}</strong><small>{city}</small></span><Icon name="chevron" size={16} className={accountOpen ? "rotated" : ""} /></button>
        {accountOpen && <div className="account-menu" role="menu"><button role="menuitem" onClick={onLogout}>Log out</button></div>}
      </div></div></div></header>
      <main className="staff-shell staff-content">
        <div className="staff-page-heading">
          <div className="staff-title"><h1><span>Services</span><span className="h-tag">{city}</span></h1><p>Manage the services shown on your LGU&apos;s portal.</p></div>
          <button className="primary-button new-service-button" onClick={() => setEditing({ service: null })}><Icon name="plus" /> New</button>
        </div>
        <label className="staff-search"><Icon name="search" /><span className="sr-only">Search staff services</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services" /></label>
        <div className="staff-service-card">
          {filtered.length ? filtered.map((service) => (
            <div className={`staff-service-row ${removing === service.name ? "removing" : ""} ${highlight === service.name ? "highlight" : ""}`} key={service.name} onClick={() => { setOpenMenu(null); setEditing({ service, originalName: service.name }); }}>
              <button type="button" className="staff-row-main" aria-label={`Edit ${service.name}`}><strong>{service.name}</strong><small>{service.requirements.length} requirements · Last updated {service.updated}</small></button>
              <div className="staff-row-actions" onClick={(event) => event.stopPropagation()}>
                <button className="kebab-button" onClick={() => setOpenMenu(openMenu === service.name ? null : service.name)} aria-label={`Actions for ${service.name}`} aria-expanded={openMenu === service.name}>⋮</button>
                {openMenu === service.name && <div className="kebab-menu" role="menu" onKeyDown={menuKeys}>
                  <button role="menuitem" autoFocus onClick={() => { setEditing({ service, originalName: service.name }); setOpenMenu(null); }}><Icon name="pencil" size={17} /> Edit</button>
                  <button role="menuitem" className="delete-option" onClick={() => { setDeleteTarget(service); setOpenMenu(null); }}><Icon name="trash" size={17} /> Delete</button>
                </div>}
              </div>
            </div>
          )) : <div className="staff-empty"><span><Icon name="file" /></span><h2>{search ? "No services found" : "No services yet"}</h2><p>{search ? "Try another search term." : "Add your first service for citizens to find."}</p><button className="primary-button" onClick={() => setEditing({ service: null })}><Icon name="plus" /> New service</button></div>}
        </div>
      </main>
      {editing && <ServiceFormModal service={editing.service} city={city} onSave={save} onClose={() => setEditing(null)} />}
      {deleteTarget && <ConfirmDialog title={`Delete ${deleteTarget.name}?`} message="This will remove it from your portal." confirmLabel="Delete" danger onConfirm={remove} onClose={() => setDeleteTarget(null)} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function SupportModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-labelledby="support-title">
      <button className="modal-backdrop" onClick={onClose} aria-label="Close support message" />
      <div className="modal support-modal">
        <button className="modal-close icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        <h2 id="support-title"><span>Support clearer</span><span className="h-tag">public services.</span></h2>
        <p>Your support helps LGUSync keep local service information easy to find and free for every citizen.</p>
        <div className="support-info"><small>Want to help?</small><strong>support@lgusync.ph</strong></div>
        <button className="primary-button" onClick={onClose}>Got it</button>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [city, setCity] = useState<CityKey>("Ormoc City");
  const [servicesByCity, setServicesByCity] = useState<Record<CityKey, Service[]>>(cityData);
  const [staffName, setStaffName] = useState("Juan Dela Cruz");
  const [supportOpen, setSupportOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const goSection = (id: string) => { setPendingId(id); setPage("home"); };
  useEffect(() => {
    if (page !== "home" || !pendingId) return;
    const timer = window.setTimeout(() => { scrollToId(pendingId); setPendingId(null); }, 60);
    return () => window.clearTimeout(timer);
  }, [page, pendingId]);
  const topRef = useRef<HTMLDivElement>(null);
  const navigate = (nextPage: Page) => { setPage(nextPage); window.scrollTo(0, 0); };

  return (
    <div ref={topRef}>
      {page === "home" && <HomePage city={city} setCity={setCity} services={servicesByCity[city]} onLogin={() => navigate("login")} onSupport={() => setSupportOpen(true)} />}
      {page === "login" && <LoginPage city={city} setCity={setCity} onHome={() => navigate("home")} onNav={goSection} onSupport={() => setSupportOpen(true)} onSuccess={(name) => { setStaffName(name); navigate("workspace"); }} />}
      {page === "workspace" && <Workspace city={city} staffName={staffName} services={servicesByCity[city]} onServicesChange={(services) => setServicesByCity((current) => ({ ...current, [city]: services }))} onHome={() => navigate("home")} onLogout={() => navigate("login")} />}
      {supportOpen && <SupportModal onClose={() => setSupportOpen(false)} />}
    </div>
  );
}