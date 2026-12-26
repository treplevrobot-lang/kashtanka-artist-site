const gallery = document.querySelector('.gallery');
const mainLink = gallery.querySelector('.full-photo');
const mainPhoto = mainLink.querySelector('img');
const caption = gallery.querySelector('figcaption');
const thumbnails = gallery.querySelector('.thumbnails');
const viewer = document.querySelector('#photo-viewer');

thumbnails.addEventListener('click', event => {
    const thumbnail=event.target.closest('a');
    if(!thumbnail)return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const photo = thumbnail.querySelector('img');
    for (const item of thumbnails.querySelectorAll('a')) item.removeAttribute('aria-current');
    thumbnail.setAttribute('aria-current', 'true');
    mainLink.href = thumbnail.href;
    mainPhoto.src = thumbnail.href;
    mainPhoto.alt = photo.alt;
    caption.textContent = thumbnail.dataset.caption;
    window.linkPeople?.(caption);
});

mainLink.addEventListener('click', event => {
  if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const image = viewer.querySelector('img');
  image.src = mainPhoto.src;
  image.alt = mainPhoto.alt;
  viewer.querySelector('p').textContent = caption.textContent;
  window.linkPeople?.(viewer.querySelector('p'));
  viewer.showModal();
});

viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

function revealSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement) section.open = true;
}
window.addEventListener('hashchange', revealSection);
revealSection();
