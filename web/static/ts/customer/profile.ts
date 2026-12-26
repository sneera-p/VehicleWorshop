import { profileKey, readProfile, showName } from '../components/profile.ts';
const form = document.querySelector<HTMLFormElement>('#profile')!;
const fields = Array.from(form.querySelectorAll('input'));
const save = form.querySelector<HTMLButtonElement>('[type=submit]')!;
const feedback = form.querySelector('[role=status]')!;
const saved = readProfile();
const dirty = () => fields.some((field) => field.value !== field.defaultValue);
function validate(field: HTMLInputElement) {
   const value = field.value.trim();
   let error = '';
   if (field.required && !value) error = 'This field is required.';
   else if (field.type === 'tel' && !/^(0|\+94)7\d{8}$/.test(value.replace(/[ -]/g, '')))
      error = 'Enter a Sri Lankan mobile number beginning with 07 or +947.';
   else if (!field.validity.valid) error = 'Enter a valid email address.';
   field.setAttribute('aria-invalid', String(!!error));
   document.getElementById(field.name + '-error')!.textContent = error;
   return !error;
}
for (const field of fields) {
   if (saved[field.name]) field.defaultValue = field.value = saved[field.name]!;
   field.onblur = () => validate(field);
   field.oninput = () => {
      if (field.getAttribute('aria-invalid') === 'true') validate(field);
      save.disabled = !dirty();
      feedback.textContent = dirty() ? 'Unsaved changes' : '';
   };
}
form.onreset = () => {
   feedback.textContent = 'Changes discarded.';
   save.disabled = true;
   fields.forEach((field) => {
      field.removeAttribute('aria-invalid');
      document.getElementById(field.name + '-error')!.textContent = '';
   });
};
form.onsubmit = (event) => {
   event.preventDefault();
   const invalid = fields.filter((field) => !validate(field));
   if (invalid.length) {
      invalid[0]?.focus();
      return;
   }
   const data = Object.fromEntries(fields.map((field) => [field.name, field.value.trim()]));
   try {
      sessionStorage.setItem(profileKey, JSON.stringify(data));
   } catch {
      feedback.textContent = 'Could not save. Enable session storage and try again.';
      return;
   }
   fields.forEach((field) => (field.value = field.defaultValue = data[field.name]!));
   showName(data.fullName!);
   feedback.textContent = 'Profile saved in this tab.';
   save.disabled = true;
};
window.addEventListener('beforeunload', (event) => {
   if (dirty()) {
      event.preventDefault();
      event.returnValue = true;
   }
});

const logout = document.getElementById('account-logout');
if (logout) logout.onclick = () => document.getElementById('logout-trigger-btn')?.click();
const emailLabel = document.querySelector<HTMLElement>('[data-profile-email]');
const syncEmail = () => {
   if (emailLabel) emailLabel.textContent = form.querySelector<HTMLInputElement>('[name=email]')!.defaultValue;
};
syncEmail();
form.addEventListener('submit', syncEmail);

const passwords = document.querySelector<HTMLFormElement>('#password-change');
if (passwords) {
   const current = passwords.querySelector<HTMLInputElement>('#current-password')!;
   const next = passwords.querySelector<HTMLInputElement>('#new-password')!;
   const repeat = passwords.querySelector<HTMLInputElement>('#repeat-password')!;
   const status = passwords.querySelector('[role=status]')!;
   passwords.querySelector<HTMLButtonElement>('[type=submit]')!.disabled = false;
   passwords.oninput = () => {
      status.textContent = '';
      next.setCustomValidity(next.value === current.value ? 'Choose a different password.' : '');
      repeat.setCustomValidity(repeat.value !== next.value ? 'Passwords do not match.' : '');
   };
   passwords.onreset = () => {
      status.textContent = '';
      next.setCustomValidity('');
      repeat.setCustomValidity('');
   };
   passwords.onsubmit = event => {
      event.preventDefault();
      passwords.reset();
      status.textContent = 'New passwords matched. Your account password is unchanged.';
   };
   window.addEventListener('hashchange', () => passwords.reset());
}
