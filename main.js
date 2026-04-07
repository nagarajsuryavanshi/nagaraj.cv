document.addEventListener('DOMContentLoaded', () => {

  /* ── Detect which page we're on ─────────────────── */
  const desktop = document.getElementById('desktop');

  if (desktop) {
    initOS();
  } else {
    initLegacyPages();
  }

  /* ════════════════════════════════════════════════
     OS DESKTOP  (index.html)
  ════════════════════════════════════════════════ */
  function initOS() {

    /* ─ Boot sequence ───────────────────────────── */
    const boot = document.getElementById('bootScreen');
    setTimeout(() => boot.classList.add('done'), 2100);

    /* ─ Window manager ──────────────────────────── */
    const windows   = document.querySelectorAll('.window');
    let   zTop      = 100;

    function bringToFront(win) {
      zTop++;
      win.style.zIndex = zTop;
      windows.forEach(w => w.classList.toggle('inactive', w !== win));
    }

    function openWindow(id) {
      const win = document.getElementById(id);
      if (!win) return;

      if (win.classList.contains('hidden')) {
        win.classList.remove('hidden');
        requestAnimationFrame(() => {
          win.classList.add('opening');
          setTimeout(() => win.classList.remove('opening'), 250);
        });
      } else if (win.classList.contains('minimized')) {
        win.classList.remove('minimized');
      }

      bringToFront(win);
      refreshDock();
    }

    function closeWindow(win) {
      win.classList.add('closing');
      setTimeout(() => {
        win.classList.remove('closing', 'maximized');
        win.classList.add('hidden');
        refreshDock();
      }, 200);
    }

    function minimizeWindow(win) {
      win.classList.add('minimized');
      refreshDock();
    }

    function toggleMaximize(win) {
      win.classList.toggle('maximized');
    }

    /* ─ Traffic lights ──────────────────────────── */
    windows.forEach(win => {
      win.querySelector('.tl-close').addEventListener('click', () => closeWindow(win));
      win.querySelector('.tl-min').addEventListener('click', () => minimizeWindow(win));
      win.querySelector('.tl-max').addEventListener('click', () => toggleMaximize(win));
      win.addEventListener('mousedown', () => bringToFront(win));
    });

    /* ─ Drag by title bar ───────────────────────── */
    windows.forEach(win => {
      const bar = win.querySelector('.window-titlebar');
      let dragging = false, sx, sy, ox, oy;

      bar.addEventListener('mousedown', e => {
        if (e.target.classList.contains('tl')) return;
        if (win.classList.contains('maximized')) return;
        dragging = true;
        sx = e.clientX; sy = e.clientY;
        ox = win.offsetLeft; oy = win.offsetTop;
        bringToFront(win);
        e.preventDefault();
      });

      document.addEventListener('mousemove', e => {
        if (!dragging) return;
        win.style.left = Math.max(0, ox + e.clientX - sx) + 'px';
        win.style.top  = Math.max(0, oy + e.clientY - sy) + 'px';
      });

      document.addEventListener('mouseup', () => { dragging = false; });
    });

    /* ─ Open / toggle windows from any [data-window] ─ */
    document.querySelectorAll('[data-window]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const id  = trigger.dataset.window;
        const win = document.getElementById(id);
        if (!win) return;

        if (!win.classList.contains('hidden') && !win.classList.contains('minimized')) {
          if (parseInt(win.style.zIndex) === zTop) {
            minimizeWindow(win);       // click active window → minimize
          } else {
            bringToFront(win);         // click background window → focus
          }
        } else {
          openWindow(id);              // click closed/minimized → open
        }
      });
    });

    /* ─ Desktop icon selection ──────────────────── */
    const desktopIcons = document.querySelectorAll('.desktop-icon');
    desktopIcons.forEach(icon => {
      icon.addEventListener('click', () => {
        desktopIcons.forEach(i => i.classList.remove('selected'));
        icon.classList.add('selected');
      });
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.desktop-icon')) {
        desktopIcons.forEach(i => i.classList.remove('selected'));
      }
    });

    /* ─ Resume icon (no window, just placeholder) ── */
    const resumeIcon = document.getElementById('icon-resume');
    if (resumeIcon) {
      resumeIcon.addEventListener('click', () => {
        // Replace href with your actual resume URL
        // window.open('resume.pdf', '_blank');
      });
    }

    /* ─ Dock active indicators ──────────────────── */
    function refreshDock() {
      document.querySelectorAll('.dock-item[data-window]').forEach(item => {
        const win = document.getElementById(item.dataset.window);
        const open = win && !win.classList.contains('hidden');
        item.classList.toggle('active', open);
      });
    }

    /* ─ OS portfolio filter ─────────────────────── */
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const bar = btn.closest('.filter-bar');
        bar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        document.querySelectorAll('.os-card').forEach(card => {
          card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
        });
      });
    });

    /* ─ Contact form ────────────────────────────── */
    window.handleSubmit = function (e) {
      e.preventDefault();
      const note = document.getElementById('form-note');
      if (note) {
        note.textContent = "Message sent! I'll get back to you soon.";
        e.target.reset();
      }
    };
  }


  /* ════════════════════════════════════════════════
     LEGACY PAGES  (about.html, portfolio.html, connect.html)
  ════════════════════════════════════════════════ */
  function initLegacyPages() {

    /* Scroll fade-in */
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animation = 'fadeUp 0.6s cubic-bezier(0.4,0,0.2,1) both';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.portfolio-card, .exp-item, .skill').forEach(el => {
      el.style.opacity = '0';
      observer.observe(el);
    });

    /* Portfolio filter */
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.portfolio-card').forEach(card => {
          card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
        });
      });
    });

    /* Contact form */
    window.handleSubmit = function (e) {
      e.preventDefault();
      const note = document.getElementById('form-note');
      if (note) {
        note.textContent = "Message sent! I'll get back to you soon.";
        e.target.reset();
      }
    };
  }

});
