/* ---------- Google Analytics 4 ----------
   Paste the Measurement ID from Google Analytics between the quotes,
   for example 'G-AB12CD34EF'. While it is empty, nothing is sent to Google. */
const GA_MEASUREMENT_ID = 'G-ZFQET5KW6W';

window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

if (GA_MEASUREMENT_ID) {
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.append(tag);
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID);
}

/* Every booking button or link sends a "schedule_click" event,
   recording which button was clicked and on which page. */
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href*="contact.html#meeting"], a[href*="calendar.google.com/calendar/appointments"]');
  if (!link) return;
  gtag('event', 'schedule_click', {
    link_text: link.textContent.trim(),
    link_url: link.href,
    page_location: location.href,
    transport_type: 'beacon'
  });
});

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;

/* ---------- Light / dark theme ---------- */
const themeButton = $('#theme');

function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.textContent = dark ? '☼' : '☾';
  themeButton.setAttribute('aria-pressed', String(dark));
}

let startDark = false;
try {
  startDark = localStorage.getItem('dcw-theme') === 'dark';
} catch {
  // Storage can be unavailable; the site still works in light mode.
}
setTheme(startDark);

themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme !== 'dark');
  try {
    localStorage.setItem('dcw-theme', root.dataset.theme);
  } catch {
    // The active theme still works when storage is unavailable.
  }
});

/* ---------- Mobile menu ---------- */
const menuButton = $('#menu');
const nav = $('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
}

menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

/* ---------- Contact form (Contact page) ----------
   Sends the message to the Google Apps Script web app named in the form's
   action attribute. That script emails it to info@donkercw.com. */
const messageForm = $('#message-form');
if (messageForm) {
  const sendButton = messageForm.querySelector('button[type=submit]');
  const show = (id) => {
    for (const note of messageForm.querySelectorAll('.form-note')) note.hidden = note.id !== id;
  };

  messageForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const endpoint = messageForm.getAttribute('action');
    if (!endpoint) { show('form-fail'); return; }
    sendButton.disabled = true;
    show('form-sending');
    try {
      const response = await fetch(endpoint, { method: 'POST', body: new URLSearchParams(new FormData(messageForm)) });
      const result = await response.json();
      if (!result.ok) throw new Error('Message was not accepted');
      messageForm.reset();
      show('form-ok');
      gtag('event', 'generate_lead', { method: 'contact_form' });
    } catch (error) {
      show('form-fail');
    } finally {
      sendButton.disabled = false;
    }
  });
}

/* ---------- Threat watch (Resources page) ----------
   Shows the five newest entries in CISA's Known Exploited Vulnerabilities
   catalog. The data comes from CISA's own public copy on GitHub
   (github.com/cisagov/kev-data), so the list updates itself. */
