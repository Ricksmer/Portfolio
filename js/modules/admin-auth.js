/**
 * Stealth Corner Keyhole → Supabase Auth Prompt → Dedicated Studio Editor (`studio.html`)
 * Zero hardcoded passwords or hashes in client code.
 */

import { signInAdmin } from './supabase-client.js?v=31';

export function initStealthKeyholeAuth() {
  const trigger = document.getElementById('landing-keyhole-btn');
  const modal = document.getElementById('admin-auth-modal');
  const closeBtn = document.getElementById('admin-modal-close');
  const form = document.getElementById('admin-auth-form');
  const input = document.getElementById('admin-auth-pass');
  const errEl = document.getElementById('admin-auth-error');
  const submitBtn = document.getElementById('admin-auth-submit');

  if (!modal) return { openModal: () => {}, closeModal: () => {} };

  const openModal = () => {
    if (errEl) { errEl.textContent = ''; errEl.hidden = true; }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 80);
    }
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  };

  trigger?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openModal();
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pwd = (input?.value || '').trim();
    if (!pwd) return;

    if (errEl) { errEl.textContent = ''; errEl.hidden = true; }
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.dataset.orig = submitBtn.innerHTML;
      submitBtn.textContent = '…';
    }

    try {
      const session = await signInAdmin(pwd);
      closeModal();
      const hash = (session?.access_token && session?.refresh_token)
        ? `#sb_at=${encodeURIComponent(session.access_token)}&sb_rt=${encodeURIComponent(session.refresh_token)}`
        : '';
      window.location.href = `studio.html${hash}`;
    } catch (err) {
      if (errEl) {
        errEl.textContent = 'Invalid password.';
        errEl.hidden = false;
      }
      input?.select();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        if (submitBtn.dataset.orig) submitBtn.innerHTML = submitBtn.dataset.orig;
      }
    }
  });

  return { openModal, closeModal };
}
