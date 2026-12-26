import { normalize, range, remember } from '../components/filters.ts';
import {
   appointmentOrder,
   dateValue,
   readChanges,
   saveChange,
   type PreviewChange,
} from '../components/appointmentPreview.ts';

const body = document.querySelector<HTMLTableSectionElement>('#appointments-tbody')!;
const template = document.querySelector<HTMLTemplateElement>('#preview-appointment')!;
const feedback = document.querySelector<HTMLElement>('#appointment-feedback')!;
const tabs = document.querySelectorAll<HTMLButtonElement>('.appointment-tab-btn');
const search = document.querySelector<HTMLInputElement>('#appointments-search-input')!;
const clear = document.querySelector<HTMLButtonElement>('#clear-filters')!;
const exportButton = document.querySelector<HTMLButtonElement>('.btn-appointments-export')!;
const details = document.querySelector<HTMLDialogElement>('#appointment-details-dialog')!;
const reschedule = document.querySelector<HTMLDialogElement>('#appointment-reschedule-dialog')!;
const cancel = document.querySelector<HTMLDialogElement>('#appointment-cancel-dialog')!;
const dateInput = document.querySelector<HTMLInputElement>('#appointment-reschedule-date')!;
let selected: HTMLTableRowElement | null = null;
let activeTab = 'all';

function displayChange(row: HTMLTableRowElement, change: PreviewChange): void {
   const data = row.dataset;
   if (change.booking) {
      const { vehicle, plate, notes } = change.booking;
      Object.assign(data, {
         vehicle,
         plate,
         notes,
         service: notes,
         search: [vehicle, plate, notes].join(' ').toLowerCase(),
      });
      row.querySelector('.service-type-label')!.textContent = notes;
      row.querySelector('.vehicle-model-label')!.textContent = vehicle;
      row.querySelector('.license-plate-badge-soft')!.textContent = plate;
   }
   data.day = change.day;
   data.date = new Date(change.day + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
   });
   data.time = change.time === 'Pending' ? 'Awaiting time confirmation' : change.time;
   row.querySelector('.appointment-date')!.textContent = data.date;
   row.querySelector('.appointment-time')!.textContent = data.time;
   if (change.cancelled) {
      data.status = 'Cancelled';
      data.tabCategory = 'cancelled';
      const badge = row.querySelector('.appointment-status-badge')!;
      badge.className = 'appointment-status-badge status-badge-cancelled';
      badge.lastElementChild!.textContent = data.status;
      row.querySelectorAll('[data-appointment-action]:not([data-appointment-action="details"])').forEach(
         (el) => el.remove(),
      );
   }
}

for (const [id, change] of Object.entries(readChanges())) {
   if (!change?.day || !change.time) continue;
   let row = Array.from(body.rows).find((el) => el.dataset.id === id);
   if (change.booking && !row) {
      row = template.content.querySelector('tr')!.cloneNode(true) as HTMLTableRowElement;
      row.dataset.id = id;
      body.prepend(row);
   }
   if (row) displayChange(row, change);
}
const rows = Array.from(body.querySelectorAll<HTMLTableRowElement>('.appointment-row'));

const filters = document.querySelector<HTMLFormElement>('#appointment-range')!;
const plate = filters.querySelector('select')!;
for (const value of new Set(rows.map((row) => row.dataset.plate!))) plate.add(new Option(value, value));
const params = new URLSearchParams(location.search);
search.value = params.get('q') ?? '';
for (const field of filters.querySelectorAll<HTMLInputElement | HTMLSelectElement>('select,input'))
   field.value = params.get(field.name) ?? '';
filters.oninput = applyFilters;
filters.onsubmit = (e) => e.preventDefault();

