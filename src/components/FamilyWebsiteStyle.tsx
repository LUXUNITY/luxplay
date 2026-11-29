import type { ReactNode } from "react";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import ChristmasLights from "@/components/ChristmasLights";

const familyPages = new Set([
  "/", "/memberships", "/softplay", "/arcade-credits", "/christmas",
  "/about", "/parties", "/soft-play-bournemouth", "/arcade-bournemouth",
  "/things-to-do-in-bournemouth-with-kids", "/things-to-do-in-bournemouth",
  "/arcade-hire",
]);

export default function FamilyWebsiteStyle({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (document.getElementById("family-website-fonts")) return;
    const link = document.createElement("link");
    link.id = "family-website-fonts";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Lilita+One&family=Chewy&family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;500;600;700;800;900&display=swap";
    document.head.appendChild(link);
  }, []);
  const family = familyPages.has(pathname);
  return (
    <div className={family ? "family-website" : undefined}>
      {family && (
        <div className="xmas-scene" aria-hidden="true">
          {Array.from({ length: 60 }, (_, i) => <span key={i} className="xmas-flake" style={{ left: `${(i * 37 + 3) % 100}%`, width: `${3 + (i % 4) * 2}px`, height: `${3 + (i % 4) * 2}px`, animationDuration: `${9 + (i % 6) * 2}s`, animationDelay: `${-((i * 7) % 18)}s` }} />)}
        </div>
      )}
      {family && pathname !== "/" && <ChristmasLights />}
      {children}
    </div>
  );
}