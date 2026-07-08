const BUSINESS_EMAIL = 'sleepscoringsupport@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/amit-kumar-sleep-scoring/';
const WHATSAPP_NUMBER = '918299012583'; // Replace with your WhatsApp Business number with country code, no + sign.
const SUBMISSION_COOLDOWN_MS = 60 * 1000;

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const year = document.getElementById('year');
const contactForm = document.getElementById('contactForm');
const whatsappButton = document.getElementById('whatsappButton');
const messageField = document.getElementById('message');
const messageCounter = document.getElementById('messageCounter');
const formNote = document.getElementById('formNote');

if (year) {
    year.textContent = new Date().getFullYear();
}

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.15 }
);

revealElements.forEach((element) => revealObserver.observe(element));

function setStatus(message, type = 'info') {
    if (!formNote) return;
    formNote.textContent = message;
    formNote.classList.remove('is-success', 'is-error', 'is-info');
    formNote.classList.add(`is-${type}`);
}

function sanitizeText(value, maxLength) {
    return String(value || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/[<>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, maxLength);
}

function getField(name) {
    return contactForm ? contactForm.elements[name] : null;
}

function setFieldError(field, message) {
    if (!field) return;

    const errorElement = document.getElementById(`${field.name}Error`);
    field.classList.remove('is-valid');
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');

    if (errorElement) {
        errorElement.textContent = message;
    }
}

function setFieldValid(field) {
    if (!field) return;

    const errorElement = document.getElementById(`${field.name}Error`);
    field.classList.remove('is-invalid');
    field.classList.add('is-valid');
    field.setAttribute('aria-invalid', 'false');

    if (errorElement) {
        errorElement.textContent = '';
    }
}

function isValidEmail(email) {
    const cleanEmail = String(email || '').trim();

    if (cleanEmail.length > 120) return false;

    const businessEmailPattern = /^[^\s@<>]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!businessEmailPattern.test(cleanEmail)) return false;

    const domain = cleanEmail.split('@')[1] || '';
    if (!domain || domain.includes('..')) return false;

    const domainParts = domain.split('.');
    const tld = domainParts[domainParts.length - 1];

    return domainParts.length >= 2 && tld.length >= 2;
}

function hasSpamContent(message) {
    const text = String(message || '').toLowerCase();

    if (/<\s*script/i.test(text)) return true;
    if (/javascript\s*:/i.test(text)) return true;

    const urlMatches = text.match(/https?:\/\/|www\.|\.com|\.net|\.org|\.xyz|\.top/gi) || [];
    if (urlMatches.length > 2) return true;

    const spamTerms = [
        'casino',
        'crypto',
        'backlink',
        'seo spam',
        'adult',
        'loan',
        'betting'
    ];

    return spamTerms.some((term) => text.includes(term));
}

function checkCooldown() {
    const lastSubmittedAt = Number(localStorage.getItem('sleepScoringLastSubmit') || 0);
    const elapsed = Date.now() - lastSubmittedAt;

    if (lastSubmittedAt && elapsed < SUBMISSION_COOLDOWN_MS) {
        const remainingSeconds = Math.ceil((SUBMISSION_COOLDOWN_MS - elapsed) / 1000);
        return {
            allowed: false,
            remainingSeconds
        };
    }

    return {
        allowed: true,
        remainingSeconds: 0
    };
}

function markSubmittedNow() {
    localStorage.setItem('sleepScoringLastSubmit', String(Date.now()));
}

