"use client";

import { useState } from "react";
import { IconStar, IconStarFilled } from "@tabler/icons-react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
}

export function StarRating({ value, onChange, readonly = false }: StarRatingProps) {
  const [hover, setHover] = useState(0);
  const size = readonly ? 16 : 20;
  const display = hover || value;

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => !readonly && onChange?.(star === value ? 0 : star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          disabled={readonly}
          className={readonly ? "cursor-default" : "cursor-pointer hover:scale-110 transition-transform"}
          aria-label={`${star} estrela${star > 1 ? "s" : ""}`}
        >
          {star <= display ? (
            <IconStarFilled size={size} className="text-yellow-400" />
          ) : (
            <IconStar size={size} className="text-stone-300 dark:text-stone-600" />
          )}
        </button>
      ))}
    </div>
  );
}
