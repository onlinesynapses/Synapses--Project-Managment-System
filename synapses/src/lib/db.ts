import type { BuildResult, Dependency, Project, SyncEvent, Tag } from '@/types';
import Database from '@tauri-apps/plugin-sql';

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (!db) {
    db = await Database.load('sqlite:synapses.db');
  }
  return db;
}

export const projectDb = {
  async getAll(): Promise<Project[]> {
    const db = await getDb();
    const results = await db.select<Project[]>('SELECT * FROM projects ORDER BY updated_at DESC');
    return results.map(row => ({
      ...row,
      remotes: JSON.parse(row.remotes as unknown as string),
      container: JSON.parse(row.container as unknown as string),
      tags: JSON.parse(row.tags as unknown as string),
      dependencies: JSON.parse(row.dependencies as unknown as string),
      tech_stack: JSON.parse(row.tech_stack as unknown as string),
      context: JSON.parse(row.context as unknown as string),
    }));
  },

  async getById(id: string): Promise<Project | null> {
    const db = await getDb();
    const results = await db.select<Project[]>('SELECT * FROM projects WHERE id = ?', [id]);
    if (results.length === 0) return null;
    const row = results[0];
    return {
      ...row,
      remotes: JSON.parse(row.remotes as unknown as string),
      container: JSON.parse(row.container as unknown as string),
      tags: JSON.parse(row.tags as unknown as string),
      dependencies: JSON.parse(row.dependencies as unknown as string),
      tech_stack: JSON.parse(row.tech_stack as unknown as string),
      context: JSON.parse(row.context as unknown as string),
    };
  },

  async create(project: Omit<Project, 'created_at' | 'updated_at'>): Promise<void> {
    const db = await getDb();
    const now = new Date().toISOString();
    await db.execute(
      `INSERT INTO projects (id, name, description, local_path, remotes, container, tags, dependencies, tech_stack, context, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        project.id,
        project.name,
        project.description,
        project.local_path,
        JSON.stringify(project.remotes),
        JSON.stringify(project.container),
        JSON.stringify(project.tags),
        JSON.stringify(project.dependencies),
        JSON.stringify(project.tech_stack),
        JSON.stringify(project.context),
        project.status,
        now,
        now,
      ]
    );
  },

  async update(id: string, updates: Partial<Project>): Promise<void> {
    const db = await getDb();
    const sets: string[] = [];
    const values: unknown[] = [];

    if (updates.name !== undefined) { sets.push('name = ?'); values.push(updates.name); }
    if (updates.description !== undefined) { sets.push('description = ?'); values.push(updates.description); }
    if (updates.remotes !== undefined) { sets.push('remotes = ?'); values.push(JSON.stringify(updates.remotes)); }
    if (updates.container !== undefined) { sets.push('container = ?'); values.push(JSON.stringify(updates.container)); }
    if (updates.tags !== undefined) { sets.push('tags = ?'); values.push(JSON.stringify(updates.tags)); }
    if (updates.dependencies !== undefined) { sets.push('dependencies = ?'); values.push(JSON.stringify(updates.dependencies)); }
    if (updates.tech_stack !== undefined) { sets.push('tech_stack = ?'); values.push(JSON.stringify(updates.tech_stack)); }
    if (updates.context !== undefined) { sets.push('context = ?'); values.push(JSON.stringify(updates.context)); }
    if (updates.status !== undefined) { sets.push('status = ?'); values.push(updates.status); }

    sets.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);

    await db.execute(`UPDATE projects SET ${sets.join(', ')} WHERE id = ?`, values);
  },

  async delete(id: string): Promise<void> {
    const db = await getDb();
    await db.execute('DELETE FROM projects WHERE id = ?', [id]);
  },
};

export const buildDb = {
  async getByProject(projectId: string, limit: number = 10): Promise<BuildResult[]> {
    const db = await getDb();
    return await db.select<BuildResult[]>(
      'SELECT * FROM build_results WHERE project_id = ? ORDER BY timestamp DESC LIMIT ?',
      [projectId, limit]
    );
  },

  async create(result: Omit<BuildResult, 'timestamp'>): Promise<void> {
    const db = await getDb();
    await db.execute(
      `INSERT INTO build_results (id, project_id, type, status, output, exit_code, duration_ms, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [result.id, result.project_id, result.type, result.status, result.output, result.exit_code, result.duration_ms, new Date().toISOString()]
    );
  },
};

export const syncDb = {
  async getByProject(projectId: string, limit: number = 10): Promise<SyncEvent[]> {
    const db = await getDb();
    return await db.select<SyncEvent[]>(
      'SELECT * FROM sync_events WHERE project_id = ? ORDER BY timestamp DESC LIMIT ?',
      [projectId, limit]
    );
  },

  async create(event: Omit<SyncEvent, 'timestamp'>): Promise<void> {
    const db = await getDb();
    await db.execute(
      `INSERT INTO sync_events (id, project_id, action, status, message, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [event.id, event.project_id, event.action, event.status, event.message, new Date().toISOString()]
    );
  },

  async getAll(limit: number = 50): Promise<SyncEvent[]> {
    const db = await getDb();
    return await db.select<SyncEvent[]>(
      'SELECT * FROM sync_events ORDER BY timestamp DESC LIMIT ?',
      [limit]
    );
  },
};

export const tagDb = {
  async getAll(): Promise<Tag[]> {
    const db = await getDb();
    return await db.select<Tag[]>('SELECT * FROM tags ORDER BY name');
  },

  async create(tag: Omit<Tag, 'created_at'>): Promise<void> {
    const db = await getDb();
    await db.execute(
      'INSERT INTO tags (id, name, color, created_at) VALUES (?, ?, ?, ?)',
      [tag.id, tag.name, tag.color, new Date().toISOString()]
    );
  },

  async delete(id: string): Promise<void> {
    const db = await getDb();
    await db.execute('DELETE FROM tags WHERE id = ?', [id]);
  },
};

export const dependencyDb = {
  async getByProject(projectId: string): Promise<Dependency[]> {
    const db = await getDb();
    return await db.select<Dependency[]>(
      'SELECT * FROM dependencies WHERE from_project_id = ? OR to_project_id = ?',
      [projectId, projectId]
    );
  },

  async getAll(): Promise<Dependency[]> {
    const db = await getDb();
    return await db.select<Dependency[]>('SELECT * FROM dependencies');
  },

  async create(dep: Dependency): Promise<void> {
    const db = await getDb();
    await db.execute(
      'INSERT INTO dependencies (from_project_id, to_project_id, type, label) VALUES (?, ?, ?, ?)',
      [dep.from_project_id, dep.to_project_id, dep.type, dep.label || '']
    );
  },
};
