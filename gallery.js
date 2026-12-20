const gallery = document.querySelector('.gallery');
const mainLink = gallery.querySelector('.full-photo');
const mainPhoto = mainLink.querySelector('img');
const caption = gallery.querySelector('figcaption');
const thumbnails = gallery.querySelectorAll('.thumbnails a');
const viewer = document.querySelector('#photo-viewer');

for (const thumbnail of thumbnails) {
  thumbnail.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const photo = thumbnail.querySelector('img');
    for (const item of thumbnails) item.removeAttribute('aria-current');
    thumbnail.setAttribute('aria-current', 'true');
    mainLink.href = thumbnail.href;
    mainPhoto.src = thumbnail.href;
    mainPhoto.alt = photo.alt;
    caption.textContent = thumbnail.dataset.caption;
  });
}

mainLink.addEventListener('click', event => {
  if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const image = viewer.querySelector('img');
  image.src = mainPhoto.src;
  image.alt = mainPhoto.alt;
  viewer.querySelector('p').textContent = caption.textContent;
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
