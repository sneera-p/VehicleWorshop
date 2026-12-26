/**
 * Customer Vehicles Page TypeScript
 */

import { normalize, remember } from '../components/filters.ts';
import { removeVehicle, removedVehicles } from '../components/vehiclePreview.ts';

const vehiclesGrid = document.querySelector<HTMLElement>('.vehicles-grid');
const finder = document.querySelector<HTMLFormElement>('#vehicle-search');
if (finder && vehiclesGrid) {
   const query = finder.querySelector('input')!;
   const clear = finder.querySelector<HTMLButtonElement>('[type=button]')!;
   const reset = finder.querySelector<HTMLButtonElement>('[type=reset]')!;
   const state = finder.querySelector('select')!;
   const status = finder.querySelector<HTMLElement>('[role=status]')!;
   const empty = document.querySelector<HTMLElement>('#vehicles-empty')!;
   const dialog = document.querySelector<HTMLDialogElement>('#remove-vehicle-dialog')!;
   const error = dialog.querySelector<HTMLElement>('[role=alert]')!;
   const removed = removedVehicles();
   const params = new URLSearchParams(location.search);
   query.value = params.get('plate') ?? '';
   state.value = params.get('status') ?? '';
   if (state.selectedIndex < 0) state.selectedIndex = 0;

   const totalLabel = document.querySelector<HTMLElement>('[data-vehicle-count]')!;
   totalLabel.setAttribute('aria-live', 'polite');
   const filter = () => {
      const terms = query.value.trim().split(/\s+/).map(normalize).filter(Boolean);
      const cards = vehiclesGrid.querySelectorAll<HTMLElement>('.vehicle-card');
      const active = terms.length > 0 || !!state.value;
      let count = 0;
      for (const card of cards) {
         const model = normalize(card.querySelector('.vehicle-card-title')?.textContent ?? '');
         const plate = normalize(card.querySelector('.license-plate-badge')?.textContent ?? '');
         const current = card.dataset.inService === 'true' ? 'in-service' : 'available';
         const matches = terms.every(term => model.includes(term) || plate.includes(term));
         card.hidden = !matches || (!!state.value && state.value !== current);
         if (!card.hidden) count++;
      }
      clear.hidden = !query.value;
      reset.hidden = !active;
      const total = cards.length === 1 ? '1 vehicle' : cards.length + ' vehicles';
      totalLabel.textContent = active ? count + ' of ' + total : total;
      status.textContent = active && !count ? 'No matching vehicles. Try another model, plate or status.' : '';
      const filters = new URLSearchParams(location.search);
      if (query.value.trim()) filters.set('plate', query.value);
      else filters.delete('plate');
      if (state.value) filters.set('status', state.value);
      else filters.delete('status');
      remember(filters);
   };

   const updateList = () => {
      const total = vehiclesGrid.childElementCount;
      empty.hidden = total > 0;
      finder.hidden = vehiclesGrid.hidden = !total;
      if (!total) query.value = state.value = '';
      filter();
   };

   for (const card of vehiclesGrid.querySelectorAll<HTMLElement>('.vehicle-card')) {
      const id = card.dataset.vehicleId!;
      if (Object.hasOwn(removed, id)) {
         document.getElementById('vehicle-' + id)?.remove();
         card.remove();
         continue;
      }
      card.querySelector<HTMLButtonElement>('[data-remove-vehicle]')!.onclick = () => {
         dialog.querySelector('#remove-vehicle-title span')!.textContent =
            card.querySelector('.license-plate-badge')!.textContent;
         error.textContent = '';
         dialog.querySelector<HTMLButtonElement>('.primary')!.onclick = () => {
            if (!removeVehicle(id, card.dataset.inService === 'true')) {
               error.textContent = 'Could not save this change. Allow browser storage and try again.';
               return;
            }
            dialog.close();
            document.getElementById('vehicle-' + id)?.remove();
            card.remove();
            updateList();
            (finder.hidden ? empty : query).focus();
         };
         dialog.showModal();
      };
   }

   const menus = vehiclesGrid.querySelectorAll<HTMLDetailsElement>('.vehicle-actions');
   document.addEventListener('click', event => {
      for (const menu of menus) {
         if (event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
      }
   });
   vehiclesGrid.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      for (const menu of menus) {
         if (!menu.open) continue;
         menu.open = false;
         menu.querySelector('summary')?.focus();
      }
   });
   if (location.hash.startsWith('#vehicle-') && !document.getElementById(location.hash.slice(1))) {
      location.hash = 'content';
   }
   updateList();
   state.onchange = filter;
   clear.onclick = () => {
      query.value = '';
      filter();
      query.focus();
   };
   query.oninput = filter;
   finder.onsubmit = (event) => event.preventDefault();
   finder.onreset = (event) => {
      event.preventDefault();
      state.value = '';
      query.value = '';
      filter();
      query.focus();
   };

   for (const img of vehiclesGrid.querySelectorAll<HTMLImageElement>('img')) {
      const fallback = () => {
         img.hidden = true;
         img.nextElementSibling?.removeAttribute('hidden');
      };
      img.onerror = fallback;
      if (img.complete && !img.naturalWidth) fallback();
   }
}
