// Set this to the HTTPS URL that accepts POST FormData and returns
// { "ok": true } once a lead is saved. Cross-origin receivers must allow the site origin.
const leadEndpoint = '';

for (const form of document.querySelectorAll('[data-lead-form]')) {
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[role="status"]');
  if (leadEndpoint) {
    button.disabled = false;
    status.textContent = '';
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!leadEndpoint || button.disabled) return;

    const data = new FormData(form);
    const phone = form.elements.phone;
    if (phone.value.replace(/\D/g, '').length < 7) {
      phone.setCustomValidity('Введите номер телефона с кодом города или страны.');
      phone.reportValidity();
      return;
    }

    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Отправляем заявку…';

    try {
      const response = await fetch(leadEndpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Lead was not confirmed');
      form.reset();
      form.elements.goal.dispatchEvent(new Event('change'));
      status.textContent = 'Заявка отправлена. Мы свяжемся с вами по указанному телефону.';
    } catch {
      status.textContent = 'Не удалось подтвердить отправку. Ваши данные остались в форме.';
    } finally {
      button.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });

  form.elements.phone.addEventListener('input', event => event.target.setCustomValidity(''));
}
