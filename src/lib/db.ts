import { createClient, type Client } from '@libsql/client'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const DEFAULT_DB_DIR = path.join(process.cwd(), 'data')
const DEFAULT_DB_FILE = path.join(DEFAULT_DB_DIR, 'beyon.db')
const DB_PATH = process.env.BEYOND_DB_PATH ?? `file:${DEFAULT_DB_FILE}`

let client: Client | null = null

export function getDb(): Client {
  if (!client) {
    if (!process.env.BEYOND_DB_PATH) {
      mkdirSync(DEFAULT_DB_DIR, { recursive: true })
    }
    client = createClient({ url: DB_PATH })
  }
  return client
}

type Migration = {
  version: number
  name: string
  sql: string
}

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    sql: `
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft',
        category TEXT NOT NULL DEFAULT 'General Knowledge',
        tags TEXT NOT NULL DEFAULT '[]',
        favorites INTEGER NOT NULL DEFAULT 0,
        template_id TEXT,
        template_name TEXT,
        author TEXT NOT NULL DEFAULT '',
        institution TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        published_at INTEGER,
        published_by TEXT,
        content_json TEXT,
        meta_json TEXT NOT NULL DEFAULT '{}',
        created_by TEXT NOT NULL DEFAULT 'local',
        updated_by TEXT NOT NULL DEFAULT 'local'
      );
      CREATE INDEX IF NOT EXISTS idx_documents_updated ON documents (updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_documents_status ON documents (status);

      CREATE TABLE IF NOT EXISTS document_versions (
        id TEXT PRIMARY KEY,
        doc_id TEXT NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
        version INTEGER NOT NULL,
        saved_at INTEGER NOT NULL,
        label TEXT NOT NULL DEFAULT '',
        content_json TEXT NOT NULL,
        author TEXT NOT NULL DEFAULT 'local',
        UNIQUE (doc_id, version)
      );
      CREATE INDEX IF NOT EXISTS idx_versions_doc ON document_versions (doc_id, version DESC);

      CREATE TABLE IF NOT EXISTS templates (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'Academic Papers',
        doc_type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft',
        is_default INTEGER NOT NULL DEFAULT 0,
        builtin INTEGER NOT NULL DEFAULT 0,
        config_json TEXT NOT NULL DEFAULT '{}',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        used_count INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS references (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        authors_json TEXT NOT NULL DEFAULT '[]',
        year INTEGER NOT NULL DEFAULT 0,
        publisher TEXT,
        volume TEXT,
        issue TEXT,
        pages TEXT,
        doi TEXT,
        isbn TEXT,
        url TEXT,
        edition TEXT,
        verified INTEGER NOT NULL DEFAULT 0,
        citation_key TEXT NOT NULL DEFAULT '',
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS citations (
        id TEXT PRIMARY KEY,
        reference_id TEXT NOT NULL REFERENCES references (id) ON DELETE CASCADE,
        doc_id TEXT,
        quote TEXT,
        page INTEGER,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS questionsets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        doc_type TEXT NOT NULL,
        questions_json TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS questions (
        id TEXT PRIMARY KEY,
        set_id TEXT NOT NULL REFERENCES questionsets (id) ON DELETE CASCADE,
        text TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'short',
        marks INTEGER NOT NULL DEFAULT 1,
        difficulty TEXT NOT NULL DEFAULT 'medium',
        explanation TEXT,
        created_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_questions_set ON questions (set_id);

      CREATE TABLE IF NOT EXISTS assets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'image',
        mime TEXT NOT NULL DEFAULT 'image/png',
        size INTEGER NOT NULL DEFAULT 0,
        path TEXT NOT NULL DEFAULT '',
        data_url TEXT,
        width INTEGER,
        height INTEGER,
        used_by_json TEXT NOT NULL DEFAULT '[]',
        created_at INTEGER NOT NULL,
        tags_json TEXT NOT NULL DEFAULT '[]'
      );

      CREATE TABLE IF NOT EXISTS exports (
        id TEXT PRIMARY KEY,
        doc_id TEXT,
        doc_title TEXT NOT NULL,
        format TEXT NOT NULL,
        file_name TEXT NOT NULL,
        size INTEGER,
        status TEXT NOT NULL DEFAULT 'completed',
        published INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS publications (
        id TEXT PRIMARY KEY,
        doc_id TEXT NOT NULL,
        title TEXT NOT NULL,
        venue TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'draft',
        doi TEXT,
        published_at INTEGER,
        version TEXT NOT NULL DEFAULT '1.0',
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS app_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        default_template_id TEXT,
        autosave_interval_ms INTEGER NOT NULL DEFAULT 3000,
        confirm_before_delete INTEGER NOT NULL DEFAULT 1,
        auto_increment_citations INTEGER NOT NULL DEFAULT 1,
        default_citation_style TEXT NOT NULL DEFAULT 'apa',
        default_doc_language TEXT NOT NULL DEFAULT 'en'
      );
      INSERT OR IGNORE INTO app_settings (id, default_template_id, autosave_interval_ms, confirm_before_delete, auto_increment_citations, default_citation_style, default_doc_language) VALUES (1, NULL, 3000, 1, 1, 'apa', 'en');
    `,
  },
  {
    version: 2,
    name: 'documents_soft_delete',
    sql: `
      ALTER TABLE documents ADD COLUMN deleted_at INTEGER;
      CREATE INDEX IF NOT EXISTS idx_documents_deleted ON documents (deleted_at);
    `,
  },
  {
    version: 3,
    name: 'document_filter_indexes',
    sql: `
      CREATE INDEX IF NOT EXISTS idx_documents_type ON documents (type);
      CREATE INDEX IF NOT EXISTS idx_documents_category ON documents (category);
      CREATE INDEX IF NOT EXISTS idx_documents_favorites ON documents (favorites);
      CREATE INDEX IF NOT EXISTS idx_documents_template_id ON documents (template_id);
    `,
  },
]

