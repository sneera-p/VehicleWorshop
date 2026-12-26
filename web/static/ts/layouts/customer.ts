import { staff, portal, deskKey, readProfile, showName, profileKey } from '../components/profile.ts';
import { appointmentOrder, dateValue, readChanges, storageKey } from '../components/appointmentPreview.ts';
import { removedVehicles, removedVehiclesKey } from '../components/vehiclePreview.ts';
const notificationKey = staff ? 'vwork.preview.' + portal + '.read' : 'vwork.preview.read';
showName(readProfile().fullName ?? '');
window.addEventListener('pageshow', (event) => {
   if (event.persisted && !document.getElementById('profile')) location.reload();
});
const csrfToken = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content;

function initMobileDrawer(): void {
   const toggle = document.getElementById('sidebar-toggle-btn');
   const close = document.getElementById('sidebar-close-btn');
   const sidebar = document.getElementById('portal-sidebar');
   const backdrop = document.getElementById('mobile-backdrop');
   const main = document.querySelector<HTMLElement>('.portal-main-area');
   if (!toggle || !close || !sidebar || !backdrop || !main) return;

   const mobile = matchMedia('(max-width: 1023px)');
   const setOpen = (open: boolean): void => {
      sidebar.classList.toggle('sidebar-open', open);
      backdrop.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
      sidebar.inert = mobile.matches && !open;
      main.inert = open;
      document.body.style.overflow = open ? 'hidden' : '';
   };

   const dismiss = (): void => {
      setOpen(false);
      toggle.focus();
   };

   setOpen(false);
   mobile.addEventListener('change', () => setOpen(false));
   toggle.addEventListener('click', () => {
      setOpen(true);
      close.focus();
   });
   close.addEventListener('click', dismiss);
   backdrop.addEventListener('click', dismiss);
   document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sidebar.classList.contains('sidebar-open')) dismiss();
   });
}

function initNotificationPanel(): void {
   const trigger = document.getElementById('notification-trigger');
   const panel = document.getElementById('notification-panel');
   const menu = document.getElementById('notification-menu-wrap');
   const markAll = document.querySelector<HTMLButtonElement>('#notification-mark-all');
   const badge = document.getElementById('notification-badge');
   const pill = document.getElementById('notification-unread-pill');
   const count = document.getElementById('notification-unread-count');
   if (!trigger || !panel || !menu || !markAll || !badge || !pill || !count) return;

   const inbox = document.getElementById('notice-inbox');
   const fullPage = () => !!inbox && location.hash === '#notifications';
   const setOpen = (open: boolean): void => {
      if (fullPage()) return;
      panel.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      if (open) panel.focus({ preventScroll: true });
   };

   trigger.addEventListener('click', () => setOpen(panel.hasAttribute('hidden')));
   document.addEventListener('click', (event) => {
      if (!panel.hidden && event.target instanceof Node && !menu.contains(event.target)) setOpen(false);
   });
   document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.hidden && !fullPage()) {
         setOpen(false);
         trigger.focus();
      }
   });

   const items = Array.from(panel.querySelectorAll<HTMLElement>('.notification-item'));
   const error = document.getElementById('notification-error')!;
   const controls = document.querySelector<HTMLElement>('.notice-filters');
   const category = controls?.querySelector('select');
   let unreadOnly = false;
   const filterNotices = () => {
      for (const item of items) {
         const path = item.dataset.notificationLink ?? '';
         const group = path.startsWith('/customer/appointments') ? 'appointments'
            : path.startsWith('/customer/invoices') ? 'invoices' : 'service';
         item.hidden = fullPage() && ((unreadOnly && !item.classList.contains('is-unread'))
            || (!!category?.value && category.value !== group));
      }
      const empty = document.querySelector<HTMLElement>('[data-no-updates]');
      if (empty) empty.hidden = !items.length || items.some(item => !item.hidden);
   };
   if (inbox && controls && category) {
      const syncInbox = () => {
         const expanded = fullPage();
         (expanded ? inbox : menu).append(panel);
         panel.hidden = !expanded;
         panel.setAttribute('role', expanded ? 'region' : 'dialog');
         trigger.setAttribute('aria-expanded', String(expanded));
         filterNotices();
      };
      trigger.addEventListener('click', () => { if (fullPage()) location.hash = 'content'; });
      for (const tab of controls.querySelectorAll<HTMLButtonElement>('button')) {
         tab.onclick = () => {
            unreadOnly = tab.dataset.notices === 'unread';
            controls.querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el === tab)));
            filterNotices();
         };
      }
      category.onchange = filterNotices;
      window.addEventListener('hashchange', syncInbox);
      syncInbox();
   }
   const refresh = () => {
      filterNotices();
      const remaining = panel.querySelectorAll('.notification-item.is-unread').length;
      badge.textContent = remaining ? String(remaining) : '';
      badge.classList.toggle('is-read', !remaining);
      badge.setAttribute('aria-label', `${remaining} unread notifications`);
      trigger.setAttribute('aria-label', `Notifications, ${remaining} unread`);
      pill.hidden = remaining === 0;
      markAll.disabled = remaining === 0;
      count.textContent = String(remaining);
   };
   if (!csrfToken) {
      try {
         const seen: string[] = JSON.parse(sessionStorage.getItem(notificationKey) ?? '[]');
         items.forEach((item) => {
            if (seen.includes(item.dataset.notificationId!)) item.classList.remove('is-unread');
         });
         refresh();
      } catch {
         error.textContent = 'Read status unavailable.';
      }
   }
   const markRead = async (item?: HTMLElement) => {
      const changed = item ? [item] : items;
      try {
         if (csrfToken) {
            const response = await fetch(
               staff ? '/staff/api/notifications/mark-read' : '/customer/api/notifications/mark-read',
               {
                  method: 'POST',
                  keepalive: true,
                  headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
                  body: JSON.stringify({ _csrf: csrfToken, id: item?.dataset.notificationId }),
               },
            );
            if (!response.ok) throw new Error();
         } else {
            sessionStorage.setItem(
               notificationKey,
               JSON.stringify(
                  items
                     .filter((el) => changed.includes(el) || !el.classList.contains('is-unread'))
                     .map((el) => el.dataset.notificationId),
               ),
            );
         }
         changed.forEach((el) => el.classList.remove('is-unread'));
         refresh();
         error.textContent = '';
      } catch {
         error.textContent = 'Could not save read status. Try again.';
      }
   };
   markAll.addEventListener('click', () => markRead());
   panel.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const item = event.target.closest<HTMLButtonElement>('.notification-item');
      if (!item) return;
      if (item.classList.contains('is-unread')) markRead(item);
      const link = item.dataset.notificationLink;
      if (link?.startsWith(staff ? '/staff/' + portal + '/' : '/customer/')) window.location.assign(link);
   });
}

