export const VENUE_OPENING_HOURS = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
    opens: "09:30",
    closes: "19:30",
    label: "Sunday–Thursday",
    display: "9:30am–7:30pm",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Friday", "Saturday"],
    opens: "09:30",
    closes: "21:00",
    label: "Friday–Saturday",
    display: "9:30am–9pm",
  },
];

export const openingHoursSpecification = VENUE_OPENING_HOURS.map(
  ({ label, display, ...specification }) => specification,
);
