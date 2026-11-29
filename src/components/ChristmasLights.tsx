export default function ChristmasLights() {
  return (
    <div className="christmas-light-string" aria-hidden="true">
      {Array.from({ length: 28 }, (_, index) => (
        <span className="christmas-light-drop" key={index}><i /></span>
      ))}
    </div>
  );
}