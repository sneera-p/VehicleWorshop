// Removed vehicle IDs and their service status for this preview tab.
export const removedVehiclesKey = 'vwork.preview.removedVehicles';

export function removedVehicles(): Record<string, boolean> {
   try {
      const data = JSON.parse(sessionStorage.getItem(removedVehiclesKey) ?? '{}');
      if (data && typeof data === 'object' && !Array.isArray(data)) return data;
   } catch {
      // Browsers may block storage.
   }
   return {};
}

export function removeVehicle(id: string, inService: boolean): boolean {
   try {
      sessionStorage.setItem(removedVehiclesKey, JSON.stringify({ ...removedVehicles(), [id]: inService }));
      return true;
   } catch {
      return false;
   }
}
