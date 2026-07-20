/* ==========================================================================
   CONTACT-FORMULIER (js/contact.js)
   Verstuurt het formulier via Web3Forms (https://web3forms.com) — geen
   eigen backend nodig. De access_key hoort bij jouw Web3Forms-account.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const submitBtn = form.querySelector('.contact-page-submit');
  const originalText = submitBtn.textContent;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    formData.append('access_key', 'cf0f9bdd-af3f-439d-a3fa-1ec9e560d87c');

    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert('Success! Your message has been sent.');
        form.reset();
      } else {
        alert('Error: ' + (data.message || 'Something went wrong.'));
      }
    } catch (error) {
      alert('Something went wrong. Please try again.');
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
});
