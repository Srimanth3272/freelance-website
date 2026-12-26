const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

let initialized = false;
let currentCredentialHandler = null;

export function isGoogleConfigured() {
  return Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID.trim());
}

export function getGoogleClientId() {
  return GOOGLE_CLIENT_ID.trim();
}

function waitForGoogleScript(timeoutMs = 8000) {
  return new Promise((resolve) => {
    if (window.google?.accounts?.id) {
      return resolve(true);
    }
    const start = Date.now();
    const timer = setInterval(() => {
      if (window.google?.accounts?.id) {
        clearInterval(timer);
        resolve(true);
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        resolve(false);
      }
    }, 150);
  });
}

export async function initGoogleIdentity(onCredential) {
  if (!isGoogleConfigured()) return false;
  currentCredentialHandler = onCredential;

  const ready = await waitForGoogleScript();
  if (!ready) return false;

  if (!initialized) {
    window.google.accounts.id.initialize({
      client_id: getGoogleClientId(),
      callback: (response) => {
        if (response?.credential && currentCredentialHandler) {
          currentCredentialHandler(response.credential);
        }
      },
      auto_select: true,
      cancel_on_tap_outside: false,
      context: 'signin',
      itp_support: true,
    });
    initialized = true;
  }

  return true;
}

export async function promptGoogleOneTap(onCredential) {
  const ready = await initGoogleIdentity(onCredential);
  if (!ready) return false;
  try {
    window.google.accounts.id.prompt();
    return true;
  } catch (_) {
    return false;
  }
}

export async function renderGoogleButton(containerEl, onCredential, options = {}) {
  if (!containerEl) return false;
  const ready = await initGoogleIdentity(onCredential);
  if (!ready) return false;

  containerEl.innerHTML = '';
  window.google.accounts.id.renderButton(containerEl, {
    theme: 'outline',
    size: 'large',
    type: 'standard',
    shape: 'rectangular',
    text: 'continue_with',
    logo_alignment: 'left',
    width: options.width || 340,
  });
  return true;
}

export function disableGoogleAutoSelect() {
  try {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
  } catch (_) {}
}
