function setUpNavigation() {
    const toggle = document.querySelector('.menu-toggle');
    const links = [...document.querySelectorAll('.nav-link')];
    const closeMenu = () => toggle.setAttribute('aria-expanded', 'false');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    });
    document.querySelector('#mainNav').addEventListener('keydown', event => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            closeMenu();
            toggle.focus();
        }
    });
    links.forEach(link => link.addEventListener('click', () => {
        closeMenu();
        document.querySelector(link.hash).focus({ preventScroll: true });
    }));
    document.querySelector('.site-title').addEventListener('click', closeMenu);
    const updateCurrent = () => {
        const current = links.find(link => link.hash === location.hash) || links[0];
        links.forEach(link => {
            if (link === current) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    };
    window.addEventListener('hashchange', updateCurrent);
    updateCurrent();
}

// All content is rendered into HTML before publication; JavaScript only enhances navigation.
setUpNavigation();

// Retain math support for content that uses TeX delimiters.
const hasMath = [...document.querySelectorAll('.main-body')].some(element => /\$|\\\(|\\\[|\\begin\{/.test(element.textContent));
if (hasMath) {
    window.MathJax = {
        tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], tags: 'all' },
        svg: { fontCache: 'global' },
    };
    const script = document.createElement('script');
    script.src = 'static/js/tex-svg.js';
    document.head.append(script);
}
