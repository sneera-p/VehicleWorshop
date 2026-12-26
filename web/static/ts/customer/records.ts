import { normalize, range, remember } from '../components/filters.ts';

const params = new URLSearchParams(location.search);
const form = document.querySelector<HTMLFormElement>('#records-filter');
if (form) {
   const scroll = document.querySelector<HTMLElement>('.record-scroll')!;
   const rows = Array.from(scroll.querySelectorAll<HTMLElement>('tr[data-day]'));
   const inputs = Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select'));
   const chips = document.querySelector<HTMLElement>('.filter-chips')!;
   const caption = document.querySelector<HTMLElement>('.record-caption')!;
   for (const input of inputs) input.value = params.get(input.name) ?? '';
   const billTabs = document.querySelectorAll<HTMLButtonElement>('[data-bill-tab]');
   const payment = form.querySelector<HTMLSelectElement>('[name=status]');
   if (payment) {
      for (const tab of billTabs) {
         tab.onclick = () => {
            payment.value = tab.dataset.billTab ?? '';
            filter();
         };
      }
   }
   const selected = document.getElementById('selected-record')!;
   function selectRecord(row?: HTMLElement) {
      for (const item of rows) item.classList.toggle('selected', item === row);
      const template = document.querySelector<HTMLTemplateElement>('#record-' + row?.dataset.record);
      selected.replaceChildren(template?.content.cloneNode(true) ?? '');
   }
   for (const row of rows) {
      row.addEventListener('click', () => selectRecord(row));
      row.addEventListener('focusin', () => selectRecord(row));
   }
   function filter() {
      const matches = range(form!);
      const query = new URLSearchParams();
      chips.replaceChildren();
      for (const field of inputs) {
         if (!field.value) continue;
         query.set(field.name, field.value);
         const chip = document.createElement('button');
         chip.type = 'button';
         chip.textContent = field.labels?.[0]?.firstChild?.textContent?.trim() + ' · ' + field.value + ' ×';
         chip.setAttribute('aria-label', 'Remove ' + chip.textContent);
         chip.onclick = () => {
            field.value = '';
            filter();
            if (field === payment) billTabs[0]?.focus();
            else field.focus();
         };
         chips.append(chip);
      }
      remember(query);
      const status = query.get('status');
      const plate = query.get('plate');
      for (const tab of billTabs) {
         tab.setAttribute('aria-pressed', String((status ?? '') === tab.dataset.billTab));
      }
      let count = 0;
      for (const row of rows) {
         const data = row.dataset;
         row.hidden =
            !matches(data.day!) ||
            (!!plate && plate !== data.plate) ||
            (status === 'Outstanding' ? data.status === 'Paid' : !!status && status !== data.status) ||
            !normalize([row.textContent, data.notes].join(' ')).includes(normalize(query.get('q') ?? ''));
         if (!row.hidden) count++;
      }
      selectRecord(rows.find(row => !row.hidden));
      scroll.scrollTop = 0;
      caption.textContent = count
         ? count + ' of ' + rows.length + ' records'
         : 'No records match these filters. Clear filters to see all records.';
   }
   filter();
   form.oninput = filter;
   form.onsubmit = (event) => event.preventDefault();
   form.onreset = () => setTimeout(filter);
   window.addEventListener('pagehide', () =>
      history.replaceState({ top: scroll.scrollTop, left: scroll.scrollLeft }, ''),
   );
   scroll.scrollTo(history.state?.left ?? 0, history.state?.top ?? 0);
   scroll.addEventListener('click', (event) => {
      if (event.target instanceof HTMLAnchorElement && !event.target.target) {
         const target = new URL(event.target.href);
         if (target.hash) return;
         target.search = location.search;
         target.searchParams.set('top', String(scroll.scrollTop));
         event.target.href = target.href;
      }
   });
   scroll.scrollTop = Number(params.get('top')) || scroll.scrollTop;
}
const back = document.querySelector<HTMLAnchorElement>('[data-back]');
if (back) back.search = location.search;
const printButton = document.querySelector('#print');
printButton?.addEventListener('click', () => window.print());
if (printButton && params.has('print')) {
   history.replaceState(null, '', location.pathname);
   window.addEventListener('load', () => window.print(), { once: true });
}

const checkout = document.querySelector<HTMLFormElement>('.checkout form');
if (checkout) {
   checkout.onsubmit = () => {
      const button = checkout.querySelector<HTMLButtonElement>('[type=submit]')!;
      button.disabled = true;
      button.textContent = 'Processing…';
      checkout.setAttribute('aria-busy','true');
   };
}
