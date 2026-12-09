(() => {
  'use strict';

  const WA_NUMBER = document.body.dataset.wa || '';
  const DEFAULT_WA_TEXT = 'Merhaba Enes Bey, web sitenizden ulaşıyorum. Sigorta hakkında bilgi almak istiyorum.';
  const waUrl = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

  /* ---------- Genel WhatsApp bağlantıları ---------- */
  document.querySelectorAll('[data-wa-link]').forEach((a) => { a.href = waUrl(DEFAULT_WA_TEXT); });

  /* ---------- Yıl ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Header: kaydırınca katı arka plan ---------- */
  const header = document.querySelector('[data-header]');
  const mobileBar = document.querySelector('[data-mobile-bar]');
  const solidAlways = header && header.classList.contains('site-header--solid');
  const onScroll = () => {
    const y = window.scrollY;
    if (header && !solidAlways) header.classList.toggle('is-scrolled', y > 24);
    if (mobileBar) mobileBar.classList.toggle('is-visible', y > 420);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobil menü ---------- */
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  const setNav = (open) => {
    document.body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    }
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setNav(false); });
  }

  /* ---------- Görünme animasyonu ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    // Aynı kapsayıcıdaki öğelere kademeli gecikme
    const groups = new Map();
    reveals.forEach((el) => {
      const parent = el.parentElement;
      const i = groups.get(parent) || 0;
      el.style.setProperty('--d', `${Math.min(i, 6) * 70}ms`);
      groups.set(parent, i + 1);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Teklif formu ---------- */
  const form = document.querySelector('[data-quote-form]');
  if (!form) return;

  const detailLabel = form.querySelector('[data-detail-label]');
  const detailInput = form.querySelector('[data-detail-input]');
  const DETAILS = {
    'Trafik Sigortası': { label: 'Araç plakası', placeholder: '34 ABC 123' },
    'Kasko': { label: 'Araç plakası', placeholder: '34 ABC 123' },
    'DASK': { label: 'Konutun bulunduğu il / ilçe', placeholder: 'Örn. İstanbul / Kadıköy' },
    'Konut Sigortası': { label: 'Konutun bulunduğu il / ilçe', placeholder: 'Örn. İstanbul / Kadıköy' },
    'Sağlık Sigortası': { label: 'Kişi sayısı ve yaşlar', placeholder: 'Örn. 2 kişi, 34 ve 31 yaş' },
    'Diğer': { label: 'Hangi sigorta?', msg: 'Detay', placeholder: 'Örn. İşyeri, seyahat, ferdi kaza' },
  };

  const currentType = () => (form.querySelector('input[name="tur"]:checked') || {}).value || 'Diğer';

  const updateDetail = () => {
    const d = DETAILS[currentType()] || DETAILS['Diğer'];
    detailLabel.innerHTML = `${d.label} <span class="optional">(isteğe bağlı)</span>`;
    detailInput.placeholder = d.placeholder;
  };
  form.addEventListener('change', (e) => { if (e.target.name === 'tur') updateDetail(); });
  updateDetail();

  // Hizmet kartlarındaki "Teklif al" bağlantıları formu ön-doldurur
  document.querySelectorAll('[data-quote]').forEach((link) => {
    link.addEventListener('click', () => {
      const radio = form.querySelector(`input[name="tur"][value="${link.dataset.quote}"]`);
      if (radio) { radio.checked = true; updateDetail(); }
      if (link.dataset.note) detailInput.value = link.dataset.note;
      setTimeout(() => form.querySelector('#f-ad').focus({ preventScroll: true }), 650);
    });
  });

  const normalizePhone = (v) => v.replace(/[^\d+]/g, '');
  const isValidPhone = (v) => {
    const digits = normalizePhone(v).replace(/^\+?90/, '').replace(/^0/, '');
    return /^\d{10}$/.test(digits);
  };

  const setError = (name, show) => {
    const field = form.querySelector(`[name="${name}"]`).closest('.field');
    field.classList.toggle('has-error', show);
  };

  form.addEventListener('input', (e) => {
    const f = e.target.closest('.field');
    if (f && f.classList.contains('has-error')) f.classList.remove('has-error');
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const ad = String(data.get('ad') || '').trim();
    const tel = String(data.get('tel') || '').trim();
    const detay = String(data.get('detay') || '').trim();
    const tur = currentType();

    const adOk = ad.length >= 3;
    const telOk = isValidPhone(tel);
    setError('ad', !adOk);
    setError('tel', !telOk);
    if (!adOk || !telOk) {
      form.querySelector(!adOk ? '#f-ad' : '#f-tel').focus();
      return;
    }

    const d = DETAILS[tur] || DETAILS['Diğer'];
    const lines = [
      'Merhaba Enes Bey, web sitenizden teklif almak istiyorum.',
      '',
      `• Sigorta türü: ${tur}`,
      `• Ad Soyad: ${ad}`,
      `• Telefon: ${tel}`,
    ];
    if (detay) lines.push(`• ${d.msg || d.label}: ${detay}`);

    const url = waUrl(lines.join('\n'));
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    else window.location.href = url;
  });
})();
