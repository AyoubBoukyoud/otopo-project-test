import { budgetOptions, serviceOptions } from '../../shared/validateLead'

export const site = {
  name: 'Morrowline Studio',
  shortName: 'Morrowline',
  email: 'hello@morrowline.example.com',
  nav: [
    { label: 'Services', href: '#services' },
    { label: 'Results', href: '#results' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ],
  hero: {
    eyebrow: 'Independent digital agency · Working worldwide',
    title: 'Websites that turn visitors into clients.',
    description:
      'Morrowline Studio designs and builds fast, accessible sites for growing B2B teams, from first sketch to launch in six weeks.',
    primaryCta: 'Start a project',
    secondaryCta: 'See what we do',
    imageAlt: 'A light-filled studio hallway with glass walls and modern workspaces',
    imageCaption: 'A clearer path from good idea to great website.',
    launchValue: '06',
    launchLabel: 'weeks to a typical launch',
  },
  services: {
    eyebrow: 'What we do',
    title: 'One senior team, from first idea to first conversion.',
    description:
      'Strategy, design and development sit at the same table. That means fewer handoffs, sharper decisions and a site that works as one.',
    items: [
      {
        icon: 'compass',
        number: '01',
        title: serviceOptions[0],
        description:
          'Find the sharpest version of your story and a clear position your audience remembers.',
        deliverables: ['Audience research', 'Positioning', 'Messaging framework'],
      },
      {
        icon: 'layers',
        number: '02',
        title: serviceOptions[1],
        description:
          'Purposeful design and clean code, brought together in a site that is easy to run.',
        deliverables: ['Art direction', 'Responsive design', 'Development & launch'],
      },
      {
        icon: 'cursor',
        number: '03',
        title: serviceOptions[2],
        description:
          'Turn complicated product journeys into simple, confident moments for your users.',
        deliverables: ['Journey mapping', 'Prototyping', 'Usability testing'],
      },
      {
        icon: 'chart',
        number: '04',
        title: serviceOptions[3],
        description:
          'Remove friction, sharpen your calls to action and keep improving after launch.',
        deliverables: ['Conversion audit', 'Landing pages', 'Experiment roadmap'],
      },
    ],
  },
  proof: {
    eyebrow: 'Small team. Solid outcomes.',
    title: 'Built for momentum, measured in results.',
    stats: [
      { value: '48', label: 'projects shipped' },
      { value: '4.9/5', label: 'average client rating' },
      { value: '+37%', label: 'average conversion lift' },
      { value: '08', label: 'years running' },
    ],
    testimonials: [
      {
        quote:
          'Morrowline gave us the clarity we had been missing. The new site finally sounds like us—and our sales team uses it every day.',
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
    eyebrow: 'Good questions',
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
    eyebrow: 'Start a project',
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
    privacyNote: 'Demo only: your details are validated, but never stored or emailed.',
    submit: 'Send project details',
    sending: 'Sending…',
    retry: 'Try again',
    successTitle: 'Thanks—your details look great.',
    successMessage:
      'This is a demo site, so nothing was sent or stored. On a live site, the team would reply within two working days.',
    reset: 'Send another message',
    error:
      'We couldn’t send your message. Your details are still here. Please try again.',
    timeout:
      'That took longer than expected. Your details are still here. Please try again.',
    servicePlaceholder: 'Select a service',
    budgetPlaceholder: 'Select a budget range',
    budgetOptions,
    serviceOptions,
  },
  footer: {
    tagline: 'Clear thinking. Thoughtful design. Better websites.',
    social: [
      { label: 'LinkedIn', href: 'https://example.com/linkedin' },
      { label: 'Instagram', href: 'https://example.com/instagram' },
      { label: 'Are.na', href: 'https://example.com/arena' },
    ],
    fictional:
      'Morrowline Studio is a fictional agency. All names, figures and testimonials on this site are made up.',
    copyright: '© 2026 Morrowline Studio',
  },
} as const
