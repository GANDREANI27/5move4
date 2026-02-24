/* ═══════════════════════════════════════════════════
   4MOVE — LUXURY INTERACTIVE LAYER
   GSAP timelines, Lenis smooth scroll, custom cursor,
   menu overlay, PiP parallax, scroll-triggered reveals
═══════════════════════════════════════════════════ */

(function () {
    'use strict';

    // ─── GLOBALS ───
    let lenis;
    let isMenuOpen = false;
    let menuTimeline;

    // ─── WAIT FOR DEPENDENCIES ───
    function onReady(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    onReady(init);

    // ═══════════════════════════════════════════
    // INIT
    // ═══════════════════════════════════════════
    function init() {
        initLoader();
    }

    function initAfterLoad() {
        initLenis();
        initCursor();
        initHeroTimeline();
        initPipParallax();
        initBurgerMenu();
        initMenuPreview();
        initScrollReveals();
        initCountUp();
        initArvidsjaurrClock();
        initMarqueeSpeed();
        initCarousel();
        initContactForm();
    }

    // ═══════════════════════════════════════════
    // LOADER
    // ═══════════════════════════════════════════
    function initLoader() {
        const loader = document.getElementById('loader');
        const progress = document.getElementById('loaderProgress');
        if (!loader || !progress) { initAfterLoad(); return; }

        let p = 0;
        const interval = setInterval(() => {
            p += Math.random() * 15 + 5;
            if (p > 100) p = 100;
            progress.style.width = p + '%';

            if (p >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    gsap.to(loader, {
                        opacity: 0,
                        duration: 0.8,
                        ease: 'power2.inOut',
                        onComplete() {
                            loader.style.display = 'none';
                            initAfterLoad();
                        }
                    });
                }, 400);
            }
        }, 100);
    }

    // ═══════════════════════════════════════════
    // LENIS SMOOTH SCROLL
    // ═══════════════════════════════════════════
    function initLenis() {
        if (typeof Lenis === 'undefined') return;

        lenis = new Lenis({
            lerp: 0.07,
            smoothWheel: true,
            wheelMultiplier: 0.8
        });

        // Sync with GSAP
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);

        // Handle anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    if (isMenuOpen) closeMenu();
                    lenis.scrollTo(target, { offset: -60 });
                }
            });
        });
    }

    // ═══════════════════════════════════════════
    // CUSTOM CURSOR
    // ═══════════════════════════════════════════
    function initCursor() {
        // Skip on touch devices
        if (matchMedia('(pointer: coarse)').matches) return;

        const dot = document.querySelector('.cursor-dot');
        const ring = document.querySelector('.cursor-ring');
        if (!dot || !ring) return;

        let mouseX = 0, mouseY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            // Dot follows exactly
            gsap.to(dot, {
                x: mouseX,
                y: mouseY,
                duration: 0.1,
                ease: 'power2.out'
            });

            // Ring follows with lag
            gsap.to(ring, {
                x: mouseX,
                y: mouseY,
                duration: 0.35,
                ease: 'power2.out'
            });
        });

        // Hover states
        const hoverTargets = document.querySelectorAll('a, button, .offering, .btn, .menu__link');
        hoverTargets.forEach(el => {
            el.addEventListener('mouseenter', () => ring.classList.add('is-hovering'));
            el.addEventListener('mouseleave', () => ring.classList.remove('is-hovering'));
        });
    }

    // ═══════════════════════════════════════════
    // HERO TIMELINE
    // ═══════════════════════════════════════════
    function initHeroTimeline() {
        const heroLines = document.querySelectorAll('.hero__title-line');
        const tagline = document.querySelector('.hero__tagline');
        const scrollIndicator = document.querySelector('.hero__scroll-indicator');
        const pip = document.querySelector('.hero__pip');

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.to(heroLines, {
            y: 0,
            duration: 1.4,
            stagger: 0.15,
            ease: 'expo.out'
        })
            .to(tagline, {
                opacity: 1,
                duration: 1,
                ease: 'power2.out'
            }, '-=0.6')
            .to(pip, {
                opacity: 1,
                duration: 1.2,
                ease: 'power2.out'
            }, '-=0.8')
            .to(scrollIndicator, {
                opacity: 1,
                duration: 0.8,
                ease: 'power2.out'
            }, '-=0.4');

        // Scroll-driven hero fade
        gsap.to('.hero__content', {
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: true
            },
            y: -80,
            opacity: 0
        });

        gsap.to('.hero__pip', {
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: true
            },
            y: -60,
            opacity: 0
        });
    }

    // ═══════════════════════════════════════════
    // PIP PARALLAX
    // ═══════════════════════════════════════════
    function initPipParallax() {
        const pip = document.getElementById('heroPip');
        if (!pip || matchMedia('(pointer: coarse)').matches) return;

        document.addEventListener('mousemove', (e) => {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            const moveX = (e.clientX - centerX) / centerX;
            const moveY = (e.clientY - centerY) / centerY;

            gsap.to(pip, {
                x: moveX * 20,
                y: moveY * 15,
                duration: 1,
                ease: 'power2.out'
            });
        });
    }

    // ═══════════════════════════════════════════
    // BURGER MENU
    // ═══════════════════════════════════════════
    function initBurgerMenu() {
        const burger = document.getElementById('navBurger');
        const overlay = document.getElementById('menuOverlay');
        if (!burger || !overlay) return;

        const links = overlay.querySelectorAll('.menu__link');
        const footer = overlay.querySelector('.menu__footer');

        // Build GSAP timeline (paused)
        menuTimeline = gsap.timeline({ paused: true });

        menuTimeline
            .to(overlay, {
                clipPath: 'circle(150% at calc(100% - 60px) 40px)',
                duration: 1,
                ease: 'expo.inOut'
            })
            .to(links, {
                opacity: 1,
                x: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: 'power3.out'
            }, '-=0.4')
            .to(footer, {
                opacity: 1,
                duration: 0.4,
                ease: 'power2.out'
            }, '-=0.2');

        burger.addEventListener('click', () => {
            if (isMenuOpen) closeMenu();
            else openMenu();
        });

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isMenuOpen) closeMenu();
        });
    }

    function openMenu() {
        isMenuOpen = true;
        const burger = document.getElementById('navBurger');
        const overlay = document.getElementById('menuOverlay');

        burger.classList.add('is-active');
        burger.setAttribute('aria-expanded', 'true');
        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');

        if (lenis) lenis.stop();
        menuTimeline.play();
    }

    function closeMenu() {
        isMenuOpen = false;
        const burger = document.getElementById('navBurger');
        const overlay = document.getElementById('menuOverlay');

        burger.classList.remove('is-active');
        burger.setAttribute('aria-expanded', 'false');

        menuTimeline.reverse();

        setTimeout(() => {
            overlay.classList.remove('is-open');
            overlay.setAttribute('aria-hidden', 'true');
            if (lenis) lenis.start();
        }, 1000);
    }

    // ═══════════════════════════════════════════
    // MENU PREVIEW IMAGE
    // ═══════════════════════════════════════════
    function initMenuPreview() {
        const links = document.querySelectorAll('.menu__link');
        const imgs = document.querySelectorAll('.menu__preview-img');
        if (!links.length || !imgs.length) return;

        links.forEach(link => {
            link.addEventListener('mouseenter', () => {
                const previewId = link.dataset.preview;

                imgs.forEach(img => {
                    if (img.dataset.preview === previewId) {
                        img.classList.add('active');
                    } else {
                        img.classList.remove('active');
                    }
                });
            });
        });
    }

    // ═══════════════════════════════════════════
    // SCROLL REVEALS
    // ═══════════════════════════════════════════
    function initScrollReveals() {
        const reveals = document.querySelectorAll('.reveal-up');

        reveals.forEach(el => {
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    end: 'top 60%',
                    toggleActions: 'play none none none'
                },
                opacity: 1,
                y: 0,
                duration: 1,
                ease: 'power3.out'
            });
        });
    }

    // ═══════════════════════════════════════════
    // COUNT-UP ANIMATION
    // ═══════════════════════════════════════════
    function initCountUp() {
        const counters = document.querySelectorAll('.stats__value[data-count]');
        if (!counters.length) return;

        counters.forEach(counter => {
            const target = parseInt(counter.dataset.count, 10);
            const isNegative = target < 0;
            const absTarget = Math.abs(target);

            ScrollTrigger.create({
                trigger: counter,
                start: 'top 80%',
                once: true,
                onEnter() {
                    gsap.to({ val: 0 }, {
                        val: absTarget,
                        duration: 2,
                        ease: 'power2.out',
                        onUpdate() {
                            const current = Math.floor(this.targets()[0].val);
                            counter.textContent = (isNegative ? '-' : '') + current;
                        }
                    });
                }
            });
        });
    }

    // ═══════════════════════════════════════════
    // ARVIDSJAUR CLOCK
    // ═══════════════════════════════════════════
    function initArvidsjaurrClock() {
        const clockEl = document.getElementById('arvidsjaur-clock');
        if (!clockEl) return;

        function updateClock() {
            const now = new Date();
            const options = {
                timeZone: 'Europe/Stockholm',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            };
            clockEl.textContent = new Intl.DateTimeFormat('en-GB', options).format(now);
        }

        updateClock();
        setInterval(updateClock, 30000);
    }

    // ═══════════════════════════════════════════
    // MARQUEE SCROLL SPEED
    // ═══════════════════════════════════════════
    function initMarqueeSpeed() {
        const track = document.querySelector('.marquee__track');
        if (!track) return;

        // Speed up marquee on scroll
        ScrollTrigger.create({
            trigger: '.marquee',
            start: 'top bottom',
            end: 'bottom top',
            onUpdate(self) {
                const speed = 20 - (self.progress * 10);
                track.style.animationDuration = Math.max(5, speed) + 's';
            }
        });
    }

    // ═══════════════════════════════════════════
    // CAROUSEL – GSAP TRANSFORM-BASED (MOBILE)
    // ═══════════════════════════════════════════
    function initCarousel() {
        const track = document.getElementById('carouselTrack');
        let hint = document.querySelector('.carousel__hint');
        if (!track) return;

        const slides = track.querySelectorAll('.carousel__slide');
        if (!slides.length) return;

        // Only activate on mobile
        const mm = gsap.matchMedia();

        mm.add('(max-width: 767px)', () => {
            // ─── CONFIGURATION ───
            const LERP_FACTOR = 0.08;          // Smooth interpolation damping
            const DRAG_MULTIPLIER = 1.0;       // 1:1 feel
            const MOMENTUM_DECAY = 0.92;       // Velocity decay per frame
            const MOMENTUM_THRESHOLD = 0.5;    // Min velocity to keep animating
            const RUBBER_BAND = 0.3;           // Resistance at edges
            const SNAP_DURATION = 0.6;         // Snap animation seconds
            const GAP = parseFloat(getComputedStyle(track).gap) || 24;

            // ─── STATE ───
            let currentX = 0;         // Current interpolated position
            let targetX = 0;          // Target position
            let startPointerX = 0;
            let startTargetX = 0;
            let isDragging = false;
            let velocity = 0;
            let lastPointerX = 0;
            let lastTime = 0;
            let currentIndex = 0;
            let rafId = null;
            let momentumActive = false;

            // ─── MEASUREMENTS ───
            function getSlideWidth() {
                return slides[0].offsetWidth + GAP;
            }

            function getMaxScroll() {
                const slideW = getSlideWidth();
                return Math.max(0, slideW * slides.length - track.parentElement.offsetWidth + parseFloat(getComputedStyle(track).paddingLeft) || 0);
            }

            function getSnapPositions() {
                const slideW = getSlideWidth();
                return Array.from(slides).map((_, i) => -i * slideW);
            }

            function getNearestSnap(x) {
                const positions = getSnapPositions();
                let nearest = positions[0];
                let minDist = Math.abs(x - nearest);
                positions.forEach((pos, i) => {
                    const dist = Math.abs(x - pos);
                    if (dist < minDist) {
                        minDist = dist;
                        nearest = pos;
                        currentIndex = i;
                    }
                });
                return nearest;
            }

            // ─── RUBBER BAND ───
            function applyBounds(x) {
                const maxScroll = getMaxScroll();
                if (x > 0) {
                    return x * RUBBER_BAND;
                } else if (x < -maxScroll) {
                    const over = x + maxScroll;
                    return -maxScroll + over * RUBBER_BAND;
                }
                return x;
            }

            // ─── ELASTIC VISUAL EFFECTS ───
            function applyElasticTransforms(vel) {
                const clampedVel = Math.max(-60, Math.min(60, vel));
                const skew = clampedVel * 0.08;
                const scaleX = 1 + Math.abs(clampedVel) * 0.0005;

                slides.forEach((slide, i) => {
                    const uv = (i + 0.5) / slides.length;
                    const sineFactor = Math.sin(Math.PI * uv);
                    const pullOffset = clampedVel * sineFactor * 0.1;

                    gsap.set(slide, {
                        skewX: skew,
                        scaleX: scaleX,
                        y: pullOffset,
                        force3D: true
                    });
                });
            }

            function resetElastic() {
                slides.forEach(slide => {
                    gsap.to(slide, {
                        skewX: 0,
                        scaleX: 1,
                        y: 0,
                        duration: 1,
                        ease: 'elastic.out(1, 0.4)',
                        force3D: true
                    });
                });
            }

            // ─── RENDER LOOP ───
            function render() {
                // Smooth interpolation
                currentX += (targetX - currentX) * LERP_FACTOR;

                // Apply to DOM
                gsap.set(track, { x: currentX, force3D: true });

                // Compute display velocity for elastic effects
                const displayVel = (targetX - currentX) * 2;
                if (Math.abs(displayVel) > 0.5) {
                    applyElasticTransforms(displayVel);
                }

                rafId = requestAnimationFrame(render);
            }

            // ─── MOMENTUM ───
            function runMomentum() {
                if (!momentumActive) return;

                velocity *= MOMENTUM_DECAY;
                targetX += velocity;

                // Clamp target within bounds (soft)
                const maxScroll = getMaxScroll();
                if (targetX > 0) targetX *= 0.9;
                if (targetX < -maxScroll) {
                    targetX = -maxScroll + (targetX + maxScroll) * 0.9;
                }

                if (Math.abs(velocity) < MOMENTUM_THRESHOLD) {
                    momentumActive = false;
                    snapToNearest();
                    return;
                }

                requestAnimationFrame(runMomentum);
            }

            // ─── SNAP ───
            function snapToNearest() {
                const snapX = getNearestSnap(targetX);
                gsap.to({ val: targetX }, {
                    val: snapX,
                    duration: SNAP_DURATION,
                    ease: 'power3.out',
                    onUpdate: function () {
                        targetX = this.targets()[0].val;
                    },
                    onComplete: () => {
                        targetX = snapX;
                        resetElastic();
                    }
                });
            }

            // ─── TOUCH EVENTS ───
            function onTouchStart(e) {
                isDragging = true;
                momentumActive = false;
                gsap.killTweensOf({ val: 0 }); // Kill any running snap

                startPointerX = e.touches[0].clientX;
                startTargetX = targetX;
                lastPointerX = startPointerX;
                lastTime = performance.now();
                velocity = 0;

                track.classList.add('is-dragging');

                // Hide hint on first interaction
                if (hint) {
                    gsap.to(hint, { opacity: 0, duration: 0.4, onComplete() { hint.style.display = 'none'; } });
                    hint = null;
                }
            }

            function onTouchMove(e) {
                if (!isDragging) return;

                const x = e.touches[0].clientX;
                const now = performance.now();
                const dt = now - lastTime;

                // Track velocity
                if (dt > 0) {
                    velocity = (x - lastPointerX) / dt * 16; // ~60fps normalized
                }

                const delta = (x - startPointerX) * DRAG_MULTIPLIER;
                targetX = applyBounds(startTargetX + delta);

                lastPointerX = x;
                lastTime = now;
            }

            function onTouchEnd() {
                if (!isDragging) return;
                isDragging = false;
                track.classList.remove('is-dragging');

                // If finger moved fast, apply momentum
                if (Math.abs(velocity) > 2) {
                    momentumActive = true;
                    requestAnimationFrame(runMomentum);
                } else {
                    // Slow release → snap directly
                    snapToNearest();
                }
            }

            // ─── BIND ───
            track.addEventListener('touchstart', onTouchStart, { passive: true });
            track.addEventListener('touchmove', onTouchMove, { passive: true });
            track.addEventListener('touchend', onTouchEnd);

            // Mouse (for testing on desktop in mobile emulator)
            track.addEventListener('mousedown', (e) => {
                onTouchStart({ touches: [{ clientX: e.clientX }] });
                const onMouseMove = (ev) => onTouchMove({ touches: [{ clientX: ev.clientX }] });
                const onMouseUp = () => {
                    onTouchEnd();
                    window.removeEventListener('mousemove', onMouseMove);
                    window.removeEventListener('mouseup', onMouseUp);
                };
                window.addEventListener('mousemove', onMouseMove);
                window.addEventListener('mouseup', onMouseUp);
            });

            // Prevent link clicks during drag
            track.addEventListener('click', (e) => {
                if (Math.abs(velocity) > 2) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            }, true);

            // Start render loop
            rafId = requestAnimationFrame(render);

            // Cleanup on media query exit (resizing to desktop)
            return () => {
                cancelAnimationFrame(rafId);
                gsap.set(track, { clearProps: 'x' });
                slides.forEach(slide => gsap.set(slide, { clearProps: 'all' }));
            };
        });
    }

    // ═══════════════════════════════════════════
    // EMAILJS CONTACT FORM
    // ═══════════════════════════════════════════
    function initContactForm() {
        const form = document.getElementById('contactForm');
        const status = document.getElementById('formStatus');
        const submitBtn = document.getElementById('contactSubmit');
        if (!form || typeof emailjs === 'undefined') return;

        // ⚠️ REPLACE these three values with your EmailJS credentials
        const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';
        const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
        const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

        emailjs.init(EMAILJS_PUBLIC_KEY);

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Loading state
            submitBtn.disabled = true;
            submitBtn.querySelector('.btn__text').textContent = 'Envoi en cours…';
            status.textContent = '';
            status.className = 'contact-form__status';

            try {
                await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form);
                status.textContent = 'Message envoyé avec succès !';
                status.classList.add('contact-form__status--success');
                form.reset();
            } catch (err) {
                status.textContent = 'Une erreur est survenue. Veuillez réessayer.';
                status.classList.add('contact-form__status--error');
                console.error('EmailJS error:', err);
            } finally {
                submitBtn.disabled = false;
                submitBtn.querySelector('.btn__text').textContent = 'Envoyer';
            }
        });
    }

})();

