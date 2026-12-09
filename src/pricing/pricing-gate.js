(function () {
  // Lead endpoint: wire to the site's backend /api/leads or a form service.
  // If left empty, the lead is saved locally (localStorage "dtt_pricing_leads") and logged to the console.
  const LEAD_ENDPOINT = '/api/leads';

  var UNLOCK_KEY = 'dtt_pricing_unlocked';
  var LEADS_KEY = 'dtt_pricing_leads';
  var section = document.getElementById('pricing');
  var modal = document.getElementById('dtt-lead-modal');
  var form = document.getElementById('dtt-lead-form');
  if (!section || !modal || !form) return;

  var lastTrigger = null;

  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  function unlock() { section.classList.add('dtt-unlocked'); }

  // Returning visitors who already submitted the form see prices right away.
  if (read(UNLOCK_KEY) === '1') unlock();

  function openForm(trigger) {
    lastTrigger = trigger || null;
    if (typeof modal.showModal === 'function') { if (!modal.open) modal.showModal(); }
    else modal.setAttribute('open', '');
    var first = form.querySelector('input[name="name"]');
    if (first) setTimeout(function () { first.focus(); }, 30);
  }
  function closeForm() {
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
    if (lastTrigger && document.contains(lastTrigger) && lastTrigger.offsetParent !== null) lastTrigger.focus();
  }

  section.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-dtt-open-form]');
    if (opener) { e.preventDefault(); openForm(opener); return; }
    if (e.target.closest('[data-dtt-close-form]')) { e.preventDefault(); closeForm(); }
  });
  // Click on the dark backdrop closes the modal.
  modal.addEventListener('click', function (e) { if (e.target === modal) closeForm(); });

  // Company name is required for dealers, optional for private sellers.
  var hint = document.getElementById('dtt-company-hint');
  function sellerType() {
    var c = form.querySelector('input[name="sellerType"]:checked');
    return c ? c.value : 'private';
  }
  function syncCompanyHint() {
    var dealer = sellerType() === 'dealer';
    if (hint) hint.textContent = dealer ? '(required for dealers)' : '(optional)';
    form.company.required = dealer;
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'sellerType') syncCompanyHint(); });
  syncCompanyHint();

  function setError(name, msg) {
    var input = form.elements[name];
    var err = form.querySelector('[data-err-for="' + name + '"]');
    if (err) err.textContent = msg || '';
    if (input && input.setAttribute) {
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
  }

  function validate() {
    var ok = true, firstBad = null;
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var phone = form.phone.value.trim();
    var company = form.company.value.trim();
    var digits = phone.replace(/\D/g, '');

    setError('name', ''); setError('email', ''); setError('phone', ''); setError('company', '');
    if (!name) { setError('name', 'Please enter your name.'); ok = false; firstBad = firstBad || form.name; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError('email', 'Please enter a valid email address.'); ok = false; firstBad = firstBad || form.email; }
    if (digits.length < 10) { setError('phone', 'Please enter a phone number with at least 10 digits.'); ok = false; firstBad = firstBad || form.phone; }
    if (sellerType() === 'dealer' && !company) { setError('company', 'Company name is required for dealers.'); ok = false; firstBad = firstBad || form.company; }
    if (firstBad) firstBad.focus();
    return ok;
  }

  function sendLead(lead) {
    if (LEAD_ENDPOINT) {
      return fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          return res.ok ? { ok: true } : { ok: false, error: body.error || 'Could not submit. Please try again.' };
        });
      }).catch(function () { return { ok: false, error: 'Network error. Please try again.' }; });
    }
    var leads = [];
    try { leads = JSON.parse(read(LEADS_KEY) || '[]'); } catch (e) { leads = []; }
    leads.push(lead);
    store(LEADS_KEY, JSON.stringify(leads));
    console.log('[Desi Truck Trader] Pricing lead (no LEAD_ENDPOINT set, stored locally):', lead);
    return Promise.resolve({ ok: true });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    var lead = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      company: form.company.value.trim(),
      type: sellerType(),
      source: 'pricing-unlock',
      page: location.href,
      submittedAt: new Date().toISOString()
    };
    var submit = form.querySelector('.dtt-modal-submit');
    if (submit) submit.disabled = true;
    sendLead(lead).then(function (res) {
      if (submit) submit.disabled = false;
      if (!res.ok) { setError('phone', res.error); return; }
      store(UNLOCK_KEY, '1');
      unlock();
      window.dispatchEvent(new Event('dtt-pricing-gate')); // lets React (dashboard) know prices are unlocked
      closeForm();
    });
  });

})();
