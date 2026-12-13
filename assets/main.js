(() => {
  'use strict';

  /* ========================================================================
     1. Conditional Popover Polyfill (only when native Popover API is absent)
     ======================================================================== */
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {
      // Graceful fallback if offline
    });
  }

  /* ========================================================================
     2. Header: full nav at the top, compact on scroll (TD header pattern)
        At the top of the page the header shows the wordmark and inline
        links. Once the page scrolls, the wordmark folds into the TD mark
        and the links fold into a Menu button that opens a full-screen
        overlay (native popover: Esc and outside clicks close it). Free
        Report stays visible in both states. On narrow screens the inline
        links never show, so Menu is always there.
     ======================================================================== */
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const siteMenu = document.getElementById('site-menu');
  const menuButton = header?.querySelector('.menu-button');

  if (header) {
    let ticking = false;
    // Transparent header: read the background directly behind the header's
    // midline and flip the header to ink when it sits over a light band
    const bgBehindHeader = () => {
      const y = Math.round(header.getBoundingClientRect().height / 2);
      const stack = document.elementsFromPoint(Math.round(window.innerWidth / 2), y);
      for (const el of stack) {
        if (header.contains(el)) continue;
        for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
          const bg = getComputedStyle(node).backgroundColor;
          const m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
          if (m && (m[4] === undefined || Number(m[4]) > 0.5)) {
            return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
          }
        }
        break;
      }
      return 0; // Treat unknown as dark: the page opens on a dark hero
    };

    let isScrolled = window.scrollY > 72;
    root.classList.toggle('is-scrolled', isScrolled);

    const syncScrolled = () => {
      ticking = false;
      const y = window.scrollY;
      if (!isScrolled && y > 72) isScrolled = true;
      else if (isScrolled && y < 44) isScrolled = false;
      root.classList.toggle('is-scrolled', isScrolled);
      root.classList.toggle('header-on-light', bgBehindHeader() > 0.55);
    };
    window.addEventListener('resize', () => requestAnimationFrame(syncScrolled));
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(syncScrolled);
        }
      },
      { passive: true }
    );
    syncScrolled();
    // Enable transitions only after the first paint, so a reload mid-page
    // starts in the compact state without animating into it
    requestAnimationFrame(() => requestAnimationFrame(() => header.classList.add('is-ready')));
  }

  if (siteMenu && menuButton) {
    siteMenu.addEventListener('toggle', (e) => {
      const open = e.newState === 'open';
      menuButton.setAttribute('aria-expanded', String(open));
      root.classList.toggle('menu-open', open);
      if (open) {
        siteMenu.querySelector('.menu-links a')?.focus({ preventScroll: true });
      } else if (siteMenu.contains(document.activeElement) || document.activeElement === document.body) {
        menuButton.focus({ preventScroll: true });
      }
    });

    siteMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        try {
          siteMenu.hidePopover();
        } catch {
          // Already closed
        }
      });
    });
  }

  /* ========================================================================
     3. Dynamic Copyright Year, Service Quick-Select & Conditional Form Fields
     ======================================================================== */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const qualPanel = document.getElementById('projectQualFields');
  const serviceRadios = Array.from(document.querySelectorAll('input[name="service"]'));

  const syncProjectQualFields = () => {
    if (!qualPanel || serviceRadios.length === 0) return;
    const checked = serviceRadios.find((r) => r.checked);
    const shouldShow = Boolean(checked && checked.hasAttribute('data-show-qual'));
    qualPanel.hidden = !shouldShow;
    if (!shouldShow) {
      qualPanel.querySelectorAll('select').forEach((sel) => {
        sel.value = '';
      });
    }
  };

  if (qualPanel && serviceRadios.length > 0) {
    serviceRadios.forEach((radio) => {
      radio.addEventListener('change', syncProjectQualFields);
    });
    syncProjectQualFields();
  }

  document.querySelectorAll('[data-select-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('data-select-service');
      const radio = targetId ? document.getElementById(targetId) : null;
      if (radio && radio.type === 'radio') {
        radio.checked = true;
        syncProjectQualFields();
      }
    });
  });

  /* One-click copy helper for direct contact channels */
  const copyStatus = document.getElementById('copyStatus');
  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    const defaultLabel = btn.textContent.trim();
    let resetTimer;
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy-text') || '';
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        if (copyStatus) copyStatus.textContent = `${text} copied to clipboard.`;
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.textContent = defaultLabel;
          btn.classList.remove('is-copied');
          if (copyStatus) copyStatus.textContent = '';
        }, 2200);
      } catch {
        // Clipboard unavailable (e.g. insecure context); fall back to mailto link beside it
        btn.textContent = 'Select & copy';
      }
    });
  });

  /* ========================================================================
     4. Scroll-Driven Animations Fallbacks
        Only runs when native CSS scroll-driven animations are absent and the
        user has no reduced-motion preference.
     ======================================================================== */
  const allowsMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  if (allowsMotion) {
    const supportsScrollTimeline = CSS.supports('animation-timeline', 'scroll()');
    const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

    if (!supportsScrollTimeline) {
      const progressBar = document.querySelector('.scroll-progress');
      if (progressBar) {
        let progressTicking = false;
        const updateProgress = () => {
          progressTicking = false;
          const scrollable = document.documentElement.scrollHeight - window.innerHeight;
          const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
          progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        };
        window.addEventListener(
          'scroll',
          () => {
            if (!progressTicking) {
              progressTicking = true;
              requestAnimationFrame(updateProgress);
            }
          },
          { passive: true }
        );
        updateProgress();
      }
    }

    if (!supportsViewTimeline) {
      // Entry reveal fallback
      const reveals = document.querySelectorAll('.reveal-item');
      reveals.forEach((el) => el.classList.add('js-fallback-reveal'));
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ========================================================================
     5. Accessible Netlify Form Validation & Submission (All [data-td-form])
        - Keeps aria-invalid="false" on load so required fields are never
          announced as invalid before interaction.
        - Links error message ID in aria-describedby ONLY while invalid.
        - Announces newly surfaced blur/change errors via a single polite
          live region after a short delay so speech does not collide.
        - Routes focus to the first invalid field on failed submit.
     ======================================================================== */
  const forms = Array.from(document.querySelectorAll('form[data-td-form], #contactForm'));
  const uniqueForms = Array.from(new Set(forms));

  if (uniqueForms.length > 0) {
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

    // Single centralized polite live region for the page
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);

    let announceTimer;
    let announcedField = null;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announceError = (el) => {
      const errorEl = document.getElementById(el.dataset.error);
      if (!errorEl) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 500);
    };

    uniqueForms.forEach((form) => {
      const successBox =
        (form.dataset.successId && document.getElementById(form.dataset.successId)) ||
        document.getElementById('formSuccess');
      const resetBtn =
        (form.dataset.resetId && document.getElementById(form.dataset.resetId)) ||
        document.getElementById('formReset');
      const submitBtn = form.querySelector('button[type="submit"]');
      const defaultSubmitText = submitBtn ? submitBtn.textContent.trim() : 'Send Message';

      if (!successBox) return;

      // Shown only when the POST fails, so a lost lead never looks like a sent one
      let submitError = null;
      const showSubmitError = () => {
        if (!submitError) {
          submitError = document.createElement('p');
          submitError.className = 'form-submit-error';
          submitError.setAttribute('role', 'alert');
          submitError.tabIndex = -1;
          (submitBtn?.parentElement || form).appendChild(submitError);
        }
        const fallbackEmail = form.dataset.fallbackEmail || 'kevin.treanor@treanordigital.com';
        submitError.innerHTML =
          'Something went wrong and your message was not sent. Please email ' +
          '<a href="mailto:' + fallbackEmail + '">' + fallbackEmail + '</a>.';
        submitError.hidden = false;
        submitError.focus();
      };
      const clearSubmitError = () => {
        if (submitError) submitError.hidden = true;
      };

      const fields = Array.from(form.querySelectorAll('input[data-error], textarea[data-error], select[data-error]'));
      const flagged = new WeakSet();
      const announced = new WeakSet();
      const touched = new WeakSet();

      const isFieldVisuallyInvalid = (el, forceShow = false) => {
        if (el.validity.valid) return false;
        if (forceShow) return true;
        if (supportsUserInvalid && el.matches(':user-invalid')) return true;
        return el.classList.contains('user-invalid-fallback');
      };

      const syncAria = (el, { announce = false, forceShow = false } = {}) => {
        if (!el.matches?.('input, select, textarea')) return true;

        if (forceShow && !el.validity.valid) {
          el.classList.add('user-invalid-fallback');
        } else if (el.validity.valid) {
          el.classList.remove('user-invalid-fallback');
        }

        const invalid = isFieldVisuallyInvalid(el, forceShow);

        if (invalid) {
          if (announce && !announced.has(el)) {
            announceError(el);
            announced.add(el);
          }
          el.setAttribute('aria-invalid', 'true');
          linkError(el, true);
          flagged.add(el);
          return false;
        }

        if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
          flagged.delete(el);
          announced.delete(el);
          if (announcedField === el) {
            clearTimeout(announceTimer);
            announcer.textContent = '';
          }
        }
        return true;
      };

      // Start every constrained field at aria-invalid="false"
      fields.forEach((el) => {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
      });

      form.addEventListener('input', (e) => {
        const el = e.target;
        if (!el.matches?.('input[data-error], textarea[data-error], select[data-error]')) return;
        touched.add(el);
        if (el.getAttribute('aria-invalid') === 'true' && el.validity.valid) {
          syncAria(el);
        }
      });

      const normalizeWebsiteUrl = (el) => {
        if (!el || (el.name !== 'websiteUrl' && el.getAttribute('inputmode') !== 'url' && el.type !== 'url')) return;
        const raw = el.value.trim();
        if (!raw) {
          el.value = '';
          return;
        }
        if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw)) {
          el.value = `https://${raw}`;
        } else {
          el.value = raw;
        }
      };

      form.addEventListener(
        'blur',
        (e) => {
          const el = e.target;
          if (!el.matches?.('input[data-error], textarea[data-error], select[data-error]')) return;
          if (touched.has(el)) {
            normalizeWebsiteUrl(el);
            syncAria(el, { announce: true, forceShow: !el.validity.valid });
          }
        },
        true
      );

      form.addEventListener(
        'change',
        (e) => {
          const el = e.target;
          if (!el.matches?.('input[data-error], textarea[data-error], select[data-error]')) return;
          touched.add(el);
          syncAria(el, { announce: true, forceShow: !el.validity.valid });
        },
        true
      );

      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        fields.forEach((el) => normalizeWebsiteUrl(el));

        let firstInvalid = null;
        fields.forEach((el) => {
          if (!el.validity.valid) {
            announced.add(el);
            syncAria(el, { announce: false, forceShow: true });
            if (!firstInvalid) firstInvalid = el;
          } else {
            syncAria(el);
          }
        });

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending...';
        }

        clearSubmitError();
        let sent = false;
        try {
          if (window.location.protocol.startsWith('http')) {
            const res = await fetch(form.getAttribute('action') || '/', {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: new URLSearchParams(new FormData(form)).toString(),
            });
            if (!res.ok) throw new Error('Form POST failed: ' + res.status);
          }
          // file:// local preview has no server, so it falls through to the confirmation state
          sent = true;
        } catch (err) {
          showSubmitError();
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = defaultSubmitText;
          }
        }

        if (sent) {
          form.hidden = true;
          successBox.hidden = false;
          successBox.focus();
          document.dispatchEvent(
            new CustomEvent('td:form-success', { detail: { formName: form.getAttribute('name') || '' } })
          );
        }
      });

      resetBtn?.addEventListener('click', () => {
        form.reset();
        syncProjectQualFields();
        fields.forEach((el) => {
          touched.delete(el);
          announced.delete(el);
          flagged.delete(el);
          el.classList.remove('user-invalid-fallback');
          el.setAttribute('aria-invalid', 'false');
          linkError(el, false);
        });
        announcer.textContent = '';
        clearSubmitError();
        successBox.hidden = true;
        form.hidden = false;
        fields[0]?.focus();
      });
    });
  }

  /* ========================================================================
     6. Accessible Sticky Table of Contents Scrollspy (.toc-list)
        - Native CSS scroll-target-group + :target-current when supported,
          mirroring aria-current on load, hashchange, and scrollend.
        - IntersectionObserver fallback toggling .target-current + aria-current
          for browsers without scroll-target-group (Safari, Firefox).
     ======================================================================== */
  const tocList = document.querySelector('.toc-list');
  if (tocList) {
    const tocLinks = Array.from(tocList.querySelectorAll('a[href^="#"]'));
    const tocTargets = tocLinks
      .map((link) => {
        const id = link.getAttribute('href')?.slice(1);
        const target = id ? document.getElementById(id) : null;
        return target ? { link, target, id } : null;
      })
      .filter(Boolean);

    if (tocTargets.length > 0) {
      if (CSS.supports('scroll-target-group: auto')) {
        const syncAriaCurrent = () => {
          const currentLink = tocList.querySelector('a:target-current') || tocTargets[0].link;
          tocTargets.forEach(({ link }) => {
            link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
          });
        };
        syncAriaCurrent();
        document.addEventListener('scrollend', syncAriaCurrent, { passive: true });
        window.addEventListener('hashchange', syncAriaCurrent);
      } else {
        const setActive = (activeId) => {
          tocTargets.forEach(({ link, id }) => {
            const isActive = id === activeId;
            link.classList.toggle('target-current', isActive);
            link.setAttribute('aria-current', String(isActive));
          });
        };

        setActive(tocTargets[0].id);

        const visibleIds = new Set();
        const tocObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) visibleIds.add(entry.target.id);
              else visibleIds.delete(entry.target.id);
            });

            // Prefer the first intersecting target in document order; if scrolled past all,
            // fall back to the last target whose top edge is above the reading line.
            const firstVisible = tocTargets.find(({ id }) => visibleIds.has(id));
            if (firstVisible) {
              setActive(firstVisible.id);
              return;
            }
            const readingLine = window.innerHeight * 0.35;
            let lastPassed = tocTargets[0];
            for (const item of tocTargets) {
              if (item.target.getBoundingClientRect().top <= readingLine) {
                lastPassed = item;
              }
            }
            setActive(lastPassed.id);
          },
          { rootMargin: '-12% 0px -60% 0px', threshold: 0 }
        );

        tocTargets.forEach(({ target }) => tocObserver.observe(target));
        tocLinks.forEach((link) => {
          link.addEventListener('click', () => {
            const id = link.getAttribute('href')?.slice(1);
            if (id) setActive(id);
          });
        });
      }
    }
  }
})();

