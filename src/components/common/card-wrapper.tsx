import type { ReactNode } from "react";
import { StatsCard, StatsCardSkeleton } from "./cards";

export interface StatCardConfig {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  bottomText?: string;
  bottomTextType: "positive" | "negative" | "neutral";
}

interface CardWrapperProps {
  cards: StatCardConfig[];
  loading: boolean;
}

export const CardWrapper = ({ cards, loading }: CardWrapperProps) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(cards.length)].map((_, i) => (
          <StatsCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <StatsCard
          key={card.title}
          title={card.title}
          value={card.value}
          subtitle={card.subtitle ?? "—"}
          bottomTextType={card.bottomTextType}
          bottomText={card.bottomText}
          icon={card.icon}
        />
      ))}
    </div>
  );
};

export default CardWrapper;
