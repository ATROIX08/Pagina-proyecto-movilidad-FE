/* ============================================================================
   Goyo go — Script principal (mejorado)
   Ruta: /proyecto-movilidad/js/app.js
   ========================================================================== */

   const $ = (sel, ctx = document) => ctx.querySelector(sel);
   const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
   
   /* -------------------------- Tema (light/dark) ---------------------------- */
   const themeToggle = $('#themeToggle');
   function setTheme(mode) {
     document.documentElement.setAttribute('data-theme', mode);
     try { localStorage.setItem('theme', mode); } catch (e) {}
     if (themeToggle) themeToggle.setAttribute('aria-pressed', mode === 'dark');
   }
   function initTheme() {
     let saved = null;
     try { saved = localStorage.getItem('theme'); } catch (e) {}
     if (saved) {
       setTheme(saved);
     } else {
       const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
       setTheme(prefersDark ? 'dark' : 'light');
     }
   }
   if (themeToggle) {
     themeToggle.addEventListener('click', () => {
       const current = document.documentElement.getAttribute('data-theme') || 'light';
       setTheme(current === 'light' ? 'dark' : 'light');
     });
   }
   
   /* ----------------------- Navbar (hamburguesa) ---------------------------- */
   const navToggle = $('#navToggle');
   const navMenu = $('#navMenu');
   
   if (navToggle && navMenu) {
     navToggle.addEventListener('click', () => {
       const open = navMenu.classList.toggle('open');
       navToggle.setAttribute('aria-expanded', String(open));
     });
   
     // Cierre por click fuera (solo en móvil)
     document.addEventListener('click', (e) => {
       if (window.innerWidth > 960) return;
       if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
         navMenu.classList.remove('open');
         navToggle.setAttribute('aria-expanded', 'false');
       }
     });
   }
   
   /* ----------------------- Dropdown Campus robusto ------------------------- */
   (function dropdownCampus() {
     const dd = $('#campusDropdown');
     const toggle = $('#campusToggle');
     const menu = $('#campusMenu');
   
     if (!dd || !toggle || !menu) return;
   
     let closeTimer = null;
   
     const open = () => {
       dd.classList.add('open');
       toggle.setAttribute('aria-expanded', 'true');
     };
     const scheduleClose = () => {
       clearTimeout(closeTimer);
       closeTimer = setTimeout(() => {
         dd.classList.remove('open');
         toggle.setAttribute('aria-expanded', 'false');
       }, 180);
     };
     const cancelClose = () => { clearTimeout(closeTimer); };
   
     // Desktop: abrir por hover, cerrar al salir con pequeño delay
     dd.addEventListener('mouseenter', () => {
       if (window.innerWidth > 960) open();
     });
     dd.addEventListener('mouseleave', () => {
       if (window.innerWidth > 960) scheduleClose();
     });
     menu.addEventListener('mouseenter', cancelClose);
     menu.addEventListener('mouseleave', () => {
       if (window.innerWidth > 960) scheduleClose();
     });
   
     // Móvil: abrir/cerrar por click/tap
     toggle.addEventListener('click', (e) => {
       if (window.innerWidth <= 960) {
         e.preventDefault();
         const isOpen = dd.classList.toggle('open');
         toggle.setAttribute('aria-expanded', String(isOpen));
       }
     });
   
     // Click fuera cierra
     document.addEventListener('click', (e) => {
       if (!dd.contains(e.target) && dd.classList.contains('open')) {
         dd.classList.remove('open');
         toggle.setAttribute('aria-expanded', 'false');
       }
     });
   })();
   
   /* ---------------------- Header pegajoso con sombra ----------------------- */
   const header = $('#site-header');
   function onScrollHeader() {
     if (!header) return;
     const s = window.scrollY || document.documentElement.scrollTop;
     header.classList.toggle('scrolled', s > 8);
   }
   window.addEventListener('scroll', onScrollHeader);
   
   /* --------------------- Animaciones al entrar al viewport ----------------- */
   function initReveal() {
     const els = $$('[data-animate]');
     if (!('IntersectionObserver' in window) || els.length === 0) {
       els.forEach(el => el.classList.add('animate-in'));
       return;
     }
     const io = new IntersectionObserver((entries, obs) => {
       entries.forEach(entry => {
         if (entry.isIntersecting) {
           entry.target.classList.add('animate-in');
           obs.unobserve(entry.target);
         }
       });
     }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
     els.forEach(el => io.observe(el));
   }
   
   /* --------------------------- Año dinámico -------------------------------- */
   const yearSpan = $('#year');
   function setYear() { if (yearSpan) yearSpan.textContent = new Date().getFullYear(); }
   
   /* ---------------------- Hotspots demo (mini-mapa) ------------------------ */
   (function hotspots() {
     const map = $('#hotspotsMap');
     const legend = $('#hotspotsLegend');
     const chips = $$('.hotspots-filters .chip');
     if (!map || chips.length === 0) return;
   
     const sets = {
       am: [
         { t: 22, l: 20, label: 'Metro Copilco' },
         { t: 36, l: 52, label: 'Pumabús - Rectoría' },
         { t: 68, l: 72, label: 'Estadio Olímpico' },
         { t: 58, l: 18, label: 'Posgrados' },
         { t: 74, l: 36, label: 'Metro Universidad' },
       ],
       md: [
         { t: 28, l: 28, label: 'Rectoría' },
         { t: 48, l: 60, label: 'Bibliotecas' },
         { t: 64, l: 20, label: 'Zona de Comedores' },
         { t: 70, l: 78, label: 'Estadio Olímpico' },
         { t: 42, l: 12, label: 'Investigación' },
       ],
       pm: [
         { t: 20, l: 16, label: 'Copilco' },
         { t: 34, l: 42, label: 'Pumabús' },
         { t: 72, l: 22, label: 'Egresos' },
         { t: 66, l: 68, label: 'C.U. Sur' },
         { t: 52, l: 82, label: 'Av. del Imán' },
       ]
     };
   
     const spots = $$('.hotspot', map);
     function render(period) {
       const arr = sets[period] || sets.am;
       const n = Math.min(spots.length, arr.length);
       const used = [];
       for (let i = 0; i < n; i++) {
         const s = spots[i], p = arr[i];
         s.style.top = p.t + '%';
         s.style.left = p.l + '%';
         s.setAttribute('data-label', p.label);
         used.push(p.label);
       }
       if (legend) legend.innerHTML = used.map(n => `<li>${n}</li>`).join('');
     }
     render('am');
   
     chips.forEach(ch => {
       ch.addEventListener('click', () => {
         chips.forEach(x => { x.classList.remove('active'); x.setAttribute('aria-selected','false'); });
         ch.classList.add('active'); ch.setAttribute('aria-selected','true');
         render(ch.dataset.period);
       });
     });
   })();
   
   /* --------------------------- Nav activo ---------------------------------- */
   (function setActiveNav() {
     const path = location.pathname.replace(/\/+$/, '');
     $$('#navMenu a').forEach(a => {
       const href = a.getAttribute('href').replace(/\/+$/, '');
       if (href === path) a.classList.add('active');
     });
   })();
   
   /* --------------------------- Init ---------------------------------------- */
   document.addEventListener('DOMContentLoaded', () => {
     initTheme();
     onScrollHeader();
     initReveal();
     setYear();
   });
   
   /* --------------------- Smooth scroll interno (opcional) ------------------ */
   document.addEventListener('click', (e) => {
     const a = e.target.closest('a[href^="#"]');
     if (!a) return;
     const target = document.getElementById(a.getAttribute('href').slice(1));
     if (target) {
       e.preventDefault();
       target.scrollIntoView({ behavior: 'smooth', block: 'start' });
     }
   });
   