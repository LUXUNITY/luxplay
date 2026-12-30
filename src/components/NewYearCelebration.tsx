/** Removable public decoration, kept below the memorial and away from bookings. */
export default function NewYearCelebration() {
  return (
    <aside className="new-year-celebration" aria-label="New Year at LuxPlay">
      <div className="new-year-confetti" aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 3) % 100}%`, animationDelay: `${-(i % 8)}s`, animationDuration: `${7 + i % 4}s` }} />)}
      </div>
      <div className="new-year-fireworks" aria-hidden="true">
        {[0, 1, 2, 3].map(n => <svg key={n} className={`new-year-firework new-year-firework-${n}`} viewBox="0 0 120 120">
          {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30} 60 60)`}><path d="M60 34V13" /><circle cx="60" cy="5" r="2" /><path d="M60 44V40" /></g>)}
          <circle cx="60" cy="60" r="3" />
        </svg>)}
      </div>
      <div className="new-year-message">
        <p className="new-year-kicker"><span aria-hidden="true">🎊</span> LET THE GOOD TIMES PLAY! <span aria-hidden="true">🎊</span></p>
        <p className="new-year-title">HAPPY<br /><span>NEW YEAR!</span></p>
        <p className="new-year-year" aria-label="2027"><b aria-hidden="true">2</b><b aria-hidden="true">0</b><b aria-hidden="true">2</b><b aria-hidden="true">7</b></p>
        <div className="new-year-party-row" aria-hidden="true">🎉 🥳 🎈</div>
        <p className="new-year-wish">Here’s to a year full of little happy moments! <span aria-hidden="true">🎉</span></p>
      </div>
    </aside>
  );
}