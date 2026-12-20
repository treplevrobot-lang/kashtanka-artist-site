(() => {
  const header = document.querySelector('.masthead');
  const nav = header && header.querySelector('.nav');
  if (!nav || header.querySelector('.menu-toggle')) return;

  const mobile = matchMedia('(max-width: 830px)');
  const en = document.documentElement.lang === 'en';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'menu-toggle';
  button.append(document.createElement('span'));
  nav.id = nav.id || 'site-navigation';
  button.setAttribute('aria-controls', nav.id);

  function toggle(open) {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open
      ? (en ? 'Close menu' : 'Закрыть меню')
      : (en ? 'Open menu' : 'Открыть меню'));
  }
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  toggle(false);
  nav.before(button);
  button.addEventListener('click', () => toggle(!isOpen()));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) toggle(false);
  });
  document.addEventListener('click', event => {
    if (isOpen() && !header.contains(event.target)) toggle(false);
  });
  header.addEventListener('focusout', event => {
    if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (isOpen() && event.key === 'Escape') {
      toggle(false);
      button.focus();
    }
  });
  mobile.addEventListener('change', () => toggle(false));
  window.addEventListener('pageshow', () => toggle(false));
})();
