import type { ReactNode } from "react";
import { InvoiceCard, InvoiceCardSkeleton } from "./cards";

export interface StatCardConfig {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
}

interface CardWrapperProps {
  cards: StatCardConfig[];
  loading: boolean;
}

// Shared stat-card grid — invoice and client tabs each build their own
// `cards` list and get the same responsive layout/skeleton for free.
export const CardWrapper = ({ cards, loading }: CardWrapperProps) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(cards.length)].map((_, i) => (
          <InvoiceCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <InvoiceCard
          key={card.title}
          title={card.title}
          value={card.value}
          subtitle={card.subtitle ?? "—"}
          bottomTextType="neutral"
          icon={card.icon}
        />
      ))}
    </div>
  );
};

export default CardWrapper;
