import { describe, expect, it } from 'vitest'
import { emptyLead, validateLead, type LeadPayload } from '../shared/validateLead.js'

const validLead: LeadPayload = {
  name: '  Alex Morgan  ',
  email: 'alex@example.com',
  company: '  Example Co.  ',
  service: 'Website design & build',
  budget: '€15–40k',
  message: 'We need a new website for our growing software company.',
  website: '',
}

describe('validateLead', () => {
  it('accepts a valid lead and trims every field', () => {
    const result = validateLead(validLead)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe('Alex Morgan')
      expect(result.data.company).toBe('Example Co.')
    }
  })

  it('returns all required field errors for empty input', () => {
    const result = validateLead(emptyLead)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(Object.keys(result.errors)).toEqual(
        ['name', 'email', 'company', 'service', 'budget', 'message'].filter(
          (field) => field !== 'company',
        ),
      )
      expect(result.errors.service).toBe('Choose a service.')
    }
  })

  it('allows an optional company name', () => {
    const result = validateLead({ ...validLead, company: undefined })
    expect(result.success).toBe(true)
  })

  it.each(['not-an-email', '@example.com', 'alex@', 'alex @example.com'])(
    'rejects invalid email %s',
    (email) => {
      const result = validateLead({ ...validLead, email })
      expect(result.success).toBe(false)
      if (!result.success) expect(result.errors.email).toBeDefined()
    },
  )

  it('rejects names outside the length limits', () => {
    expect(validateLead({ ...validLead, name: 'A' }).success).toBe(false)
    expect(validateLead({ ...validLead, name: 'A'.repeat(81) }).success).toBe(false)
  })

  it('rejects company names over 100 characters', () => {
    const result = validateLead({ ...validLead, company: 'C'.repeat(101) })
    expect(result.success).toBe(false)
  })

  it('only accepts known service and budget values', () => {
    expect(validateLead({ ...validLead, service: 'Something else' }).success).toBe(
      false,
    )
    expect(validateLead({ ...validLead, budget: 'Free' }).success).toBe(false)
  })

  it('enforces message length limits after trimming', () => {
    expect(validateLead({ ...validLead, message: '  Too short  ' }).success).toBe(false)
    expect(validateLead({ ...validLead, message: 'M'.repeat(1001) }).success).toBe(
      false,
    )
  })

  it('ignores unknown keys', () => {
    const result = validateLead({ ...validLead, admin: true })
    expect(result.success).toBe(true)
    if (result.success) expect('admin' in result.data).toBe(false)
  })

  it('handles non-object and non-string field input safely', () => {
    expect(validateLead(null).success).toBe(false)
    expect(validateLead({ ...validLead, name: 42 }).success).toBe(false)
  })
})
