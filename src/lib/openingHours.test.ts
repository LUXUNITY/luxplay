import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { openingHoursSpecification } from "./openingHours";

describe("venue opening hours", () => {
  it("opens Sunday to Thursday at 09:30 and closes at 19:30", () => {
    expect(openingHoursSpecification[0]).toEqual({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "09:30",
      closes: "19:30",
    });
  });

  it("opens Friday and Saturday at 09:30 and closes at 21:00", () => {
    expect(openingHoursSpecification[1]).toEqual({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Friday", "Saturday"],
      opens: "09:30",
      closes: "21:00",
    });
  });

  it("keeps the static search listing hours aligned with the shared hours", () => {
    const html = readFileSync("index.html", "utf8");
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    if (!json) throw new Error("Missing business search information");
    const business = JSON.parse(json)["@graph"].find((entry: { "@id": string }) => entry["@id"] === "https://luxplay.uk/#business");
    expect(business.openingHoursSpecification).toEqual(openingHoursSpecification);
  });
});
