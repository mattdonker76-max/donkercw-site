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

/* ---------- State requirements (Encryption page) ----------
   Add a state by adding an entry keyed by its name: [area, citation, description].
   Leave the citation empty ('') for a row that has no statute to cite. */
const noRadioLaw = ['Radio', '', 'No state law specific to radio encryption found as of December 2026. The FBI’s CJIS Security Policy still applies.'];
const stateLaws = {
  Arizona: [
    noRadioLaw,
    ['IT', 'A.R.S. 18-551 · 18-552', 'Breach notification law for businesses and government agencies. It applies only to data that was neither encrypted nor redacted. Affected residents must hear within 45 days. A breach touching more than 1,000 residents also goes to the Attorney General and the Arizona Department of Homeland Security.']
  ],
  Colorado: [
    ['Radio', 'C.R.S. 24-6-502', 'A law enforcement agency that encrypts all of its radio communications must create a communications access policy, in collaboration with Colorado-based media outlets, that governs media access to its radio traffic.'],
    ['IT', 'C.R.S. 6-1-713.5 (businesses) · 24-73-102 (government)', 'Organizations holding Coloradans’ personal identifying information must maintain reasonable security procedures and practices appropriate to the information and the size of the organization.'],
    ['IT', 'C.R.S. 6-1-716 (businesses) · 24-73-103 (government)', 'Breach notification law. A breach of encrypted data still must be disclosed if the encryption key or other means to decrypt it was also taken. Notice to affected residents is due within 30 days.']
  ],
  Kansas: [
    noRadioLaw,
    ['IT', 'K.S.A. 50-6,139b', 'Anyone holding personal information owes it reasonable procedures and practices, and reasonable care to protect it.'],
    ['IT', 'K.S.A. 75-7244 (government)', 'A significant cybersecurity incident at a state agency, county or city goes to the Kansas Information Security Office within 12 hours of discovery. The Kansas criminal justice information system has its own reporting rules for the agencies connected to it.'],
    ['IT', 'K.S.A. 50-7a01 · 50-7a02', 'Breach notification law for businesses and for government bodies at every level. It does not reach information that was encrypted or redacted. Residents must be told as soon as possible, with no fixed number of days. A breach above 1,000 consumers adds a report to the nationwide consumer reporting agencies.']
  ],
  Nebraska: [
    noRadioLaw,
    ['IT', 'Neb. Rev. Stat. 87-808', 'The law expects reasonable security procedures and practices from anyone holding Nebraskans’ computerized personal information, scaled to the data’s sensitivity and the holder’s size. Contracts must pass the same duty to service providers.'],
    ['IT', 'Neb. Rev. Stat. 87-802 · 87-803', 'Breach notification law that reaches government agencies as well as businesses. Encryption stops protecting an organization once the key is taken too. The Attorney General’s notice can’t come later than the residents’ notice, which is due as soon as possible and without unreasonable delay.']
  ],
  'New Mexico': [
    noRadioLaw,
    ['IT', 'NMSA 57-12C-4 · 57-12C-5', 'Reasonable security procedures and practices are the standard for anyone holding personal identifying information, and for the service providers they use.'],
    ['IT', 'NMSA 57-12C-6 · 57-12C-10 · 57-12C-12', 'Breach notification law. Taking the key along with encrypted data still counts as a breach. The outer limit for telling residents is 45 calendar days after discovery, and a breach above 1,000 residents also goes to the Attorney General. State and local government in New Mexico sit outside this Act.']
  ],
  Oklahoma: [
    noRadioLaw,
    ['IT', '24 O.S. 161–166 · 74 O.S. 3113.1 (state agencies)', 'Breach notification law for businesses and government, amended effective January 1, 2026. Encryption gives no cover where the data was read in unencrypted form or the intruder had access to the key. Residents must be told without unreasonable delay. A breach above 500 people also requires a report to the Attorney General within 60 days of notifying them.']
  ],
  Utah: [
    noRadioLaw,
    ['IT', 'Utah Code 13-44-201 (businesses)', 'Reasonable procedures to protect personal information are the duty of any business operating in the state that keeps it.'],
    ['IT', 'Utah Code 63A-19-101 et seq. (government)', 'Utah’s government bodies operate under a required privacy program. A breach reaching 500 or more people goes to the Utah Cyber Center and the Attorney General, and notice to the people affected is owed at any size.'],
    ['IT', 'Utah Code 13-44-202 (non-government)', 'Breach notification law for non-government entities. Encryption, or another method that leaves the data unreadable, takes personal information outside the law. Notice to residents has no day count; it is due in the most expedient time possible without unreasonable delay. A breach of 500 or more residents adds reports to the Attorney General and the Utah Cyber Center.']
  ],
  Wyoming: [
    noRadioLaw,
    ['IT', 'W.S. 40-12-501 · 40-12-502', 'Breach notification law for individuals and commercial entities doing business in Wyoming. The statute names no exemption for encrypted data; it turns on whether data was redacted. Residents must be told as soon as possible and without unreasonable delay. Whether it reaches government bodies is not spelled out.']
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
      row.append(element('small', area));
      if (citation) row.append(element('b', citation));
      row.append(element('p', description));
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
