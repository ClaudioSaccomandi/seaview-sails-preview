// Menu, sail plan, quote form (opens an email, no backend) and phone bar. No dependencies.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const menu = $('.menu-btn'), nav = $('.nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  const form = $('#job-form');
  const setNeed = value => {
    const sel = form && form.elements.need;
    if (sel && [...sel.options].some(o => o.value === value)) sel.value = value;
  };

  // Sail plan: hotspots, drawing parts and the picker list control the same selection
  const plan = $('.plan');
  if (plan) {
    const show = id => {
      $$('[data-pick]', plan).forEach(b => b.setAttribute('aria-pressed', b.dataset.pick === id));
      $$('[data-part]', plan).forEach(el => el.classList.toggle('is-on', el.dataset.part === id));
    };
    plan.addEventListener('click', e => {
      const b = e.target.closest('[data-pick], .part[data-part]');
      if (b) show(b.dataset.pick || b.dataset.part);
    });
    show('north');
  }

  // "Start a job for this" links pre-fill "What you need"
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-need]');
    if (a) setNeed(a.dataset.need);
  });
  setNeed(new URLSearchParams(location.search).get('need'));

  if (form) {
    const f = form.elements, status = $('.status', form);
    const error = (input, message) => {
      $('#' + input.id + '-err').textContent = message;
      if (message) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    };
    $('button[type=submit]', form).disabled = false;
    form.noValidate = true;
    form.addEventListener('input', e => {
      if (e.target.getAttribute('aria-invalid')) error(e.target, '');
      status.textContent = '';
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const email = f.email.value.trim(), phone = f.phone.value.trim();
      const checks = [
        [f.name, f.name.value.trim() ? '' : 'Please tell us your name.'],
        [f.email, email && !f.email.validity.valid ? 'That email address looks incomplete.'
          : !email && !phone ? 'Add an email or a phone number so we can reply.' : ''],
        [f.need, f.need.value ? '' : 'Choose what you need.']
      ];
      checks.forEach(([input, message]) => error(input, message));
      const bad = checks.find(c => c[1]);
      if (bad) { status.textContent = 'Please check the marked fields.'; bad[0].focus(); return; }
      const need = f.need.options[f.need.selectedIndex].text;
      let body = [
        'Name: ' + f.name.value.trim(),
        'Email: ' + email,
        'Phone: ' + phone,
        'Boat type / length: ' + f.boat.value.trim(),
        'What you need: ' + need,
        '',
        f.message.value.trim().slice(0, 1500)
      ].join('\r\n');
      if (body.length > 1800) body = body.slice(0, 1800) + '\r\n[truncated]';
      const link = document.createElement('a');
      link.href = 'mailto:todd@seaviewsails.co.nz?subject=' + encodeURIComponent('Quote request: ' + need)
        + '&body=' + encodeURIComponent(body);
      link.textContent = 'Open the email again';
      status.textContent = 'Your email app should open with the job ticket filled in. Press send there to reach Seaview. If nothing opens, call 021 612 004 or email todd@seaviewsails.co.nz. ';
      status.append(link);
      link.click();
    });
  }

  // Keep the phone action bar out of the way while typing
  const bar = $('.bar');
  const typing = el => el && el.matches('input, select, textarea');
  document.addEventListener('focusin', e => bar.classList.toggle('away', typing(e.target)));
  document.addEventListener('focusout', e => { if (!typing(e.relatedTarget)) bar.classList.remove('away'); });
})();
