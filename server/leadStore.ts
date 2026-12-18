import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { LeadCounts, LeadRecord, LeadStatus } from '../shared/leads.js'

export type NewLead = Omit<LeadRecord, 'createdAt' | 'status'>

export type LeadListOptions = {
  status?: LeadStatus
  /** Case-insensitive match on name, email, company or message. */
  query?: string
  limit?: number
}

export type LeadStore = {
  insert: (lead: NewLead, createdAt?: Date) => LeadRecord
  list: (options?: LeadListOptions) => LeadRecord[]
  counts: () => LeadCounts
  get: (id: string) => LeadRecord | undefined
  setStatus: (id: string, status: LeadStatus) => LeadRecord | undefined
  remove: (id: string) => boolean
  close: () => void
}

type LeadRow = {
  id: string
  created_at: string
  status: LeadStatus
  name: string
  email: string
  company: string
  service: string
  budget: string
  message: string
}

function toRecord(row: LeadRow): LeadRecord {
  return {
    id: row.id,
    createdAt: row.created_at,
    status: row.status,
    name: row.name,
    email: row.email,
    company: row.company,
    service: row.service,
    budget: row.budget,
    message: row.message,
  }
}

/** Resolves the database file from LEAD_DB_PATH, then DATA_DIR, then ./data. */
export function defaultLeadDbPath(env: NodeJS.ProcessEnv = process.env) {
  if (env.LEAD_DB_PATH) return env.LEAD_DB_PATH
  return resolve(env.DATA_DIR ?? 'data', 'leads.db')
}

/**
 * SQLite-backed lead storage using Node's built-in `node:sqlite`, so the runtime image
 * still needs no npm dependencies. Pass `:memory:` for a throwaway database.
 */
export function createLeadStore(path = defaultLeadDbPath()): LeadStore {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })

  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 2000;
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'contacted', 'archived')),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT NOT NULL DEFAULT '',
      service TEXT NOT NULL,
      budget TEXT NOT NULL,
      message TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS leads_created_at ON leads (created_at DESC);
  `)

  const insertStatement = db.prepare(`
    INSERT INTO leads (id, created_at, status, name, email, company, service, budget, message)
    VALUES (?, ?, 'new', ?, ?, ?, ?, ?, ?)
  `)
  const getStatement = db.prepare('SELECT * FROM leads WHERE id = ?')
  const statusStatement = db.prepare('UPDATE leads SET status = ? WHERE id = ?')
  const deleteStatement = db.prepare('DELETE FROM leads WHERE id = ?')
  const countStatement = db.prepare(
    'SELECT status, COUNT(*) AS total FROM leads GROUP BY status',
  )

  function get(id: string) {
    const row = getStatement.get(id) as LeadRow | undefined
    return row ? toRecord(row) : undefined
  }

  return {
    insert(lead, createdAt = new Date()) {
      insertStatement.run(
        lead.id,
        createdAt.toISOString(),
        lead.name,
        lead.email,
        lead.company,
        lead.service,
        lead.budget,
        lead.message,
      )
      return get(lead.id)!
    },

    list({ status, query, limit = 500 } = {}) {
      const where: string[] = []
      const params: string[] = []
      if (status) {
        where.push('status = ?')
        params.push(status)
      }
      const search = query?.trim().toLowerCase()
      if (search) {
        // Escape LIKE wildcards so a search for "50%" matches literally.
        const pattern = `%${search.replace(/[\\%_]/g, (match) => `\\${match}`)}%`
        where.push(
          `(lower(name) LIKE ? ESCAPE '\\' OR lower(email) LIKE ? ESCAPE '\\'
            OR lower(company) LIKE ? ESCAPE '\\' OR lower(message) LIKE ? ESCAPE '\\')`,
        )
        params.push(pattern, pattern, pattern, pattern)
      }
      const sql = `SELECT * FROM leads ${
        where.length ? `WHERE ${where.join(' AND ')}` : ''
      } ORDER BY created_at DESC, rowid DESC LIMIT ${Math.max(1, Math.floor(limit))}`
      return (db.prepare(sql).all(...params) as LeadRow[]).map(toRecord)
    },

    counts() {
      const counts: LeadCounts = { all: 0, new: 0, contacted: 0, archived: 0 }
      for (const row of countStatement.all() as {
        status: LeadStatus
        total: number
      }[]) {
        counts[row.status] = Number(row.total)
        counts.all += Number(row.total)
      }
      return counts
    },

    get,

    setStatus(id, status) {
      const result = statusStatement.run(status, id)
      return Number(result.changes) > 0 ? get(id) : undefined
    },

    remove(id) {
      return Number(deleteStatement.run(id).changes) > 0
    },

    close() {
      db.close()
    },
  }
}
