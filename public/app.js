(function() {
  'use strict';

  const VALID_EMAIL = 'martian@evilmartians.com';
  const VALID_PASSWORD = 'openfrontend';
  const AUTH_DELAY_MS = 1500;

  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const submitButton = document.getElementById('submitButton');
  const formError = document.getElementById('formError');
  const emailError = document.getElementById('email-error');
  const passwordError = document.getElementById('password-error');
  const authCard = document.getElementById('authCard');
  const successPanel = document.getElementById('successPanel');

  let isSubmitting = false;

  function clearErrors() {
    emailError.textContent = '';
    passwordError.textContent = '';
    formError.textContent = '';
    emailInput.setAttribute('aria-invalid', 'false');
    passwordInput.setAttribute('aria-invalid', 'false');
    authCard.classList.remove('shake');
  }

  function setFieldError(input, errorElement, message) {
    input.setAttribute('aria-invalid', 'true');
    errorElement.textContent = message;
    input.focus();
  }

  function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function validateForm() {
    clearErrors();
    let isValid = true;
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email) {
      setFieldError(emailInput, emailError, 'Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      setFieldError(emailInput, emailError, 'Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setFieldError(passwordInput, passwordError, 'Password is required');
      isValid = false;
    }

    return isValid;
  }

  function setLoadingState(loading) {
    isSubmitting = loading;
    submitButton.disabled = loading;
    
    if (loading) {
      submitButton.classList.add('loading');
      submitButton.setAttribute('aria-busy', 'true');
    } else {
      submitButton.classList.remove('loading');
      submitButton.setAttribute('aria-busy', 'false');
    }
  }

  function shakeForm() {
    authCard.classList.remove('shake');
    void authCard.offsetWidth;
    authCard.classList.add('shake');
  }

  function authenticate(email, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email === VALID_EMAIL && password === VALID_PASSWORD) {
          resolve({ success: true });
        } else {
          reject(new Error('Invalid email or password'));
        }
      }, AUTH_DELAY_MS);
    });
  }

  function showSuccess() {
    form.style.display = 'none';
    successPanel.hidden = false;
    successPanel.setAttribute('aria-live', 'polite');
    
    const focusableElement = successPanel.querySelector('h2');
    if (focusableElement) {
      focusableElement.setAttribute('tabindex', '-1');
      focusableElement.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    
    if (isSubmitting) {
      return;
    }

    if (!validateForm()) {
      shakeForm();
      return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    setLoadingState(true);
    clearErrors();

    authenticate(email, password)
      .then(() => {
        setLoadingState(false);
        showSuccess();
      })
      .catch((error) => {
        setLoadingState(false);
        formError.textContent = error.message || 'The email or password you entered is not correct.';
        formError.setAttribute('tabindex', '-1');
        shakeForm();
        emailInput.setAttribute('aria-invalid', 'true');
        passwordInput.setAttribute('aria-invalid', 'true');
        setTimeout(() => {
          formError.focus();
        }, 0);
      });
  }

  function handleInput(event) {
    const input = event.target;
    const errorElement = input === emailInput ? emailError : passwordError;
    
    if (input.getAttribute('aria-invalid') === 'true') {
      input.setAttribute('aria-invalid', 'false');
      errorElement.textContent = '';
    }
    
    if (formError.textContent) {
      formError.textContent = '';
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && event.target.tagName !== 'BUTTON') {
      const formElements = Array.from(form.elements);
      const currentIndex = formElements.indexOf(event.target);
      const nextElement = formElements[currentIndex + 1];
      
      if (nextElement && nextElement.type !== 'submit') {
        event.preventDefault();
        nextElement.focus();
      }
    }
  }

  emailInput.addEventListener('input', handleInput);
  emailInput.addEventListener('blur', function() {
    if (this.value.trim() && !validateEmail(this.value.trim())) {
      setFieldError(this, emailError, 'Please enter a valid email address');
    }
  });

  passwordInput.addEventListener('input', handleInput);
  
  form.addEventListener('submit', handleSubmit);
  form.addEventListener('keydown', handleKeyDown);

  emailInput.focus();
})();

