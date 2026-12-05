import type { ReactNode } from "react";

type EmptyStateProps = {
  children: ReactNode;
};

export default function EmptyState({ children }: EmptyStateProps) {
  return <div className="empty-state">{children}</div>;
}