let initPromise: Promise<void> | null = null
let initError: string | null = null

export function getDbStatus() {
  return { ready: initPromise !== null && initError === null, error: initError, path: DB_PATH }
}

export async function initDb(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const db = getDb()
      await db.execute(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          version INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          applied_at INTEGER NOT NULL
        )
      `)

      const applied = await db.execute('SELECT version FROM schema_migrations ORDER BY version ASC')
      const appliedVersions = new Set(applied.rows.map((r) => Number(r.version)))

      for (const migration of MIGRATIONS) {
        if (appliedVersions.has(migration.version)) continue
        await db.executeMultiple(migration.sql)
        await db.execute({
          sql: 'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
          args: [migration.version, migration.name, Date.now()],
        })
        console.log(`[beyon] applied migration ${migration.version}: ${migration.name}`)
      }

      await seedDefaultData(db)
      initError = null
      console.log('[beyon] SQLite database ready at', DB_PATH)
    })().catch((e: Error) => {
      initPromise = null
      initError = e?.message ?? 'Unknown database initialization error'
      console.error('[beyon] database init failed:', initError)
      throw e
    })
  }
  return initPromise
}

async function seedDefaultData(db: Client) {
  const existingTemplates = await db.execute('SELECT COUNT(*) as count FROM templates')
  const templateCount = Number(existingTemplates.rows[0]?.count ?? 0)
  if (templateCount === 0) {

  const now = Date.now()
  const templates = [
    {
      id: 'tpl-research-paper',
      name: 'Research Paper',
      description: 'Structured academic paper with abstract, methods, results, and references.',
      category: 'Academic Papers',
      docType: 'research-paper',
      isDefault: 1,
    },
    {
      id: 'tpl-lesson-notes',
      name: 'Lesson Notes',
      description: 'Clean lesson notes format for classroom teaching and handouts.',
      category: 'Education',
      docType: 'lesson-notes',
      isDefault: 0,
    },
    {
      id: 'tpl-worksheet',
      name: 'Worksheet',
      description: 'Practice worksheet with instructions and answer spaces.',
      category: 'Education',
      docType: 'worksheet',
      isDefault: 0,
    },
    {
      id: 'tpl-question-paper',
      name: 'Question Paper',
      description: 'Exam-ready question paper structure with sections and marks.',
      category: 'Education',
      docType: 'question-paper',
      isDefault: 0,
    },
    {
      id: 'tpl-textbook-chapter',
      name: 'Textbook Chapter',
      description: 'Textbook chapter layout with objectives, content, and summary.',
      category: 'Education',
      docType: 'textbook',
      isDefault: 0,
    },
  ]

  for (const t of templates) {
    await db.execute({
      sql: `INSERT OR IGNORE INTO templates (id, name, description, category, doc_type, status, is_default, builtin, config_json, created_at, updated_at, used_count)
            VALUES (?, ?, ?, ?, ?, 'published', ?, 1, ?, ?, ?, 0)`,
      args: [
        t.id,
        t.name,
        t.description,
        t.category,
        t.docType,
        t.isDefault,
        JSON.stringify({ builtin: true, version: 1 }),
        now,
        now,
      ],
    })
  }
  }

  const existingDocs = await db.execute('SELECT COUNT(*) as count FROM documents')
  const docCount = Number(existingDocs.rows[0]?.count ?? 0)
  if (docCount === 0) {
    const now = Date.now()
    const sampleContent = {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Welcome to Beyon.ed' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'This is a sample document to help you get started. You can edit it, duplicate it, or create your own documents from templates.' }] },
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'What you can create' }] },
        { type: 'bulletList', content: [
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Lesson notes and worksheets' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Question papers and marking schemes' }] }] },
          { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Research papers and academic reports' }] }] },
        ] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Tip: Use the dashboard Quick Create section to start a new document.' }] },
      ],
    }

    await db.execute({
      sql: `INSERT OR IGNORE INTO documents (id, title, type, status, category, tags, favorites, template_id, template_name, author, institution, created_at, updated_at, content_json, meta_json, created_by, updated_by)
            VALUES (?, ?, ?, 'draft', ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, 'system', 'system')`,
      args: [
        'doc-welcome-sample',
        'Welcome to Beyon.ed',
        'lesson-notes',
        'Education',
        JSON.stringify(['sample', 'getting-started']),
        'tpl-lesson-notes',
        'Lesson Notes',
        'Beyon.ed',
        'BEYOND',
        now,
        now,
        JSON.stringify(sampleContent),
        JSON.stringify({ seeded: true }),
      ],
    })
  }
}

export { getDb as db }
