export const normalize = (value: string) => value.toLowerCase().replace(/[\s-]+/g, '');

export function range(form: HTMLFormElement) {
   const from = form.querySelector<HTMLInputElement>('[name=from]')!;
   const to = form.querySelector<HTMLInputElement>('[name=to]')!;
   const invalid = Boolean(from.value && to.value && from.value > to.value);
   form.querySelector('.range-error')!.textContent = invalid
      ? 'Choose an end date on or after the start date.'
      : '';
   to.setAttribute('aria-invalid', String(invalid));
   return (day: string) => !invalid && day >= from.value && (!to.value || day <= to.value);
}

export function remember(params: URLSearchParams) {
   const url = new URL(location.href);
   url.search = params.toString();
   history.replaceState(history.state, '', url);
}
