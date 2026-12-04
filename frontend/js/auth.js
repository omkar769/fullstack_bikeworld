/**
 * BIKE WORLD - Login & Registration Handler (login.html & register.html)
 */
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const alertBox = document.getElementById('authAlert');

  // Show/hide password toggles
  document.querySelectorAll('.toggle-password-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      btn.innerHTML = isPassword
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';
    });
  });

  const showAlert = (type, message) => {
    if (!alertBox) return;
    alertBox.className = `alert ${type === 'success' ? 'alert-success' : 'alert-error'}`;
    alertBox.innerHTML = `
      <i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i>
      <span>${BikeWorld.escapeHTML(message)}</span>
    `;
  };

  const validateEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const submitBtn = document.getElementById('loginSubmitBtn');

      if (!validateEmail(email)) {
        showAlert('error', 'Please enter a valid email address.');
        return;
      }

      if (!password || password.length < 6) {
        showAlert('error', 'Password must be at least 6 characters.');
        return;
      }

      submitBtn.disabled = true;
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Signing In...';

      try {
        const response = await fetch(`${BikeWorld.API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Login failed. Please check your credentials.');
        }

        BikeWorld.saveSession(data.token, data.user);
        showAlert('success', data.message || 'Login successful! Redirecting...');

        setTimeout(() => {
          window.location.href = 'index.html';
        }, 900);
      } catch (err) {
        showAlert('error', err.message);
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('registerName')?.value.trim() || '';
      const email = document.getElementById('registerEmail').value.trim();
      const password = document.getElementById('registerPassword').value;
      const confirmPassword = document.getElementById('registerConfirmPassword')?.value;
      const submitBtn = document.getElementById('registerSubmitBtn');

      if (!validateEmail(email)) {
        showAlert('error', 'Please enter a valid email address.');
        return;
      }

      if (!password || password.length < 6) {
        showAlert('error', 'Password must be at least 6 characters long.');
        return;
      }

      if (confirmPassword !== undefined && password !== confirmPassword) {
        showAlert('error', 'Passwords do not match.');
        return;
      }

      submitBtn.disabled = true;
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating Account...';

      try {
        const response = await fetch(`${BikeWorld.API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password })
        });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Registration failed.');
        }

        BikeWorld.saveSession(data.token, data.user);
        showAlert('success', data.message || 'Account created! Redirecting to showroom...');

        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1000);
      } catch (err) {
        showAlert('error', err.message);
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }
});
