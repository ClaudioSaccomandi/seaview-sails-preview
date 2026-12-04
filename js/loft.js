// Menu, sail plan, quote form (Web3Forms, with mailto fallback) and phone bar. No dependencies.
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

  // Single config spot for the Web3Forms access key (public client-side key
  // for the free test form 'Seaview Sails website', delivering to
  // claudiosaccomandi@gmail.com). If this is unset, submissions fall back to
  // mailto and the call/email buttons.
  const WEB3FORMS_ACCESS_KEY = '0230e6d4-863a-4a3a-8eb0-339b79c39d0a';
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  const hasWeb3FormsKey = WEB3FORMS_ACCESS_KEY && WEB3FORMS_ACCESS_KEY !== 'YOUR_WEB3FORMS_ACCESS_KEY';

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
    const ticketBody = (need, email, phone) => {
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
      return body;
    };

    const mailtoFallback = (need, email, phone, preface) => {
      const body = ticketBody(need, email, phone);
      const href = 'mailto:todd@seaviewsails.co.nz?subject=' + encodeURIComponent('Quote request: ' + need)
        + '&body=' + encodeURIComponent(body);
      status.textContent = '';
      const lead = document.createElement('span');
      lead.textContent = preface + ' ';
      const mail = document.createElement('a');
      mail.href = href;
      mail.textContent = 'email Todd';
      const mid = document.createElement('span');
      mid.textContent = ' or ';
      const call = document.createElement('a');
      call.href = 'tel:+6421612004';
      call.textContent = 'call 021 612 004';
      const end = document.createElement('span');
      end.textContent = '.';
      status.append(lead, mail, mid, call, end);
      mail.click();
    };

    const submitBtn = $('button[type=submit]', form);
    form.addEventListener('submit', async e => {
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

      // Honeypot: pretend success so bots do not fall through to mailto.
      if (f.botcheck && f.botcheck.checked) {
        status.textContent = 'Thanks, your enquiry has been sent to Seaview. We will be in touch.';
        form.reset();
        return;
      }

      const failNote = 'We could not send the form just now. You can still';
      if (!hasWeb3FormsKey) {
        mailtoFallback(need, email, phone, failNote);
        return;
      }

      submitBtn.disabled = true;
      status.textContent = 'Sending your enquiry…';
      try {
        const res = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: 'New enquiry from seaviewsails website',
            from_name: 'Seaview Sails website',
            name: f.name.value.trim(),
            email: email,
            replyto: email,
            phone: phone,
            boat: f.boat.value.trim(),
            need: need,
            message: f.message.value.trim()
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error(data.message || 'Send failed');
        status.textContent = 'Thanks, your enquiry has been sent to Seaview. We will be in touch.';
        form.reset();
      } catch (err) {
        mailtoFallback(need, email, phone, failNote);
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  // Keep the phone action bar out of the way while typing
  const bar = $('.bar');
  const typing = el => el && el.matches('input, select, textarea');
  document.addEventListener('focusin', e => bar.classList.toggle('away', typing(e.target)));
  document.addEventListener('focusout', e => { if (!typing(e.relatedTarget)) bar.classList.remove('away'); });
})();
