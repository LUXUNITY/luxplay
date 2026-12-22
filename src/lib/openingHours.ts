export const CHRISTMAS_CLOSED_DATES = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"];
export const CHRISTMAS_HOURS_NOTICE = "Closed 24–27 December for Christmas. Reopening 28 December, 10am–6pm.";

export const VENUE_OPENING_HOURS = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "10:00",
    closes: "18:00",
    label: "Every day",
    display: "10am–6pm",
  },
];

export const openingHoursSpecification = VENUE_OPENING_HOURS.map(
  ({ label, display, ...specification }) => specification,
);