function applyFilters(): void {
   const matches = range(filters);
   const state = new URLSearchParams();
   for (const [key, value] of new FormData(filters)) if (value) state.set(key, String(value));
   if (search.value) state.set('q', search.value);
   if (activeTab !== 'all') state.set('tab', activeTab);
   remember(state);
   const book = document.querySelector<HTMLAnchorElement>('#btn-book-appointment')!;
   book.search = location.search;
   const query = search.value.trim().toLowerCase();
   let visible = 0;
   for (const row of rows) {
      const data = row.dataset;
      const text = [data.search, data.date, data.time, data.status].join(' ').toLowerCase();
      row.hidden =
         (activeTab !== 'all' && data.tabCategory !== activeTab) ||
         !normalize(text).includes(normalize(query)) ||
         !matches(data.day!) ||
         (!!plate.value && plate.value !== data.plate);
      if (!row.hidden) visible++;
   }
   document.querySelector('.footer-count-text')!.textContent =
      visible + (visible === 1 ? ' appointment' : ' appointments');
   document.getElementById('appointments-empty')!.hidden = visible > 0;
   clear.hidden = !state.size;
   document.querySelector('#appointments-empty p')!.textContent = rows.length
      ? 'No appointments match these filters.'
      : 'No appointments yet. Book an appointment to get started.';
   exportButton.disabled = visible === 0;
}

function refreshCounts(): void {
   rows.sort((a, b) => {
      const upcoming = (el: HTMLTableRowElement) => ['upcoming', 'pending'].includes(el.dataset.tabCategory ?? '');
      if (upcoming(a) !== upcoming(b)) return upcoming(a) ? -1 : 1;
      const when = (el: HTMLTableRowElement) => appointmentOrder(el.dataset.day!, el.dataset.time!);
      return (when(a) - when(b)) * (upcoming(a) ? 1 : -1);
   });
   const focused = document.activeElement;
   for (const row of rows) body.append(row);
   if (focused instanceof HTMLElement && body.contains(focused)) focused.focus({ preventScroll: true });
   const summary = document.querySelector<HTMLElement>('.next-appointment')!;
   const today = dateValue(new Date());
   const next = rows.find(row => ['upcoming', 'pending'].includes(row.dataset.tabCategory ?? '') && row.dataset.day! >= today);
   summary.hidden = !next;
   if (next) {
      const data = next.dataset;
      const date = new Date(data.day + 'T00:00:00');
      summary.querySelector('[data-month]')!.textContent = date.toLocaleDateString('en-GB', {month:'short'});
      summary.querySelector('[data-number]')!.textContent = String(date.getDate());
      summary.querySelector('[data-car]')!.textContent = [data.vehicle, data.plate].join(' · ');
      summary.querySelector('[data-visit]')!.textContent = data.service ?? '';
      summary.querySelector('[data-when]')!.textContent = [data.date, data.time].join(' · ');
      const state = summary.querySelector<HTMLElement>('[data-state]')!;
      state.textContent = data.status ?? '';
      state.dataset.state = data.status;
      summary.querySelector<HTMLButtonElement>('[data-next-details]')!.onclick = () => {
         next.querySelector<HTMLButtonElement>('[data-appointment-action="details"]')!.click();
      };
   }
   for (const tab of tabs) {
      const count =
         tab.dataset.tab === 'all'
            ? rows.length
            : rows.filter((row) => row.dataset.tabCategory === tab.dataset.tab).length;
      tab.querySelector('.tab-count')!.textContent = '(' + count + ')';
   }
   applyFilters();
}

function selectTab(value: string): void {
   activeTab = value;
   for (const tab of tabs) {
      const active = tab.dataset.tab === value;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
   }
   applyFilters();
}

tabs.forEach((tab) => tab.addEventListener('click', () => selectTab(tab.dataset.tab ?? 'all')));
search.addEventListener('input', applyFilters);
clear.addEventListener('click', () => {
   search.value = '';
   filters.reset();
   selectTab('all');
   search.focus();
});

function csvCell(value = ''): string {
   const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
   return '"' + safe.replaceAll('"', '""') + '"';
}

