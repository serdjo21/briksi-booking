import { getAllReviews } from "@/data/admin/reviews";
import { ReviewsListClient } from "./ReviewsListClient";

export const dynamic = "force-dynamic";

export default async function RecenzijePage() {
  const reviews = await getAllReviews();
  
  return <ReviewsListClient initialReviews={reviews} />;
}