const kevList = $('#kev');
if (kevList) {
  const KEV_DATA = 'https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json';
  const kevStatus = $('#kev-status');

  const make = (tag, text, attributes) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    for (const name in attributes) node.setAttribute(name, attributes[name]);
    return node;
  };
  // "2026-12-07" -> "Dec 7, 2026"; anything else -> ''
  const readable = (value) => {
    const parts = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
    if (!parts) return '';
    return new Date(Date.UTC(+parts[1], parts[2] - 1, +parts[3]))
      .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  };

  const giveUp = new AbortController();
  const timer = setTimeout(() => giveUp.abort(), 10000);

  fetch(KEV_DATA, { signal: giveUp.signal })
    .then((response) => {
      if (!response.ok) throw new Error('Feed not available');
      return response.json();
    })
    .then((catalog) => {
      const newest = catalog.vulnerabilities
        .filter((flaw) => /^CVE-\d{4}-\d{4,}$/.test(flaw.cveID) && readable(flaw.dateAdded))
        .sort((a, b) => String(b.dateAdded).localeCompare(String(a.dateAdded)))
        .slice(0, 5);
      if (!newest.length) throw new Error('Feed is empty');

      kevList.replaceChildren(...newest.map((flaw) => {
        const row = make('li');
        const name = make('span', String(flaw.vulnerabilityName || flaw.product || '').slice(0, 220));
        if (flaw.knownRansomwareCampaignUse === 'Known') name.append(make('em', 'Ransomware'));
        row.append(
          make('time', 'Added ' + readable(flaw.dateAdded), { datetime: String(flaw.dateAdded).slice(0, 10) }),
          make('a', flaw.cveID, { href: 'https://www.cve.org/CVERecord?id=' + flaw.cveID, target: '_blank', rel: 'noopener' }),
          name
        );
        return row;
      }));
      kevList.hidden = false;
      const total = Number(catalog.count) > 0 ? Number(catalog.count).toLocaleString('en-US') + ' flaws in the catalog. ' : '';
      const updated = readable(catalog.dateReleased);
      kevStatus.textContent = total + (updated ? 'Catalog last updated ' + updated + '.' : '');
    })
    .catch(() => {
      kevStatus.replaceChildren(
        'The live list isn’t available right now. ',
        make('a', 'See the full catalog at CISA', { class: 'mail', href: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', target: '_blank', rel: 'noopener' }),
        '.'
      );
    })
    .finally(() => clearTimeout(timer));
}

/* ---------- State requirements (Encryption page) ----------
   Add a state by adding an entry keyed by its name: [area, citation, description]. */
const stateLaws = {
  Colorado: [
    ['Radio', 'C.R.S. 24-6-502', 'A law enforcement agency that encrypts all of its radio communications must create a communications access policy, in collaboration with Colorado-based media outlets, that governs media access to its radio traffic.'],
    ['IT', 'C.R.S. 6-1-713.5 (businesses) · 24-73-102 (government)', 'Organizations holding Coloradans’ personal identifying information must maintain reasonable security procedures and practices appropriate to the information and the size of the organization.'],
    ['IT', 'C.R.S. 6-1-716 (businesses) · 24-73-103 (government)', 'Breach notification law. A breach of encrypted data still must be disclosed if the encryption key or other means to decrypt it was also taken. Notice to affected residents is due within 30 days.']
  ]
};
const stateNames = 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming'.split('|');

const statePicker = $('#state');
if (statePicker) {
  const panel = $('#panel');

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function showState() {
    const state = statePicker.value;
    panel.replaceChildren(element('h3', state));
    if (!stateLaws[state]) {
      panel.append(element('p', `Our summary for ${state} is in progress. Contact us and we’ll walk through your state’s requirements with you.`));
      return;
    }
    for (const [area, citation, description] of stateLaws[state]) {
      const row = element('div', '', 'law-row');
      row.append(element('small', area), element('b', citation), element('p', description));
      panel.append(row);
    }
  }

  for (const name of stateNames) statePicker.add(new Option(name, name));
  statePicker.value = 'Colorado';
  statePicker.addEventListener('change', showState);
  showState();
}

/* ---------- Logo eye: follows the cursor, blinks on click ---------- */
const logo = $('.dcwlogo');
if (logo) {
  const eye = logo.querySelector('.dcw-eye');
  const pupil = eye.querySelector('.dcw-pupil');
  const iris = eye.querySelector('.dcw-iris');
  const eyeCenterX = pupil.cx.baseVal.value;
  const eyeCenterY = pupil.cy.baseVal.value;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const maxTravel = 15;
  let latestPointer;
  let pendingFrame = null;
  let blink;

  function updatePupil() {
    pendingFrame = null;
    const matrix = logo.getScreenCTM();
    if (!matrix || !latestPointer || motion.matches) return;

    const target = new DOMPoint(latestPointer.clientX, latestPointer.clientY).matrixTransform(matrix.inverse());
    const dx = (target.x - eyeCenterX) / 7;
    const dy = (target.y - eyeCenterY) / 7;
    const scale = Math.min(1, maxTravel / (Math.hypot(dx, dy) || 1));
    iris.setAttribute('transform', `translate(${dx * scale} ${dy * scale})`);
  }

  function centerPupil() {
    latestPointer = null;
    if (pendingFrame !== null) cancelAnimationFrame(pendingFrame);
    pendingFrame = null;
    iris.removeAttribute('transform');
  }

  document.addEventListener('pointermove', (event) => {
    if (motion.matches || event.pointerType === 'touch') return;
    latestPointer = event;
    if (pendingFrame === null) pendingFrame = requestAnimationFrame(updatePupil);
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', centerPupil);
  window.addEventListener('blur', centerPupil);
  motion.addEventListener('change', () => {
    centerPupil();
    blink?.cancel();
  });

  document.addEventListener('click', () => {
    if (motion.matches) return;
    blink?.cancel();
    blink = eye.animate([
      { transform: 'scaleY(1)', offset: 0, easing: 'ease-in-out' },
      { transform: 'scaleY(.06)', offset: .4 },
      { transform: 'scaleY(.06)', offset: .6, easing: 'ease-in-out' },
      { transform: 'scaleY(1)', offset: 1 }
    ], { duration: 280 });
  });
}
