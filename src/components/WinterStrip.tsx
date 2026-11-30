import "./WinterWonderland.css";

export default function WinterStrip() {
  const go = () => document.getElementById("home-winter")?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <button type="button" onClick={go} className="winter-strip" aria-label="Winter Wonderland – see below">
      <span className="winter-strip-arrow" aria-hidden="true">👇</span>
      <span className="winter-strip-text">
        <span className="winter-strip-title">🎄 WINTER WONDERLAND 🎄</span>
        <span className="winter-strip-sub">✨ IS HERE! SEE BELOW ✨</span>
      </span>
      <span className="winter-strip-arrow" aria-hidden="true" style={{ animationDelay: "-.4s" }}>👇</span>
    </button>
  );
}
