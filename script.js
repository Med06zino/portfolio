'use strict';

document.documentElement.classList.add('js');

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const sidebar = $('[data-sidebar]');
const sidebarBtn = $('[data-sidebar-btn]');

sidebarBtn?.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('active');
    sidebarBtn.setAttribute('aria-expanded', String(isOpen));
});

const navLinks = $$('[data-nav-link]');
const pages = $$('[data-page]');

navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        const target = link.dataset.target;

        pages.forEach((page) => page.classList.toggle('active', page.dataset.page === target));

        navLinks.forEach((item) => {
            const isActive = item === link;
            item.classList.toggle('active', isActive);

            if (isActive) {
                item.setAttribute('aria-current', 'page');
            } else {
                item.removeAttribute('aria-current');
            }
        });

        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
});

const filterButtons = $$('[data-filter-btn]');
const selectItems = $$('[data-select-item]');
const projectItems = $$('[data-filter-item]');
const select = $('[data-select]');
const selectValue = $('[data-select-value]');

const normalize = (value) => value.trim().toLowerCase();

function applyFilter(value) {
    projectItems.forEach((item) => {
        item.classList.toggle('active', value === 'tous' || item.dataset.category === value);
    });

    filterButtons.forEach((button) => {
        const isActive = normalize(button.textContent) === value;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
    });

    const label = filterButtons.find((button) => normalize(button.textContent) === value);
    if (selectValue) {
        selectValue.textContent = label ? label.textContent.trim() : 'Tous';
    }
}

function closeSelect() {
    if (!select) return;
    select.classList.remove('active');
    select.setAttribute('aria-expanded', 'false');
}

select?.addEventListener('click', () => {
    const isOpen = select.classList.toggle('active');
    select.setAttribute('aria-expanded', String(isOpen));
});

selectItems.forEach((item) => {
    item.addEventListener('click', () => {
        applyFilter(normalize(item.textContent));
        closeSelect();
    });
});

filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(normalize(button.textContent)));
});

document.addEventListener('click', (event) => {
    if (select?.classList.contains('active') && !select.parentElement.contains(event.target)) {
        closeSelect();
    }
});

const modal = $('[data-modal-container]');
const modalCard = $('[data-modal]');
const modalCloseBtn = $('[data-modal-close-btn]');
const modalOverlay = $('[data-overlay]');
const modalImg = $('[data-modal-img]');
const modalTitle = $('[data-modal-title]');
const modalCategory = $('[data-modal-category]');
const modalText = $('[data-modal-text]');
const modalVisit = $('[data-modal-visit]');
let lastFocused = null;

function openModal(trigger) {
    lastFocused = trigger;
    const image = $('img', trigger);

    modalImg.src = trigger.dataset.projectImage;
    modalImg.alt = image ? image.alt : 'Aperçu du projet';
    modalTitle.textContent = trigger.dataset.projectTitle;
    modalCategory.textContent = trigger.dataset.projectCategory;
    modalText.textContent = trigger.dataset.projectDescription;

    if (trigger.dataset.projectUrl) {
        modalVisit.href = trigger.dataset.projectUrl;
        modalVisit.hidden = false;
        modalVisit.setAttribute('aria-label', `Visiter le projet ${trigger.dataset.projectTitle} (nouvel onglet)`);
    } else {
        modalVisit.removeAttribute('href');
        modalVisit.hidden = true;
        modalVisit.removeAttribute('aria-label');
    }

    modal.classList.add('active');
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
}

function closeModal() {
    modal.classList.remove('active');
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    lastFocused?.focus();
}

$$('[data-project-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(trigger));
});

modalCloseBtn?.addEventListener('click', closeModal);
modalOverlay?.addEventListener('click', closeModal);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeSelect();

        if (modal?.classList.contains('active')) closeModal();

        if (popup?.classList.contains('active')) closePopup();
    }

    if (event.key === 'Tab' && modal?.classList.contains('active')) {
        const focusable = $$('button, [href], input, textarea', modalCard);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

const form = $('[data-form]');
const formInputs = $$('[data-form-input]');
const formBtn = $('[data-form-btn]');
const popup = $('#popup');
const closePopupBtn = $('#closePopup');

formInputs.forEach((input) => {
    input.addEventListener('input', () => {
        formBtn.disabled = !form.checkValidity();
    });
});

function closePopup() {
    popup.classList.remove('active');
    formBtn.focus();
}

form?.addEventListener('submit', (event) => {
    event.preventDefault();

    formBtn.disabled = !form.checkValidity();
    if (formBtn.disabled) return;

    popup.classList.add('active');
    closePopupBtn.focus();
    form.reset();
    formBtn.disabled = true;
});

closePopupBtn?.addEventListener('click', closePopup);
popup?.addEventListener('click', (event) => {
    if (event.target === popup) closePopup();
});

const contactForm = $('[data-contact-form]');
const contactStatus = $('[data-form-status]');
const contactBtn = $('[data-form-btn]');
const contactBtnText = $('[data-form-btn-text]');
let contactSubmitting = false;

function setContactStatus(message, type) {
    if (!contactStatus) return;

    contactStatus.textContent = message;
    contactStatus.classList.remove('is-success', 'is-error');
    if (type === 'success') contactStatus.classList.add('is-success');
    if (type === 'error') contactStatus.classList.add('is-error');
    contactStatus.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
}

contactForm?.addEventListener('input', () => {
    if (!contactSubmitting && contactStatus?.textContent) setContactStatus('', '');
});

contactForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (contactSubmitting) return;

    if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        setContactStatus('Veuillez remplir correctement tous les champs obligatoires.', 'error');
        return;
    }

    contactSubmitting = true;
    contactBtn.disabled = true;
    contactBtn.classList.add('is-loading');
    contactBtn.setAttribute('aria-busy', 'true');
    contactBtnText.textContent = 'Envoi en cours…';
    setContactStatus('', '');

    try {
        const response = await fetch(contactForm.action, {
            method: 'POST',
            body: new FormData(contactForm),
            headers: { Accept: 'application/json' }
        });

        if (!response.ok) {
            let message = "L'envoi du message a échoué. Veuillez réessayer.";

            try {
                const data = await response.json();
                if (Array.isArray(data.errors) && data.errors.length) {
                    message = data.errors.map((error) => error.message).join(' ');
                } else if (data.error) {
                    message = data.error;
                }
            } catch {
                // Keep the default message when the response is not JSON.
            }

            throw new Error(message);
        }

        contactForm.reset();
        setContactStatus('Merci ! Votre message a bien été envoyé.', 'success');
    } catch (error) {
        setContactStatus(
            error.message || "L'envoi du message a échoué. Vérifiez votre connexion puis réessayez.",
            'error'
        );
    } finally {
        contactSubmitting = false;
        contactBtn.disabled = false;
        contactBtn.classList.remove('is-loading');
        contactBtn.removeAttribute('aria-busy');
        contactBtnText.textContent = 'Envoyer le message';
    }
});

const revealTargets = $$('.reveal');

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((target) => target.classList.add('is-visible'));
} else {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach((target, index) => {
        target.style.transitionDelay = `${Math.min(index % 4, 3) * 60}ms`;
        observer.observe(target);
    });
}
