import { dateValue, saveChange } from '../components/appointmentPreview.ts';
import { removedVehicles } from '../components/vehiclePreview.ts';

const form = document.querySelector<HTMLFormElement>('#appointment-booking-form');
const calendarGrid = document.querySelector<HTMLDivElement>('.booking-calendar-grid');
const monthLabel = document.querySelector<HTMLDivElement>('.calendar-month-label');
const dateInput = document.querySelector<HTMLInputElement>('#appointment-date');
const selectedDateLabel = document.querySelector<HTMLParagraphElement>('#booking-selected-date');
const previousButton = document.querySelector<HTMLButtonElement>('[data-calendar-prev]');
const nextButton = document.querySelector<HTMLButtonElement>('[data-calendar-next]');
const feedback = document.querySelector<HTMLParagraphElement>('#booking-feedback');

const vehicle = document.querySelector<HTMLSelectElement>('#booking-vehicle');
const description = document.querySelector<HTMLTextAreaElement>('#booking-description');
const counter = document.querySelector<HTMLOutputElement>('#booking-count');
if (form && vehicle && description && counter && calendarGrid && monthLabel && dateInput &&
    selectedDateLabel && previousButton && nextButton && feedback) {
   const removed = removedVehicles();
   for (const option of Array.from(vehicle.options)) {
      if (Object.hasOwn(removed, option.value)) option.remove();
   }
   if (vehicle.options.length === 1) {
      form.hidden = true;
      document.querySelector('.booking-empty-state')!.removeAttribute('hidden');
   }
   const params = new URLSearchParams(location.search);
   const requested = params.get('vehicle_id');
   if (requested && Array.from(vehicle.options).some(o => o.value === requested)) vehicle.value = requested;
   params.delete('vehicle_id');
   document.querySelector<HTMLAnchorElement>('.booking-back-link')!.search = params.toString();
   const steps = Array.from(form.querySelectorAll<HTMLElement>('[data-step]'));
   const labels = form.querySelectorAll<HTMLElement>('.booking-steps li');
   const back = form.querySelector<HTMLButtonElement>('#booking-back')!;
   const next = form.querySelector<HTMLButtonElement>('#booking-next')!;
   let step = vehicle.value ? 1 : 0;
   const today = new Date();
   today.setHours(0, 0, 0, 0);

   let displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
   let selectedDate = '';

   const updateDescription = (): void => {
      description.setCustomValidity(
         description.value && !description.value.trim() ? 'Describe the service you need.' : '',
      );
      counter.value = description.value.length + ' / ' + description.maxLength;
   };
   description.addEventListener('input', updateDescription);
   updateDescription();

   const updateSelection = (): void => {
      dateInput.value = selectedDate;
      if (!selectedDate) {
         selectedDateLabel.textContent = 'No date selected';
         return;
      }

      const year = Number(selectedDate.slice(0, 4));
      const month = Number(selectedDate.slice(5, 7));
      const day = Number(selectedDate.slice(8, 10));
      selectedDateLabel.textContent = `Selected date: ${new Date(year, month - 1, day).toLocaleDateString(
         undefined,
         {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
         },
      )}`;
   };

   const showSelected = document.getElementById('show-selected')!;
   showSelected.onclick = () => {
      displayedMonth = new Date(selectedDate.slice(0, 7) + '-01T00:00:00');
      renderCalendar();
      calendarGrid.querySelector<HTMLButtonElement>('.calendar-day-selected')?.focus();
   };
   const renderCalendar = (): void => {
      showSelected.hidden =
         !selectedDate || selectedDate.slice(0, 7) === dateValue(displayedMonth).slice(0, 7);
      monthLabel.textContent = displayedMonth.toLocaleDateString(undefined, {
         month: 'long',
         year: 'numeric',
      });
      previousButton.disabled =
         displayedMonth.getFullYear() === today.getFullYear() &&
         displayedMonth.getMonth() === today.getMonth();

      calendarGrid.replaceChildren();

      const year = displayedMonth.getFullYear();
      const month = displayedMonth.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

      for (let index = 0; index < firstWeekday; index += 1) {
         const spacer = document.createElement('span');
         spacer.className = 'calendar-day calendar-day-outside';
         spacer.setAttribute('aria-hidden', 'true');
         calendarGrid.append(spacer);
      }

      for (let day = 1; day <= daysInMonth; day += 1) {
         const date = new Date(year, month, day);
         const value = dateValue(date);
         const button = document.createElement('button');
         button.type = 'button';
         button.className = 'calendar-day';
         button.textContent = String(day);
         button.dataset.date = value;
         button.disabled = date < today;
         if (value === dateValue(today)) button.setAttribute('aria-current', 'date');
         button.setAttribute(
            'aria-label',
            date.toLocaleDateString(undefined, {
               weekday: 'long',
               year: 'numeric',
               month: 'long',
               day: 'numeric',
            }),
         );

         if (value === selectedDate) {
            button.classList.add('calendar-day-selected');
            button.setAttribute('aria-pressed', 'true');
         } else {
            button.setAttribute('aria-pressed', 'false');
         }

         calendarGrid.append(button);
      }
   };

   calendarGrid.addEventListener('keydown', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement) || !target.dataset.date) return;
      const offset: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      const days = offset[event.key];
      if (!days) return;
      event.preventDefault();
      const next = new Date(target.dataset.date + 'T00:00:00');
      next.setDate(next.getDate() + days);
      if (next < today) return;
      if (next.getMonth() !== displayedMonth.getMonth()) {
         displayedMonth = new Date(next.getFullYear(), next.getMonth(), 1);
         renderCalendar();
      }
      calendarGrid.querySelector<HTMLButtonElement>('[data-date="' + dateValue(next) + '"]')?.focus();
   });

   calendarGrid.addEventListener('click', (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement) || !target.dataset.date) return;

      showSelected.hidden = true;
      selectedDate = target.dataset.date;
      updateSelection();
      syncSummary();
      const previous = calendarGrid.querySelector('.calendar-day-selected');
      previous?.classList.remove('calendar-day-selected');
      previous?.setAttribute('aria-pressed', 'false');
      target.classList.add('calendar-day-selected');
      target.setAttribute('aria-pressed', 'true');
      feedback.textContent = '';
   });

   previousButton.addEventListener('click', () => {
      displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() - 1, 1);
      renderCalendar();
   });

   nextButton.addEventListener('click', () => {
      displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 1);
      renderCalendar();
   });


   const display = (field: string, value: string) => {
      document.querySelectorAll('[data-value="' + field + '"]').forEach(el => el.textContent = value || '—');
   };
   const syncSummary = () => {
      display('vehicle', vehicle.value ? vehicle.selectedOptions[0]!.textContent!.trim() : '');
      display('date', selectedDate ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-GB', {dateStyle:'full'}) : '');
      display('description', serviceText());
      document.querySelector('#review-description')!.textContent = serviceText();
   };
   const showCar = () => {
      const template = document.getElementById('car-' + vehicle.value) as HTMLTemplateElement | null;
      document.querySelector('#selected-car')!.replaceChildren(template?.content.cloneNode(true) ?? 'Choose a vehicle');
      syncSummary();
   };
   for (const choice of form.querySelectorAll<HTMLInputElement>('[name=vehicle-choice]')) {
      if (Object.hasOwn(removed, choice.value)) choice.closest('label')?.remove();
      choice.checked = choice.value === vehicle.value;
      choice.onchange = () => {
         vehicle.value = choice.value;
         feedback.textContent = '';
         showCar();
      };
   }
   const services = form.querySelectorAll<HTMLInputElement>('[name=service-choice]');
   const serviceText = () => {
      const kind = Array.from(services).find(input => input.checked)?.value;
      return [kind, description.value.trim()].filter(Boolean).join(' · ');
   };
   const syncService = () => {
      description.required = !Array.from(services).some(input => input.checked && input.value !== 'Other');
      syncSummary();
   };
   for (const service of services) service.onchange = syncService;
   description.addEventListener('input', syncSummary);
   vehicle.onchange = showCar;
   const showStep = (index: number, focus = true) => {
      step = index;
      steps.forEach((panel, i) => panel.hidden = i !== step);
      labels.forEach((label, i) => {
         label.classList.toggle('is-complete', i < step);
         label.setAttribute('aria-current', i === step ? 'step' : 'false');
         label.querySelector('span')!.textContent = i < step ? '✓' : String(i + 1);
      });
      back.hidden = step === 0;
      next.textContent = ['Continue →', 'Continue →', 'Review booking', 'Confirm booking'][step]!;
      feedback.textContent = '';
      syncSummary();
      if (focus) {
         const heading = steps[step]!.querySelector('h2')!;
         heading.tabIndex = -1;
         heading.focus();
      }
   };
   for (const edit of form.querySelectorAll<HTMLButtonElement>('[data-edit]')) {
      edit.onclick = () => showStep(Number(edit.dataset.edit));
   }
   back.onclick = () => showStep(step - 1);
   form.onsubmit = event => {
      event.preventDefault();
      if (!vehicle.value) {
         feedback.textContent = 'Choose a vehicle to continue.';
         form.querySelector<HTMLInputElement>('[name=vehicle-choice]')?.focus();
         return;
      }
      syncSummary();
      if (step > 0 && selectedDate < dateValue(new Date())) {
         showStep(1);
         feedback.textContent = 'Choose today or a future date.';
         return;
      }
      if (step >= 2 && !description.reportValidity()) return;
      if (step < 3) return showStep(step + 1);
      const option = vehicle.selectedOptions[0]!;
      const id = crypto.randomUUID();
      if (!saveChange(id, {
         day: selectedDate, time: 'Pending',
         booking: { vehicle: option.dataset.model ?? '', plate: option.dataset.plate ?? '', notes: serviceText() },
      })) {
         feedback.textContent = 'Unable to save. Allow session storage and try again.';
         return;
      }
      display('reference', id.slice(0, 8).toUpperCase());
      document.getElementById('booking-page')!.hidden = true;
      const success = document.getElementById('booking-success')!;
      success.hidden = false;
      document.querySelector<HTMLAnchorElement>('#booked-vehicle')!.hash = 'vehicle-' + vehicle.value;
      const action = document.querySelector<HTMLAnchorElement>('.header-action')!;
      action.textContent = '＋ Book appointment';
      action.href = '/customer/appointments/book';
      document.querySelector<HTMLAnchorElement>('#view-booking')!.search = new URLSearchParams({new:id}).toString();
      success.focus();
   };
   renderCalendar();
   updateSelection();
   showCar();
   showStep(step, false);
}
