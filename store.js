const collectionNav = document.querySelector('#collection-nav');
const search = document.querySelector('#search');
const products = document.querySelector('#products');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const dialog = document.querySelector('#details');
const variants = document.querySelector('#variants');
const collections = [
  { name: 'Nexo Classic', id: 'classic', tone: '#e8efff', lead: '4502', caption: 'Familiar shapes in Sand, Black and Milky Peach.' },
  { name: 'Nexo Craft', id: 'craft', tone: '#e7eaff', lead: '4929', caption: 'A closer look at texture, straps and stitching.' },
  { name: 'Nexo Gen', id: 'gen', tone: '#dfedff', lead: '9944', caption: 'From crossover straps to bolder profiles.' },
  { name: 'Nexo Lite', id: 'lite', tone: '#e2f3ff', lead: '4250', caption: 'Two styles from the Lite collection.' },
  { name: 'Ladies', id: 'ladies', tone: '#fae6ee', lead: '1269', caption: 'Slim straps, soft tones and statement pairs.' }
];

function filterButton(label, active) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.setAttribute('aria-pressed', String(active));
  return button;
}

function showDetails(item) {
  const detailImage = document.querySelector('#detail-image');
  detailImage.src = item.image;
  detailImage.alt = [item.collection, item.code, item.color].filter(Boolean).join(' ');
  document.querySelector('#detail-collection').textContent = 'NEXO FOOTWEAR';
  document.querySelector('#detail-title').textContent = item.collection;
  document.querySelector('#detail-code').textContent = item.code;
  document.querySelector('#detail-color').textContent = item.color || '';
  document.querySelector('#color-row').hidden = !item.color;

  const colors = catalog.filter(product => product.collection === item.collection && product.code === item.code && product.color);
  if (colors.length > 1 && variants.childElementCount === 0) {
    variants.replaceChildren(...colors.map(product => {
      const button = filterButton(product.color, product === item);
      button.addEventListener('click', () => showDetails(product));
      return button;
    }));
  }
  for (const button of variants.children) {
    button.setAttribute('aria-pressed', String(button.textContent === item.color));
  }
  if (!dialog.open) dialog.showModal();
}

function productCard(item) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.innerHTML = '<span class="card-media"><img loading="lazy" decoding="async" alt=""></span><span class="card-copy"><span class="card-meta"></span><strong></strong><span class="plus" aria-hidden="true">+</span></span>';
  card.querySelector('img').src = item.image;
  card.querySelector('.card-meta').textContent = [item.collection, item.color].filter(Boolean).join(' Â· ');
  card.querySelector('strong').textContent = item.code;
  card.setAttribute('aria-label', ['View', item.collection, 'item', item.code, item.color].filter(Boolean).join(' '));
  card.addEventListener('click', () => openProduct(item));
  return card;
}

function openProduct(item) {
  variants.replaceChildren();
  showDetails(item);
}

const decks = collections.map(collection => {
  const items = catalog.filter(item => item.collection === collection.name);
  const feature = items.find(item => item.code === collection.lead);
  const link = document.createElement('a');
  link.href = '#' + collection.id;
  link.textContent = collection.name;
  collectionNav.append(link);

  const section = document.createElement('section');
  section.className = 'collection';
  section.id = collection.id;
  section.style.setProperty('--tone', collection.tone);
  section.setAttribute('aria-labelledby', collection.id + '-title');
  section.innerHTML = '<header class="collection-cover"><div class="collection-copy"><p class="eyebrow">NEXO FOOTWEAR</p><h2></h2><p class="caption"></p></div><button type="button"><img alt="" loading="lazy" decoding="async"></button></header><div class="grid"></div>';
  const heading = section.querySelector('h2');
  heading.id = collection.id + '-title';
  heading.textContent = collection.name;
  section.querySelector('.caption').textContent = collection.caption;
  const button = section.querySelector('button');
  button.setAttribute('aria-label', 'View ' + collection.name + ' item ' + feature.code);
  button.querySelector('img').src = feature.image;
  button.addEventListener('click', () => openProduct(feature));

  const grid = section.querySelector('.grid');
  const cards = items.map(item => ({ item, node: productCard(item) }));
  grid.append(...cards.map(card => card.node));
  products.append(section);
  return { section, link, cards };
});

function render() {
  const query = search.value.trim();
  let total = 0;
  for (const { section, link, cards } of decks) {
    let matches = 0;
    for (const { item, node } of cards) {
      node.hidden = !item.code.includes(query);
      if (!node.hidden) matches += 1;
    }
    section.hidden = matches === 0;
    link.hidden = section.hidden;
    total += matches;
  }
  products.classList.toggle('searching', Boolean(query));
  count.textContent = `${total} ${total === 1 ? 'product' : 'products'}`;
  empty.hidden = total !== 0;
}

search.addEventListener('input', render);
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
render();

const showcase = document.querySelector('#showcase');
const stage = document.querySelector('#showcase-stage');
const picker = document.querySelector('#slide-picker');
const status = document.querySelector('#slide-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const slides = collections.map(collection => {
  const item = catalog.find(product => product.collection === collection.name && product.code === collection.lead);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'showcase-product';
  button.style.setProperty('--tone', collection.tone);
  button.setAttribute('aria-label', 'View ' + collection.name + ' item ' + item.code);
  button.innerHTML = '<img class="showcase-photo" alt=""><span class="showcase-brand" aria-hidden="true"><img src="logo.png" alt=""><span></span></span>';
  const image = button.querySelector('.showcase-photo');
  image.src = 'banners/' + collection.id + '.jpg';
  image.addEventListener('error', () => {
    button.classList.add('showcase-fallback');
    image.src = item.image;
  }, { once: true });
  button.querySelector('.showcase-brand span').textContent = collection.name.replace(/^Nexo /, '');
  button.addEventListener('click', () => openProduct(item));
  stage.append(button);
  return button;
});
let current = 0;
let playing = !reducedMotion.matches;
let hovered = false;
let timer;
const slideButtons = collections.map((collection, index) => {
  const button = filterButton(collection.name, index === current);
  button.addEventListener('click', () => selectSlide(index));
  picker.append(button);
  return button;
});

function scheduleSlide() {
  clearTimeout(timer);
  if (playing && !hovered && !dialog.open && !document.hidden) {
    timer = setTimeout(() => {
      if (!dialog.open) selectSlide(current + 1);
    }, 4500);
  }
}

function selectSlide(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, position) => {
    slide.hidden = position !== current;
    slideButtons[position].setAttribute('aria-pressed', String(position === current));
  });
  status.textContent = collections[current].name + ', ' + (current + 1) + ' of ' + slides.length;
  scheduleSlide();
}

function setPlaying(value) {
  playing = value;
  status.setAttribute('aria-live', playing ? 'off' : 'polite');
  scheduleSlide();
}

document.querySelector('#previous-slide').addEventListener('click', () => selectSlide(current - 1));
document.querySelector('#next-slide').addEventListener('click', () => selectSlide(current + 1));
showcase.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  hovered = true;
  scheduleSlide();
});
showcase.addEventListener('pointerleave', () => {
  hovered = false;
  scheduleSlide();
});
showcase.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) setPlaying(false);
});
dialog.addEventListener('close', scheduleSlide);
document.addEventListener('visibilitychange', scheduleSlide);
reducedMotion.addEventListener('change', event => {
  if (event.matches) setPlaying(false);
});
setPlaying(playing);
selectSlide(current);

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.18 });
  document.querySelectorAll('.about, .location-copy, .collection-cover').forEach(element => observer.observe(element));
}

