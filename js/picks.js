/* Service picks.

   Services page: every card marked [data-pick="Name"] gets an "add to
   my weekend" toggle, and the picker card ([data-picker]) gets one
   choice per card. Both toggle the same list, so they always agree.

   Every page: when the enquiry modal opens, the picks are listed in it
   and sent in its hidden "services" field (also in netlify-forms.html).

   The list lives in sessionStorage so it survives a reload or a trip to
   another page; if storage is blocked it simply lasts for the visit. */

const KEY = 'pp-picks';

function load() {
  try {
    const list = JSON.parse(sessionStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
function save(list) {
  try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode: keep it in memory */ }
}

const svg = (tag, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};

// the ring: a plus that turns into a tick when picked (css/services.css)
function ring() {
  const span = el('span', 'pick-ring');
  span.setAttribute('aria-hidden', 'true');
  const icon = svg('svg', { viewBox: '0 0 20 20' });
  icon.append(svg('path', { class: 'i-plus', d: 'M10 4.5v11M4.5 10h11' }), svg('path', { class: 'i-tick', d: 'M4.5 10.5l3.6 3.6 7.4-8.2' }));
  span.append(icon);
  return span;
}

function addButton(name) {
  const btn = el('button', 'svc-add');
  btn.type = 'button';
  btn.dataset.pickToggle = name;
  const text = el('span', 'svc-add__text');
  text.append(el('span', 'svc-add__off', 'Add to my weekend'), el('span', 'svc-add__on', 'Added to my weekend'));
  btn.append(ring(), text, el('span', 'visually-hidden', `: ${name}`));
  return btn;
}

function choice(name) {
  const li = el('li');
  const btn = el('button', 'choice');
  btn.type = 'button';
  btn.dataset.pickToggle = name;
  btn.append(ring(), el('span', null, name));
  li.append(btn);
  return li;
}

function countText(n) {
  if (!n) return 'Nothing picked yet, and that’s fine too.';
  return `${n} ${n === 1 ? 'pick' : 'picks'}. We’ll see ${n === 1 ? 'it' : 'them'} when you send your weekend.`;
}

export function initPicks() {
  const cards = [...document.querySelectorAll('[data-pick]')];
  const names = cards.map((c) => c.dataset.pick);
  let picks = load();
  // on the services page, forget anything that is no longer a service
  if (names.length) picks = picks.filter((p) => names.includes(p));

  for (const card of cards) {
    (card.querySelector('.svc-item__text') || card).append(addButton(card.dataset.pick));
  }
  const picker = document.querySelector('[data-picker]');
  if (picker) picker.append(...names.map(choice));
  const count = document.querySelector('[data-pick-count]');

  const render = () => {
    for (const btn of document.querySelectorAll('[data-pick-toggle]')) {
      btn.setAttribute('aria-pressed', String(picks.includes(btn.dataset.pickToggle)));
    }
    if (count) {
      count.textContent = countText(picks.length);
      count.classList.toggle('has-picks', picks.length > 0);
    }
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pick-toggle]');
    if (!btn) return;
    const name = btn.dataset.pickToggle;
    // keep the page's order, whichever order they were picked in
    picks = picks.includes(name)
      ? picks.filter((p) => p !== name)
      : names.length ? names.filter((n) => n === name || picks.includes(n)) : [...picks, name];
    save(picks);
    render();
  });

  render();

  // the enquiry modal: list the picks and send them with the form
  const modal = document.getElementById('inquiry-modal');
  const box = modal?.querySelector('[data-modal-picks]');
  const field = modal?.querySelector('input[name="services"]');
  if (!modal) return;
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-open-inquiry]')) return;
    if (field) field.value = picks.join(', ');
    if (!box) return;
    const list = box.querySelector('ul');
    list.replaceChildren(...picks.map((p) => el('li', null, p)));
    box.hidden = picks.length === 0;
  }, true);   // capture: filled in before the modal opens
}
