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
        const name = formData.get('name') || '';
        const company = formData.get('company') || '';
        const email = formData.get('email') || '';
        const studyType = formData.get('studyType') || '';
        const message = formData.get('message') || 'I would like to request a free de-identified pilot study review.';

        const subject = encodeURIComponent('Free De-identified Pilot Study Request');
        const body = encodeURIComponent(
`Hello,

I would like to request a free de-identified pilot study review.

Name: ${name}
Clinic/Lab: ${company}
Email: ${email}
Study Type: ${studyType}

Message:
${message}

Regards,
${name}`
        );

        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=sleepscoringsupport@gmail.com&su=${subject}&body=${body}`;

        window.open(gmailUrl, '_blank');

        const formNote = document.getElementById('formNote');
        if (formNote) {
            formNote.textContent = 'Gmail draft prepared successfully. If Gmail did not open, please allow pop-ups for this site.';
        }
    });
}