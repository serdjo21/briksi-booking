import type { BookingStatus } from "@/generated/prisma/client";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/admin/bookings-utils";

export function StatusBadge({ status }: { status: BookingStatus }) {
  const colors = STATUS_COLORS[status];
  
  return (
    <span 
      className={`
        inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border
        ${colors.bg} ${colors.text} ${colors.border}
      `}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}