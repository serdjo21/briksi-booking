import { Star } from "lucide-react";

type Props = {
  rating: number;
  size?: number;
};

export function StarRating({ rating, size = 14 }: Props) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={star <= rating ? "fill-amber-400 text-amber-400" : "text-neutral-300"}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}