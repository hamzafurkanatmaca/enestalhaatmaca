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
  const detailError = form.querySelector('[data-detail-error]');
  const vehicleFields = form.querySelector('[data-vehicle-fields]');
  const vehicleInputs = vehicleFields.querySelectorAll('input');

  const PLATE = { group: 'arac', label: 'Araç plakası', placeholder: '34 ABC 123', error: 'Geçerli bir plaka yazın (örn. 34 ABC 123).' };
  const HOME = { group: 'konut', label: 'Konutun bulunduğu il / ilçe', placeholder: 'Örn. İstanbul / Kadıköy', error: 'Konutun il / ilçe bilgisini yazın.' };
  const DETAILS = {
    'Trafik Sigortası': PLATE,
    'Kasko': PLATE,
    'DASK': HOME,
    'Konut Sigortası': HOME,
    'Sağlık Sigortası': { group: 'saglik', label: 'Kişi sayısı ve yaşlar', placeholder: 'Örn. 2 kişi, 34 ve 31 yaş', error: 'Kişi sayısı ve yaşları yazın.' },
    'Diğer': { group: 'diger', label: 'Hangi sigorta?', msg: 'Detay', placeholder: 'Örn. İşyeri, seyahat, ferdi kaza', error: 'Hangi sigortayı istediğinizi yazın.', prefill: true },
  };

  const currentType = () => (form.querySelector('input[name="tur"]:checked') || {}).value || 'Diğer';
  const detailFor = (tur) => DETAILS[tur] || DETAILS['Diğer'];

  // Hizmet kartından gelen alt tür (örn. "Tamamlayıcı sağlık sigortası")
  let subtype = '';
  let activeGroup = null;

  const updateDetail = () => {
    const d = detailFor(currentType());
    // Farklı türde bir alana geçilince önceki cevap (örn. plaka) taşınmasın
    if (activeGroup && activeGroup !== d.group) detailInput.value = '';
    activeGroup = d.group;

    const vehicle = d.group === 'arac';
    detailLabel.textContent = d.label;
    detailInput.placeholder = d.placeholder;
    detailInput.setAttribute('autocapitalize', vehicle ? 'characters' : 'sentences');
    detailError.textContent = d.error;
    vehicleFields.hidden = !vehicle;
    vehicleInputs.forEach((i) => { i.disabled = !vehicle; });
    form.querySelectorAll('.field.has-error').forEach((f) => f.classList.remove('has-error'));
  };
  form.addEventListener('change', (e) => {
    if (e.target.name === 'tur') { subtype = ''; updateDetail(); }
  });
  updateDetail();

  // Hizmet kartlarındaki "Teklif al" bağlantıları formu ön-doldurur
  document.querySelectorAll('[data-quote]').forEach((link) => {
    link.addEventListener('click', () => {
      const radio = form.querySelector(`input[name="tur"][value="${link.dataset.quote}"]`);
      if (radio) { radio.checked = true; updateDetail(); }
      subtype = '';
      if (link.dataset.note) {
        if (detailFor(currentType()).prefill) detailInput.value = link.dataset.note;
        else subtype = link.dataset.note;
      }
      setTimeout(() => form.querySelector('#f-ad').focus({ preventScroll: true }), 650);
    });
  });

  const normalizePhone = (v) => v.replace(/[^\d+]/g, '');
  const isValidPhone = (v) => {
    const digits = normalizePhone(v).replace(/^\+?90/, '').replace(/^0/, '');
    return /^\d{10}$/.test(digits);
  };

  // T.C. kimlik no: 11 hane, ilk hane 0 olamaz, son iki hane kontrol hanesi
  const isValidTc = (v) => {
    if (!/^[1-9]\d{10}$/.test(v)) return false;
    const d = v.split('').map(Number);
    const odd = d[0] + d[2] + d[4] + d[6] + d[8];
    const even = d[1] + d[3] + d[5] + d[7];
    if ((((odd * 7 - even) % 10) + 10) % 10 !== d[9]) return false;
    return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
  };

  // Plaka: il kodu (01–81) + 1–3 harf + 2–4 rakam → "34 ABC 123" biçiminde döner
  const formatPlate = (v) => {
    const m = v.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^(0[1-9]|[1-7]\d|8[01])([A-Z]{1,3})(\d{2,4})$/);
    return m ? `${m[1]} ${m[2]} ${m[3]}` : null;
  };

  // Ruhsat (tescil belgesi) seri no: harf + rakam → "AB 123456" biçiminde döner
  const formatRuhsat = (v) => {
    const m = v.toUpperCase().replace(/[^A-ZÇĞİÖŞÜ0-9]/g, '').match(/^([A-ZÇĞİÖŞÜ]{1,3})(\d{4,8})$/);
    return m ? `${m[1]} ${m[2]}` : null;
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
    const val = (name) => String(form.elements[name].value || '').trim();
    const tur = currentType();
    const d = detailFor(tur);
    const vehicle = d.group === 'arac';

    const ad = val('ad');
    const tel = val('tel');
    const plate = vehicle ? formatPlate(val('detay')) : null;
    const detay = vehicle ? plate : val('detay');
    const tc = val('tc').replace(/\s/g, '');
    const ruhsat = vehicle ? formatRuhsat(val('ruhsat')) : null;

    // Ekrandaki sırayla: ilk hatalı alana odaklanılır
    const checks = [
      ['ad', ad.length >= 3],
      ['tel', isValidPhone(tel)],
      ['detay', vehicle ? Boolean(plate) : detay.length >= 2],
    ];
    if (vehicle) checks.push(['tc', isValidTc(tc)], ['ruhsat', Boolean(ruhsat)]);

    checks.forEach(([name, ok]) => setError(name, !ok));
    const firstBad = checks.find(([, ok]) => !ok);
    if (firstBad) {
      form.elements[firstBad[0]].focus();
      return;
    }

    const lines = [
      'Merhaba Enes Bey, web sitenizden teklif almak istiyorum.',
      '',
      `• Sigorta türü: ${tur}${subtype ? ` (${subtype})` : ''}`,
      `• Ad Soyad: ${ad}`,
      `• Telefon: ${tel}`,
      `• ${d.msg || d.label}: ${detay}`,
    ];
    if (vehicle) lines.push(`• T.C. kimlik no: ${tc}`, `• Ruhsat seri no: ${ruhsat}`);

    const url = waUrl(lines.join('\n'));
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    else window.location.href = url;
  });
})();
