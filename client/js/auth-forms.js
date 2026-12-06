function setupAuthForm(formId, endpoint, getBody) {
    const form = document.getElementById(formId);
    if (!form) return;
  
    const msg = document.getElementById('form-message');
    const button = form.querySelector('button[type="submit"]');
  
    const showMessage = (text) => {
      if (msg) msg.textContent = text;
      else if (text) alert(text);
    };
  
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showMessage('');
      if (button) button.disabled = true;
  
      try {
        const data = await api(endpoint, { method: 'POST', body: JSON.stringify(getBody()) });
        setSession(data.token, data.user);
  
        const next = new URLSearchParams(window.location.search).get('next');
        window.location.href = next && /^[a-z-]+\.html(\?id=\d+)?$/.test(next) ? next : 'index.html';
      } catch (err) {
        showMessage(err.message);
      } finally {
        if (button) button.disabled = false;
      }
    });
  }
  
  setupAuthForm('login-form', '/auth/login', () => ({
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
  }));
  
  setupAuthForm('register-form', '/auth/register', () => ({
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
  }));