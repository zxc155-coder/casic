// CleanPro — интерактив сайта

(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  // 1. Sticky header shadow on scroll
  const header = $('#header');
  const onScroll = () => {
    if (window.scrollY > 8) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Burger menu
  const burger = $('#burger');
  const closeMenu = () => {
    header.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  };
  burger.addEventListener('click', () => {
    const isOpen = header.classList.toggle('is-open');
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });
  $$('#nav a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  // 3. Phone mask: +7 (XXX) XXX-XX-XX
  const formatPhone = (raw) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = '7' + digits.slice(1);
    if (!digits.startsWith('7')) digits = '7' + digits;
    digits = digits.slice(0, 11);
    let out = '+7';
    if (digits.length > 1) out += ' (' + digits.slice(1, 4);
    if (digits.length >= 5) out += ') ' + digits.slice(4, 7);
    if (digits.length >= 8) out += '-' + digits.slice(7, 9);
    if (digits.length >= 10) out += '-' + digits.slice(9, 11);
    return out;
  };

  $$('input[type="tel"]').forEach((input) => {
    input.addEventListener('input', (e) => {
      const start = input.selectionStart;
      const before = input.value;
      const formatted = formatPhone(before);
      input.value = formatted;
      // keep caret at the end on most edits
      if (start === before.length) {
        input.setSelectionRange(formatted.length, formatted.length);
      }
    });
    input.addEventListener('focus', () => {
      if (!input.value) input.value = '+7 (';
    });
    input.addEventListener('blur', () => {
      if (input.value === '+7 (' || input.value === '+7') input.value = '';
    });
  });

  // 4. Form validation helpers
  const setError = (field, hasError) => {
    field.classList.toggle('has-error', !!hasError);
  };

  const validateField = (input) => {
    const field = input.closest('.field');
    if (!field) return true;
    let valid = true;

    if (input.type === 'tel') {
      const digits = (input.value || '').replace(/\D/g, '');
      valid = digits.length === 11;
    } else if (input.tagName === 'SELECT') {
      valid = input.value !== '';
    } else if (input.type === 'number') {
      const v = parseInt(input.value, 10);
      const min = input.min ? parseInt(input.min, 10) : -Infinity;
      const max = input.max ? parseInt(input.max, 10) : Infinity;
      valid = !isNaN(v) && v >= min && v <= max;
    } else if (input.required) {
      valid = (input.value || '').trim().length >= (input.minLength > 0 ? input.minLength : 1);
    }

    setError(field, !valid);
    return valid;
  };

  const validateForm = (form) => {
    const inputs = $$('input[required], select[required], textarea[required]', form);
    let allValid = true;
    inputs.forEach((i) => {
      if (!validateField(i)) allValid = false;
    });
    return allValid;
  };

  const setupForm = (form, status, successMessage) => {
    if (!form) return;

    $$('input, select, textarea', form).forEach((input) => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.closest('.field')?.classList.contains('has-error')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (status) { status.textContent = ''; status.className = 'form__status'; }

      if (!validateForm(form)) {
        if (status) {
          status.textContent = 'Пожалуйста, заполните все поля корректно.';
          status.classList.add('is-error');
        }
        const firstError = $('.has-error input, .has-error select, .has-error textarea', form);
        if (firstError) firstError.focus();
        return;
      }

      // Simulate submit
      const submitBtn = form.querySelector('button[type="submit"]');
      const oldText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправляем...';
      }

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = oldText;
        }
        form.reset();
        if (status) {
          status.textContent = successMessage;
          status.classList.add('is-success');
        } else {
          alert(successMessage);
        }
      }, 700);
    });
  };

  setupForm($('#quickForm'), null, 'Заявка принята! Перезвоним в течение 5 минут.');
  setupForm($('#contactForm'), $('#formStatus'), 'Спасибо! Мы получили заявку и свяжемся с вами в ближайшее время.');

  // 5. Reveal on scroll (IntersectionObserver)
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 6. FAQ — close other open items when one opens (single-open accordion)
  const faqItems = $$('.faq__item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item && other.open) other.open = false;
        });
      }
    });
  });

  // 7. Footer year
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
