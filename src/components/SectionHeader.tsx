import type { ReactNode } from "react";

type SectionHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
};

export default function SectionHeader({
  title,
  description,
  icon,
  action,
}: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div className="section-heading">
        <h2>{title}</h2>
        {description ? <p className="muted">{description}</p> : null}
      </div>
      {icon ? <span className="card-icon">{icon}</span> : null}
      {action}
    </div>
  );
}
