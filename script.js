const one = selector => document.querySelector(selector);
const mode = one('#mode'), menu = one('#menu'), nav = one('#nav');
function theme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  mode.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  mode.setAttribute('aria-label', mode.title);
}
try { theme(localStorage.getItem('ry-theme') === 'dark'); } catch {}
mode.addEventListener('click', () => {
  const dark = !document.documentElement.classList.contains('dark');
  theme(dark);
  try { localStorage.setItem('ry-theme', dark ? 'dark' : 'light'); } catch {}
});
function mobileMenu(open) {
  nav.classList.toggle('visible', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => mobileMenu(!nav.classList.contains('visible')));
document.addEventListener('click', event => { if (!menu.contains(event.target)) mobileMenu(false); });
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && nav.classList.contains('visible')) {
    mobileMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => {
  if(!e.target.closest('header')) mobileMenu(false);
});
const links = [...nav.querySelectorAll('a')];
function highlight() {
  let current = links[0];
  for (const link of links) {
    const target = one(link.hash);
    if (target.getBoundingClientRect().top <= Math.max(105, innerHeight * .24)) {
      if (link.hash === '#education' && innerWidth > 760 && location.hash !== '#education') continue;
      current = link;
    }
  }
  for (const link of links) {
    if(link === current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlight, {passive:true});
window.addEventListener('resize', () => { mobileMenu(false); highlight(); });
window.addEventListener('hashchange', highlight);
window.addEventListener('load', highlight);
for (const button of document.querySelectorAll('[data-open]')) {
  const dialog = document.getElementById(button.dataset.open);
  button.addEventListener('click', () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close();});
}
let clearNote;
one('#copy').addEventListener('click', async () => {
  const text = one('.contactlinks a').textContent.trim();
  const note = one('#feedback');
  try {
    await navigator.clipboard.writeText(text);
    note.textContent = 'Email copied';
  } catch {
    const select = window.getSelection();
    select.selectAllChildren(one('.contactlinks a'));
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    note.textContent = copied ? 'Email copied' : 'Email selected. Use Copy.';
    if (copied) select.removeAllRanges();
  }
  clearTimeout(clearNote);
  clearNote = setTimeout(() => note.textContent = '', 2400);
});
