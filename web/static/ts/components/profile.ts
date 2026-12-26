export const portal = document.body.dataset.portal;
export const staff = portal === 'frontdesk' || portal === 'technician';
export const deskKey = 'vwork.preview.frontdesk.v1';
export const profileKey = staff ? 'vwork.preview.' + portal + '.profile' : 'vwork.preview.profile';
export function readProfile(): Record<string, string> {
   try {
      return JSON.parse(sessionStorage.getItem(profileKey) ?? '{}') ?? {};
   } catch {
      return {};
   }
}
export function showName(name: string) {
   if (!name) return;
   document
      .querySelectorAll('.sidebar-user-name,.topbar-user-title,.profile-user')
      .forEach((el) => (el.textContent = name));
   document
      .querySelectorAll('.sidebar-avatar,.topbar-user-avatar')
      .forEach((el) => (el.textContent = name[0]!.toUpperCase()));
}
