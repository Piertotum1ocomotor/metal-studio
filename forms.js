(() => {
  'use strict';
  const cart = new Map();
  const cartKey = 'studio-metal-v1';
  const validTons = n => Number.isSafeInteger(n) && n > 0 && n <= 999999;
  const validName = s => typeof s === 'string' && s.trim() && s.length <= 500;
  try {
    for (const [name, tons] of JSON.parse(sessionStorage.getItem(cartKey) || '[]')) {
      if (validName(name) && validTons(tons)) cart.set(name, tons);
    }
  } catch { /* Storage may be unavailable in a local preview. */ }

  function count() {
    document.querySelectorAll('[data-count]').forEach(el => el.textContent = cart.size);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', count);
  count();

  function save() {
    count();
    try { sessionStorage.setItem(cartKey, JSON.stringify([...cart])); } catch {}
  }

  window.validPhone = value => {
    const phone = String(value).trim().replace(/[\s()\-]/g, '');
    return /^(?:\+?7|8)?[3489]\d{9}$/.test(phone);
  };

  const modal = document.createElement('dialog');
  modal.className = 'fm-modal';
  modal.setAttribute('aria-labelledby', 'fm-title');
  modal.innerHTML = `
    <div class="fm-panel">
      <div class="fm-heading">
        <h2 id="fm-title" tabindex="-1" autofocus></h2>
        <button type="button" class="fm-icon" aria-label="Закрыть">×</button>
      </div>
      <div class="fm-content"></div>
    </div>`;
  const title = modal.querySelector('h2');
  const content = modal.querySelector('.fm-content');
  const close = () => modal.close();
  modal.querySelector('button').onclick = close;
  modal.onclick = event => { if (event.target === modal) close(); };
  modal.addEventListener('close', () => { if (!modal.open) content.replaceChildren(); });

  function element(tag, className, text) {
    const el = document.createElement(tag);
    el.className = 'fm-' + className;
    if (text != null) el.textContent = text;
    return el;
  }
  function button(label, className, action, ariaLabel) {
    const el = element('button', className, label);
    el.type = 'button';
    el.onclick = action;
    if (ariaLabel) el.setAttribute('aria-label', ariaLabel);
    return el;
  }
  function show(heading, ...children) {
    if (!modal.isConnected) document.body.append(modal);
    title.textContent = heading;
    content.replaceChildren(...children);
    if (!modal.open) modal.showModal();
    title.focus({preventScroll: true});
    modal.scrollTop = 0;
  }

  const submitted = new WeakSet();
  window.demoSubmit = (form, summary) => {
    if (submitted.has(form)) return;
    submitted.add(form);
    const submit = form.querySelector('button[type=submit], input[type=submit], button:not([type])');
    if (submit) submit.disabled = true;
    const unlock = () => {
      submitted.delete(form);
      if (submit) submit.disabled = false;
      form.removeEventListener('input', unlock);
      form.removeEventListener('change', unlock);
    };
    form.addEventListener('input', unlock);
    form.addEventListener('change', unlock);
    show('Заявка подготовлена',
      element('p', 'detail', summary || 'Обратный звонок'),
      button('Закрыть', 'submit', close));
  };

  function attachments(form) {
    const files = [];
    const zone = element('label', 'drop', 'Прикрепите или перетащите файлы');
    const input = element('input', 'file');
    input.type = 'file';
    input.multiple = true;
    zone.append(input);
    const list = element('div', 'files');
    list.setAttribute('aria-live', 'polite');
    function render() {
      list.replaceChildren();
      for (const file of files) {
        const row = element('div', 'row');
        row.append(element('span', 'filename', file.name),
          button('×', 'icon', () => {
            files.splice(files.indexOf(file), 1);
            render();
            input.focus();
          }, 'Убрать ' + file.name));
        list.append(row);
      }
    }
    function attach(incoming) {
      for (const file of incoming) {
        if (!files.some(f => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) files.push(file);
      }
      input.value = '';
      render();
    }
    input.onchange = () => attach(input.files);
    zone.ondragover = event => { event.preventDefault(); zone.classList.add('fm-hover'); };
    zone.ondragleave = () => zone.classList.remove('fm-hover');
    zone.ondrop = event => {
      event.preventDefault();
      zone.classList.remove('fm-hover');
      attach(event.dataTransfer.files);
    };
    zone.append(element('small', 'hint', 'Спецификации, чертежи, документы или фото'));
    form.append(zone, list);
    return files;
  }

  function field(form, label, type, name, placeholder) {
    const group = element('label', 'field', label);
    const input = element('input', 'input');
    input.name = input.autocomplete = name;
    input.type = type;
    input.placeholder = placeholder;
    input.required = type !== 'email';
    input.maxLength = type === 'email' ? 254 : 100;
    const error = element('span', 'error');
    error.id = 'fm-error-' + name;
    error.setAttribute('aria-live', 'polite');
    input.setAttribute('aria-describedby', error.id);
    input.oninput = () => {
      error.textContent = '';
      input.removeAttribute('aria-invalid');
    };
    group.append(input, error);
    form.append(group);
    return () => {
      let message = '';
      if (type === 'tel' && !window.validPhone(input.value)) message = 'Введите номер в формате +7 (999) 123-45-67';
      if (type === 'text' && !input.value.trim()) message = 'Укажите имя';
      if (type === 'email' && (!input.validity.valid || (input.value && !/@[^@]+\.[^@.]+$/.test(input.value)))) message = 'Проверьте адрес почты';
      error.textContent = message;
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    };
  }

  function products(form) {
    const list = element('div', 'list');
    const total = element('strong', 'total');
    total.setAttribute('aria-live', 'polite');
    function update() {
      save();
      total.textContent = 'Итого ' + [...cart.values()].reduce((a, b) => a + b, 0) + ' т';
    }
    for (const [name, tons] of cart) {
      const item = element('div', 'item');
      const controls = element('div', 'controls');
      const quantity = element('input', 'quantity');
      quantity.value = tons;
      quantity.inputMode = 'numeric';
      quantity.setAttribute('aria-label', name + ', тонн');
      const error = element('span', 'error');
      error.setAttribute('role', 'alert');
      const change = delta => {
        quantity.value = cart.get(name) + delta;
        quantity.dispatchEvent(new Event('input', {bubbles: true}));
      };
      const minus = button('−', 'icon', () => change(-1), 'Уменьшить на тонну — ' + name);
      const plus = button('+', 'icon', () => change(1), 'Увеличить на тонну — ' + name);
      minus.disabled = tons === 1;
      plus.disabled = tons === 999999;
      quantity.oninput = () => {
        const n = Number(quantity.value);
        if (!/^\d+$/.test(quantity.value) || !validTons(n)) {
          quantity.setAttribute('aria-invalid', 'true');
          error.textContent = 'Укажите целое число тонн от 1 до 999 999';
          return;
        }
        quantity.removeAttribute('aria-invalid');
        error.textContent = '';
        minus.disabled = n === 1;
        plus.disabled = n === 999999;
        cart.set(name, n);
        update();
      };
      controls.append(minus, quantity, element('span', 'unit', 'т'), plus,
        button('Удалить', 'remove', () => {
          cart.delete(name);
          item.remove();
          update();
          if (!cart.size) window.openCart();
          else list.querySelector('input').focus();
        }, 'Удалить ' + name));
      item.append(element('strong', 'name', name), controls, error);
      list.append(item);
    }
    form.append(list, total, button('Добавить ещё из каталога', 'more', () => {
      close();
      document.getElementById('catalog')?.scrollIntoView();
    }));
    update();
  }

  function open(type, detail = '') {
    const form = element('form', 'form');
    form.noValidate = true;
    const heading = {callback: 'Заказать обратный звонок', request: 'Оставить заявку', order: 'Оставить заявку', cart: 'Корзина'}[type];
    if (type === 'request' || type === 'order') form.append(element('p', 'intro', 'Перезвоним в течение двух минут'));
    if (detail) form.append(element('p', 'detail', detail));
    if (type === 'cart') products(form);
    const checks = [];
    if (type !== 'order') checks.push(field(form, 'Имя', 'text', 'name', 'Как к вам обращаться'));
    checks.push(field(form, 'Номер телефона', 'tel', 'tel', '+7 (___) ___-__-__'));
    if (type === 'callback' || type === 'request') checks.push(field(form, 'Электронная почта (необязательно)', 'email', 'email', 'mail@example.ru'));
    const files = type === 'request' ? attachments(form) : [];
    const submit = element('button', 'submit', type === 'cart' ? 'Заказать' : heading);
    submit.type = 'submit';
    form.append(submit);
    form.onsubmit = event => {
      event.preventDefault();
      checks.forEach(check => check());
      const invalid = form.querySelector('[aria-invalid=true]');
      if (invalid) return invalid.focus();
      const summary = type === 'cart'
        ? [...cart].map(([name, tons]) => name + ' — ' + tons + ' т').join('\n')
        : detail || heading;
      window.demoSubmit(form, summary + (files.length ? '\nПрикреплено файлов — ' + files.length : ''));
    };
    show(heading, form);
  }

  window.openCart = () => {
    if (cart.size) return open('cart');
    show('Корзина пуста', element('p', 'intro', 'Добавьте металлопрокат из каталога. Шаг заказа — одна тонна.'), button('Закрыть', 'submit', close));
  };
  window.addMetal = (name, tons = 1) => {
    if (!validName(name) || !validTons(Number(tons))) return;
    const sum = (cart.get(name) || 0) + Number(tons);
    if (validTons(sum)) cart.set(name, sum);
    window.openCart();
  };
  window.openForm = (type, detail = '') => {
    if (['order', 'request', 'callback'].includes(type)) open(type, detail);
  };
})();
