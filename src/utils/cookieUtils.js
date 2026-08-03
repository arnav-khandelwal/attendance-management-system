/**
 * Cookie Utilities
 * Helper functions to get and set browser cookies
 */

/**
 * Get a cookie by name
 * @param {string} name - Name of the cookie
 * @returns {string|null} - Cookie value or null
 */
export function getCookie(name) {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
}

/**
 * Set a cookie
 * @param {string} name - Name of the cookie
 * @param {string} value - Value of the cookie
 * @param {number} [days=365] - Expiry time in days
 */
export function setCookie(name, value, days = 365) {
  let expires = "";
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    expires = "; expires=" + date.toUTCString();
  }
  document.cookie = name + "=" + (value || "") + expires + "; path=/; SameSite=Lax";
}

/**
 * Delete a cookie
 * @param {string} name - Name of the cookie
 */
export function deleteCookie(name) {
  document.cookie = name + '=; Max-Age=-99999999; path=/; SameSite=Lax';
}
