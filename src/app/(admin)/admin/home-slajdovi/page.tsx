import { getAllHomeSlides } from "@/data/admin/home-slides";
import { HomeSlidesListClient } from "./HomeSlidesListClient";

export const dynamic = "force-dynamic";

export default async function HomeSlajdoviPage() {
  const slides = await getAllHomeSlides();
  
  return <HomeSlidesListClient initialSlides={slides} />;
}