function initLogoutModal(): void {
   const dialog = document.querySelector<HTMLDialogElement>('#logout-confirm-dialog');
   const form = document.querySelector<HTMLFormElement>('#customer-logout-form');
   if (!dialog || !form) return;

   document.getElementById('logout-trigger-btn')?.addEventListener('click', () => dialog.showModal());
   document.getElementById('logout-cancel-btn')?.addEventListener('click', () => dialog.close());
   document.getElementById('logout-close-btn')?.addEventListener('click', () => dialog.close());
   document.getElementById('logout-confirm-btn')?.addEventListener('click', () => {
      if (csrfToken) form.requestSubmit();
      else {
         try {
            for (const key of [notificationKey, profileKey, ...(staff ? [deskKey] : [storageKey, removedVehiclesKey])])
               sessionStorage.removeItem(key);
         } catch {
            dialog.querySelector('#logout-confirm-desc')!.textContent =
               'Unable to clear storage. Close this tab to end your session.';
            return;
         }
         if (!staff) {
            for (const cookie of document.cookie.split('; ')) {
               const key = cookie.split('=')[0];
               if (key?.startsWith('preview_card_')) document.cookie = key + '=; Max-Age=0; Path=/customer';
            }
         }
         location.replace('/customer/dashboard');
      }
   });
   dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
   });
}

initMobileDrawer();
initNotificationPanel();
initLogoutModal();

// Detail screens share the page's data and preserve filters across Back/Forward.
const main = document.querySelector<HTMLElement>('#content');
if (main && !staff) {
   const title = document.title;
   const screens = Array.from(main.querySelectorAll<HTMLElement>(':scope > [data-screen]'));
   let prior: HTMLElement | null = null;
   main.addEventListener('click', event => {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link && !link.closest('[data-screen]') && screens.some(el => '#' + el.id === link.hash)) prior = link;
   });
   const showScreen = () => {
      const active = screens.find(screen => screen.id === location.hash.slice(1));
      for (const screen of screens) screen.hidden = screen !== active;
      main.classList.toggle('show-detail', !!active);
      const heading = active?.querySelector('h1')?.textContent?.trim();
      document.title = heading ? heading + ' · Customer portal' : title;
      if (!active && prior?.isConnected && !prior.closest('[hidden]')) {
         prior.focus();
         prior = null;
         return;
      }
      if (active || location.hash === '#content') {
         main.focus({ preventScroll: true });
         window.scrollTo(0, 0);
      }
   };
   window.addEventListener('hashchange', showScreen);
   showScreen();
}

// Hide broken images in the detail and booking views. Vehicle cards have their own fallback.
document.addEventListener('error', event => {
   if (event.target instanceof HTMLImageElement && event.target.matches('.vehicle-portrait')) event.target.hidden = true;
}, true);

const removed = removedVehicles();
for (const row of document.querySelectorAll<HTMLElement>('[data-garage-id]')) {
   if (Object.hasOwn(removed, row.dataset.garageId!)) row.remove();
}
for (const option of document.querySelectorAll<HTMLOptionElement>('#overview-car option')) {
   if (Object.hasOwn(removed, option.value)) option.remove();
}

if (document.querySelector('#scheduled')) {
   const now = new Date();
   const slots = new Map<string, { day: string; time: string; vehicle: string; pending?: boolean }>();
   for (const el of document.querySelectorAll<HTMLElement>('#scheduled span')) {
      const { key, day, time, vehicle } = el.dataset;
      if (key && day && time) slots.set(key, { day, time, vehicle: vehicle ?? '' });
   }
   for (const [id, change] of Object.entries(readChanges())) {
      if (change.cancelled) slots.delete(id);
      else if (change.booking || slots.has(id)) {
         slots.set(id, { ...change, pending: !!change.booking, vehicle: change.booking?.vehicle ?? slots.get(id)?.vehicle ?? '' });
      }
   }
   const today = dateValue(now);
   const next = [...slots.values()]
      .filter((s) => s.day >= today)
      .sort((a, b) => appointmentOrder(a.day, a.time) - appointmentOrder(b.day, b.time))[0];
   if (next) {
      const date = new Date(next.day + 'T00:00:00').toLocaleDateString('en-GB', { dateStyle: 'medium' });
      document.querySelector('[data-next]')!.textContent = date;
      document.querySelector('[data-next-time]')!.textContent =
         new Date(next.day + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long' }) +
         (next.time === 'Pending' ? '' : ' · ' + next.time);
      document.querySelector('[data-next-vehicle]')!.textContent =
         next.vehicle + (next.pending ? ' · Pending confirmation' : next.time === 'Pending' ? ' · Awaiting time confirmation' : '');
   }
}
