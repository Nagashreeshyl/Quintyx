/* ============================================
   QUINTYX CAPITAL — FORM HANDLING + FIREBASE
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ── Generic field validator ── */
    function validateField(input) {
        const group = input.closest('.form-group');
        if (!group) return true;
        const errorEl = group.querySelector('.form-error');
        let valid = true;
        let message = '';

        if (input.hasAttribute('required') && !input.value.trim()) {
            valid = false;
            message = 'This field is required.';
        } else if (input.type === 'email' && input.value.trim()) {
            const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRe.test(input.value.trim())) {
                valid = false;
                message = 'Please enter a valid email address.';
            }
        } else if (input.tagName === 'SELECT' && input.hasAttribute('required') && !input.value) {
            valid = false;
            message = 'Please select an option.';
        }

        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.toggle('visible', !valid);
        }
        input.style.borderColor = valid ? '' : '#ff6b6b';
        return valid;
    }

    /* ── Show a form-level error banner ── */
    function showFormError(form, msg) {
        let banner = form.querySelector('.firebase-error-banner');
        if (!banner) {
            banner = document.createElement('p');
            banner.className = 'firebase-error-banner';
            banner.style.cssText =
                'color:#ff6b6b;font-size:0.875rem;text-align:center;margin-bottom:1rem;padding:0.75rem;' +
                'background:rgba(255,107,107,0.08);border:1px solid rgba(255,107,107,0.3);border-radius:6px;';
            form.prepend(banner);
        }
        banner.textContent = msg;
        banner.style.display = 'block';
    }

    function hideFormError(form) {
        const banner = form.querySelector('.firebase-error-banner');
        if (banner) banner.style.display = 'none';
    }

    /* ═══════════════════════════════════════════
       INVESTOR INTEREST FORM → Firestore collection: investorInterest
       ═══════════════════════════════════════════ */
    const investorForm = document.getElementById('investorForm');
    if (investorForm) {
        const inputs = investorForm.querySelectorAll('input, select, textarea');

        inputs.forEach(input => {
            input.addEventListener('blur', () => validateField(input));
            input.addEventListener('input', () => {
                if (input.style.borderColor === 'rgb(255, 107, 107)') validateField(input);
            });
        });

        investorForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideFormError(investorForm);

            // Validate all fields
            let allValid = true;
            inputs.forEach(input => {
                if (!validateField(input)) allValid = false;
            });

            // Consent checkbox
            const consent = document.getElementById('consent');
            if (consent && !consent.checked) {
                allValid = false;
                const consentGroup = consent.closest('.form-group');
                const err = consentGroup?.querySelector('.form-error') || document.getElementById('consentError');
                if (err) { err.textContent = 'You must acknowledge this to proceed.'; err.classList.add('visible'); }
            }

            if (!allValid) return;

            const submitBtn = investorForm.querySelector('[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting…';

            // Collect form data
            const data = {
                fullName: document.getElementById('fullName')?.value.trim() || '',
                email: document.getElementById('email')?.value.trim() || '',
                country: document.getElementById('country')?.value || '',
                investorType: document.getElementById('investorType')?.value || '',
                investmentRange: document.getElementById('investmentRange')?.value || '',
                message: document.getElementById('message')?.value.trim() || '',
                consentGiven: consent ? consent.checked : false,
                formType: 'investorInterest',
                source: window.location.href,
                submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
                userAgent: navigator.userAgent
            };

            try {
                await db.collection('investorInterest').add(data);

                // Show success
                investorForm.style.display = 'none';
                const successEl = document.getElementById('formSuccess');
                if (successEl) successEl.classList.add('visible');

            } catch (err) {
                console.error('Firestore error (investorInterest):', err);
                showFormError(investorForm, 'Something went wrong. Please try again or email us directly.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Submit Interest';
            }
        });
    }

    /* ═══════════════════════════════════════════
       CONTACT FORM → Firestore collection: contactMessages
       ═══════════════════════════════════════════ */
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const inputs = contactForm.querySelectorAll('input, textarea');

        inputs.forEach(input => {
            input.addEventListener('blur', () => validateField(input));
            input.addEventListener('input', () => {
                if (input.style.borderColor === 'rgb(255, 107, 107)') validateField(input);
            });
        });

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideFormError(contactForm);

            let allValid = true;
            inputs.forEach(input => {
                if (!validateField(input)) allValid = false;
            });

            if (!allValid) return;

            const submitBtn = contactForm.querySelector('[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending…';

            // Collect form data
            const data = {
                name: document.getElementById('cName')?.value.trim() || '',
                email: document.getElementById('cEmail')?.value.trim() || '',
                subject: document.getElementById('cSubject')?.value.trim() || '',
                message: document.getElementById('cMessage')?.value.trim() || '',
                formType: 'contactMessage',
                source: window.location.href,
                submittedAt: firebase.firestore.FieldValue.serverTimestamp(),
                userAgent: navigator.userAgent
            };

            try {
                await db.collection('contactMessages').add(data);

                // Show success
                contactForm.style.display = 'none';
                const successEl = document.getElementById('contactSuccess');
                if (successEl) successEl.classList.add('visible');

            } catch (err) {
                console.error('Firestore error (contactMessages):', err);
                showFormError(contactForm, 'Something went wrong. Please try again or email us directly.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Send Message';
            }
        });
    }

});
