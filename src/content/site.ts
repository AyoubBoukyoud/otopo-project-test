import { budgetOptions, serviceOptions } from '../../shared/validateLead'

type ServiceOption = (typeof serviceOptions)[number]
type BudgetOption = (typeof budgetOptions)[number]

export const site = {
  name: 'Morrowline Studio',
  shortName: 'Morrowline',
  email: 'hello@morrowline.example.com',
  documentTitle: 'Morrowline Studio | Websites that turn visitors into clients',
  metadata: {
    description:
      'Morrowline Studio is a fictional digital agency designing fast, accessible websites for growing B2B teams.',
    socialTitle: 'Morrowline Studio | Websites that work harder',
    socialDescription: 'Strategy, design and development for growing B2B teams.',
    imageAlt: 'Morrowline Studio | Websites that turn visitors into clients',
  },
  ui: {
    skipLink: 'Skip to content',
    navLabel: 'Main navigation',
    logoLabel: 'Morrowline Studio, back to top',
    openQuote: '“',
    closeQuote: '”',
    required: '(required)',
  },
  /** Display names for the service and budget values the API stores in English. */
  serviceLabels: {
    'Brand strategy': 'Brand strategy',
    'Website design & build': 'Website design & build',
    'Product UX': 'Product UX',
    'Growth & conversion': 'Growth & conversion',
    'Not sure yet': 'Not sure yet',
  } satisfies Record<ServiceOption, string>,
  budgetLabels: {
    'Under €5k': 'Under €5k',
    '€5–15k': '€5–15k',
    '€15–40k': '€15–40k',
    '€40k+': '€40k+',
  } satisfies Record<BudgetOption, string>,
  nav: [
    { label: 'Services', href: '#services' },
    { label: 'Results', href: '#results' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ],
  hero: {
    eyebrow: 'Independent digital studio',
    title: 'Websites that turn visitors into clients.',
    description:
      'We design and build fast, accessible websites for growing B2B teams. Most launch in six weeks.',
    primaryCta: 'Start a project',
    secondaryCta: 'See what we do',
    trust: 'Rated 4.9/5 by clients · 48 websites launched',
    visual: {
      label:
        'Illustration: a client website we launched, with demo requests up 37% and a new enquiry arriving.',
      url: 'fieldworklabs.example.com',
      pageEyebrow: 'Field data platform',
      pageTitle: 'Field data your whole team can trust.',
      pageCta: 'Book a demo',
      metricLabel: 'Demo requests',
      metricValue: '+37%',
      metricNote: '90 days after launch',
      leadTitle: 'New enquiry',
      leadDetail: 'Website design & build',
      leadBudget: '€15–40k',
      leadTime: 'Just now',
    },
  },
  services: {
    title: 'One senior team, from first idea to first conversion.',
    description:
      'Strategy, design and development sit at the same table. That means fewer handoffs, sharper decisions and a site that works as one.',
    interactions: {
      groupLabel: 'Service ordering',
      studioOrder: 'Studio order',
      sortAlphabetically: 'Sort A–Z',
      expand: 'Show deliverables',
      collapse: 'Hide deliverables',
      dragLabel: 'Reorder service',
      instructions: 'Drag a handle to reorder, or focus it and use the arrow keys.',
      updated: 'Service order updated.',
      undo: 'Undo',
    },
    items: [
      {
        icon: 'compass',
        title: serviceOptions[0],
        description:
          'Find the sharpest version of your story and a clear position your audience remembers.',
        deliverables: ['Audience research', 'Positioning', 'Messaging framework'],
      },
      {
        icon: 'layers',
        title: serviceOptions[1],
        description:
          'Purposeful design and clean code, brought together in a site that is easy to run.',
        deliverables: ['Art direction', 'Responsive design', 'Development & launch'],
      },
      {
        icon: 'cursor',
        title: serviceOptions[2],
        description:
          'Turn complicated product journeys into simple, confident moments for your users.',
        deliverables: ['Journey mapping', 'Prototyping', 'Usability testing'],
      },
      {
        icon: 'chart',
        title: serviceOptions[3],
        description:
          'Remove friction, sharpen your calls to action and keep improving after launch.',
        deliverables: ['Conversion audit', 'Landing pages', 'Experiment roadmap'],
      },
    ],
  },
  proof: {
    title: 'Built for momentum, measured in results.',
    stats: [
      { value: '48', label: 'projects shipped' },
      { value: '4.9/5', label: 'average client rating' },
      { value: '+37%', label: 'average conversion lift' },
      { value: '8', label: 'years running' },
    ],
    testimonials: [
      {
        quote:
          'Morrowline gave us the clarity we had been missing. The new site finally sounds like us, and our sales team uses it every day.',
        name: 'Nadia Ellis',
        role: 'Co-founder, Fieldwork Labs',
        initials: 'NE',
      },
      {
        quote:
          'The process was calm, direct and refreshingly quick. We launched on time and saw demo requests rise in the very first month.',
        name: 'Theo Martin',
        role: 'Marketing lead, Commonwell',
        initials: 'TM',
      },
      {
        quote:
          'They made a complex product feel obvious. Every decision had a reason, and every detail felt considered.',
        name: 'Priya Sen',
        role: 'Product director, North & Co.',
        initials: 'PS',
      },
    ],
  },
  faq: {
    title: 'A few things you might be wondering.',
    description:
      'Every project is a little different. These are the answers that usually help before we talk.',
    items: [
      {
        question: 'How long does a typical website take?',
        answer:
          'Most brochure sites launch in six weeks. Larger sites or product work usually take eight to twelve. Before we start, you get a clear schedule with weekly milestones and one accountable person on our side.',
      },
      {
        question: 'What should I expect to invest?',
        answer:
          'Focused landing pages start around €5k, while full strategy, design and build projects typically sit between €15k and €40k. We scope around your priorities and give you a fixed project price before work begins.',
      },
      {
        question: 'What does working together look like?',
        answer:
          'We begin with a focused workshop, then work in weekly cycles. You see real progress each week, share feedback in one place and always know what happens next. No long silences or surprise reveals.',
      },
      {
        question: 'Which tools and platforms do you use?',
        answer:
          'We design in Figma and choose the lightest technology that fits the job, usually React with a simple content setup. We document the important decisions and hand over everything your team needs.',
      },
      {
        question: 'What happens after launch?',
        answer:
          'Every project includes 30 days of launch support. After that, you can take the reins with our handover guide or keep us close for ongoing design, development and conversion experiments.',
      },
      {
        question: 'Can we work together remotely?',
        answer:
          'Yes. We are set up for remote collaboration across time zones, with recorded walkthroughs and clear async updates. We overlap for the conversations that benefit from being live.',
      },
    ],
  },
  contact: {
    title: 'Have a good idea? Let’s give it a great website.',
    description:
      'Tell us where you are and where you want to go. We’ll reply with useful next steps within two working days.',
    detailTitle: 'Prefer email?',
    responseTime: 'Replies within two working days',
    availability: 'Booking new projects for Q1 2027',
    formTitle: 'A few details to get started',
    fields: {
      name: { label: 'Your name', placeholder: 'Your full name' },
      email: { label: 'Work email', placeholder: 'name@example.com' },
      company: { label: 'Company', placeholder: 'Company or team (optional)' },
      service: { label: 'What can we help with?' },
      budget: { label: 'Project budget' },
      message: {
        label: 'Tell us about the project',
        placeholder: 'What are you building, and what would a great outcome look like?',
      },
      website: { label: 'Leave this field empty' },
    },
    requiredNote: 'Fields marked required must be completed.',
    privacyNote: 'We keep your details only to reply to this enquiry.',
    privacyLabel: 'Privacy policy',
    privacyHref: '/privacy/',
    submit: 'Send project details',
    sending: 'Sending…',
    retry: 'Try again',
    successTitle: 'Thanks, we have your details.',
    successMessage:
      'Your message is in our inbox. We’ll reply within two working days.',
    reset: 'Send another message',
    error:
      'We couldn’t send your message. Your details are still here. Please try again.',
    timeout:
      'That took longer than expected. Your details are still here. Please try again.',
    servicePlaceholder: 'Select a service',
    budgetPlaceholder: 'Select a budget range',
    budgetOptions,
    serviceOptions,
    errors: {
      name: 'Enter your name (at least 2 characters).',
      email: 'Enter a valid email, like name@company.com.',
      company: 'Keep the company name under 100 characters.',
      service: 'Choose a service.',
      budget: 'Choose a budget range.',
      message: 'Tell us a bit more (at least 20 characters).',
      website: '',
    },
    messageHint: (length: number) =>
      `20-1,000 characters. ${length.toLocaleString('en')}/1,000`,
    fieldsNeedAttention: (count: number) =>
      `${count} ${count === 1 ? 'field needs' : 'fields need'} attention`,
  },
  footer: {
    tagline: 'Clear thinking. Thoughtful design. Better websites.',
    socialTitle: 'Find us on (fictional profiles)',
    social: ['LinkedIn', 'Instagram', 'Are.na'],
    fictional:
      'Morrowline Studio is a fictional agency. All names, figures and testimonials on this site are made up.',
    copyright: '© 2026 Morrowline Studio',
  },
} as const

/** Turns literal string types into `string`, so a translation can match the shape. */
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => R
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { readonly [K in keyof T]: Widen<T[K]> }
        : T

export type SiteContent = Widen<typeof site>
