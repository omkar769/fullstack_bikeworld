/**
 * BIKE WORLD — Shared Utilities, Glass Navbar, Scroll Animations & Home Loader
 */
const BikeWorld = (() => {
  const isBackendOrigin =
    window.location.port === '5000' ||
    (window.location.protocol.startsWith('http') &&
      window.location.hostname !== '127.0.0.1' &&
      !['5500', '5501', '3000', '5173'].includes(window.location.port));

  const API_BASE_URL = isBackendOrigin ? '/api' : 'http://localhost:5000/api';
  const FALLBACK_IMAGE = 'images/bike-fallback.jpg';

  const getToken = () => localStorage.getItem('bw_token');

  const getUser = () => {
    try {
      const raw = localStorage.getItem('bw_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const saveSession = (token, user) => {
    localStorage.setItem('bw_token', token);
    localStorage.setItem('bw_user', JSON.stringify(user));
  };

  const clearSession = () => {
    localStorage.removeItem('bw_token');
    localStorage.removeItem('bw_user');
  };

  const formatINR = (amount) => {
    if (typeof amount !== 'number' || Number.isNaN(amount)) return 'Price on request';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const escapeHTML = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /**
   * Render a 2026 showroom motorcycle card with image fallback
   */
  const renderBikeCard = (bike) => {
    const id = encodeURIComponent(bike._id);
    const imgSrc = escapeHTML(bike.image || FALLBACK_IMAGE);
    const shortPower = bike.power ? bike.power.split('@')[0].trim() : 'N/A';

    return `
      <article class="bike-card">
        <div class="bike-card-media">
          <img
            src="${imgSrc}"
            alt="${escapeHTML(bike.name)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';"
          />
          <span class="bike-category-badge">${escapeHTML(bike.category)}</span>
          <span class="bike-brand-badge">${escapeHTML(bike.brand)}</span>
        </div>
        <div class="bike-card-body">
          <div class="bike-card-brand">${escapeHTML(bike.brand)} &bull; ${escapeHTML(bike.year)}</div>
          <h3 class="bike-card-title">${escapeHTML(bike.name)}</h3>
          <div class="bike-card-specs">
            <div class="spec-mini">
              <i class="fa-solid fa-gauge-high"></i>
              <span>${escapeHTML(bike.engineCC)} cc</span>
            </div>
            <div class="spec-mini">
              <i class="fa-solid fa-gas-pump"></i>
              <span>${escapeHTML(bike.mileage)}</span>
            </div>
            <div class="spec-mini">
              <i class="fa-solid fa-bolt"></i>
              <span>${escapeHTML(shortPower)}</span>
            </div>
            <div class="spec-mini">
              <i class="fa-solid fa-gears"></i>
              <span>${escapeHTML(bike.gears)}-Speed</span>
            </div>
          </div>
          <div class="bike-card-footer">
            <div class="bike-price">
              <span class="bike-price-label">Ex-Showroom</span>
              <span class="bike-price-value">${formatINR(bike.price)}</span>
            </div>
            <a href="bike-details.html?id=${id}" class="btn btn-primary btn-sm">
              View Details <i class="fa-solid fa-arrow-right"></i>
            </a>
          </div>
        </div>
      </article>
    `;
  };

  /**
   * Render loading skeleton cards while fetching MongoDB data
   */
  const renderSkeletonCards = (count = 4) => `
    <div class="skeleton-grid">
      ${Array.from({ length: count })
        .map(() => '<div class="skeleton-card" aria-hidden="true"></div>')
        .join('')}
    </div>
  `;

  /**
   * Initialize sticky glassmorphism navbar, mobile toggle, and auth profile state
   */
  const initNavbar = () => {
    const navbar = document.getElementById('mainNavbar');
    const toggleBtn = document.getElementById('navToggle');
    const authNavArea = document.getElementById('authNavArea');

    if (toggleBtn && navbar) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = navbar.classList.toggle('menu-open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
        toggleBtn.innerHTML = isOpen
          ? '<i class="fa-solid fa-xmark"></i>'
          : '<i class="fa-solid fa-bars"></i>';
      });
    }

    const handleScroll = () => {
      if (!navbar) return;
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (authNavArea) {
      const token = getToken();
      const user = getUser();

      if (token && user) {
        authNavArea.innerHTML = `
          <span class="user-pill" title="${escapeHTML(user.email || '')}">
            <i class="fa-solid fa-helmet-safety"></i>
            <span>${escapeHTML(user.name || user.email)}</span>
          </span>
          <button type="button" id="logoutBtn" class="btn btn-outline btn-sm">
            <i class="fa-solid fa-right-from-bracket"></i> Logout
          </button>
        `;
        document.getElementById('logoutBtn')?.addEventListener('click', () => {
          clearSession();
          window.location.href = 'login.html';
        });
      } else {
        authNavArea.innerHTML = `
          <a href="login.html" class="btn btn-outline btn-sm">Login</a>
          <a href="register.html" class="btn btn-primary btn-sm">Register</a>
        `;
      }
    }
  };

  /**
   * Animate statistics numbers smoothly on Home page
   */
  const animateCounters = () => {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const runCounter = (el) => {
      const target = Number(el.getAttribute('data-count'));
      if (Number.isNaN(target) || el.dataset.animated === 'true') return;
      el.dataset.animated = 'true';

      const duration = 1100;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        const suffix = el.getAttribute('data-suffix') || '';
        el.innerHTML = `${value}${suffix ? `<span>${escapeHTML(suffix)}</span>` : ''}`;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      counters.forEach((el) => observer.observe(el));
    } else {
      counters.forEach(runCounter);
    }
  };

  /**
   * Reveal elements gracefully on scroll
   */
  const initScrollReveal = () => {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      items.forEach((el) => observer.observe(el));
    } else {
      items.forEach((el) => el.classList.add('is-visible'));
    }
  };

  /**
   * Load Featured (4 cards) & Latest Bikes from MongoDB on Home Page
   */
  const initHomePage = async () => {
    const featuredContainer = document.getElementById('featuredBikesGrid');
    const latestContainer = document.getElementById('latestBikesGrid');
    const totalBikesStat = document.getElementById('statTotalBikes');

    if (!featuredContainer && !latestContainer) return;

    if (featuredContainer) featuredContainer.innerHTML = renderSkeletonCards(4);
    if (latestContainer) latestContainer.innerHTML = renderSkeletonCards(4);

    try {
      const response = await fetch(`${API_BASE_URL}/bikes`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load motorcycles.');
      }

      const bikes = result.data || [];
      if (totalBikesStat && bikes.length > 0) {
        totalBikesStat.setAttribute('data-count', String(bikes.length));
        totalBikesStat.innerHTML = `${bikes.length}<span>+</span>`;
      }

      const featured = bikes.filter((b) => b.isFeatured).slice(0, 4);
      const latest = bikes.filter((b) => b.isLatest).slice(0, 4);

      if (featuredContainer) {
        featuredContainer.innerHTML =
          featured.length > 0
            ? featured.map(renderBikeCard).join('')
            : '<div class="empty-state" style="grid-column:1/-1;">No featured motorcycles found in MongoDB. Run the seed script to populate bikes.</div>';
      }

      if (latestContainer) {
        latestContainer.innerHTML =
          latest.length > 0
            ? latest.map(renderBikeCard).join('')
            : '<div class="empty-state" style="grid-column:1/-1;">No latest motorcycles available yet.</div>';
      }
    } catch (error) {
      const errHtml = `
        <div class="error-state" style="grid-column: 1 / -1;">
          <i class="fa-solid fa-triangle-exclamation text-accent" style="font-size: 2.2rem; margin-bottom: 12px;"></i>
          <h3>Unable to Load Motorcycles</h3>
          <p style="color: var(--text-secondary); margin-top: 8px;">
            ${escapeHTML(error.message)} — Ensure the Express backend is running and MongoDB Atlas is connected.
          </p>
        </div>
      `;
      if (featuredContainer) featuredContainer.innerHTML = errHtml;
      if (latestContainer) latestContainer.innerHTML = errHtml;
    }
  };

  /**
   * Load dynamic public contact details (from backend/.env) into Contact Page & Footers
   */
  const loadPublicContactInfo = async () => {
    const detailsList = document.getElementById('contactDetailsList');
    const socialWrap = document.getElementById('contactSocialWrap');
    const socialLinks = document.getElementById('contactSocialLinks');
    const footerContactContainers = document.querySelectorAll('.dynamic-footer-contact');
    const footerSocialContainers = document.querySelectorAll('.dynamic-footer-socials');

    if (!detailsList && !footerContactContainers.length && !footerSocialContainers.length) return;

    try {
      const res = await fetch(`${API_BASE_URL}/contact/info`);
      const payload = await res.json();
      const info = payload?.data || {};

      if (detailsList) {
        const items = [];

        // Official Business Email (always shown; clickable mailto when configured)
        if (info.email) {
          items.push(`
            <div class="contact-detail-item">
              <div class="contact-detail-icon"><i class="fa-solid fa-envelope"></i></div>
              <div>
                <h4 style="font-size: 0.96rem;">Official Business Email</h4>
                <p style="font-size: 0.92rem; margin-top: 2px;">
                  <a href="mailto:${escapeHTML(info.email)}" style="color: var(--accent-bright); font-weight: 600;">
                    ${escapeHTML(info.email)}
                  </a>
                </p>
              </div>
            </div>
          `);
        } else {
          items.push(`
            <div class="contact-detail-item">
              <div class="contact-detail-icon"><i class="fa-solid fa-envelope"></i></div>
              <div>
                <h4 style="font-size: 0.96rem;">Official Business Email</h4>
                <p style="color: var(--text-secondary); font-size: 0.88rem; margin-top: 2px;">
                  Not configured yet. Set <code>CONTACT_EMAIL</code> in <code>backend/.env</code> to display your business email.
                </p>
              </div>
            </div>
          `);
        }

        // Customer Support section
        items.push(`
          <div class="contact-detail-item">
            <div class="contact-detail-icon"><i class="fa-solid fa-headset"></i></div>
            <div>
              <h4 style="font-size: 0.96rem;">Customer Support</h4>
              <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 2px;">
                ${
                  info.email
                    ? `Send us an inquiry via the form or write directly to <a href="mailto:${escapeHTML(
                        info.email
                      )}" style="color: var(--accent-bright);">${escapeHTML(info.email)}</a>.`
                    : 'Use the inquiry form on the right to reach our motorcycle support team.'
                }
              </p>
            </div>
          </div>
        `);

        // Contact Number (only if provided)
        if (info.phone) {
          const telHref = info.phone.replace(/[^\d+]/g, '');
          items.push(`
            <div class="contact-detail-item">
              <div class="contact-detail-icon"><i class="fa-solid fa-phone"></i></div>
              <div>
                <h4 style="font-size: 0.96rem;">Contact Number</h4>
                <p style="font-size: 0.92rem; margin-top: 2px;">
                  <a href="tel:${escapeHTML(telHref)}" style="color: var(--text-primary); font-weight: 600;">
                    ${escapeHTML(info.phone)}
                  </a>
                </p>
              </div>
            </div>
          `);
        }

        // Business Address (only if provided)
        if (info.address) {
          items.push(`
            <div class="contact-detail-item">
              <div class="contact-detail-icon"><i class="fa-solid fa-location-dot"></i></div>
              <div>
                <h4 style="font-size: 0.96rem;">Business Address</h4>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 2px;">
                  ${escapeHTML(info.address)}
                </p>
              </div>
            </div>
          `);
        }

        // Business Working Hours (only if provided)
        if (info.hours) {
          items.push(`
            <div class="contact-detail-item">
              <div class="contact-detail-icon"><i class="fa-solid fa-clock"></i></div>
              <div>
                <h4 style="font-size: 0.96rem;">Business Working Hours</h4>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 2px;">
                  ${escapeHTML(info.hours)}
                </p>
              </div>
            </div>
          `);
        }

        detailsList.innerHTML = items.join('');

        // Genuine Social Media Links (only if provided)
        const socialEntries = [
          { key: 'instagram', icon: 'fa-brands fa-instagram', label: 'Instagram' },
          { key: 'youtube', icon: 'fa-brands fa-youtube', label: 'YouTube' },
          { key: 'x', icon: 'fa-brands fa-x-twitter', label: 'X' },
          { key: 'facebook', icon: 'fa-brands fa-facebook-f', label: 'Facebook' }
        ].filter((s) => info.socials && info.socials[s.key]);

        if (socialWrap && socialLinks && socialEntries.length > 0) {
          socialLinks.innerHTML = socialEntries
            .map(
              (s) => `
              <a href="${escapeHTML(info.socials[s.key])}" target="_blank" rel="noopener noreferrer" class="social-btn" aria-label="${s.label}">
                <i class="${s.icon}"></i>
              </a>
            `
            )
            .join('');
          socialWrap.classList.remove('hidden');
        }
      }

      // Hydrate footers dynamically without fake contact details
      footerContactContainers.forEach((container) => {
        const links = [];
        if (info.email) {
          links.push(
            `<a href="mailto:${escapeHTML(info.email)}"><i class="fa-solid fa-envelope text-accent"></i> ${escapeHTML(info.email)}</a>`
          );
        }
        if (info.phone) {
          const telHref = info.phone.replace(/[^\d+]/g, '');
          links.push(
            `<a href="tel:${escapeHTML(telHref)}"><i class="fa-solid fa-phone text-accent"></i> ${escapeHTML(info.phone)}</a>`
          );
        }
        if (info.address) {
          links.push(
            `<a href="contact.html"><i class="fa-solid fa-location-dot text-accent"></i> ${escapeHTML(info.address)}</a>`
          );
        }
        links.push(
          `<a href="contact.html"><i class="fa-solid fa-paper-plane text-accent"></i> Send an Inquiry</a>`
        );
        container.innerHTML = links.join('');
      });

      footerSocialContainers.forEach((container) => {
        const socialEntries = [
          { key: 'instagram', icon: 'fa-brands fa-instagram', label: 'Instagram' },
          { key: 'youtube', icon: 'fa-brands fa-youtube', label: 'YouTube' },
          { key: 'x', icon: 'fa-brands fa-x-twitter', label: 'X' },
          { key: 'facebook', icon: 'fa-brands fa-facebook-f', label: 'Facebook' }
        ].filter((s) => info.socials && info.socials[s.key]);

        if (socialEntries.length > 0) {
          container.innerHTML = socialEntries
            .map(
              (s) => `
              <a href="${escapeHTML(info.socials[s.key])}" target="_blank" rel="noopener noreferrer" class="social-btn" aria-label="${s.label}">
                <i class="${s.icon}"></i>
              </a>
            `
            )
            .join('');
          container.classList.remove('hidden');
        }
      });
    } catch {
      if (detailsList) {
        detailsList.innerHTML = `
          <div class="contact-detail-item">
            <div class="contact-detail-icon"><i class="fa-solid fa-headset"></i></div>
            <div>
              <h4 style="font-size: 0.96rem;">Customer Support</h4>
              <p style="color: var(--text-secondary); font-size: 0.9rem;">
                Use the inquiry form to message our team directly.
              </p>
            </div>
          </div>
        `;
      }
    }
  };

  /**
   * Handle Contact Form Submission on contact.html
   */
  const initContactForm = () => {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    const alertBox = document.getElementById('contactAlert');
    const subjectInput = document.getElementById('contactSubject');
    const params = new URLSearchParams(window.location.search);
    if (params.get('subject') && subjectInput) {
      subjectInput.value = params.get('subject');
    }

    const showContactAlert = (type, message) => {
      if (!alertBox) return;
      alertBox.className = `alert ${type === 'success' ? 'alert-success' : 'alert-error'}`;
      alertBox.innerHTML = `
        <i class="fa-solid ${type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i>
        <span>${escapeHTML(message)}</span>
      `;
    };

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const phone = document.getElementById('contactPhone')?.value.trim() || '';
      const subject = document.getElementById('contactSubject').value.trim();
      const message = document.getElementById('contactMessage').value.trim();
      const bw_hp_check = document.getElementById('contactHpCheck')?.value.trim() || '';
      const submitBtn = document.getElementById('contactSubmitBtn');

      if (!name || !email || !subject || !message) {
        showContactAlert('error', 'Please fill in all required fields before submitting.');
        return;
      }

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        showContactAlert('error', 'Please enter a valid email address.');
        return;
      }

      if (phone && !/^[+\d\s().-]{7,25}$/.test(phone)) {
        showContactAlert('error', 'Please enter a valid phone number or leave it blank.');
        return;
      }

      submitBtn.disabled = true;
      const originalHtml = submitBtn.innerHTML;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending Message...';

      try {
        const res = await fetch(`${API_BASE_URL}/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, subject, message, bw_hp_check })
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Unable to send message.');
        }

        showContactAlert('success', data.message || 'Message received successfully!');
        contactForm.reset();
      } catch (err) {
        showContactAlert('error', err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHtml;
      }
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    animateCounters();
    initScrollReveal();
    initHomePage();
    loadPublicContactInfo();
    initContactForm();
  });

  return {
    API_BASE_URL,
    FALLBACK_IMAGE,
    getToken,
    getUser,
    saveSession,
    clearSession,
    formatINR,
    escapeHTML,
    renderBikeCard,
    renderSkeletonCards
  };
})();
