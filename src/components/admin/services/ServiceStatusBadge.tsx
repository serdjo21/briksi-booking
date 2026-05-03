type Props = {
  active: boolean;
};

export function ServiceStatusBadge({ active }: Props) {
  if (active) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs 
                       font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Aktivna
      </span>
    );
  }
  
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs 
                     font-medium bg-neutral-100 text-neutral-600 border border-neutral-200">
      <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
      Neaktivna
    </span>
  );
}