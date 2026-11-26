// Aviso propio (reemplaza a SweetAlert2): mismo estilo que la página, sin librerías externas
function ptAlert(opts) {
  var prev = document.querySelector('.pt-alert');
  if (prev) prev.remove();
  var wrap = document.createElement('div');
  wrap.className = 'pt-alert';
  wrap.setAttribute('role', 'alertdialog');
  wrap.setAttribute('aria-modal', 'true');
  var box = document.createElement('div');
  box.className = 'pt-alert-box';
  var icon = document.createElement('div');
  icon.className = 'pt-alert-icon ' + (opts.icon === 'success' ? 'is-success' : 'is-error');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = opts.icon === 'success'
    ? '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg>'
    : '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M18 18l16 16M34 18L18 34"/></svg>';
  var title = document.createElement('h2');
  title.className = 'pt-alert-title';
  title.id = 'pt-alert-title';
  title.textContent = opts.title || '';
  var text = document.createElement('p');
  text.className = 'pt-alert-text';
  text.textContent = opts.text || '';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pt-alert-btn';
  btn.textContent = 'OK';
  wrap.setAttribute('aria-labelledby', 'pt-alert-title');
  box.appendChild(icon); box.appendChild(title); box.appendChild(text); box.appendChild(btn);
  wrap.appendChild(box);
  document.body.appendChild(wrap);
  var last = document.activeElement;
  function close() {
    wrap.classList.remove('is-open');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(function () { wrap.remove(); }, 250);
    if (last && last.focus) try { last.focus(); } catch (_) {}
  }
  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(); }
    if (e.key === 'Tab') { e.preventDefault(); btn.focus(); }
  }
  btn.addEventListener('click', function (e) { e.stopPropagation(); close(); });
  wrap.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === wrap) close(); });
  document.addEventListener('keydown', onKey, true);
  requestAnimationFrame(function () { wrap.classList.add('is-open'); btn.focus(); });
}

(function () {
// Envío del formulario sin PHP (Web3Forms) con el mismo aviso de antes
  // Validación del e-mail: exige usuario, "@", dominio y una extensión (.com, .ar, etc.)
  const emailInput = document.getElementById('email');
  const emailError = document.getElementById('email-error');
  const emailRegex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9\-]+(\.[a-zA-Z0-9\-]+)*\.[a-zA-Z]{2,}$/;
  function validarEmail(mostrar) {
    const v = emailInput.value.trim();
    let msg = '';
    if (!v) msg = 'Please enter your e-mail.';
    else if (!v.includes('@')) msg = 'The e-mail must include an "@".';
    else if (!emailRegex.test(v)) msg = 'Enter a valid e-mail, e.g. name@example.com';
    emailInput.setCustomValidity(msg);
    if (mostrar) emailError.textContent = msg;
    return !msg;
  }
  emailInput.addEventListener('input', () => validarEmail(emailError.textContent !== ''));
  emailInput.addEventListener('blur', () => validarEmail(emailInput.value.trim() !== ''));
  emailInput.addEventListener('invalid', () => validarEmail(true));

  // Anti-spam: los bots completan el formulario en segundos, llenan el campo oculto o pegan muchos enlaces
  const pageLoaded = Date.now();
  const sentOk = () => ptAlert({ icon: 'success', title: 'Message Sent', text: 'Thank you, I will reply soon!' });

  document.getElementById('contact-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const form = e.target;
    if (!validarEmail(true)) { emailInput.focus(); return; }
    // 1) Campo trampa completado o envío en menos de 4 segundos: es un bot -> simular éxito sin enviar nada
    const msgText = form.querySelector('[name="message"]').value;
    // 1b) Palabras típicas de spam/publicidad -> también se descarta en silencio
    const spam = /backlinks?|link building|guest post|seo services|rank your website|first page of google|crypto|bitcoin|casino|viagra|cialis|forex|loan offer|escort|porn/i;
    if (form.querySelector('[name="botcheck"]').checked || Date.now() - pageLoaded < 4000 || spam.test(msgText)) {
      form.reset(); sentOk(); return;
    }
    // 2) Mensajes con más de 2 enlaces: típico de spam/publicidad
    const links = (msgText.match(/https?:\/\/|www\./gi) || []).length;
    if (links > 2) {
      ptAlert({ icon: 'error', title: 'Oops', text: 'Please remove the links from your message.' });
      return;
    }
    // 3) Verificación "No soy un robot" (hCaptcha vía Web3Forms)
    const cap = form.querySelector('textarea[name="h-captcha-response"], [name="h-captcha-response"]');
    const capErr = document.getElementById('captcha-error');
    if (!cap || !cap.value) {
      capErr.textContent = cap ? 'Please confirm you are not a robot.' : 'Verification is still loading, please wait a second.';
      return;
    }
    capErr.textContent = '';
    const btn = form.querySelector('input[type="submit"]');
    btn.disabled = true; btn.value = 'Sending...';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || 'Error');
      form.reset();
      sentOk();
    } catch (err) {
      const detail = (err && err.message && err.message !== 'Error' && err.message !== 'Failed to fetch') ? err.message : 'Please try again later.';
      ptAlert({ icon: 'error', title: 'Oops', text: 'The message could not be sent. ' + detail });
    } finally {
      btn.disabled = false; btn.value = 'Send';
      try { if (window.hcaptcha) window.hcaptcha.reset(); } catch (_) {}
    }
  });
})();
