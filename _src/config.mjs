// Site-wide settings. Change values here, then run `node _src/build.mjs`.

export const SITE = {
  url: 'https://aswin.live',
  name: 'Aswin K. R.',
  altNames: ['Aswin K R', 'Aswin KR'],
  role: 'Sales, growth and business consultant',
  locality: 'Ernakulam',
  region: 'Kerala',
  country: 'IN',
  phoneDisplay: '+91 94965 31021',
  waNumber: '919496531021',
  // Leave empty until a working address exists. When set, every page shows
  // "Email me" (mailto with subject), the visible address and a copy button.
  email: '',
  replyTime: 'within 24 hours',
  linkedin: 'https://www.linkedin.com/in/aswinkr/',
  photo: '/assets/img/aswin-kr-800.jpg',
  // Analytics provider: null, or { provider: 'goatcounter', code: 'yourcode' }
  // or { provider: 'plausible', domain: 'aswin.live' }. Both are cookieless.
  analytics: null,
  updated: '2026-12-29',
};

export const waLink = (msg) =>
  `https://wa.me/${SITE.waNumber}?text=${encodeURIComponent(msg)}`;

export const mailLink = (subject) =>
  SITE.email ? `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}` : '';
