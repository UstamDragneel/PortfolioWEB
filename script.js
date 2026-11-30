/* ==========================================================================
   Personal Portfolio JavaScript
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* --------------------------------------------------------------------------
       1. Light / Dark Mode Toggle with LocalStorage
       -------------------------------------------------------------------------- */
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const htmlElement = document.documentElement;

    // Check stored user preference or system default
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    setTheme(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        localStorage.setItem('portfolio-theme', theme);

        if (themeIcon) {
            if (theme === 'light') {
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
            } else {
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
            }
        }
    }

    /* --------------------------------------------------------------------------
       2. Mobile Hamburger Navigation
       -------------------------------------------------------------------------- */
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = hamburger.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-times');
            }
        });

        // Close menu when clicking any nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                const icon = hamburger.querySelector('i');
                if (icon) {
                    icon.classList.add('fa-bars');
                    icon.classList.remove('fa-times');
                }
            });
        });
    }

    /* --------------------------------------------------------------------------
       3. "Ask About Me" Chatbot with Predefined Answers
       -------------------------------------------------------------------------- */
    const chatMessages = document.getElementById('chatMessages');
    const promptChips = document.getElementById('promptChips');
    const resetChatBtn = document.getElementById('resetChatBtn');

    // Predefined questions & answers
    const botAnswers = {
        education: {
            question: "🎓 What is your education?",
            answer: "I am a BSCS 4th year student at Lipa City Colleges, focusing on Software Engineering, Web Technologies, and Database Systems."
        },
        skills: {
            question: "💻 What are your key technical skills?",
            answer: "My core stack includes HTML5, CSS3, JavaScript (ES6+), React, Git & GitHub, as well as backend API development with Node.js and RESTful services."
        },
        projects: {
            question: "🚀 What projects have you completed?",
            answer: "I've built several projects including an E-Commerce Web Storefront with cart management and GO PAY SYSTEM, a payroll app built with PHP and MySQL!"
        },
        contact: {
            question: "📬 How can I hire or contact you?",
            answer: "You can reach me directly via email at Janmatsu81@gmail.com or send a message using the Contact section form at the bottom of this page!"
        }
    };

    if (promptChips && chatMessages) {
        promptChips.addEventListener('click', (event) => {
            const chip = event.target.closest('.chip');
            if (!chip) return;

            const questionKey = chip.getAttribute('data-question');
            const data = botAnswers[questionKey];

            if (data) {
                // Add user question bubble
                appendMessage(data.question, 'user-bubble');

                // Simulate brief thinking delay for realistic feeling
                setTimeout(() => {
                    appendMessage(data.answer, 'bot-bubble');
                }, 350);
            }
        });
    }

    function appendMessage(text, className) {
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${className}`;
        bubble.textContent = text;
        chatMessages.appendChild(bubble);

        // Auto-scroll to bottom of chat
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Reset chat functionality
    if (resetChatBtn && chatMessages) {
        resetChatBtn.addEventListener('click', () => {
            chatMessages.innerHTML = `
                <div class="chat-bubble bot-bubble">
                    Hi there! 👋 I am Jan Matsu's portfolio assistant. What would you like to know? Pick any question below!
                </div>
            `;
        });
    }

    /* --------------------------------------------------------------------------
       4. Active Navigation Link on Scroll
       -------------------------------------------------------------------------- */
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;
        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');
            const correspondingLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

            if (correspondingLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    correspondingLink.classList.add('active');
                } else {
                    correspondingLink.classList.remove('active');
                }
            }
        });
    });

    /* --------------------------------------------------------------------------
       4. Hero Photo Slider (Arrows, Dot Indicators, Drag & Swipe, Autoplay)
       -------------------------------------------------------------------------- */
    const heroSlider = document.getElementById('heroSlider');
    const sliderTrack = document.getElementById('sliderTrack');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const indicatorBtns = document.querySelectorAll('.slider-indicators .indicator');
    const slides = document.querySelectorAll('.slide-item');

    if (sliderTrack && slides.length > 0) {
        let currentIndex = 0;
        const totalSlides = slides.length;
        let autoplayTimer = null;
        let isDragging = false;
        let startPosX = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;

        function updateSlider(index, animate = true) {
            if (index < 0) {
                currentIndex = totalSlides - 1;
            } else if (index >= totalSlides) {
                currentIndex = 0;
            } else {
                currentIndex = index;
            }

            if (animate) {
                sliderTrack.style.transition = 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)';
            } else {
                sliderTrack.style.transition = 'none';
            }

            sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

            // Update active states
            slides.forEach((slide, idx) => {
                slide.classList.toggle('active', idx === currentIndex);
            });

            indicatorBtns.forEach((btn, idx) => {
                btn.classList.toggle('active', idx === currentIndex);
            });
        }

        // Navigation button listeners
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                updateSlider(currentIndex - 1);
                restartAutoplay();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                updateSlider(currentIndex + 1);
                restartAutoplay();
            });
        }

        // Indicators click
        indicatorBtns.forEach((indicator) => {
            indicator.addEventListener('click', () => {
                const slideIndex = parseInt(indicator.getAttribute('data-slide'), 10);
                updateSlider(slideIndex);
                restartAutoplay();
            });
        });

        // Autoplay logic (rotates every 5 seconds)
        function startAutoplay() {
            stopAutoplay();
            autoplayTimer = setInterval(() => {
                updateSlider(currentIndex + 1);
            }, 5000);
        }

        function stopAutoplay() {
            if (autoplayTimer) {
                clearInterval(autoplayTimer);
                autoplayTimer = null;
            }
        }

        function restartAutoplay() {
            stopAutoplay();
            startAutoplay();
        }

        if (heroSlider) {
            heroSlider.addEventListener('mouseenter', stopAutoplay);
            heroSlider.addEventListener('mouseleave', startAutoplay);

            // Touch & Mouse Drag / Swipe Handlers
            heroSlider.addEventListener('touchstart', touchStart, { passive: true });
            heroSlider.addEventListener('touchmove', touchMove, { passive: true });
            heroSlider.addEventListener('touchend', touchEnd);

            heroSlider.addEventListener('mousedown', touchStart);
            heroSlider.addEventListener('mousemove', touchMove);
            heroSlider.addEventListener('mouseup', touchEnd);
            heroSlider.addEventListener('mouseleave', () => {
                if (isDragging) touchEnd();
            });
        }

        function getPositionX(event) {
            return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
        }

        function touchStart(event) {
            if (event.target.closest('.slider-btn') || event.target.closest('.slider-indicators')) return;
            isDragging = true;
            startPosX = getPositionX(event);
            prevTranslate = -currentIndex * (heroSlider ? heroSlider.offsetWidth : 0);
            stopAutoplay();
        }

        function touchMove(event) {
            if (!isDragging) return;
            const currentPosition = getPositionX(event);
            const diffX = currentPosition - startPosX;
            currentTranslate = prevTranslate + diffX;
            sliderTrack.style.transition = 'none';
            sliderTrack.style.transform = `translateX(${currentTranslate}px)`;
        }

        function touchEnd() {
            if (!isDragging) return;
            isDragging = false;
            const movedBy = currentTranslate - prevTranslate;

            if (movedBy < -50 && currentIndex < totalSlides - 1) {
                currentIndex += 1;
            } else if (movedBy > 50 && currentIndex > 0) {
                currentIndex -= 1;
            } else if (movedBy < -50 && currentIndex === totalSlides - 1) {
                currentIndex = 0;
            } else if (movedBy > 50 && currentIndex === 0) {
                currentIndex = totalSlides - 1;
            }

            updateSlider(currentIndex, true);
            startAutoplay();
        }

        // Start autoplay initially
        startAutoplay();
    }

    /* --------------------------------------------------------------------------
       5. Scroll Reveal Animations - fade in every time section scrolls into view
       -------------------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.scroll-reveal');

    if (revealElements.length > 0) {
        const revealOptions = {
            root: null,
            rootMargin: '0px 0px -10% 0px',
            threshold: 0,
        };

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                } else {
                    entry.target.classList.remove('revealed');
                }
            });
        }, revealOptions);

        revealElements.forEach((el) => revealObserver.observe(el));
    }

    /* --------------------------------------------------------------------------
       6. Page Transitions
       -------------------------------------------------------------------------- */
    const pageTransition = document.getElementById('pageTransition');

    if (pageTransition) {
        setTimeout(() => {
            pageTransition.classList.remove('is-active');
        }, 500);
    }

    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href]');
        if (!link || !pageTransition) return;

        const href = link.getAttribute('href');
        if (!href) return;

        if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
        if (link.target === '_blank') return;
        if (href.startsWith('http') && !href.includes(location.hostname)) return;

        event.preventDefault();
        pageTransition.classList.add('is-active');
        setTimeout(() => {
            location.href = href;
        }, 550);
    });

    /* --------------------------------------------------------------------------
       7. Project screenshot carousel
       -------------------------------------------------------------------------- */
    document.querySelectorAll('[data-carousel]').forEach((carousel) => {
        const track = carousel.querySelector('.carousel-track');
        const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
        const dotsWrap = carousel.querySelector('.carousel-dots');
        const prevBtn = carousel.querySelector('.carousel-btn.prev');
        const nextBtn = carousel.querySelector('.carousel-btn.next');

        if (!track || slides.length === 0) return;

        let index = 0;
        let startX = 0;
        let currentX = 0;
        let dragging = false;
        let autoTimer = null;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const dots = slides.map((_, i) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Show screenshot ${i + 1} of ${slides.length}`);
            dot.addEventListener('click', () => { goTo(i); restartAuto(); });
            if (dotsWrap) dotsWrap.appendChild(dot);
            return dot;
        });

        function render(animate = true) {
            if (animate) {
                track.style.transition = '';
                track.style.transform = `translateX(-${index * 100}%)`;
            } else {
                track.style.transition = 'none';
                track.style.transform = `translateX(-${index * 100}%)`;
                requestAnimationFrame(() => { track.style.transition = ''; });
            }

            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === index);
                dot.setAttribute('aria-current', i === index ? 'true' : 'false');
            });

            slides.forEach((slide, i) => {
                slide.setAttribute('aria-hidden', i === index ? 'false' : 'true');
            });
        }

        function goTo(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            render();
        }

        function stopAuto() {
            if (autoTimer !== null) {
                clearInterval(autoTimer);
                autoTimer = null;
            }
        }

        function startAuto() {
            if (reduceMotion) return;
            stopAuto();
            autoTimer = setInterval(() => goTo(index + 1), 5000);
        }

        function restartAuto() {
            stopAuto();
            startAuto();
        }

        if (prevBtn) prevBtn.addEventListener('click', () => { goTo(index - 1); restartAuto(); });
        if (nextBtn) nextBtn.addEventListener('click', () => { goTo(index + 1); restartAuto(); });

        carousel.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') { goTo(index - 1); restartAuto(); }
            if (event.key === 'ArrowRight') { goTo(index + 1); restartAuto(); }
        });

        carousel.addEventListener('pointerdown', (event) => {
            if (event.target.closest('button')) return;
            if (event.pointerType === 'mouse' && event.button !== 0) return;

            dragging = true;
            startX = event.clientX;
            currentX = startX;
            track.style.transition = 'none';
            stopAuto();

            if (carousel.setPointerCapture) {
                try {
                    carousel.setPointerCapture(event.pointerId);
                } catch (error) {
                    // Pointer capture is a nice-to-have; dragging still works without it.
                }
            }
        });

        carousel.addEventListener('pointermove', (event) => {
            if (!dragging) return;
            currentX = event.clientX;
            const delta = currentX - startX;
            track.style.transform = `translateX(calc(-${index * 100}% + ${delta}px))`;
        });

        function endDrag() {
            if (!dragging) return;
            dragging = false;

            const delta = currentX - startX;
            track.style.transition = '';

            if (delta <= -50) {
                goTo(index + 1);
            } else if (delta >= 50) {
                goTo(index - 1);
            } else {
                render();
            }

            startAuto();
        }

        carousel.addEventListener('pointerup', endDrag);
        carousel.addEventListener('pointercancel', endDrag);
        carousel.addEventListener('pointerleave', endDrag);

        carousel.addEventListener('mouseenter', stopAuto);
        carousel.addEventListener('mouseleave', () => { if (!dragging) startAuto(); });
        carousel.addEventListener('focusin', stopAuto);
        carousel.addEventListener('focusout', startAuto);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) stopAuto(); else startAuto();
        });

        render(false);
        startAuto();
    });

    /* --------------------------------------------------------------------------
       8. Contact Form → Resend serverless endpoint, then FormSubmit fallback
       -------------------------------------------------------------------------- */
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');
    const CONTACT_EMAIL = 'Janmatsu81@gmail.com';
    const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

    function buildMailtoLink(name, email, message) {
        const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
        const body = encodeURIComponent(`${message}\n\nFrom: ${name} <${email}>`);
        return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    }

    async function sendWithServer(payload) {
        const response = await fetch(contactForm.action, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.ok) {
            throw new Error(result.error || 'The email service is unavailable.');
        }

        return result.message || 'Thanks! Your message has been sent.';
    }

    async function sendWithFormSubmit(payload) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);

        try {
            const response = await fetch(FORMSUBMIT_ENDPOINT, {
                method: 'POST',
                signal: controller.signal,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: payload.name,
                    email: payload.email,
                    message: payload.message,
                    _subject: `New portfolio message from ${payload.name}`,
                    _template: 'table',
                    _captcha: 'false',
                    _honey: payload.website || ''
                })
            });

            const result = await response.json().catch(() => ({}));
            const succeeded = String(result.success) === 'true';

            if (!response.ok || !succeeded) {
                throw new Error(result.message || 'The email service is unavailable.');
            }

            return 'Thanks! Your message has been sent.';
        } finally {
            clearTimeout(timeout);
        }
    }

    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const payload = Object.fromEntries(new FormData(contactForm).entries());
            const originalLabel = submitBtn ? submitBtn.innerHTML : '';

            formStatus.textContent = '';
            formStatus.className = 'form-status';

            // Bots fill the hidden field — pretend everything worked.
            if ((payload.website || '').trim() !== '') {
                formStatus.textContent = 'Thanks! Your message has been sent.';
                formStatus.classList.add('is-success');
                contactForm.reset();
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
            }

            let successMessage = '';
            let lastError = null;

            try {
                successMessage = await sendWithServer(payload);
            } catch (error) {
                lastError = error;
                try {
                    successMessage = await sendWithFormSubmit(payload);
                } catch (fallbackError) {
                    lastError = fallbackError;
                }
            }

            if (successMessage) {
                formStatus.textContent = successMessage;
                formStatus.classList.add('is-success');
                contactForm.reset();
            } else {
                console.error('Contact form failed:', lastError);
                const mailto = buildMailtoLink(payload.name || '', payload.email || '', payload.message || '');
                formStatus.innerHTML = `Could not send your message automatically. <a href="${mailto}">Click here to email me directly</a>.`;
                formStatus.classList.add('is-error');
            }

            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalLabel;
            }
        });
    }

    /* --------------------------------------------------------------------------
       9. Matrix-style digital rain background (decorative only)
       -------------------------------------------------------------------------- */
    (function initMatrixBackground() {
        const canvas = document.getElementById('matrix-bg');
        if (!canvas || !canvas.getContext) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const GLYPHS = 'アカサタナハマヤラワｱｲｳｴｵ0123456789ABCDEF<>{}[]/\\|=+*#$%';
        const FRAME_MS = 1000 / 30;      // ~30fps keeps it light on the CPU
        const TRAIL_FADE = 0.14;         // how quickly the rain trail dissolves
        const MIN_SPEED = 0.3;
        const MAX_SPEED = 0.8;

        let fontSize = 16;
        let columns = 0;
        let drops = [];
        let lastRow = [];
        let width = 0;
        let height = 0;
        let rafId = null;
        let lastFrame = 0;
        let running = false;
        let trailColor = '#94a3b8';
        let headColor = '#f8fafc';

        function isValidColor(value) {
            return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) || /^rgba?\(/i.test(value);
        }

        function readThemeColors() {
            const styles = getComputedStyle(document.body);
            const muted = styles.getPropertyValue('--text-muted').trim();
            const main = styles.getPropertyValue('--text-main').trim();

            // Prefer the palette variables (they switch instantly with the theme).
            // --text-main is only valid in the dark theme, so fall back to
            // --text-muted there instead of the animated computed color.
            trailColor = isValidColor(muted) ? muted : '#94a3b8';
            headColor = isValidColor(main) ? main : trailColor;
        }

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;

            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);

            fontSize = width < 640 ? 12 : 14;
            columns = Math.ceil(width / fontSize) + 1;
            drops = Array.from({ length: columns }, () => Math.random() * -60);
            lastRow = new Array(columns).fill(-1);
        }

        function drawGlyph(column, row) {
            if (row < 0) return;
            const x = column * fontSize;
            const y = row * fontSize;
            if (y > height) return;

            const glyph = GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
            ctx.font = fontSize + 'px "Courier New", Consolas, monospace';
            ctx.textBaseline = 'top';

            // Bright leading character with a faint trailing glyph above it.
            ctx.globalAlpha = 0.42;
            ctx.fillStyle = headColor;
            ctx.fillText(glyph, x, y);

            ctx.globalAlpha = 0.1;
            ctx.fillStyle = trailColor;
            ctx.fillText(glyph, x, y - fontSize * 2);
        }

        function step() {
            // Dissolve the previous frame so the falling glyphs leave a trail.
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0, 0, 0, ' + TRAIL_FADE + ')';
            ctx.fillRect(0, 0, width, height);

            ctx.globalCompositeOperation = 'source-over';
            const rows = Math.ceil(height / fontSize);

            for (let i = 0; i < columns; i++) {
                const row = Math.floor(drops[i]);

                // Only paint when the stream enters a new row, so glyphs stay crisp.
                if (row !== lastRow[i]) {
                    lastRow[i] = row;
                    drawGlyph(i, row);
                }

                drops[i] += MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED);
                if (drops[i] > rows + 4 && Math.random() > 0.96) {
                    drops[i] = Math.random() * -20;
                    lastRow[i] = -1;
                }
            }

            ctx.globalAlpha = 1;
        }

        function loop(now) {
            if (!running) return;
            rafId = requestAnimationFrame(loop);
            if (now - lastFrame < FRAME_MS) return;
            lastFrame = now;
            step();
        }

        function start() {
            if (running || reduceMotion) return;
            running = true;
            lastFrame = 0;
            rafId = requestAnimationFrame(loop);
        }

        function stop() {
            running = false;
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        function drawStaticFrame() {
            ctx.clearRect(0, 0, width, height);
            const rows = Math.ceil(height / fontSize);
            for (let i = 0; i < columns; i++) {
                const row = Math.floor(Math.random() * rows);
                drawGlyph(i, row);
            }
            ctx.globalAlpha = 1;
        }

        let resizeTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                resize();
                if (reduceMotion) {
                    drawStaticFrame();
                } else if (running) {
                    ctx.clearRect(0, 0, width, height);
                }
            }, 150);
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        });

        // Follow light/dark theme switches without touching the palette.
        const themeObserver = new MutationObserver(() => {
            readThemeColors();
            if (reduceMotion) drawStaticFrame();
        });
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

        readThemeColors();
        resize();

        if (reduceMotion) {
            drawStaticFrame();
        } else {
            start();
        }
    })();

});
