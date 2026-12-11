/* ==========================================================================
   CGArc Studio — pointer effects
   The idea: the visitor's cursor is the key light of the page.
   It lights the hero render, catches the edges of cards and pulls buttons.
   Everything is skipped for touch screens and for "reduce motion".
   ========================================================================== */

const FX = (() => {
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const live = finePointer && !reduced;
    const lerp = (a, b, t) => a + (b - a) * t;

    /* ---- Hero: cursor as a moving key light, render drifts slightly ---- */
    function hero() {
        const el = document.getElementById('hero');
        if (!el || el.dataset.fx) return;
        el.dataset.fx = '1';
        const media = el.querySelector('.hero-media');
        const target = { x: 0.68, y: 0.5 };
        const pos = { ...target };
        const home = { x: 0.68, y: 0.5 };

        if (finePointer) {
            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                target.x = (e.clientX - r.left) / r.width;
                target.y = (e.clientY - r.top) / r.height;
            });
            el.addEventListener('pointerleave', () => Object.assign(target, home));
        }

        const tick = () => {
            const t = reduced ? 1 : 0.08;
            pos.x = lerp(pos.x, target.x, t);
            pos.y = lerp(pos.y, target.y, t);
            el.style.setProperty('--lx', `${(pos.x * 100).toFixed(2)}%`);
            el.style.setProperty('--ly', `${(pos.y * 100).toFixed(2)}%`);
            if (live) {
                media.style.transform =
                    `scale(1.06) translate3d(${((0.5 - pos.x) * 18).toFixed(2)}px, ${((0.5 - pos.y) * 12).toFixed(2)}px, 0)`;
            }
            requestAnimationFrame(tick);
        };
        tick();
    }

    /* ---- Custom cursor: a small ring that eases after the pointer ---- */
    function cursor() {
        const c = document.querySelector('.cursor');
        if (!c || !live) return;
        document.documentElement.classList.add('has-cursor');
        const ring = c.querySelector('.cursor-ring');
        const target = { x: -100, y: -100 };
        const pos = { x: -100, y: -100 };
        addEventListener('pointermove', (e) => {
            target.x = e.clientX;
            target.y = e.clientY;
            c.classList.add('visible');
        }, { passive: true });
        document.addEventListener('pointerleave', () => c.classList.remove('visible'));
        addEventListener('pointerdown', () => c.classList.add('down'));
        addEventListener('pointerup', () => c.classList.remove('down'));

        document.addEventListener('pointerover', (e) => {
            const hit = e.target.closest('[data-cursor], a, button');
            c.classList.toggle('hover', !!hit);
            const label = hit && hit.dataset.cursor && hit.matches('.card, .collection, .model, .division-panel') ? hit.dataset.cursor : '';
            ring.textContent = label;
            c.classList.toggle('label', !!label);
            const accent = hit ? getComputedStyle(hit).getPropertyValue('--accent').trim() : '';
            c.style.setProperty('--c', accent || '#ffffff');
        });

        const tick = () => {
            pos.x = lerp(pos.x, target.x, 0.22);
            pos.y = lerp(pos.y, target.y, 0.22);
            c.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
            requestAnimationFrame(tick);
        };
        tick();
    }

    /* ---- Cards: tilt toward the cursor, specular highlight follows it ---- */
    function tilt(root) {
        root.querySelectorAll('.tilt, .tilt-soft, [data-light]').forEach(el => {
            if (el.dataset.fx) return;
            el.dataset.fx = '1';
            const max = el.classList.contains('tilt') ? 7 : el.classList.contains('tilt-soft') ? 2.5 : 0;
            let frame = 0;
            el.addEventListener('pointermove', (e) => {
                if (!finePointer) return;
                const r = el.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width;
                const y = (e.clientY - r.top) / r.height;
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(() => {
                    el.style.setProperty('--px', `${(x * 100).toFixed(1)}%`);
                    el.style.setProperty('--py', `${(y * 100).toFixed(1)}%`);
                    if (live && max) {
                        el.style.setProperty('--rx', `${((0.5 - y) * max).toFixed(2)}deg`);
                        el.style.setProperty('--ry', `${((x - 0.5) * max).toFixed(2)}deg`);
                    }
                });
            });
            el.addEventListener('pointerleave', () => {
                cancelAnimationFrame(frame);
                el.style.setProperty('--rx', '0deg');
                el.style.setProperty('--ry', '0deg');
            });
        });
    }

    /* ---- Buttons: pulled a few pixels toward the cursor ---- */
    function magnet(root) {
        if (!live) return;
        root.querySelectorAll('[data-magnet]').forEach(el => {
            if (el.dataset.mag) return;
            el.dataset.mag = '1';
            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                const x = e.clientX - (r.left + r.width / 2);
                const y = e.clientY - (r.top + r.height / 2);
                el.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.28).toFixed(1)}px)`;
            });
            el.addEventListener('pointerleave', () => { el.style.transform = ''; });
        });
    }

    cursor();
    return {
        bind(root) {
            hero();
            tilt(root);
            magnet(root);
        }
    };
})();
