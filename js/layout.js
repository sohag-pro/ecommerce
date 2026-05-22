/* ============================================================
   layout.js
   ------------------------------------------------------------
   Loads the shared nav + footer partials into every page and
   wires up dynamic bits (cart badge, login/profile dropdown,
   active nav link, search box).

   Call once on DOMContentLoaded:
     <script src="js/layout.js"></script>
     <script>loadLayout();</script>

   Reads:  localStorage.cart, localStorage.currentUser
   ============================================================ */

async function loadLayout() {
  // Load partials in parallel.
  const [navHtml, footerHtml] = await Promise.all([
    fetch('partials/nav.html').then((r) => r.text()),
    fetch('partials/footer.html').then((r) => r.text()),
  ]);

  const navSlot = document.getElementById('nav-slot');
  const footerSlot = document.getElementById('footer-slot');
  if (navSlot) navSlot.innerHTML = navHtml;
  if (footerSlot) footerSlot.innerHTML = footerHtml;

  initNav();
}

/** Wire up the nav once it's in the DOM. */
function initNav() {
  updateCartBadge();
  updateAuthMenu();
  highlightActiveLink();
  wireSearchBox();
  wireMobileMenu();
  wireProfileDropdown();
}

/** Show the current item count next to the cart icon. */
function updateCartBadge() {
  const count = getCartItemCount();
  document.querySelectorAll('[data-cart-badge]').forEach((el) => {
    el.textContent = count;
    el.classList.toggle('hidden', count === 0);
  });
}

/** Swap between "Sign in" and the profile dropdown. */
function updateAuthMenu() {
  const user = getCurrentUser();
  const signedOut = document.querySelector('[data-auth-signed-out]');
  const signedIn = document.querySelector('[data-auth-signed-in]');
  if (!signedOut || !signedIn) return;
  if (user) {
    signedOut.classList.add('hidden');
    signedIn.classList.remove('hidden');
    const label = signedIn.querySelector('[data-auth-email]');
    if (label) label.textContent = user.email;
    const initial = signedIn.querySelector('[data-auth-initial]');
    if (initial) initial.textContent = (user.email[0] || '?').toUpperCase();
  } else {
    signedOut.classList.remove('hidden');
    signedIn.classList.add('hidden');
  }
}

/** Mark the current page's nav link. */
function highlightActiveLink() {
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav-link]').forEach((a) => {
    const target = a.getAttribute('data-nav-link');
    if (target === here) {
      a.classList.add('text-indigo-600');
      a.classList.remove('text-slate-600');
    }
  });
}

/** Search box on the nav redirects to index.html?q=... */
function wireSearchBox() {
  const form = document.querySelector('[data-search-form]');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = form.querySelector('input[name="q"]').value.trim();
    const url = q ? `index.html?q=${encodeURIComponent(q)}` : 'index.html';
    window.location.href = url;
  });
  // Pre-fill from current URL.
  const params = new URLSearchParams(location.search);
  if (params.get('q')) {
    const input = form.querySelector('input[name="q"]');
    if (input) input.value = params.get('q');
  }
}

/** Hamburger toggles the mobile menu. */
function wireMobileMenu() {
  const btn = document.querySelector('[data-mobile-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => menu.classList.toggle('hidden'));
}

/** Click on avatar opens dropdown; click outside closes it. */
function wireProfileDropdown() {
  const btn = document.querySelector('[data-profile-btn]');
  const menu = document.querySelector('[data-profile-menu]');
  if (!btn || !menu) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('hidden');
  });
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) menu.classList.add('hidden');
  });
  const logoutLink = menu.querySelector('[data-logout]');
  if (logoutLink) {
    logoutLink.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
      window.location.href = 'index.html';
    });
  }
}

/** Tiny helper: format a number as USD. Used all over the place. */
function formatPrice(n) {
  return '$' + Number(n).toFixed(2);
}

/** Render a row of N star SVGs (filled up to `rating`). */
function renderStars(rating) {
  const full = Math.round(rating);
  let out = '<span class="inline-flex items-center gap-0.5 text-amber-400">';
  for (let i = 1; i <= 5; i++) {
    const filled = i <= full;
    out += `<svg class="w-4 h-4" viewBox="0 0 20 20" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M9.05 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.446a1 1 0 00-.364 1.118l1.287 3.957c.3.922-.755 1.688-1.54 1.118l-3.366-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.784.57-1.838-.196-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.07 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.951-.69l1.286-3.957z"/></svg>`;
  }
  out += `<span class="ml-1 text-xs text-slate-500">${rating.toFixed(1)}</span></span>`;
  return out;
}
