import React from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  reviewCount,
  size = 'sm',
}) => {
  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= rounded
                ? 'fill-[#FFC857] text-[#FFC857]'
                : 'fill-[#E5E7EB] text-[#E5E7EB]'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-[#273444]">{rating.toFixed(1)}</span>
      {reviewCount !== undefined && (
        <span className="text-xs text-[#64748B]">({reviewCount})</span>
      )}
    </div>
  );
};
