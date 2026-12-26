import { readProfile } from '../components/profile.ts';

const now = new Date();
const hour = now.getHours();
const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
const name = readProfile().fullName || document.querySelector('.topbar-user-title')?.textContent?.trim();
document.querySelector('[data-greeting]')!.textContent = name ? greeting + ', ' + name.split(/\s+/)[0] : greeting;
document.querySelector('[data-today]')!.textContent = now.toLocaleDateString('en-GB', { dateStyle: 'full' });


const picker = document.querySelector<HTMLSelectElement>('#overview-car')!;
const details = document.querySelector<HTMLAnchorElement>('#overview-details')!;
const updateVehicle = () => {
   const option = picker.selectedOptions[0];
   document.querySelector('.vehicle-caption strong')!.textContent = option?.dataset.model ?? '';
   document.querySelector('.vehicle-caption small')!.textContent = option?.dataset.plate ?? '';
   picker.parentElement!.hidden = !picker.value;
   details.href = '/customer/vehicles' + (picker.value ? '#vehicle-' + picker.value : '');
   details.textContent = picker.value ? 'View vehicle ↗' : 'Manage vehicles ↗';
};
picker.onchange = updateVehicle;
updateVehicle();
