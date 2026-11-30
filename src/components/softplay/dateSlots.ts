// Shared date + time-slot helpers for Soft Play & Baby Soft Play

export const OPENING_DATE = "2026-06-13"; // Sat 13 Jun 2026 — soft play opens
export const NEW_SCHEDULE_FROM = "2026-06-13"; // single schedule from opening
export const BOOKING_WINDOW_DAYS = 14; // Max 2 weeks ahead
export const STEVE_FUNERAL_CLOSURE_DATE = "2026-11-24";
export const isVenueClosed = (dateISO: string) => dateISO === STEVE_FUNERAL_CLOSURE_DATE;

// Daily 2-hour sessions, 10AM – 8PM
const STANDARD_SLOTS = [
  { time: "10:00", label: "10AM–12PM" },
  { time: "12:00", label: "12–2PM" },
  { time: "14:00", label: "2–4PM" },
  { time: "16:00", label: "4–6PM" },
  { time: "18:00", label: "6–8PM" },
];

// No repeating closures: one-off private parties belong in the dated maps below.
const FORCED_FULL_TODAY_SLOTS: string[] = [];

const getUKTDateISO = () => {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
};

export const getSessionClosureLabel = (dateISO: string, time: string) =>
  dateISO === "2026-11-25" && ["16:00", "18:00"].includes(time)
    ? "Closed this evening to support Steve’s family following his funeral."
    : isWinterWonderlandEvening(dateISO, time)
    ? "🎄 WINTER WONDERLAND"
    : null;

const WINTER_WONDERLAND_DATES = ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"];
export const isWinterWonderlandEvening = (dateISO: string, time: string) =>
  WINTER_WONDERLAND_DATES.includes(dateISO) && ["14:00", "16:00", "18:00"].includes(time);

export const getSlotsForDate = (_dateISO: string) => STANDARD_SLOTS;

export const isSlotForcedFull = (dateISO: string, time: string) =>
  dateISO === getUKTDateISO() && FORCED_FULL_TODAY_SLOTS.includes(time);

// Private-party closures — big soft play only (incl. deal bundles that share capacity)
const SOFT_PLAY_BLOCKED_SLOTS: Record<string, string[]> = {
  "2026-11-25": ["16:00", "18:00"], // One-off evening session closure
  "2026-12-19": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-20": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-21": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-22": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-23": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-08-15": ["14:00"], // private party
  "2026-09-01": ["14:00"], // private party
  "2026-09-05": ["10:00"], // private party
  "2026-10-10": ["12:00"], // private party — whole session
  "2026-10-28": ["12:00"], // private party — whole session
  "2026-10-30": ["14:00", "16:00", "18:00"], // Halloween Spooktacular — event only
  "2026-10-31": ["14:00", "16:00", "18:00"], // Halloween Spooktacular — event only
};

// Part-booked private parties: spots held back from public availability
export const HELD_SPOTS: Record<string, Record<string, number>> = {
  "2026-10-03": { "12:00": 15, "14:00": 15 },
  "2026-10-11": { "12:00": 10 },
  "2026-10-31": { "12:00": 10 },
};

export const getHeldSpots = (dateISO: string, time: string) =>
  HELD_SPOTS[dateISO]?.[time] ?? 0;

export const isSoftPlaySlotBlocked = (dateISO: string, time: string) =>
  isVenueClosed(dateISO) || (SOFT_PLAY_BLOCKED_SLOTS[dateISO] ?? []).includes(time);

// Private-party closures — baby (under 3s) soft play
const BABY_BLOCKED_SLOTS: Record<string, string[]> = {
  "2026-11-25": ["16:00", "18:00"], // One-off evening session closure
  "2026-12-19": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-20": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-21": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-22": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-23": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-08-15": ["14:00"], // private party
  "2026-09-01": ["14:00"], // private party
  "2026-09-05": ["10:00"], // private party
  "2026-10-10": ["12:00"], // private party — whole session
  "2026-10-28": ["12:00"], // private party — whole session
  "2026-10-30": ["14:00", "16:00", "18:00"], // Halloween Spooktacular — event only
  "2026-10-31": ["14:00", "16:00", "18:00"], // Halloween Spooktacular — event only
};

export const isBabySlotBlocked = (dateISO: string, time: string) =>
  isVenueClosed(dateISO) || (BABY_BLOCKED_SLOTS[dateISO] ?? []).includes(time);




export const getSoftPlayFullPrice = (_dateISO: string) => 8;
export const getBabyFullPrice = (_dateISO: string) => 4;
export const getSoftPlayPrice = (_dateISO: string) => 8;
export const getBabyPrice = (_dateISO: string) => 4;
export const isOpeningWeekend = (_dateISO: string) => false;

const pad = (n: number) => String(n).padStart(2, "0");
const toISO = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Returns up to BOOKING_WINDOW_DAYS dates starting from max(today, OPENING_DATE)
export const getAvailableDates = (): { iso: string; date: Date }[] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const opening = new Date(OPENING_DATE + "T00:00:00");
  const start = today > opening ? today : opening;

  const dates: { iso: string; date: Date }[] = [];
  for (let i = 0; i < BOOKING_WINDOW_DAYS; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    dates.push({ iso: toISO(d), date: d });
  }
  return dates;
};

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export const formatDateTile = (d: Date) => ({
  weekday: WEEKDAYS[d.getDay()],
  day: d.getDate(),
  month: MONTHS[d.getMonth()],
});
