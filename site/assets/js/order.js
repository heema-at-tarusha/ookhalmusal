// Spice basket and order form (specs/001-landing-page).
(() => {
  const orderNumber = window.OM_CONFIG.orderWhatsApp;
  const $ = (selector) => document.querySelector(selector);
  const packs = (n) => n + (n === 1 ? ' pack' : ' packs');

  const cart = new Map();
  const grindOf = (name) => $(`.item[data-n="${name}"] input:checked`).value;
  const bar = $('.bar');
  const basket = $('.basket');
  const msg = $('.msg');
  const sent = $('.sent');
  let orderInView = false;

  const analyticsItems = () => [...cart].map(([name, quantity]) => ({ item_name: name, quantity }));

  function draw() {
    let total = 0;
    basket.replaceChildren();
    for (const [name, count] of cart) {
      total += count;
      const row = document.createElement('li');
      const label = document.createElement('span');
      const amount = document.createElement('strong');
      label.textContent = name + ', ' + grindOf(name).toLowerCase();
      amount.textContent = packs(count);
      row.append(label, amount);
      basket.append(row);
    }
    if (!total) {
      const row = document.createElement('li');
      row.className = 'none';
      row.textContent = 'Nothing here yet. Add a spice above to begin.';
      basket.append(row);
    }
    bar.classList.toggle('on', total > 0 && !orderInView);
    bar.firstChild.textContent = packs(total) + ' added';
  }

  new IntersectionObserver((entries) => {
    orderInView = entries[0].isIntersecting;
    draw();
  }, { threshold: 0.15 }).observe($('#order'));

  document.querySelectorAll('.item').forEach((item) => {
    const name = item.dataset.n;
    const box = item.querySelector('.qty');
    const output = box.querySelector('output');
    const up = box.querySelector('.up');

    const set = (count) => {
      if (count) cart.set(name, count); else cart.delete(name);
      output.textContent = count;
      box.classList.toggle('zero', !count);
      up.textContent = count ? '+' : 'Add';
      sent.hidden = true;
      msg.textContent = '';
      draw();
    };

    up.addEventListener('click', () => {
      set((cart.get(name) || 0) + 1);
      window.track('add_to_cart', { items: [{ item_name: name, quantity: 1 }] });
    });
    // Changing the grind redraws the basket and clears an old preview.
    item.querySelector('.gr').addEventListener('change', () => set(cart.get(name) || 0));
    box.querySelector('.dn').addEventListener('click', () => {
      set(cart.get(name) - 1);
      if (!cart.get(name)) up.focus();
    });
  });

  $('#of').addEventListener('submit', (event) => {
    event.preventDefault();
    sent.hidden = true;
    const value = (id) => $('#' + id).value.trim();

    if (!cart.size) { msg.textContent = 'Add at least one spice first.'; return; }
    for (const [id, prompt] of [['so', 'Tell us your society.'], ['nm', 'Tell us your name.']]) {
      if (!value(id)) { msg.textContent = prompt; $('#' + id).focus(); return; }
    }
    if (value('ph').replace(/\D/g, '').length < 10) {
      msg.textContent = 'Enter a 10-digit phone number.';
      $('#ph').focus();
      return;
    }

    const text = [
      'Hello Ookhal Musal, I would like to order:',
      ...[...cart].map(([name, count]) => '- ' + name + ': ' + packs(count) + ', ' + grindOf(name).toLowerCase() + ' grind'),
      'Society: ' + value('so'),
      'Name: ' + value('nm'),
      'Phone: ' + value('ph'),
    ].join('\n');

    if (orderNumber) {
      window.track('generate_lead', { items: analyticsItems() });
      msg.textContent = 'Opening WhatsApp. Press send there to finish your order.';
      location.href = 'https://wa.me/' + orderNumber + '?text=' + encodeURIComponent(text);
    } else {
      msg.textContent = 'Preview only: ordering is not live yet. This is the message we would receive.';
      sent.textContent = text;
      sent.hidden = false;
    }
  });

  draw();
})();
