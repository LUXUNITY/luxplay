/** Removable public decoration, kept below the memorial and away from bookings. */
export default function NewYearCelebration() {
  return (
    <aside className="new-year-celebration" aria-label="New Year at LuxPlay">
      <div className="new-year-confetti" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 3) % 100}%`, animationDelay: `${-(i % 8)}s`, animationDuration: `${7 + i % 4}s` }} />)}
      </div>
      <span className="new-year-burst new-year-burst-left" aria-hidden="true">✳</span>
      <div className="new-year-message">
        <p className="new-year-kicker">NEW YEAR. MORE PLAY!</p>
        <p className="new-year-year" aria-label="Hello, 2027!"><span>HELLO,</span> <b>2</b><b>0</b><b>2</b><b>7</b><span>!</span></p>
        <p className="new-year-wish">Here’s to a year full of little happy moments! <span aria-hidden="true">🎉</span></p>
      </div>
      <span className="new-year-burst new-year-burst-right" aria-hidden="true">✳</span>
    </aside>
  );
}