export default function GuideMark({ compact = false }) {
  return (
    <span className={`guide-mark ${compact ? "is-compact" : ""}`} aria-hidden="true">
      <span className="guide-hair" />
      <span className="guide-face">
        <span className="guide-eye eye-left" />
        <span className="guide-eye eye-right" />
        <span className="guide-smile" />
      </span>
      <span className="guide-body" />
      <span className="guide-ribbon" />
    </span>
  );
}
