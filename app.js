const SITE = {"name": "SolarNest Energy", "formTitle": "Quote request", "formSelectLabel": "Home type", "defaultSummary": "A roof check takes 40 minutes and costs nothing. You get exact figures, not a sales script."};
const ITEMS = [{"id": "panel-440", "tag": "Panels", "name": "440W Glass-Glass Panel", "desc": "Bifacial, hail-tested, 25-year warranty.", "price": 189, "img": "assets/panel.jpg"}, {"id": "battery-10", "tag": "Storage", "name": "Home Battery 10 kWh", "desc": "Evenings powered by your own afternoon.", "price": 5200, "img": "assets/battery.jpg"}, {"id": "inverter", "tag": "Inverter", "name": "Hybrid Inverter 8 kW", "desc": "Battery-ready, app monitoring included.", "price": 1450, "img": "assets/inverter.jpg"}, {"id": "wallbox", "tag": "Charging", "name": "Wallbox 11 kW", "desc": "Charges the car from surplus sunshine first.", "price": 890, "img": "assets/charger.jpg"}, {"id": "heatpump", "tag": "Heating", "name": "Heat Pump, Solar-Ready", "desc": "Runs hardest when your roof produces most.", "price": 9800, "img": "assets/heatpump.jpg"}, {"id": "install-pack", "tag": "Service", "name": "Installation & Grid Paperwork", "desc": "Scaffolding, mounting, registration — handled.", "price": 1600, "img": "assets/install.jpg"}];
const SOLAR = {"orientations": [{"label": "South", "factor": 1.0}, {"label": "South-East / West", "factor": 0.94}, {"label": "East–West", "factor": 0.86}, {"label": "North-ish", "factor": 0.68}]};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const eur = n => '€' + Math.round(n).toLocaleString('en-US');

/* nav */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), {passive:true});
$('#burger').onclick = () => $('#nav-links').classList.toggle('open');
$$('#nav-links a').forEach(a => a.onclick = () => $('#nav-links').classList.remove('open'));

/* pinned hero scroll-zoom */
const heroPin = $('.hero-pin'), heroImg = $('#hero-img'), heroText = $('#hero-text'),
      heroShade = $('#hero-shade'), heroMeta = $('#hero-meta');
let ticking = false;
function heroZoom(){
  const total = Math.max(1, heroPin.offsetHeight - innerHeight);
  const p = Math.min(1, Math.max(0, scrollY / total));
  heroImg.style.transform = `scale(${1.02 + p * 0.55})`;
  heroImg.style.objectPosition = `center ${62 - p * 14}%`;
  const fade = Math.max(0, 1 - p * 1.9);
  heroText.style.opacity = fade;
  heroText.style.transform = `translateY(${-p * 90}px)`;
  heroMeta.style.opacity = fade;
  heroShade.style.background = `linear-gradient(180deg,rgba(8,8,8,${.55 + p*.3}),rgba(8,8,8,${.08 + p*.35}) 38%,rgba(8,8,8,.92) 90%)`;
  ticking = false;
}
addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(heroZoom); } }, {passive:true});
heroZoom();

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.12});
$$('.reveal').forEach(el => io.observe(el));

/* toast */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

/* cart + drawer */
const cart = new Map();
let cartHook = null;
function cartCount(){ return [...cart.values()].reduce((s,i) => s + i.qty, 0); }
function cartTotal(){ return [...cart.values()].reduce((s,i) => s + i.price * i.qty, 0); }
function renderCart(bump){
  const badge = $('#cart-badge');
  badge.textContent = cartCount();
  if(bump){ badge.classList.add('bump'); setTimeout(() => badge.classList.remove('bump'), 340); }
  $('#drawer-total').textContent = eur(cartTotal());
  $('#drawer-empty').style.display = cart.size ? 'none' : 'block';
  $('#drawer-order').disabled = !cart.size;
  $('#drawer-list').innerHTML = [...cart.entries()].map(([key,i]) => `
    <li>${i.img ? `<img src="${i.img}" alt="">` : ''}
      <div class="d-info"><b>${i.name}</b><span>${i.price ? eur(i.price) + ' each' : 'On request'}</span></div>
      <div class="stepper">
        <button data-dec="${key}" aria-label="Less">−</button><span>${i.qty}</span>
        <button data-inc="${key}" aria-label="More">+</button>
      </div>
      <b>${i.price ? eur(i.price * i.qty) : '—'}</b>
    </li>`).join('');
  $$('[data-inc]').forEach(b => b.onclick = () => changeQty(b.dataset.inc, 1));
  $$('[data-dec]').forEach(b => b.onclick = () => changeQty(b.dataset.dec, -1));
  syncRailButtons();
}
function changeQty(key, d){
  const i = cart.get(key); if(!i) return;
  if(cartHook && cartHook(key, d) === false) return;
  i.qty += d;
  if(i.qty <= 0) cart.delete(key);
  renderCart(false);
}
function addToCart(key, item, silent){
  if(cart.has(key)) cart.get(key).qty++;
  else cart.set(key, {...item, qty:1});
  renderCart(true);
  if(!silent) toast(item.name + ' added');
}
const drawer = $('#drawer'), shade = $('#drawer-shade');
function openDrawer(o){ drawer.classList.toggle('on', o); shade.classList.toggle('on', o); }
$('#cart-btn').onclick = () => openDrawer(true);
$('#drawer-close').onclick = () => openDrawer(false);
shade.onclick = () => openDrawer(false);
addEventListener('keydown', e => { if(e.key === 'Escape') openDrawer(false); });
$('#drawer-order').onclick = () => {
  const lines = [SITE.name + ' — Order / Enquiry',
    ...[...cart.values()].map(i => `${i.qty} × ${i.name}${i.price ? ' — ' + eur(i.price * i.qty) : ''}`),
    'Total: ' + eur(cartTotal()) + ' (demo prices)'];
  open('https://wa.me/923012481127?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your order');
};