/* ==========================================================================
   Services typographic index
   Desktop (>= 48rem): hover or focus on a service name link makes it active
   and shows its detail in the pinned panel. Click and Enter follow the link.
   Mobile: a separate disclosure button opens an accordion; the Explore link
   in the opened panel goes to the detail page.
   ========================================================================== */
(() => {
  const root = document.querySelector('[data-svc-index]');
  if (!root) return;

  const entries = Array.from(root.querySelectorAll('.svc-item'))
    .map((item) => ({
      item,
      link: item.querySelector('.svc-name-link'),
      toggle: item.querySelector('.svc-toggle'),
      detail: item.querySelector('.svc-detail'),
    }))
    .filter(({ link, toggle, detail }) => link && toggle && detail);
  if (!entries.length) return;

  const desktopQuery = window.matchMedia('(min-width: 48rem)');
  let activeIndex = 0;

  const setActive = (index) => {
    activeIndex = index;
    entries.forEach(({ item, toggle, detail }, i) => {
      const isActive = i === index;
      item.classList.toggle('is-active', isActive);
      detail.hidden = !isActive;
      toggle.setAttribute('aria-expanded', 'false');
    });
  };

  const setOpen = (index, open) => {
    const { item, toggle, detail } = entries[index];
    item.classList.toggle('is-active', open);
    toggle.setAttribute('aria-expanded', String(open));
    detail.hidden = !open;
  };

  const applyMode = () => {
    if (desktopQuery.matches) {
      setActive(activeIndex);
    } else {
      entries.forEach((_, i) => setOpen(i, false));
    }
  };

  entries.forEach(({ link, toggle, detail }, i) => {
    link.addEventListener('pointerenter', (event) => {
      if (!desktopQuery.matches || event.pointerType === 'touch' || i === activeIndex) return;
      // Keep the panel put while keyboard focus sits inside it.
      if (entries[activeIndex].detail.contains(document.activeElement)) return;
      setActive(i);
    });

    link.addEventListener('focus', () => {
      if (desktopQuery.matches && i !== activeIndex) setActive(i);
    });

    toggle.addEventListener('click', () => {
      if (desktopQuery.matches) return;
      setOpen(i, toggle.getAttribute('aria-expanded') !== 'true');
    });
  });

  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', applyMode);
  } else if (typeof desktopQuery.addListener === 'function') {
    desktopQuery.addListener(applyMode);
  }

  root.classList.add('is-enhanced');
  applyMode();
})();
