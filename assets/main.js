/* ==========================================================================
   گاردان‌سازی جعفر (Jafar Driveshaft)
   Vanilla JavaScript — Direct GitHub Pages Deployment (No Build Step)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Telegram Ordering Configuration
     اگر نام کاربری (آیدی) تلگرام دارید، آن را بدون @ در فیلد username بنویسید
     تا پیام سفارش به‌صورت مستقیم در چت آماده ارسال شود.
     مثال: username: 'jafar_cardan'
     ------------------------------------------------------------------------ */
  var TELEGRAM_CONFIG = {
    username: '',
    phone: '+989122840867',
    phoneDisplay: '۰۹۱۲-۲۸۴۰۸۶۷',
    whatsappPhone: '989122840867',
  };

  var STORAGE_KEY = 'jafar_cardan_requests_v1';

  /* Toast Helper */
  var toastEl = null;
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2800);
  }

  /* Copy text helper */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () {
          showToast('متن سفارش با موفقیت کپی شد');
          return true;
        },
        function () {
          return fallbackCopy(text);
        }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('متن سفارش با موفقیت کپی شد');
      return true;
    } catch (e) {
      showToast('امکان کپی خودکار وجود نداشت');
      return false;
    }
  }

  /* Build Telegram URL */
  function buildTelegramUrl(message) {
    var encoded = encodeURIComponent(message || '');
    if (TELEGRAM_CONFIG.username) {
      var cleanUser = TELEGRAM_CONFIG.username.replace(/^@/, '').trim();
      return 'https://t.me/' + cleanUser + (encoded ? '?text=' + encoded : '');
    }
    return 'https://t.me/' + TELEGRAM_CONFIG.phone;
  }

  function buildTelegramShareUrl(message) {
    var encodedText = encodeURIComponent(message || '');
    var currentUrl = encodeURIComponent(window.location.href);
    return 'https://t.me/share/url?url=' + currentUrl + '&text=' + encodedText;
  }

  function buildWhatsappUrl(message) {
    return (
      'https://wa.me/' +
      TELEGRAM_CONFIG.whatsappPhone +
      '?text=' +
      encodeURIComponent(message || '')
    );
  }

  /* ------------------------------------------------------------------------
     1. Floating Navbar Scroll State & Mobile Menu
     ------------------------------------------------------------------------ */
  var navEl = document.querySelector('.liquid-glass-nav');
  if (navEl) {
    var updateNavScroll = function () {
      if (window.scrollY > 36) {
        navEl.classList.add('scrolled');
      } else {
        navEl.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', updateNavScroll, { passive: true });
    updateNavScroll();
  }

  var menuToggle = document.getElementById('mobile-menu-toggle');
  var mobileDrawer = document.getElementById('mobile-drawer');
  var iconMenu = menuToggle ? menuToggle.querySelector('.icon-menu') : null;
  var iconClose = menuToggle ? menuToggle.querySelector('.icon-close') : null;

  function setMobileMenu(open) {
    if (!menuToggle || !mobileDrawer) return;
    if (open) {
      mobileDrawer.removeAttribute('hidden');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'بستن منوی ناوبری');
      if (iconMenu) iconMenu.setAttribute('hidden', '');
      if (iconClose) iconClose.removeAttribute('hidden');
    } else {
      mobileDrawer.setAttribute('hidden', '');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'باز کردن منوی ناوبری');
      if (iconMenu) iconMenu.removeAttribute('hidden');
      if (iconClose) iconClose.setAttribute('hidden', '');
    }
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      var isHidden = mobileDrawer.hasAttribute('hidden');
      setMobileMenu(isHidden);
    });

    mobileDrawer.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('click', function () {
        setMobileMenu(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileDrawer.hasAttribute('hidden')) {
        setMobileMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0) {
    var prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach(function (el) {
        observer.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Product Category Filter Tabs
     ------------------------------------------------------------------------ */
  var filterBtns = document.querySelectorAll('[data-product-filter]');
  var productCards = document.querySelectorAll('[data-product-category]');
  var filterCountEl = document.getElementById('product-filter-count');

  if (filterBtns.length > 0 && productCards.length > 0) {
    function applyFilter(target) {
      var visibleCount = 0;
      filterBtns.forEach(function (btn) {
        var isMatch = btn.getAttribute('data-product-filter') === target;
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });

      productCards.forEach(function (card) {
        var cat = card.getAttribute('data-product-category');
        var show = target === 'all' || cat === target;
        card.classList.toggle('is-filtered-out', !show);
        if (show) visibleCount++;
      });

      if (filterCountEl) {
        var faNum = String(visibleCount).replace(/\d/g, function (d) {
          return '۰۱۲۳۴۵۶۷۸۹'[Number(d)];
        });
        filterCountEl.textContent = 'نمایش ' + faNum + ' محصول';
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-product-filter') || 'all');
      });
    });

    // Support initial URL hash/query filter e.g. products.html?category=parts
    var params = new URLSearchParams(window.location.search);
    var initCat = params.get('category');
    if (
      initCat === 'vehicle' ||
      initCat === 'industrial' ||
      initCat === 'parts'
    ) {
      applyFilter(initCat);
    } else {
      applyFilter('all');
    }
  }

  /* ------------------------------------------------------------------------
     4. Gallery Lightbox Modal
     ------------------------------------------------------------------------ */
  var galleryItems = Array.prototype.slice.call(
    document.querySelectorAll('[data-gallery-item]')
  );
  var lightbox = document.getElementById('gallery-lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxMeta = document.getElementById('lightbox-meta');
  var lightboxClose = document.getElementById('lightbox-close');
  var lightboxPrev = document.getElementById('lightbox-prev');
  var lightboxNext = document.getElementById('lightbox-next');
  var currentGalleryIndex = -1;

  function toPersianDigits(num) {
    return String(num).replace(/\d/g, function (d) {
      return '۰۱۲۳۴۵۶۷۸۹'[Number(d)];
    });
  }

  function renderLightbox(index) {
    if (!lightbox || !lightboxImg || galleryItems.length === 0) return;
    currentGalleryIndex =
      (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentGalleryIndex];
    var src = item.getAttribute('data-gallery-src') || '';
    var title = item.getAttribute('data-gallery-title') || '';
    var desc = item.getAttribute('data-gallery-desc') || '';

    lightboxImg.src = src;
    lightboxImg.alt = title;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxMeta) {
      lightboxMeta.textContent =
        toPersianDigits(currentGalleryIndex + 1) +
        ' از ' +
        toPersianDigits(galleryItems.length) +
        (desc ? ' · ' + desc : '');
    }
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.setAttribute('hidden', '');
    currentGalleryIndex = -1;
    document.body.style.overflow = '';
  }

  if (lightbox && galleryItems.length > 0) {
    galleryItems.forEach(function (item, idx) {
      item.addEventListener('click', function () {
        renderLightbox(idx);
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () {
        renderLightbox(currentGalleryIndex - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () {
        renderLightbox(currentGalleryIndex + 1);
      });
    }

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hasAttribute('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(currentGalleryIndex + 1);
      if (e.key === 'ArrowRight') renderLightbox(currentGalleryIndex - 1);
    });
  }

  /* ------------------------------------------------------------------------
     5. Telegram Ordering Modal (Works Across All Pages)
     ------------------------------------------------------------------------ */
  var tgModal = document.getElementById('telegram-order-modal');
  var tgItemInput = document.getElementById('tg-item');
  var tgNameInput = document.getElementById('tg-name');
  var tgVehicleInput = document.getElementById('tg-vehicle');
  var tgNotesInput = document.getElementById('tg-notes');
  var tgPreview = document.getElementById('tg-message-preview');
  var tgOpenBtn = document.getElementById('tg-open-link');
  var tgShareBtn = document.getElementById('tg-share-link');
  var tgCopyBtn = document.getElementById('tg-copy-btn');
  var tgCloseBtn = document.getElementById('tg-modal-close');

  function formatOrderMessage(item, name, vehicle, notes, phone) {
    var lines = ['سلام، درخواست سفارش / مشاوره از سایت گاردان‌سازی جعفر:'];
    if (item) lines.push('• محصول یا خدمت: ' + item);
    if (name) lines.push('• نام مشتری: ' + name);
    if (phone) lines.push('• شماره تماس: ' + phone);
    if (vehicle) lines.push('• نوع خودرو / دستگاه: ' + vehicle);
    if (notes) lines.push('• توضیحات فنی: ' + notes);
    return lines.join('\n');
  }

  function refreshTelegramPreview() {
    if (!tgPreview) return;
    var msg = formatOrderMessage(
      tgItemInput ? tgItemInput.value.trim() : '',
      tgNameInput ? tgNameInput.value.trim() : '',
      tgVehicleInput ? tgVehicleInput.value.trim() : '',
      tgNotesInput ? tgNotesInput.value.trim() : '',
      ''
    );
    tgPreview.textContent = msg;
    if (tgOpenBtn) {
      tgOpenBtn.setAttribute('href', buildTelegramUrl(msg));
    }
    if (tgShareBtn) {
      tgShareBtn.setAttribute('href', buildTelegramShareUrl(msg));
    }
  }

  function openTelegramModal(defaultItem) {
    if (!tgModal) {
      var fallbackMsg = formatOrderMessage(defaultItem, '', '', '', '');
      window.open(buildTelegramUrl(fallbackMsg), '_blank', 'noopener,noreferrer');
      return;
    }
    if (tgItemInput) {
      tgItemInput.value = defaultItem || 'ساخت یا تعمیر گاردان';
    }
    refreshTelegramPreview();
    tgModal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeTelegramModal() {
    if (!tgModal) return;
    tgModal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-telegram-order]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var item = trigger.getAttribute('data-telegram-order') || '';
      openTelegramModal(item);
    });
  });

  if (tgModal) {
    [tgItemInput, tgNameInput, tgVehicleInput, tgNotesInput].forEach(function (
      input
    ) {
      if (input) input.addEventListener('input', refreshTelegramPreview);
    });

    if (tgCopyBtn) {
      tgCopyBtn.addEventListener('click', function () {
        if (tgPreview) copyText(tgPreview.textContent || '');
      });
    }

    if (tgOpenBtn) {
      tgOpenBtn.addEventListener('click', function () {
        if (tgPreview && !TELEGRAM_CONFIG.username) {
          copyText(tgPreview.textContent || '');
          showToast('پیام کپی شد — در تلگرام جای‌گذاری (Paste) کنید');
        }
      });
    }

    if (tgCloseBtn) {
      tgCloseBtn.addEventListener('click', closeTelegramModal);
    }

    tgModal.addEventListener('click', function (e) {
      if (e.target === tgModal) closeTelegramModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !tgModal.hasAttribute('hidden')) {
        closeTelegramModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Contact Page: Pre-fill, Validation, LocalStorage & Telegram Send
     ------------------------------------------------------------------------ */
  var contactForm = document.getElementById('service-request-form');
  if (contactForm) {
    var nameField = document.getElementById('cf-name');
    var phoneField = document.getElementById('cf-phone');
    var vehicleField = document.getElementById('cf-vehicle');
    var serviceField = document.getElementById('cf-service');
    var descField = document.getElementById('cf-description');
    var errorBox = document.getElementById('cf-error');
    var successBox = document.getElementById('cf-success');
    var successText = document.getElementById('cf-success-text');
    var successTgLink = document.getElementById('cf-success-telegram');
    var successWaLink = document.getElementById('cf-success-whatsapp');
    var successCopyBtn = document.getElementById('cf-success-copy');
    var sendTgSubmitBtn = document.getElementById('cf-send-telegram-btn');
    var savedWrapper = document.getElementById('saved-requests-wrapper');
    var savedList = document.getElementById('saved-requests-list');
    var clearSavedBtn = document.getElementById('clear-saved-requests');
    var lastMessage = '';

    // Pre-fill from URL query parameters (?service=...&product=...)
    var urlParams = new URLSearchParams(window.location.search);
    var preService = urlParams.get('service');
    var preProduct = urlParams.get('product');
    if (preService && serviceField) {
      for (var i = 0; i < serviceField.options.length; i++) {
        if (serviceField.options[i].value === preService) {
          serviceField.selectedIndex = i;
          break;
        }
      }
    }
    if (preProduct && descField && !descField.value.trim()) {
      descField.value = 'درخواست مشاوره و استعلام قیمت برای: ' + preProduct;
    }

    function loadSavedRequests() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (e) {
        return [];
      }
    }

    function saveRequests(arr) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(arr.slice(0, 8)));
      } catch (e) {
        // ignore storage errors
      }
    }

    function renderSavedRequests() {
      if (!savedWrapper || !savedList) return;
      var items = loadSavedRequests();
      if (items.length === 0) {
        savedWrapper.setAttribute('hidden', '');
        return;
      }
      savedWrapper.removeAttribute('hidden');
      savedList.innerHTML = '';
      items.forEach(function (req) {
        var row = document.createElement('div');
        row.className = 'saved-request-item';

        var info = document.createElement('div');
        info.style.display = 'flex';
        info.style.flexDirection = 'column';
        info.style.gap = '2px';

        var title = document.createElement('span');
        title.className = 'text-white';
        title.style.fontWeight = '600';
        title.textContent = req.service + ' — ' + req.fullName;

        var meta = document.createElement('span');
        meta.className = 'label-xs text-muted';
        meta.textContent =
          req.phone + (req.vehicle ? ' · ' + req.vehicle : '') + ' · ' + req.date;

        info.appendChild(title);
        info.appendChild(meta);

        var tgBtn = document.createElement('button');
        tgBtn.type = 'button';
        tgBtn.className = 'btn btn-telegram btn-sm';
        tgBtn.textContent = 'تلگرام';
        tgBtn.addEventListener('click', function () {
          var msg = formatOrderMessage(
            req.service,
            req.fullName,
            req.vehicle,
            req.description,
            req.phone
          );
          if (!TELEGRAM_CONFIG.username) copyText(msg);
          window.open(buildTelegramUrl(msg), '_blank', 'noopener,noreferrer');
        });

        row.appendChild(info);
        row.appendChild(tgBtn);
        savedList.appendChild(row);
      });
    }

    renderSavedRequests();

    if (clearSavedBtn) {
      clearSavedBtn.addEventListener('click', function () {
        saveRequests([]);
        renderSavedRequests();
        showToast('تاریخچه درخواست‌های ذخیره‌شده پاک شد');
      });
    }

    function normalizeDigits(str) {
      return str.replace(/[۰-۹]/g, function (d) {
        return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
      });
    }

    function processSubmission(openTelegramAfter) {
      if (errorBox) errorBox.setAttribute('hidden', '');
      var fullName = nameField ? nameField.value.trim() : '';
      var phone = phoneField ? phoneField.value.trim() : '';
      var vehicle = vehicleField ? vehicleField.value.trim() : '';
      var service = serviceField ? serviceField.value : 'بالانس تخصصی گاردان';
      var desc = descField ? descField.value.trim() : '';

      if (fullName.length < 2) {
        if (errorBox) {
          errorBox.textContent = 'لطفاً نام و نام خانوادگی خود را به‌درستی وارد کنید.';
          errorBox.removeAttribute('hidden');
        }
        if (nameField) nameField.focus();
        return;
      }

      var digits = normalizeDigits(phone).replace(/\D/g, '');
      if (digits.length < 8) {
        if (errorBox) {
          errorBox.textContent = 'لطفاً یک شماره تماس معتبر وارد کنید.';
          errorBox.removeAttribute('hidden');
        }
        if (phoneField) phoneField.focus();
        return;
      }

      var nowDate = '';
      try {
        nowDate = new Date().toLocaleDateString('fa-IR');
      } catch (e) {
        nowDate = '';
      }

      var entry = {
        id: 'req-' + Date.now(),
        fullName: fullName,
        phone: phone,
        vehicle: vehicle,
        service: service,
        description: desc,
        date: nowDate,
      };

      var saved = loadSavedRequests();
      saved.unshift(entry);
      saveRequests(saved);
      renderSavedRequests();

      lastMessage = formatOrderMessage(service, fullName, vehicle, desc, phone);

      if (successText) {
        successText.textContent =
          'درخواست شما (' +
          service +
          ') برای ' +
          fullName +
          ' با موفقیت ثبت شد. می‌توانید از طریق دکمه‌های زیر همان سفارش را مستقیماً در تلگرام یا واتساپ ارسال کنید.';
      }
      if (successTgLink) {
        successTgLink.setAttribute('href', buildTelegramUrl(lastMessage));
      }
      if (successWaLink) {
        successWaLink.setAttribute('href', buildWhatsappUrl(lastMessage));
      }
      if (successBox) successBox.removeAttribute('hidden');

      contactForm.reset();

      if (openTelegramAfter) {
        if (!TELEGRAM_CONFIG.username) {
          copyText(lastMessage);
          showToast('پیام سفارش کپی شد — در تلگرام ارسال کنید');
        }
        window.open(buildTelegramUrl(lastMessage), '_blank', 'noopener,noreferrer');
      } else {
        showToast('درخواست شما با موفقیت ثبت شد');
      }
    }

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      processSubmission(false);
    });

    if (sendTgSubmitBtn) {
      sendTgSubmitBtn.addEventListener('click', function () {
        processSubmission(true);
      });
    }

    if (successCopyBtn) {
      successCopyBtn.addEventListener('click', function () {
        if (lastMessage) copyText(lastMessage);
      });
    }
  }
})();
