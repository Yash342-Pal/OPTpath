export function SkeletonCard({ count = 3 }) {
  return (
    <div className="card-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="glass-card skeleton-card" aria-hidden="true">
          <div className="skeleton-line short" />
          <div className="skeleton-line title" />
          <div className="skeleton-line" />
          <div className="skeleton-line medium" />
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = "Loading OPTpath..." }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="loader-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