exportButton.addEventListener('click', () => {
   const lines = ['Date,Time,Vehicle,License Plate,Service,Status'];
   for (const { hidden, dataset: data } of rows) {
      if (!hidden)
         lines.push(
            [data.date, data.time, data.vehicle, data.plate, data.service, data.status]
               .map(csvCell)
               .join(','),
         );
   }
   const link = document.createElement('a');
   link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
   link.download = 'appointments.csv';
   link.click();
   setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

// Native popovers escape the scrolling table and support Escape and outside clicks.
for (const row of rows) {
   const trigger = row.querySelector<HTMLButtonElement>('.appointment-action-trigger')!;
   const menu = row.querySelector<HTMLElement>('.appointment-action-menu')!;
   trigger.popoverTargetElement = menu;
   trigger.setAttribute('aria-label', 'Appointment actions for ' + row.dataset.plate);
   menu.addEventListener('toggle', () => {
      const open = menu.matches(':popover-open');
      trigger.setAttribute('aria-expanded', String(open));
      if (!open) return;
      positionMenu();
   });
}

function positionMenu(): void {
   const menu = body.querySelector<HTMLElement>(':popover-open');
   const trigger = menu?.parentElement?.querySelector('.appointment-action-trigger');
   if (!menu || !trigger) return;
   const rect = trigger.getBoundingClientRect();
   if (rect.bottom < 0 || rect.top > innerHeight) {
      menu.hidePopover();
      return;
   }
   menu.style.left = Math.max(8, rect.right - menu.offsetWidth) + 'px';
   menu.style.top =
      (rect.bottom + menu.offsetHeight + 12 < innerHeight
         ? rect.bottom + 6
         : Math.max(8, rect.top - menu.offsetHeight - 6)) + 'px';
}
window.addEventListener('resize', positionMenu);
document.addEventListener('scroll', positionMenu, true);

body.addEventListener('click', (event) => {
   if (!(event.target instanceof Element)) return;
   const button = event.target.closest<HTMLButtonElement>('[data-appointment-action]');
   const row = button?.closest('tr');
   if (!button || !row) return;
   selected = row;
   const openMenu = button.closest<HTMLElement>(':popover-open');
   if (openMenu) {
      openMenu.hidePopover();
      row.querySelector<HTMLButtonElement>('.appointment-action-trigger')?.focus({ preventScroll: true });
   }
   const data = row.dataset;
   switch (button.dataset.appointmentAction) {
      case 'details':
         for (const field of ['date', 'time', 'vehicle', 'plate', 'service', 'status', 'notes']) {
            document.getElementById('appointment-detail-' + field)!.textContent = data[field] ?? '';
         }
         document.getElementById('appointment-detail-reference')!.textContent = (data.id ?? '').slice(0, 8).toUpperCase();
         details.showModal();
         break;
      case 'reschedule':
         dateInput.min = dateValue(new Date());
         dateInput.value = data.day ?? '';
         document.getElementById('reschedule-error')!.textContent = '';
         reschedule.showModal();
         break;
      case 'cancel':
         document.getElementById('appointment-cancel-summary')!.textContent =
            [data.vehicle, data.date, data.time].join(' · ') + ' will be cancelled in this tab.';
         cancel.showModal();
   }
});

for (const dialog of [details, reschedule, cancel]) {
   dialog.addEventListener('click', (event) => {
      if (
         event.target === dialog ||
         (event.target instanceof Element && event.target.closest('[data-dialog-close]'))
      )
         dialog.close();
   });
}

function updateSelected(cancelled: boolean): void {
   if (!selected) return;
   const id = selected.dataset.id!;
   const change = {
      ...readChanges()[id],
      day: cancelled ? selected.dataset.day! : dateInput.value,
      time: cancelled || selected.dataset.day === dateInput.value ? selected.dataset.time! : 'Pending',
      cancelled,
   };
   if (!saveChange(id, change)) {
      feedback.textContent = 'Could not save this change. Enable session storage and try again.';
      feedback.scrollIntoView({ block: 'nearest' });
      return;
   }
   displayChange(selected, change);
   refreshCounts();
   feedback.textContent =
      (cancelled ? 'Appointment cancelled.' : 'Appointment rescheduled.') +
      ' Changes are saved in this tab only.';
   if (selected.hidden) search.focus();
}

document.querySelector('#appointment-reschedule-form')!.addEventListener('submit', (event) => {
   event.preventDefault();
   if (dateInput.value < dateValue(new Date())) {
      document.getElementById('reschedule-error')!.textContent =
         'Choose today or a future date.';
      dateInput.focus();
      return;
   }
   reschedule.close();
   updateSelected(false);
});
document.querySelector('#appointment-confirm-cancel')!.addEventListener('click', () => {
   cancel.close();
   updateSelected(true);
});

selectTab(Array.from(tabs).find((tab) => tab.dataset.tab === params.get('tab'))?.dataset.tab ?? 'all');
refreshCounts();

const added = rows.find((row) => row.dataset.id === params.get('new'));
if (added) {
   feedback.textContent = 'Booking ' + added.dataset.id!.slice(0, 8).toUpperCase() + ' · ' + added.dataset.status;
   added.classList.add('just-booked');
   added.scrollIntoView({ block: 'nearest' });
}
