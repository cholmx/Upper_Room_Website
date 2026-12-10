// The site menu. Parent items open a short list; the first entry of each is the parent page itself.
export const NAV = [
  { label: 'New Here?', to: '/plan-your-visit' },
  {
    label: 'About',
    children: [
      { label: 'About Us', to: '/about' },
      { label: 'Core Values', to: '/core-values' },
      { label: 'Leadership', to: '/leadership' },
      { label: 'Adult Discipleship Training', to: '/discipleship' },
      { label: 'Sozo', to: '/sozo' },
    ],
  },
  {
    label: 'Messages',
    children: [
      { label: 'Messages', to: '/messages' },
      { label: 'Shine Podcast', to: '/shine' },
    ],
  },
  { label: 'Events', to: '/events' },
  {
    label: 'Give',
    children: [
      { label: 'Give', to: '/give' },
      { label: 'Growth Campaign', to: '/growth-campaign' },
    ],
  },
  { label: 'Contact', to: '/contact', button: true },
];

// Short site map for the footer.
export const FOOTER_LINKS = [
  { label: 'New Here?', to: '/plan-your-visit' },
  { label: 'About Us', to: '/about' },
  { label: 'Messages', to: '/messages' },
  { label: 'Events', to: '/events' },
  { label: 'Connect Card', to: '/connect' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];
