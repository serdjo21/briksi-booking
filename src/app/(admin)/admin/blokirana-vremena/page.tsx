import { getBlockedSlots } from "@/data/admin/blocks";
import { BlockedSlotsClient } from "./BlockedSlotsClient";

export const dynamic = "force-dynamic";

export default async function BlokiranaVremenaPage() {
  const blocks = await getBlockedSlots();
  
  return <BlockedSlotsClient initialBlocks={blocks} />;
}