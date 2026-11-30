// Winter Wonderland event catalog — mirrored in supabase/functions/create-winter-checkout.
export const winterWonderlandDeal = {
  year: 2026,
  dates: ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"],
  startsAt: "16:00",
  endsAt: "20:00",
  childPricePence: 2999,
  freeAdultsPerChild: 2,
  welcomeGiftsPerChild: 1,
  arcadePolicy: "selected-games-excluding-prize-and-ticket-machines",
  memberFoodDrinkDiscounts: "usual-discounts",
  capacityPerNight: 75,
  ticketSalesEnabled: true,
} as const;

export function winterTicketPrice() {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" })
    .format(winterWonderlandDeal.childPricePence / 100);
}

export function winterDatesLabel() {
  const first = winterWonderlandDeal.dates[0];
  const last = winterWonderlandDeal.dates[winterWonderlandDeal.dates.length - 1];
  const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `${Number(first.slice(-2))}–${dateFormat.format(new Date(`${last}T12:00:00Z`))}`;
}

export function winterTimesLabel() {
  const display = (time: string) => {
    const hour = Number(time.split(":")[0]);
    return `${hour % 12 || 12}${hour >= 12 ? "pm" : "am"}`;
  };
  return `${display(winterWonderlandDeal.startsAt)}–${display(winterWonderlandDeal.endsAt)}`;
}

export const WINTER_SESSION = "WINTER";
export const WINTER_MAX_PER_BOOKING = 8;

export function winterSpacesLeft(booked: number) {
  return Math.max(0, winterWonderlandDeal.capacityPerNight - booked);
}
