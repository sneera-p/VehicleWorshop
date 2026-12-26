// Replace this tab-local store with the workshop API at integration.
export interface PreviewChange {
   day: string;
   time: string;
   cancelled?: boolean;
   booking?: { vehicle: string; plate: string; notes: string };
}

export const storageKey = 'vwork.preview.appointments';

export function readChanges(): Record<string, PreviewChange> {
   try {
      return JSON.parse(sessionStorage.getItem(storageKey) ?? '{}') ?? {};
   } catch {
      return {};
   }
}

export function saveChange(id: string, change: PreviewChange): boolean {
   try {
      sessionStorage.setItem(storageKey, JSON.stringify({ ...readChanges(), [id]: change }));
      return true;
   } catch {
      return false;
   }
}

export function dateValue(date: Date): string {
   const month = String(date.getMonth() + 1).padStart(2, '0');
   const day = String(date.getDate()).padStart(2, '0');
   return `${date.getFullYear()}-${month}-${day}`;
}

// Place requests awaiting confirmation after timed appointments on the same day.
export function appointmentOrder(day: string, label: string): number {
   const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(label);
   const minutes = match
      ? ((Number(match[1]) % 12) + (match[3] === 'PM' ? 12 : 0)) * 60 + Number(match[2])
      : 1440;
   return Number(day.replaceAll('-', '')) * 1500 + minutes;
}
