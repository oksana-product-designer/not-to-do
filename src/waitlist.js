// Waitlist modal (waitlist version). Every "Join the waitlist" link (href="#waitlist") opens it; the markup and
// the Netlify form are in index.html, the looks in waitlist.css.
// 1. Open: as a modal <dialog> (above everything, the page behind it inert and still), focus in the email field.
// 2. Close: Esc (the browser does it), the ✕, Close, or a click outside the card; focus goes back to what opened it.
// 3. Send: the email goes to Netlify Forms in the background (a POST of the form's fields to the site), then the
//    card shows the confirmation. If it fails, one line under the field says so and the email stays.
// 4. Phones: the on-screen keyboard covers the bottom of the screen without making the page shorter, so a card
//    centered on the screen would sit under it. While the modal is open it is centered in the part of the screen
//    that is still visible (visualViewport), and the email field is kept in view inside the card.
// Without JS the link jumps to the form shown in place, and it posts the normal way.

export function initWaitlist() {
  const dialog = document.getElementById('waitlist');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const form = dialog.querySelector('.waitlist__form');
  const email = dialog.querySelector('#waitlist-email');
  const error = dialog.querySelector('.waitlist__error');
  const submit = dialog.querySelector('.waitlist__submit');
  const steps = { form: dialog.querySelector('.waitlist__step--form'), done: dialog.querySelector('.waitlist__step--done') };
  const doneTitle = dialog.querySelector('#waitlist-done-title');
  if (!form || !email || !error || !submit || !steps.form || !steps.done) return;
  form.noValidate = true; // the page checks the email itself and says what is wrong in its own words
  let opener = null;
  let sending = false;

  const show = (step) => {
    const done = step === 'done';
    steps.form.hidden = done;
    steps.done.hidden = !done;
    dialog.setAttribute('aria-labelledby', done ? 'waitlist-done-title' : 'waitlist-title');
    dialog.setAttribute('aria-describedby', done ? 'waitlist-done-sub' : 'waitlist-sub');
  };
  const setError = (message) => {
    error.textContent = message || '';
    if (message) email.setAttribute('aria-invalid', 'true');
    else email.removeAttribute('aria-invalid');
  };

  // 4. The visible part of the screen, for waitlist.css: --waitlist-view-top / -bottom (how much is hidden above and
  // below it, the keyboard) and --waitlist-view-height
  const view = window.visualViewport;
  const field = email.closest('.waitlist__field') || email;
  const fitView = () => {
    if (!view || !dialog.open) return;
    const top = Math.max(0, view.offsetTop);
    const bottom = Math.max(0, document.documentElement.clientHeight - view.offsetTop - view.height);
    dialog.style.setProperty('--waitlist-view-top', `${Math.round(top)}px`);
    dialog.style.setProperty('--waitlist-view-bottom', `${Math.round(bottom)}px`);
    dialog.style.setProperty('--waitlist-view-height', `${Math.round(view.height)}px`);
    // On a short screen the card scrolls inside itself: bring the email field (and its error line) into view.
    // The card is scrolled by hand, so the page behind it does not move.
    if (document.activeElement !== email) return;
    const card = dialog.getBoundingClientRect();
    const box = field.getBoundingClientRect();
    if (box.bottom > card.bottom) dialog.scrollTop += box.bottom - card.bottom;
    else if (box.top < card.top) dialog.scrollTop -= card.top - box.top;
  };
  const watchView = (on) => {
    if (!view) return;
    const method = on ? 'addEventListener' : 'removeEventListener';
    view[method]('resize', fitView);
    view[method]('scroll', fitView);
  };

  const open = (from) => {
    if (dialog.open) return;
    opener = from || document.activeElement;
    dialog.showModal();
    document.documentElement.classList.add('is-modal-open');
    watchView(true);
    fitView();
    if (!steps.form.hidden) email.focus();
  };
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('is-modal-open');
    watchView(false);
    ['--waitlist-view-top', '--waitlist-view-bottom', '--waitlist-view-height'].forEach((name) => dialog.style.removeProperty(name));
    // After a sign-up, the next opening starts with an empty form again
    if (!steps.done.hidden) { form.reset(); setError(''); show('form'); }
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });

  // Every "Join the waitlist"
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href="#waitlist"]');
    if (!link) return;
    event.preventDefault();
    open(link);
  });
  // The ✕ (a link to #final without JS) and Close
  dialog.querySelector('.waitlist__close')?.addEventListener('click', (event) => { event.preventDefault(); dialog.close(); });
  dialog.querySelector('.waitlist__done')?.addEventListener('click', () => dialog.close());
  // A click outside the card: the click lands on the dialog itself, outside its box (the backdrop)
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });

  // The error goes away as soon as the email is fixed
  email.addEventListener('input', () => { if (error.textContent && email.checkValidity()) setError(''); });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    if (!email.value.trim() || !email.checkValidity()) {
      setError(error.dataset.invalid);
      email.focus();
      return;
    }
    setError('');
    sending = true;
    submit.setAttribute('aria-disabled', 'true');
    try {
      // Netlify Forms takes the form's fields (form-name, bot-field, email) as a normal form post to the site
      const response = await fetch(import.meta.env.BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!response.ok) throw new Error(`Waitlist: ${response.status}`);
      show('done');
      doneTitle?.focus(); // screen readers read the confirmation; Tab reaches Close
    } catch {
      setError(error.dataset.failed);
      email.focus();
    } finally {
      sending = false;
      submit.removeAttribute('aria-disabled');
    }
  });

  // Opened at #waitlist (a shared link): open the modal once the page is ready
  if (location.hash === '#waitlist') window.addEventListener('load', () => open(null), { once: true });
}
