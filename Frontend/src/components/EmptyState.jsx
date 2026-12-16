import { Compass } from "lucide-react";

export default function EmptyState({
  icon: Icon = Compass,
  title = "Nothing found",
  description = "Try adjusting your filters or search query.",
  action,
}) {
  return (
    <div className="empty-state glass-card">
      <div className="empty-state-icon" aria-hidden="true">
        <Icon size={26} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
