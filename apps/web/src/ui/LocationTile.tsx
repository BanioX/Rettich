import type { StorageLocation } from '@fridgeai/core';
import { Archive, Package, Refrigerator, Snowflake, type LucideIcon } from 'lucide-react';

export const locationStyle: Record<StorageLocation, { icon: LucideIcon; classes: string }> = {
  fridge: { icon: Refrigerator, classes: 'bg-brand-50 text-brand-700' },
  freezer: { icon: Snowflake, classes: 'bg-surface-muted text-ink-muted' },
  pantry: { icon: Package, classes: 'bg-surface-muted text-ink-muted' },
  reserve: { icon: Archive, classes: 'bg-surface-muted text-ink-muted' },
};

interface LocationTileProps {
  location: StorageLocation;
  label: string;
  countLabel: string;
}

export function LocationTile({ location, label, countLabel }: LocationTileProps) {
  const { icon: Icon, classes } = locationStyle[location];
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card">
      <span className={`flex size-10 items-center justify-center rounded-xl ${classes}`}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-sm text-ink-muted">{countLabel}</p>
      </div>
    </div>
  );
}
