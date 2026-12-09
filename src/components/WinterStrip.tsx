import "./WinterWonderland.css";

export default function WinterStrip() {
  const go = () => document.getElementById("home-winter")?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <button type="button" onClick={go} className="winter-strip" aria-label="Winter Wonderland – see below">
      <span className="winter-strip-arrow" aria-hidden="true">👇</span>
      <span className="winter-strip-text">
        <span className="winter-strip-kicker">🎅 IT'S HERE! 🎅</span>
        <span className="winter-strip-title" aria-hidden="true">{"WINTER WONDERLAND".split("").map((l, i) => <span key={i}>{l === " " ? "\u00a0" : l}</span>)}</span>
        <span className="winter-strip-sub">🎟️ 19–23 DEC · ONLY 75 A DAY · TAP HERE!</span>
      </span>
      <span className="winter-strip-arrow" aria-hidden="true" style={{ animationDelay: "-.4s" }}>👇</span>
    </button>
  );
}
