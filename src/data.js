export const groups = [
  "Göğüs",
  "Sırt",
  "Bacak",
  "Omuz",
  "Ön kol",
  "Arka kol",
  "Karın",
  "Diğer",
];
export function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((x) => String(x).padStart(2, "0"))
    .join("-");
}
export const formatDate = (d, full = false) =>
  new Date(d + "T12:00").toLocaleDateString("tr-TR", {
    day: "numeric",
    month: full ? "long" : "short",
    year: "numeric",
    ...(full && { weekday: "long" }),
  });
export const num = (n) =>
  n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
export const volume = (x) => x.sets * x.reps * x.weight;
export const key = "fittrack.v1";
export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) return saved;
  } catch {
    throw Error("Tarayıcı kayıtlarına erişilemedi.");
  }
  return [
    ["Bench Press", 0, 4, 10, 80, 0],
    ["Barbell Squat", 2, 4, 8, 100, 0],
    ["Lat Pulldown", 1, 3, 12, 55, 0],
    ["Shoulder Press", 3, 3, 10, 25, 1],
    ["Biceps Curl", 4, 3, 12, 15, 2],
    ["Deadlift", 1, 4, 6, 110, 2],
    ["Triceps Pushdown", 5, 3, 12, 30, 2],
    ["Leg Press", 2, 4, 10, 130, 4],
    ["Cable Fly", 0, 3, 12, 20, 4],
    ["Lateral Raise", 3, 3, 12, 10, 5],
    ["Goblet Squat", 2, 3, 10, 28, 6],
    ["Seated Row", 1, 4, 10, 50, 6],
  ].map(([name, g, sets, reps, weight, offset], i) => ({
    id: i,
    name,
    group: groups[g],
    sets,
    reps,
    weight,
    date: day(offset),
    demo: true,
  }));
}
