/** Re-keyed on every value so the pop animation restarts each second. */
export function Countdown({ value }: { value: number }) {
  return (
    <div className="countdown" aria-live="assertive">
      <span key={value} className="countdown__num">{value}</span>
    </div>
  );
}
