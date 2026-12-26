import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Dumbbell,
  CalendarDays,
  Plus,
  Layers,
  Weight,
  Search,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  HardDrive,
  SlidersHorizontal,
} from "lucide-react";
import { groups, day, formatDate, num, volume, key, load } from "./data";
import "./style.css";

// Son yedi günün gerçek günlük toplamlarını çizer.
function Trend({ items, index, measure }) {
  const values = Array.from({ length: 7 }, (_, i) =>
    items
      .filter((x) => x.date === day(6 - i))
      .reduce((s, x) => s + measure(x), 0),
  );
  const peak = Math.max(1, ...values);
  const points = values.map((v, i) => [6 + i * 19, 47 - (v / peak) * 40]);
  const path = "M" + points.map((p) => p.join(",")).join(" L");
  return (
    <svg
      className="trend"
      viewBox="0 0 126 52"
      role="img"
      aria-label={"Son 7 gün: " + values.map(num).join(" / ")}
    >
      <title>Son 7 gün (eskiden yeniye) — {values.map(num).join(" / ")}</title>
      {index === 1 ? (
        points.map(([x, y], i) => (
          <rect
            key={x}
            x={x - 5}
            y={y}
            height={Math.max(2, 48 - y)}
            width="10"
            rx="2"
            fill="currentColor"
            opacity={i === 6 ? 1 : 0.55}
          />
        ))
      ) : (
        <>
          <defs>
            <linearGradient id={"fade" + index} x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".28" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={path + " L120,52 L6,52 Z"}
            fill={"url(#fade" + index + ")"}
          />
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="120" cy={points[6][1]} r="3.5" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
function Stats({ items }) {
  return (
    <section className="stats">
      {[
        [Dumbbell, "Toplam egzersiz", () => 1],
        [Layers, "Toplam set", (x) => x.sets],
        [Weight, "Toplam hacim", volume],
      ].map(([Icon, title, fn], i) => (
        <article
          key={title}
          title={i === 2 ? "Hacim = set × tekrar × ağırlık" : "Tüm kayıtlar"}
        >
          <div>
            <Icon size={20} />
            {title}
          </div>
          <strong>
            {num(items.reduce((s, x) => s + fn(x), 0))}
            {i === 2 && <small> kg</small>}
          </strong>
          <Trend items={items} index={i} measure={fn} />
        </article>
      ))}
    </section>
  );
}
function Modal({ mode, item, close, save }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  const remove = mode === "delete" || mode === "clear";
  function submit(e) {
    e.preventDefault();
    if (remove) return save();
    const fields = Object.fromEntries(new FormData(e.target));
    save({
      ...fields,
      id: item?.id ?? Date.now(),
      name: fields.name.trim(),
      sets: +fields.sets,
      reps: +fields.reps,
      weight: +fields.weight,
    });
  }
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="heading"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="row">
          <h2 id="heading">
            {
              {
                add: "Egzersiz ekle",
                edit: "Egzersizi düzenle",
                delete: "Egzersizi sil",
                clear: "Örnekleri temizle",
              }[mode]
            }
          </h2>
          <button type="button" aria-label="Kapat" onClick={close}>
            <X />
          </button>
        </div>
        {remove ? (
          <p>
            {item
              ? item.name + " kaydını silmek istiyor musun?"
              : "Örnek kayıtlar silinecek. Eklediğin ve düzenlediğin kayıtlar korunacak."}
          </p>
        ) : (
          <>
            <label>
              Egzersiz adı
              <input
                name="name"
                placeholder="Örn. Bench Press"
                required
                maxLength="60"
                pattern=".*\S.*"
                defaultValue={item?.name}
              />
            </label>
            <label>
              Kas grubu
              <select name="group" required defaultValue={item?.group || ""}>
                <option value="" disabled>
                  Kas grubu seç
                </option>
                {groups.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <div className="numbers">
              {[
                ["sets", "Set", 3],
                ["reps", "Tekrar", 10],
                ["weight", "Ağırlık (kg)", 0],
              ].map(([k, label, value]) => (
                <label key={k}>
                  {label}
                  <input
                    name={k}
                    type="number"
                    min={k === "weight" ? 0 : 1}
                    max={k === "weight" ? 9999 : 999}
                    step={k === "weight" ? 0.01 : 1}
                    required
                    defaultValue={item?.[k] ?? value}
                  />
                </label>
              ))}
            </div>
            <label>
              Tarih
              <input
                name="date"
                type="date"
                required
                min="1900-01-01"
                max={day()}
                defaultValue={item?.date || day()}
              />
            </label>
          </>
        )}
        <div className="buttons">
          <button type="button" onClick={close}>
            Vazgeç
          </button>
          <button className={remove ? "danger" : "primary"}>
            {remove ? <Trash2 size={17} /> : <Check size={18} />}
            {remove ? "Sil" : "Kaydet"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
function App() {
  const [state, setState] = useState(() => {
    try {
      return { items: load() };
    } catch (e) {
      return { items: [], error: e.message };
    }
  });
  const { items, error } = state;
  const [modal, open] = useState(null),
    [search, query] = useState(""),
    [filter, select] = useState(""),
    [page, go] = useState(0);
  const filtered = items
    .filter(
      (x) =>
        (!filter || x.group === filter) &&
        x.name
          .toLocaleLowerCase("tr")
          .includes(search.trim().toLocaleLowerCase("tr")),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const start = page * 6;
  function save(data) {
    const { mode, item } = modal;
    const next =
      mode === "clear"
        ? items.filter((x) => !x.demo)
        : mode === "delete"
          ? items.filter((x) => x.id !== item.id)
          : mode === "edit"
            ? items.map((x) => (x.id === item.id ? data : x))
            : [data, ...items];
    try {
      if (error) throw Error();
      localStorage.setItem(key, JSON.stringify(next));
      setState({ items: next });
      if (data) {
        query("");
        select("");
        go(
          Math.floor(
            next
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date))
              .indexOf(data) / 6,
          ),
        );
      } else go(0);
      open(null);
    } catch {
      alert(
        "Kayıt yapılamadı. Tarayıcı depolama izinlerini ve boş alanı kontrol et.",
      );
    }
  }
  return (
    <>
      <header>
        <div className="wrap row">
          <div className="logo">
            <Dumbbell size={31} strokeWidth={2.6} />
            <span>
              Fit<i>Track</i>
            </span>
          </div>
          <div className="date">
            <CalendarDays size={17} />
            {formatDate(day(), true)}
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="hero row">
          <h1>Antrenman günlüğü</h1>
          <button className="primary" onClick={() => open({ mode: "add" })}>
            <Plus size={20} />
            Egzersiz ekle
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <Stats items={items} />
        <section className="history">
          <div className="toolbar row">
            <h2>Antrenman geçmişi</h2>
            <div className="filters">
              <div>
                <Search />
                <input
                  type="search"
                  aria-label="Egzersiz ara"
                  value={search}
                  placeholder="Egzersiz ara..."
                  onChange={(e) => {
                    query(e.target.value);
                    go(0);
                  }}
                />
              </div>
              <div>
                <SlidersHorizontal />
                <select
                  aria-label="Kas grubuna göre filtrele"
                  value={filter}
                  onChange={(e) => {
                    select(e.target.value);
                    go(0);
                  }}
                >
                  <option value="">Tüm kas grupları</option>
                  {groups.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
                <ChevronDown />
              </div>
            </div>
          </div>
          <div className="entry titles">
            {[
              "Egzersiz",
              "Kas grubu",
              "Set",
              "Tekrar",
              "Ağırlık",
              "Tarih",
              "İşlemler",
            ].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {filtered.slice(start, start + 6).map((x) => (
            <div className="entry record" key={x.id}>
              <b>{x.name}</b>
              <span className={"tag g" + groups.indexOf(x.group)}>
                {x.group}
              </span>
              <span>
                {x.sets}
                <em> set</em>
              </span>
              <span>
                {x.reps}
                <em> tekrar</em>
              </span>
              <span>{num(x.weight)} kg</span>
              <time dateTime={x.date}>{formatDate(x.date)}</time>
              <div className="actions">
                {[
                  ["edit", Pencil, "Düzenle"],
                  ["delete", Trash2, "Sil"],
                ].map(([mode, I, label]) => (
                  <button
                    key={mode}
                    title={label}
                    aria-label={x.name + " " + label}
                    onClick={() => open({ mode, item: x })}
                  >
                    <I size={16} />
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!filtered.length && (
            <p className="empty">
              {items.length
                ? "Aramana uygun egzersiz bulunamadı."
                : "İlk antrenmanını kaydetmek için “Egzersiz ekle”ye dokun."}
            </p>
          )}
          <div className="pager row">
            <span>
              {filtered.length
                ? start +
                  1 +
                  "–" +
                  Math.min(filtered.length, start + 6) +
                  " / " +
                  filtered.length +
                  " kayıt"
                : "0 kayıt"}
            </span>
            <div>
              <button
                aria-label="Önceki sayfa"
                disabled={!page}
                onClick={() => go(page - 1)}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                aria-label="Sonraki sayfa"
                disabled={start + 6 >= filtered.length}
                onClick={() => go(page + 1)}
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>
        <footer className="row">
          <span>
            <HardDrive size={15} />
            Kayıtlar bu tarayıcıda saklanır.
          </span>
          {items.some((x) => x.demo) && (
            <button onClick={() => open({ mode: "clear" })}>
              Örnekleri temizle
            </button>
          )}
        </footer>
      </main>
      {modal && <Modal {...modal} close={() => open(null)} save={save} />}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