/* rail */
$('#rail').innerHTML = ITEMS.map(i => `
  <article class="rail-card">
    <div class="img-wrap"><img src="${i.img}" alt="${i.name}" loading="lazy" draggable="false"></div>
    <div class="rc-body"><span class="rc-tag">${i.tag}</span><h3>${i.name}</h3><p>${i.desc}</p>
      <div class="rc-foot"><span>${i.price ? eur(i.price) : 'Reference'}<small>${i.price ? 'demo price' : 'tap + to enquire'}</small></span>
      <button class="add-btn" data-rail="${i.id}" aria-label="Add ${i.name}">+</button></div>
    </div>
  </article>`).join('');
function syncRailButtons(){
  $$('[data-rail]').forEach(b => {
    const inCart = cart.has(b.dataset.rail);
    b.classList.toggle('added', inCart);
    b.textContent = inCart ? '✓' : '+';
  });
}
$$('[data-rail]').forEach(b => b.onclick = () => {
  const i = ITEMS.find(x => x.id === b.dataset.rail);
  addToCart(i.id, {name:i.name, price:i.price, img:i.img});
});
const rail = $('#rail');
$('#rail-next').onclick = () => rail.scrollBy({left:430, behavior:'smooth'});
$('#rail-prev').onclick = () => rail.scrollBy({left:-430, behavior:'smooth'});
let dragging = false, startX = 0, startScroll = 0;
rail.addEventListener('pointerdown', e => { dragging = true; startX = e.clientX; startScroll = rail.scrollLeft; rail.classList.add('dragging'); });
addEventListener('pointermove', e => { if(dragging) rail.scrollLeft = startScroll - (e.clientX - startX); });
addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });

/* booking / enquiry form */
let summaryText = '';
function setSummary(t){ summaryText = t; const el = $('#book-summary'); if(el) el.textContent = t; }
const dateInput = $('#f-date');
if(dateInput) dateInput.min = new Date().toISOString().split('T')[0];
$('#book-form').addEventListener('submit', e => {
  e.preventDefault();
  const lines = [SITE.name + ' — ' + SITE.formTitle,
    'Name: ' + $('#f-name').value,
    'Date: ' + $('#f-date').value,
    SITE.formSelectLabel + ': ' + $('#f-select').value];
  if(summaryText) lines.push(summaryText);
  if(cart.size) lines.push('Items: ' + [...cart.values()].map(i => `${i.qty} × ${i.name}`).join(', ') + ' — ' + eur(cartTotal()));
  open('https://wa.me/923012481127?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp — nothing is confirmed until we reply');
});
renderCart(false);

/* ---- solar savings calculator core ---- */
let orient = SOLAR.orientations[0];
$('#solar-orient').innerHTML = SOLAR.orientations.map((o,i) =>
  `<button class="pill ${i === 0 ? 'active' : ''}" data-orient="${i}">${o.label}</button>`).join('');
function renderSolar(){
  const roof = +$('#solar-roof').value, bill = +$('#solar-bill').value;
  $('#solar-roof-out').textContent = roof + ' m²';
  $('#solar-bill-out').textContent = eur(bill) + ' / month';
  const panels = Math.max(4, Math.floor(roof / 2.1));
  const kwp = panels * 0.44;
  const battery = $('#solar-battery').checked;
  const yieldKwh = kwp * 980 * orient.factor;
  const selfUse = battery ? 0.85 : 0.62;
  const savings = Math.min(bill * 12, yieldKwh * selfUse * 0.34 + yieldKwh * (1 - selfUse) * 0.082);
  const price = kwp * 1450 + 1600 + (battery ? 5200 : 0);
  const payback = price / Math.max(1, savings);
  $('#solar-panels').textContent = panels + ' panels · ' + kwp.toFixed(1) + ' kWp';
  $('#solar-yield').textContent = Math.round(yieldKwh).toLocaleString('en-US') + ' kWh / year';
  $('#solar-savings').textContent = eur(savings) + ' / year';
  $('#solar-price').textContent = eur(price);
  $('#solar-payback').textContent = payback.toFixed(1) + ' years';
  $('#solar-progress').style.width = Math.min(100, savings / (bill * 12) * 100) + '%';
  $('#solar-hint').textContent = 'Covers about ' + Math.round(savings / (bill * 12) * 100) + '% of your current bill' +
    (battery ? ' with the battery storing your evenings.' : '. A battery would push this higher.');
  setSummary(`Solar estimate: ${roof} m² roof, ${eur(bill)}/month bill, ${orient.label} — ${panels} panels (${kwp.toFixed(1)} kWp)${battery ? ' + battery' : ''}, about ${eur(price)}, saving roughly ${eur(savings)}/year, payback ~${payback.toFixed(1)} years. Indicative only.`);
}
$$('[data-orient]').forEach(b => b.onclick = () => {
  $$('[data-orient]').forEach(x => x.classList.remove('active')); b.classList.add('active');
  orient = SOLAR.orientations[+b.dataset.orient]; renderSolar();
});
$('#solar-roof').addEventListener('input', renderSolar);
$('#solar-bill').addEventListener('input', renderSolar);
$('#solar-battery').addEventListener('change', renderSolar);
renderSolar();
