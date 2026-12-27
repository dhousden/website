// CONNECT THE FORM: paste the form's web address from formspree.io between the quote marks.
// It looks like  https://formspree.io/f/abcdwxyz
// Never put an email address here: anyone can read this file.
const FORM_ADDRESS = 'https://formspree.io/f/xrpkrjrg';

{
  const form = document.getElementById('contact'), result = document.getElementById('result');
  const button = form.querySelector('button');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!FORM_ADDRESS) { result.textContent = 'This form is not connected yet, so your message was not sent.'; return; }
    button.disabled = true;
    result.textContent = 'Sending…';
    try {
      const reply = await fetch(FORM_ADDRESS, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!reply.ok) throw new Error(reply.status);
      form.reset();
      result.textContent = 'Thank you. Your message has been sent.';
    } catch {
      result.textContent = 'Your message was not sent. Check your connection and try again; what you wrote is still here.';
    }
    button.disabled = false;
  });
}
