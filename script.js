const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const year = document.getElementById('year');
const contactForm = document.getElementById('contactForm');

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

if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(contactForm);
        const name = formData.get('name');
        const company = formData.get('company');
        const email = formData.get('email');
        const studyType = formData.get('studyType');
        const message = formData.get('message') || 'I would like to request a free de-identified pilot study review.';

        const subject = encodeURIComponent('Free De-identified Pilot Study Request');
        const body = encodeURIComponent(
            `Hello,\n\nI would like to request a free de-identified pilot study review.\n\nName: ${name}\nClinic/Lab: ${company}\nEmail: ${email}\nStudy Type: ${studyType}\n\nMessage:\n${message}\n\nRegards,\n${name}`
        );

        // Replace this email address with your real business email before deploying.
        window.location.href = `mailto:your-email@example.com?subject=${subject}&body=${body}`;
    });
}
