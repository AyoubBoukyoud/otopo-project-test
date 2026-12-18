export const serviceOptions = [
  'Brand strategy',
  'Website design & build',
  'Product UX',
  'Growth & conversion',
  'Not sure yet',
] as const

export const budgetOptions = ['Under €5k', '€5–15k', '€15–40k', '€40k+'] as const

export const leadFields = [
  'name',
  'email',
  'company',
  'service',
  'budget',
  'message',
  'website',
] as const

export type LeadField = (typeof leadFields)[number]
export type LeadPayload = Record<LeadField, string>
export type LeadErrors = Partial<Record<LeadField, string>>

export type LeadValidationResult =
  | { success: true; data: LeadPayload; errors: Record<string, never> }
  | { success: false; errors: LeadErrors }

export const emptyLead: LeadPayload = {
  name: '',
  email: '',
  company: '',
  service: '',
  budget: '',
  message: '',
  website: '',
}

const messages = {
  name: 'Enter your name (at least 2 characters).',
  email: 'Enter a valid email, like name@company.com.',
  company: 'Keep the company name under 100 characters.',
  service: 'Choose a service.',
  budget: 'Choose a budget range.',
  message: 'Tell us a bit more (at least 20 characters).',
} satisfies Record<Exclude<LeadField, 'website'>, string>

function stringValue(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export function validateLead(input: unknown): LeadValidationResult {
  const source = input !== null && typeof input === 'object' ? input : {}
  const raw = source as Record<string, unknown>
  const data: LeadPayload = {
    name: stringValue(raw.name),
    email: stringValue(raw.email),
    company: stringValue(raw.company),
    service: stringValue(raw.service),
    budget: stringValue(raw.budget),
    message: stringValue(raw.message),
    website: stringValue(raw.website),
  }
  const errors: LeadErrors = {}

  if (data.name.length < 2 || data.name.length > 80) errors.name = messages.name
  if (
    data.email.length === 0 ||
    data.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
  ) {
    errors.email = messages.email
  }
  if (data.company.length > 100) errors.company = messages.company
  if (!serviceOptions.includes(data.service as (typeof serviceOptions)[number])) {
    errors.service = messages.service
  }
  if (!budgetOptions.includes(data.budget as (typeof budgetOptions)[number])) {
    errors.budget = messages.budget
  }
  if (data.message.length < 20 || data.message.length > 1000) {
    errors.message = messages.message
  }

  return Object.keys(errors).length > 0
    ? { success: false, errors }
    : { success: true, data, errors: {} }
}
