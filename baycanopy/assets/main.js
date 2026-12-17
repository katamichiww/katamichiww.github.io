(() => {
  // Keep photography visible when the original public image host is unreachable.
  const photoFallbacks = [
    ['The_Waterfront', 'https://kimi-web-img.kimi.ai/img/thumb.wikimedia.org/78ace6f95aad08394fc48da620be3d34954dd867.jpg'],
    ['Bako_National_Park_2006', 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Bako_National_Park_2006.jpg?width=1280'],
    ['Gunung_Santubong', 'https://kimi-web-img.kimi.ai/img/thumb.wikimedia.org/a9a3044c236a81e74a69eb6df180cdb954dc8b41.jpg'],
    ['Borneo_rainforest', 'https://kimi-web-img.kimi.ai/img/upload.wikimedia.org/b2f0aa1f5b4f98b1466a441f8621cb9dd8fce787.jpg'],
    ['Hotel_Room', 'https://kimi-web-img.kimi.ai/img/plus.unsplash.com/ba563c4635f7f538fb08b06a935114cf1c65f753'],
    ['Longhouse', 'https://kimi-web-img.kimi.ai/img/upload.wikimedia.org/bcc3bf7caf69df3b76fd703f2df3a9301968ff7c.jpg'],
    ['Marina_Bay_Sands', 'https://kimi-web-img.kimi.ai/img/images.unsplash.com/f4c01d47a894c92d8fddda29fa2ed7dceb4245ce']
  ];
  const fallbackPhoto = (url) => {
    if (!url) return url;
    if (url.includes('a9a3044c236a81e74a69eb6df180cdb954dc8b41.jpg') || url.includes('Gunung_Santubong')) {
      return 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Gunung_Santubong.jpg?width=1280';
    }
    if (url.includes('edcb903981e11e24cb7bb36481229f829b9825f1.jpg') || url.includes('Bako_National_Park_2006')) {
      return 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Bako_National_Park_2006.jpg?width=1280';
    }
    if (!url.includes('upload.wikimedia.org')) return url;
    const match = photoFallbacks.find(([key]) => url.includes(key));
    return match ? match[1] : url;
  };
  document.querySelectorAll('source[srcset]').forEach((source) => {
    const updated = source.srcset.split(',').map((item) => {
      const parts = item.trim().split(/\s+/);
      parts[0] = fallbackPhoto(parts[0]);
      return parts.join(' ');
    }).join(', ');
    if (updated !== source.srcset) source.srcset = updated;
  });
  document.querySelectorAll('img').forEach((image) => {
    const updated = fallbackPhoto(image.src);
    if (updated !== image.src) image.src = updated;
    if (image.srcset) {
      const srcset = image.srcset.split(',').map((item) => {
        const parts = item.trim().split(/\s+/);
        parts[0] = fallbackPhoto(parts[0]);
        return parts.join(' ');
      }).join(', ');
      if (srcset !== image.srcset) image.srcset = srcset;
    }
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const menuButton = document.querySelector('[data-menu-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');
  if (menuButton && mobileMenu) {
    const setMenu = (open) => {
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      mobileMenu.hidden = !open;
    };
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    mobileMenu.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false); menuButton.focus();
      }
    });
    window.matchMedia('(min-width: 821px)').addEventListener('change', (event) => { if (event.matches) setMenu(false); });
  }

  const hero = document.querySelector('.hero');
  if (hero && !reducedMotion.matches) {
    let ticking = false;
    const updateHero = () => {
      const rect = hero.getBoundingClientRect();
      const shift = Math.max(-18, Math.min(18, -rect.top * 0.035));
      hero.style.setProperty('--hero-shift', `${shift}px`);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { window.requestAnimationFrame(updateHero); ticking = true; }
    }, { passive: true });
    updateHero();
  }

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const insightCards = [...document.querySelectorAll('[data-hub]')];
  const filterStatus = document.querySelector('[data-filter-status]');
  const emptyResults = document.querySelector('[data-empty-results]');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      let visible = 0;
      insightCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.hub === filter;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (filterStatus) filterStatus.textContent = `${visible} practical ${visible === 1 ? 'guide' : 'guides'} shown.`;
      if (emptyResults) emptyResults.hidden = visible !== 0;
    });
  });

  const goalLabels = {
    'short-stay': 'A short stay',
    'executive-stay': 'A work trip or longer stay',
    'corporate-retreat': 'A corporate retreat',
    'luxury-wedding': 'A luxury wedding venue',
    'retirement-trial': 'A retirement trial',
    'long-stay': 'A longer stay',
    'smm2h': 'Sarawak MM2H guidance',
    'business-property': 'Property to operate, lease or invest in',
    'retail-space': 'Retail or commercial space'
  };
  const routeLabels = {
    'short-stay': 'Stay enquiry. This is not a booking.',
    'executive-stay': 'Work trip or longer stay enquiry. This is not a booking.',
    'corporate-retreat': 'Corporate retreat venue enquiry. This is not a booking or confirmation of event facilities.',
    'luxury-wedding': 'Luxury wedding venue enquiry. This is not a booking or confirmation of event facilities.',
    'retirement-trial': 'Retirement or longer stay enquiry. This is not a booking or care assessment.',
    'long-stay': 'Longer stay enquiry. This is not a tenancy confirmation.',
    'smm2h': 'Sarawak MM2H information request. This is not a visa application.',
    'business-property': 'Business partnership enquiry',
    'retail-space': 'Retail or commercial space enquiry'
  };
  const fieldLabels = {
    'goal': 'Primary goal',
    'preferred-place': 'Preferred place',
    'dates-or-timing': 'Dates or timing',
    'length-of-stay': 'Time needed',
    'planning-range': 'Planning range',
    'current-region': 'Current region',
    'name': 'Name',
    'email': 'Email',
    'phone-whatsapp': 'Phone or WhatsApp',
    'citizenship-residency': 'Citizenship or residency',
    'support-needs': 'Support or accessibility summary',
    'work-requirement': 'Work requirement',
    'event-details': 'Event needs',
    'business-objective': 'Business goal',
    'retail-requirement': 'Retail requirement',
    'additional-notes': 'Additional notes',
    'owner-goal': 'Property or business type',
    'property-name': 'Property or business name',
    'asset-type': 'Property type',
    'location': 'Location',
    'property-status': 'Current status',
    'authority': 'Authority',
    'timing': 'Desired timing',
    'property-overview': 'Property details',
    'desired-outcome': 'Desired outcome'
  };

  const copyText = async (text, status) => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement('textarea');
        area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
        document.body.appendChild(area); area.select();
        const copied = document.execCommand('copy'); area.remove();
        if (!copied) throw new Error('Copy unavailable');
      }
      status.textContent = 'Details copied. You can paste them into any email or message.';
    } catch (_) {
      status.textContent = 'Copy was not available. Select the details above and copy them manually.';
    }
  };

  document.querySelectorAll('[data-enquiry-form]').forEach((form) => {
    const track = form.dataset.formKind;
    form.noValidate = true;
    const fields = form.querySelector('[data-form-fields]');
    const review = form.querySelector('[data-review-panel]');
    const briefOutput = review.querySelector('[data-review-output]');
    const emailLink = review.querySelector('[data-email-link]');
    const copyStatus = review.querySelector('[data-copy-status]');
    const goals = [...form.querySelectorAll('[name="goal"]')];
    const errorOutput = document.createElement('p');
    errorOutput.className = 'form-error';
    errorOutput.setAttribute('role', 'alert');
    errorOutput.hidden = true;
    fields.prepend(errorOutput);

    const selectedGoal = () => goals.find((input) => input.checked)?.value || '';
    const updateConditions = () => {
      const goal = selectedGoal();
      form.querySelectorAll('[data-condition]').forEach((group) => {
        const active = group.dataset.condition.split(' ').includes(goal);
        group.hidden = !active;
        group.querySelectorAll('input,select,textarea').forEach((input) => { input.disabled = !active; });
      });
    };
    goals.forEach((input) => input.addEventListener('change', updateConditions));
    const requested = new URLSearchParams(window.location.search).get('goal');
    if (requested && goalLabels[requested]) {
      const target = goals.find((input) => input.value === requested);
      if (target) target.checked = true;
    }
    updateConditions();

    form.addEventListener('reset', () => {
      window.setTimeout(() => {
        updateConditions();
        fields.hidden = false;
        review.hidden = true;
        form.dataset.state = 'edit';
        errorOutput.hidden = true;
        copyStatus.textContent = '';
      }, 0);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      errorOutput.hidden = true;
      if (!form.checkValidity()) {
        errorOutput.textContent = 'Please complete the required fields and give permission before reviewing your details.';
        errorOutput.hidden = false;
        form.reportValidity();
        return;
      }
      const data = new FormData(form);
      const route = track === 'grow' ? 'Property or business partnership enquiry' : routeLabels[data.get('goal')];
      const lines = [
        'BAY & CANOPY ENQUIRY',
        'Independence: Bay & Canopy is independent from Statos. This email is a request for review, not a booking, visa application, confirmed introduction or investment offer.',
        `Enquiry type: ${route}`,
        ''
      ];
      Object.entries(fieldLabels).forEach(([name, title]) => {
        const raw = data.get(name);
        if (raw && String(raw).trim()) {
          const value = name === 'goal' ? goalLabels[String(raw)] : String(raw).trim();
          lines.push(`${title}: ${value}`);
        }
      });
      const wanted = data.getAll('wanted');
      if (wanted.length) lines.push(`Wanted introductions: ${wanted.join(', ')}`);
      lines.push('');
      lines.push('Permission: I chose to prepare this email for Statos and agree to have these details reviewed. No documents or sensitive records are attached.');
      lines.push('Next step: Please review this enquiry and tell me whether you can help or who I should contact. Availability, eligibility and introductions depend on your review.');
      const brief = lines.join('\n');
      const subjectGoal = track === 'grow' ? 'Property partnership enquiry' : (goalLabels[data.get('goal')] || 'Stay or property enquiry');
      const subject = `Bay & Canopy: ${subjectGoal}: ${data.get('name')}`;
      briefOutput.textContent = brief;
      briefOutput.setAttribute('tabindex', '0');
      emailLink.href = `mailto:info@statos.com.sg?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief)}`;
      fields.hidden = true;
      review.hidden = false;
      form.dataset.state = 'review';
      copyStatus.textContent = '';
      review.setAttribute('tabindex', '-1');
      review.focus({ preventScroll: true });
      review.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    });

    review.querySelector('[data-edit]').addEventListener('click', () => {
      fields.hidden = false;
      review.hidden = true;
      form.dataset.state = 'edit';
      form.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
      form.querySelector('[name="goal"]:checked, input,select,textarea')?.focus({ preventScroll: true });
    });
    review.querySelector('[data-copy]').addEventListener('click', () => copyText(briefOutput.textContent, copyStatus));
  });
})();
