import { getAllWorkingHours } from "@/data/admin/working-hours";
import { WorkingDayRow } from "@/components/admin/working-hours/WorkingDayRow";

export const dynamic = "force-dynamic";

export default async function RadnoVrijemePage() {
  const days = await getAllWorkingHours();
  
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900">Radno vreme</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Postavi radno vreme za svaki dan u sedmici. Promjene se automatski snimaju.
        </p>
      </div>
      
      <div className="space-y-3">
        {days.map(day => (
          <WorkingDayRow key={day.dayOfWeek} day={day} />
        ))}
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="text-xs text-blue-900">
          <div className="font-semibold mb-1">Napomena:</div>
          Za pauze (npr. ručak) ili odmor koristi <strong>Blokirana vremena</strong> umjesto skraćivanja radnog vremena.
        </div>
      </div>
    </div>
  );
}