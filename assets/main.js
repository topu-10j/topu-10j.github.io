document.getElementById('footer-year').textContent = new Date().getFullYear();
const get = id => document.getElementById(id);
const element = (tag, text, className) => Object.assign(document.createElement(tag), {
  textContent: text || '', className: className || ''
});
function webUrl(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const localPreview = location.hostname === '127.0.0.1' && location.pathname.startsWith('/preview/');
    const publicAsset = /^\/(?:uploads|assets)\//.test(value);
    const url = new URL(localPreview && publicAsset ? value.slice(1) : value, document.baseURI);
    return ['https:', 'http:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}
function appendLink(parent, label, value) {
  const url = webUrl(value);
  if (!url) return;
  const anchor = element('a', label);
  anchor.href = url.href;
  parent.append(anchor);
}
function filters(id, labels, update) {
  const parent = get(id);
  parent.replaceChildren();
  for (const label of labels) {
    const button = element('button', label);
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      for (const option of parent.children) option.setAttribute('aria-pressed', String(option === button));
      update(label);
    });
    parent.append(button);
  }
  parent.firstElementChild?.click();
}
function showDetail(item, type) {
  const dialog = get('detail');
  get('detail-title').textContent = item.title;
  const body = get('detail-body');
  body.replaceChildren();
  if (type === 'projects' || type === 'research') {
    if (item.overview || item.summary) body.append(element('p', item.overview || item.summary));
    if (item.contribution) body.append(element('h3', 'My contribution'), element('p', item.contribution));
  }
  const file = webUrl(item.attachment) || webUrl(item.image);
  const isImage = file && /\.(?:png|jpe?g|webp|gif|avif)$/i.test(file.pathname);
  if (isImage) {
    const image = element('img');
    image.src = file.href;
    image.alt = item.title;
    body.append(image);
  } else if (file?.origin === location.origin && /\.pdf$/i.test(file.pathname)) {
    const preview = element('iframe');
    preview.title = item.title;
    preview.src = file.href;
    body.append(preview);
  }
  const links = element('div', '', 'text-links');
  if (file) appendLink(links, 'Open attached file ↗', file.href);
  appendLink(links, type === 'projects' ? 'Source ↗' : 'Official record ↗', item.url);
  appendLink(links, 'Live demo ↗', item.demo);
  body.append(links);
  dialog.showModal();
}
function renderCards(id, entries, type, empty, mixed = false) {
  const parent = get(id);
  parent.replaceChildren();
  if (!entries.length && empty) {
    parent.append(element(parent.localName === 'ol' ? 'li' : 'p', empty));
    return;
  }
  for (const entry of entries) {
    const {item, type: kind} = mixed ? entry : {item: entry, type};
    const card = element('article', '', 'card');
    
    const picture = webUrl(item.image);
    const attachment = webUrl(item.attachment);
    const certificate = picture || (
      attachment && /\.(png|jpe?g|webp|gif|avif)$/i.test(attachment.pathname)
        ? attachment : null
    );
    const thumbnail = kind === 'achievements' ? certificate
      : kind === 'projects' ? picture : null;
    if (thumbnail) {
      const image = element('img');
      
      image.src = thumbnail.href;
      if (kind === 'achievements') {
        image.style.cssText = 'display:block;width:auto;max-width:100%;height:auto;max-height:120px;aspect-ratio:auto;object-fit:contain';
      }
      image.alt = item.title + ' preview';
      image.loading = 'lazy';
      card.append(image);
    }
    const metadata = [id === 'featured-list' && (kind === 'research' ? 'Research' : 'Project'), item.year, item.category, item.issuer, item.language].filter(Boolean).join(' · ');
    if (metadata) card.append(element('p', metadata, 'card-meta'));
    card.append(element('h3', item.title));
    if (item.summary) card.append(element('p', item.summary));
    if (kind === 'projects' && item.contribution) card.append(element('p', 'My contribution: ' + item.contribution));
    const links = element('div', '', 'text-links');
    if (kind === 'projects' && (item.summary || item.contribution || item.overview || item.image || item.attachment)) {
      const button = element('button', 'Overview', 'button secondary');
      button.addEventListener('click', () => showDetail(item, kind));
      links.append(button);
    }
    if (kind === 'achievements' && (webUrl(item.attachment) || webUrl(item.image))) {
      const button = element('button', /certif/i.test(item.category || '') ? 'View certificate' : 'Preview attachment', 'button secondary');
      button.addEventListener('click', () => showDetail(item, kind));
      links.append(button);
    }
    if (kind === 'research' && item.summary) {
      const overview = element('button', 'Overview', 'button secondary');
      overview.addEventListener('click', () => showDetail(item, kind));
      links.append(overview);
    }
    if (kind === 'research') appendLink(links, 'Open document ↗', item.attachment);
    const label = kind === 'research' ? 'Read more' : kind === 'projects' ? 'Source' :
      /certif/i.test(item.category || '') ? 'Verify credential' : /compet|hackathon|ctf/i.test(item.category || '') ? 'View result' : 'Official record';
    appendLink(links, label + ' ↗', item.url);
    if (kind === 'projects') appendLink(links, 'Demo ↗', item.demo);
    if (links.childNodes.length) card.append(links);
    if (parent.localName === 'ol') {
      const row = element('li');
      row.append(card);
      parent.append(row);
    } else parent.append(card);
  }
}
function renderProfile(profile) {
  for (const [field, id] of Object.entries({brand:'brand',name:'name',badge:'badge',headline:'headline',intro:'intro',about:'bio',affiliation:'affiliation',location:'location'})) {
    if (typeof profile[field] === 'string') get(id).textContent = profile[field];
  }
  const name = get('name').textContent;
  get('footer-name').textContent = name;
  get('copyright-name').textContent = name;
  const words = name.trim().split(/\s+/);
  get('initials').textContent = ((words[1] || words[0])[0] || '') + (words.at(-1)[0] || '');
  document.title = name + ' · Cybersecurity Portfolio';
  for (const [id, url] of [['portrait', webUrl(profile.photo) || webUrl(profile.avatar)]]) {
    if (!url) continue;
    const image = get(id);
    image.alt = 'Portrait of ' + name;
    image.addEventListener('load', () => { image.hidden = false; });
    image.addEventListener('error', () => {
      const fallback = webUrl(profile.avatar);
      if (fallback && image.src !== fallback.href) image.src = fallback.href;
      else image.hidden = true;
    });
    image.src = url.href;
  }
  for (const cv of document.querySelectorAll('[data-cv]')) {
    const file = webUrl(profile.cv);
    cv.hidden = !file;
    if (file) cv.href = file.href;
  }
  for (const skill of (profile.skills || '').split(/[·\n]/).map(s => s.trim()).filter(Boolean)) {
    get('skills').append(element('li', skill));
  }
  for (const id of ['hero-links', 'contact-links', 'footer-links']) {
    const links = get(id);
    links.replaceChildren();
    for (const link of profile.links || []) appendLink(links, link.label + ' ↗', link.url);
  }
  const contact = get('contact');
  const phone = (profile.phone || '').replace(/[ ()-]/g, '');
  if (/^\+?\d{7,15}$/.test(phone)) {
    const link = element('a', 'Call · ' + profile.phone, 'contact-phone');
    link.href = 'tel:' + (/^01\d{9}$/.test(phone) ? '+880' + phone.slice(1) : phone);
    contact.append(link);
  }
  const whatsapp = (profile.whatsapp || '').replace(/[^\d]/g, '');
  if (/^[1-9]\d{6,14}$/.test(whatsapp)) {
    const link = element('a', 'WhatsApp ↗', 'whatsapp');
    link.href = 'https://wa.me/' + whatsapp;
    contact.append(link);
  }
  const email = profile.email;
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const address = element('a', email);
    address.href = 'mailto:' + email;
    const copy = element('button', 'Copy email', 'button secondary');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        get('copy-status').textContent = 'Email copied.';
      } catch {
        get('copy-status').textContent = 'Select the email address and copy it.';
      }
    });
    get('contact').append(address, copy);
  }
  appendLink(get('contact'), 'PGP public key ↗', profile.pgp);
}
const researchCategories = ['Academic Papers', 'Bug Bounty Write-ups'];
const projectCategories = ['Cyber Security Tools', 'Academic & Hackathon Projects'];
const featuredGroups = {research: [], projects: []};
function compareNewest(a, b) {
  return (b.item.addedAt || 0) - (a.item.addedAt || 0) || a.ordinal - b.ordinal;
}
function stack(entries, type) {
  return entries.slice().reverse().map((item, ordinal) => ({item, type, ordinal})).sort(compareNewest);
}
function paginate(id, rows, count, empty) {
  const grid = get(id);
  let button = get(id + '-more');
  if (!button) {
    button = element('button', 'Show more', 'button secondary more');
    button.id = id + '-more';
    button.setAttribute('aria-controls', id);
    grid.after(button);
  }
  let visible = count;
  function draw(moveFocus = false) {
    renderCards(id, rows.slice(0, visible), '', empty, true);
    button.hidden = visible >= rows.length;
    if (moveFocus) {
      const first = grid.children[visible - count];
      if (first) { first.tabIndex = -1; first.focus(); }
    }
  }
  button.onclick = () => { visible += count; draw(true); };
  draw();
}
function renderCollection(entries, type, labels, empty) {
  const rows = stack(entries, type);
  featuredGroups[type] = rows.filter(row => row.item.featured);
  const featured = [...featuredGroups.research, ...featuredGroups.projects].sort(compareNewest);
  get('featured-work').hidden = !featured.length;
  paginate('featured-list', featured, 3);
  const key = type === 'projects' ? 'project' : type;
  filters(key + '-filters', ['All', ...labels], category => {
    paginate(key + '-list', rows.filter(row => (category === 'All' || row.item.category === category)), 6, empty);
  });
}
function renderResearch(entries) {
  renderCollection(entries, 'research', researchCategories, 'No research entries to show.');
}
function renderProjects(entries) {
  renderCollection(entries, 'projects', projectCategories, 'No projects in this collection yet.');
}
function renderAchievements(entries) {
  const rows = stack(entries, 'achievements');
  renderCards('achievement-featured', rows.filter(row => row.item.featured).slice(0, 3).map(row => row.item), 'achievements');
  const categories = [...new Set(rows.map(row => row.item.category).filter(Boolean))];
  filters('achievement-filters', ['All', ...categories], category => {
    paginate('achievement-list', rows.filter(row => category === 'All' || row.item.category === category), 10, 'No achievements to show.');
  });
  get('achievement-filters').hidden = !categories.length;
}
async function load(name, render) {
  try {
    const response = await fetch('data/' + name + '.json');
    if (!response.ok) throw Error(name);
    render(await response.json());
  } catch {
    get('load-error').hidden = false;
  }
}
load('profile', renderProfile);
load('research', data => renderResearch(data.entries || []));
load('projects', data => renderProjects(data.entries || []));
load('achievements', data => renderAchievements(data.entries || []));
const menu = get('menu');
const nav = get('navigation');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const sectionLinks = Array.from(nav.querySelectorAll('a[href^="#"]'));
const sections = sectionLinks.map(link => document.getElementById(link.hash.slice(1)));
const header = document.querySelector('.site-header');
let activeIndex = -1;
let framePending = false;

function markSection() {
  framePending = false;
  const marker = header.getBoundingClientRect().bottom + Math.min(100, innerHeight * .15);
  let index = 0;
  for (let i = 1; i < sections.length; i++) {
    if (sections[i].getBoundingClientRect().top > marker) break;
    index = i;
  }
  // The final section can be too short to reach the header before scrolling ends.
  if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    index = sections.length - 1;
  }
  if (activeIndex === index) return;
  if (activeIndex !== -1) sectionLinks[activeIndex].removeAttribute('aria-current');
  sectionLinks[index].setAttribute('aria-current', 'location');
  activeIndex = index;
  for (const link of sectionLinks) {
    if (link !== sectionLinks[index] && link.hasAttribute('aria-current')) link.removeAttribute('aria-current');
  }
}
function queueSectionUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(markSection);
}
window.addEventListener('scroll', queueSectionUpdate, {passive: true});
for (const event of ['resize', 'pageshow', 'hashchange']) window.addEventListener(event, queueSectionUpdate);
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(queueSectionUpdate);
  for (const target of [header, ...sections]) observer.observe(target);
}
markSection();