function validateForm() {
    if (!contactForm) return null;

    const nameField = getField('name');
    const companyField = getField('company');
    const emailField = getField('email');
    const studyTypeField = getField('studyType');
    const messageFieldElement = getField('message');
    const honeypotField = getField('website');

    const values = {
        name: sanitizeText(nameField?.value, 80),
        company: sanitizeText(companyField?.value, 120),
        email: sanitizeText(emailField?.value, 120),
        studyType: sanitizeText(studyTypeField?.value, 40),
        message: sanitizeText(messageFieldElement?.value, 1000),
        website: sanitizeText(honeypotField?.value, 120)
    };

    let isValid = true;

    if (values.website) {
        // Honeypot was filled. Silently block as likely bot.
        return {
            valid: false,
            blocked: true,
            values
        };
    }

    if (!values.name) {
        setFieldError(nameField, 'Please enter your name.');
        isValid = false;
    } else if (values.name.length < 2) {
        setFieldError(nameField, 'Please enter at least 2 characters.');
        isValid = false;
    } else {
        nameField.value = values.name;
        setFieldValid(nameField);
    }

    if (!values.company) {
        setFieldError(companyField, 'Please enter your clinic or lab name.');
        isValid = false;
    } else if (values.company.length < 2) {
        setFieldError(companyField, 'Please enter a valid clinic or lab name.');
        isValid = false;
    } else {
        companyField.value = values.company;
        setFieldValid(companyField);
    }

    if (!values.email) {
        setFieldError(emailField, 'Please enter your business email address.');
        isValid = false;
    } else if (!isValidEmail(values.email)) {
        setFieldError(emailField, 'Please enter a valid business email address.');
        isValid = false;
    } else {
        emailField.value = values.email;
        setFieldValid(emailField);
    }

    if (!values.studyType) {
        setFieldError(studyTypeField, 'Please select a study type.');
        isValid = false;
    } else {
        setFieldValid(studyTypeField);
    }

    if (!values.message) {
        setFieldError(messageFieldElement, 'Please describe your scoring or backlog requirement.');
        isValid = false;
    } else if (values.message.length < 10) {
        setFieldError(messageFieldElement, 'Please add a little more detail about your requirement.');
        isValid = false;
    } else if (hasSpamContent(values.message)) {
        setFieldError(messageFieldElement, 'Please remove links, scripts, or spam-like content from your message.');
        isValid = false;
    } else {
        messageFieldElement.value = values.message;
        setFieldValid(messageFieldElement);
    }

    return {
        valid: isValid,
        blocked: false,
        values
    };
}

function buildEnquiryMessage(values) {
    return `Hello,

I would like to request a free de-identified pilot study review.

Name: ${values.name}
Clinic/Lab: ${values.company}
Email: ${values.email}
Study Type: ${values.studyType}

Message:
${values.message}

Regards,
${values.name}`;
}

function openGmailEnquiry(values) {
    const subject = encodeURIComponent('Free De-identified Pilot Study Request');
    const body = encodeURIComponent(buildEnquiryMessage(values));
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(BUSINESS_EMAIL)}&su=${subject}&body=${body}`;

    const openedWindow = window.open(gmailUrl, '_blank', 'noopener,noreferrer');

    if (!openedWindow) {
        setStatus('If the enquiry window did not open, please allow pop-ups or contact us directly by email.', 'error');
        return false;
    }

    setStatus('Your enquiry draft has been prepared. Please review and send it.', 'success');
    return true;
}

function openWhatsAppEnquiry(values) {
    if (WHATSAPP_NUMBER === '91XXXXXXXXXX') {
        setStatus('WhatsApp number is not configured yet. Please contact us by email.', 'error');
        return false;
    }

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildEnquiryMessage(values))}`;
    const openedWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    if (!openedWindow) {
        setStatus('If WhatsApp did not open, please allow pop-ups or contact us directly by email.', 'error');
        return false;
    }

    setStatus('WhatsApp enquiry has been prepared. Please review and send it.', 'success');
    return true;
}

function handleEnquirySubmit(channel) {
    const validationResult = validateForm();

    if (!validationResult) return;
    if (validationResult.blocked) return;

    if (!validationResult.valid) {
        setStatus('Please correct the highlighted fields before submitting.', 'error');
        return;
    }

    const cooldown = checkCooldown();
    if (!cooldown.allowed) {
        setStatus(`Please wait ${cooldown.remainingSeconds} seconds before submitting another enquiry.`, 'error');
        return;
    }

    const didOpen = channel === 'whatsapp'
        ? openWhatsAppEnquiry(validationResult.values)
        : openGmailEnquiry(validationResult.values);

    if (didOpen) {
        markSubmittedNow();
    }
}

if (messageField && messageCounter) {
    messageField.addEventListener('input', () => {
        messageCounter.textContent = `${messageField.value.length}/1000`;
    });
}

if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();
        handleEnquirySubmit('gmail');
    });

    ['name', 'company', 'email', 'studyType', 'message'].forEach((fieldName) => {
        const field = getField(fieldName);
        if (!field) return;

        field.addEventListener('input', () => {
            if (field.classList.contains('is-invalid') || field.classList.contains('is-valid')) {
                validateForm();
            }
        });

        field.addEventListener('blur', () => {
            validateForm();
        });
    });
}

if (whatsappButton) {
    whatsappButton.addEventListener('click', () => {
        handleEnquirySubmit('whatsapp');
    });
}

// Future production security flow:
// Form -> Firebase Cloud Function -> Verify Cloudflare Turnstile token -> Check IP/email rate limit -> Store/send enquiry -> Return success.
// Do not trust client-side Turnstile verification alone.
