import { getAllServices, getServiceCategories } from "@/data/admin/services";
import { ServicesListClient } from "./ServicesListClient";

export const dynamic = "force-dynamic";

export default async function UslugePage() {
  const [services, categories] = await Promise.all([
    getAllServices(),
    getServiceCategories(),
  ]);
  
  return (
    <ServicesListClient 
      initialServices={services} 
      categories={categories}
    />
  );
}