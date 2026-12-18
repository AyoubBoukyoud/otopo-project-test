import { afterEach, describe, expect, it } from 'vitest'
import { createLeadStore, type LeadStore } from '../server/leadStore.js'

let store: LeadStore

function lead(id: string, overrides: Record<string, string> = {}) {
  return {
    id: `lead_${id.padStart(32, '0')}`,
    name: 'Alex Morgan',
    email: 'alex@example.com',
    company: 'Example Co.',
    service: 'Product UX',
    budget: '€5–15k',
    message: 'We need a new website for our growing software company.',
    ...overrides,
  }
}

afterEach(() => store?.close())

describe('lead store', () => {
  it('stores new leads with status "new", newest first', () => {
    store = createLeadStore(':memory:')
    store.insert(lead('1'), new Date('2026-12-01T10:00:00Z'))
    store.insert(lead('2', { name: 'Noor Haddad' }), new Date('2026-12-02T10:00:00Z'))

    const leads = store.list()
    expect(leads.map((item) => item.name)).toEqual(['Noor Haddad', 'Alex Morgan'])
    expect(leads[0]).toMatchObject({
      status: 'new',
      createdAt: '2026-12-02T10:00:00.000Z',
    })
  })

  it('filters by status and counts each status', () => {
    store = createLeadStore(':memory:')
    store.insert(lead('1'))
    store.insert(lead('2'))
    store.setStatus(lead('2').id, 'contacted')

    expect(store.list({ status: 'contacted' })).toHaveLength(1)
    expect(store.counts()).toEqual({ all: 2, new: 1, contacted: 1, archived: 0 })
  })

  it('searches name, email, company and message, treating % literally', () => {
    store = createLeadStore(':memory:')
    store.insert(lead('1', { company: 'Northwind' }))
    store.insert(
      lead('2', { message: 'Need 100% better conversion on our pricing page.' }),
    )

    expect(store.list({ query: 'NORTH' }).map((item) => item.id)).toEqual([
      lead('1').id,
    ])
    expect(store.list({ query: '100%' }).map((item) => item.id)).toEqual([lead('2').id])
    expect(store.list({ query: '0%' })).toHaveLength(1)
    expect(store.list({ query: 'zzz' })).toEqual([])
  })

  it('updates and deletes by id, reporting unknown ids', () => {
    store = createLeadStore(':memory:')
    store.insert(lead('1'))

    expect(store.setStatus(lead('1').id, 'archived')?.status).toBe('archived')
    expect(store.setStatus(lead('9').id, 'archived')).toBeUndefined()
    expect(store.remove(lead('1').id)).toBe(true)
    expect(store.remove(lead('1').id)).toBe(false)
    expect(store.counts().all).toBe(0)
  })
})
