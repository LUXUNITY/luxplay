import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { openingHoursSpecification } from "./openingHours";

describe("venue opening hours", () => {
  it("opens every day at 10am and closes at 6pm", () => {
    expect(openingHoursSpecification).toEqual([{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "18:00",
    }]);
  });

  it("keeps the static search listing hours aligned with the shared hours", () => {
    const html = readFileSync("index.html", "utf8");
    const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    if (!json) throw new Error("Missing business search information");
    const business = JSON.parse(json)["@graph"].find((entry: { "@id": string }) => entry["@id"] === "https://luxplay.uk/#business");
    expect(business.openingHoursSpecification).toEqual(openingHoursSpecification);
  });
});
