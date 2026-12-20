import { createId } from '@shared/ids';
import type { BrandColor, BrandFont, ColorRole, FontRole } from '@shared/schemas/brand-tokens';
import type {
  BrandFact,
  BrandFull,
  BrandPersona,
  BrandProfile,
  BrandServiceItem,
  ContentPillar,
} from '@shared/schemas/brand';
import type { Db } from '../../db/client';

const DEFAULT_BRAND_ID = 'default';

export class BrandRepository {
  constructor(private readonly db: Db) {}

  ensureSeeded(): BrandProfile {
    const existing = this.db
      .prepare('SELECT * FROM brand_profile WHERE id = ?')
      .get(DEFAULT_BRAND_ID) as Record<string, unknown> | undefined;

    if (!existing) {
      const now = Date.now();
      this.db
        .prepare(
          `INSERT INTO brand_profile (
            id, company_name, website, voice, writing_style, target_audience,
            cta_preferences, prohibited_claims, prohibited_visual_styles, updated_at
          ) VALUES (?, 'Biratech', '', '', '', '', '[]', '[]', '[]', ?)`,
        )
        .run(DEFAULT_BRAND_ID, now);
      return {
        id: DEFAULT_BRAND_ID,
        companyName: 'Biratech',
        website: '',
        voice: '',
        writingStyle: '',
        targetAudience: '',
        ctaPreferences: [],
        prohibitedClaims: [],
        prohibitedVisualStyles: [],
        updatedAt: now,
      };
    }

    return {
      id: String(existing['id']),
      companyName: String(existing['company_name']),
      website: String(existing['website'] ?? ''),
      voice: String(existing['voice'] ?? ''),
      writingStyle: String(existing['writing_style'] ?? ''),
      targetAudience: String(existing['target_audience'] ?? ''),
      ctaPreferences: JSON.parse(String(existing['cta_preferences'] ?? '[]')) as string[],
      prohibitedClaims: JSON.parse(String(existing['prohibited_claims'] ?? '[]')) as string[],
      prohibitedVisualStyles: JSON.parse(
        String(existing['prohibited_visual_styles'] ?? '[]'),
      ) as string[],
      updatedAt: Number(existing['updated_at']),
    };
  }

  getFull(): BrandFull {
    const profile = this.ensureSeeded();

    const services = (
      this.db
        .prepare('SELECT * FROM brand_services WHERE brand_id = ? ORDER BY sort ASC, name ASC')
        .all(DEFAULT_BRAND_ID) as Array<Record<string, unknown>>
    ).map((r) => ({
      id: String(r['id']),
      brandId: String(r['brand_id']),
      name: String(r['name']),
      description: String(r['description'] ?? ''),
      sort: Number(r['sort'] ?? 0),
    }));

    const personas = (
      this.db
        .prepare('SELECT * FROM brand_personas WHERE brand_id = ? ORDER BY name ASC')
        .all(DEFAULT_BRAND_ID) as Array<Record<string, unknown>>
    ).map((r) => ({
      id: String(r['id']),
      brandId: String(r['brand_id']),
      name: String(r['name']),
      description: String(r['description'] ?? ''),
      pains: JSON.parse(String(r['pains'] ?? '[]')) as string[],
      goals: JSON.parse(String(r['goals'] ?? '[]')) as string[],
    }));

    const pillars = (
      this.db
        .prepare('SELECT * FROM content_pillars WHERE brand_id = ? ORDER BY sort ASC, name ASC')
        .all(DEFAULT_BRAND_ID) as Array<Record<string, unknown>>
    ).map((r) => ({
      id: String(r['id']),
      brandId: String(r['brand_id']),
      name: String(r['name']),
      description: String(r['description'] ?? ''),
      shareTargetPct:
        r['share_target_pct'] === null || r['share_target_pct'] === undefined
          ? null
          : Number(r['share_target_pct']),
      sort: Number(r['sort'] ?? 0),
      archived: Boolean(r['archived']),
    }));

    const facts = (
      this.db
        .prepare('SELECT * FROM brand_facts WHERE brand_id = ? ORDER BY category ASC, id ASC')
        .all(DEFAULT_BRAND_ID) as Array<Record<string, unknown>>
    ).map((r) => ({
      id: String(r['id']),
      brandId: String(r['brand_id']),
      statement: String(r['statement']),
      sourceNote: String(r['source_note'] ?? ''),
      category: String(r['category'] ?? 'general'),
      approved: Boolean(r['approved']),
      approvedAt:
        r['approved_at'] === null || r['approved_at'] === undefined
          ? null
          : Number(r['approved_at']),
    }));

    return { profile, services, personas, pillars, facts };
  }

  updateProfile(input: Omit<BrandProfile, 'id' | 'updatedAt'>): BrandProfile {
    this.ensureSeeded();
    const now = Date.now();
    this.db
      .prepare(
        `UPDATE brand_profile SET
          company_name = ?, website = ?, voice = ?, writing_style = ?, target_audience = ?,
          cta_preferences = ?, prohibited_claims = ?, prohibited_visual_styles = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(
        input.companyName,
        input.website,
        input.voice,
        input.writingStyle,
        input.targetAudience,
        JSON.stringify(input.ctaPreferences),
        JSON.stringify(input.prohibitedClaims),
        JSON.stringify(input.prohibitedVisualStyles),
        now,
        DEFAULT_BRAND_ID,
      );
    return this.ensureSeeded();
  }

  upsertService(input: Omit<BrandServiceItem, 'brandId' | 'id'> & { id?: string | undefined }): BrandServiceItem {
    this.ensureSeeded();
    const id = input.id ?? createId();
    this.db
      .prepare(
        `INSERT INTO brand_services (id, brand_id, name, description, sort) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name = excluded.name, description = excluded.description, sort = excluded.sort`,
      )
      .run(id, DEFAULT_BRAND_ID, input.name, input.description, input.sort);
    return { id, brandId: DEFAULT_BRAND_ID, name: input.name, description: input.description, sort: input.sort };
  }

  deleteService(id: string): void {
    this.db.prepare('DELETE FROM brand_services WHERE id = ?').run(id);
  }

  upsertPersona(input: Omit<BrandPersona, 'brandId' | 'id'> & { id?: string | undefined }): BrandPersona {
    this.ensureSeeded();
    const id = input.id ?? createId();
    this.db
      .prepare(
        `INSERT INTO brand_personas (id, brand_id, name, description, pains, goals) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name = excluded.name, description = excluded.description, pains = excluded.pains, goals = excluded.goals`,
      )
      .run(
        id,
        DEFAULT_BRAND_ID,
        input.name,
        input.description,
        JSON.stringify(input.pains),
        JSON.stringify(input.goals),
      );
    return {
      id,
      brandId: DEFAULT_BRAND_ID,
      name: input.name,
      description: input.description,
      pains: input.pains,
      goals: input.goals,
    };
  }

  deletePersona(id: string): void {
    this.db.prepare('DELETE FROM brand_personas WHERE id = ?').run(id);
  }

  upsertPillar(input: Omit<ContentPillar, 'brandId' | 'id'> & { id?: string | undefined }): ContentPillar {
    this.ensureSeeded();
    const id = input.id ?? createId();
    this.db
      .prepare(
        `INSERT INTO content_pillars (id, brand_id, name, description, share_target_pct, sort, archived)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name, description = excluded.description,
           share_target_pct = excluded.share_target_pct, sort = excluded.sort, archived = excluded.archived`,
      )
      .run(
        id,
        DEFAULT_BRAND_ID,
        input.name,
        input.description,
        input.shareTargetPct,
        input.sort,
        input.archived ? 1 : 0,
      );
    return {
      id,
      brandId: DEFAULT_BRAND_ID,
      name: input.name,
      description: input.description,
      shareTargetPct: input.shareTargetPct,
      sort: input.sort,
      archived: input.archived,
    };
  }

  deletePillar(id: string): void {
    this.db.prepare('DELETE FROM content_pillars WHERE id = ?').run(id);
  }

  upsertFact(input: {
    id?: string | undefined;
    statement: string;
    sourceNote: string;
    category: string;
  }): BrandFact {
    this.ensureSeeded();
    const id = input.id ?? createId();
    this.db
      .prepare(
        `INSERT INTO brand_facts (id, brand_id, statement, source_note, category, approved, approved_at)
         VALUES (?, ?, ?, ?, ?, 0, NULL)
         ON CONFLICT(id) DO UPDATE SET
           statement = excluded.statement, source_note = excluded.source_note, category = excluded.category`,
      )
      .run(id, DEFAULT_BRAND_ID, input.statement, input.sourceNote, input.category);

    const row = this.db.prepare('SELECT * FROM brand_facts WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    return {
      id: String(row['id']),
      brandId: String(row['brand_id']),
      statement: String(row['statement']),
      sourceNote: String(row['source_note'] ?? ''),
      category: String(row['category'] ?? 'general'),
      approved: Boolean(row['approved']),
      approvedAt: row['approved_at'] === null ? null : Number(row['approved_at']),
    };
  }

  approveFact(id: string, approved: boolean): BrandFact {
    const approvedAt = approved ? Date.now() : null;
    this.db
      .prepare('UPDATE brand_facts SET approved = ?, approved_at = ? WHERE id = ?')
      .run(approved ? 1 : 0, approvedAt, id);

    const row = this.db.prepare('SELECT * FROM brand_facts WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) {
      throw new Error(`Fact "${id}" not found`);
    }
    return {
      id: String(row['id']),
      brandId: String(row['brand_id']),
      statement: String(row['statement']),
      sourceNote: String(row['source_note'] ?? ''),
      category: String(row['category'] ?? 'general'),
      approved: Boolean(row['approved']),
      approvedAt: row['approved_at'] === null ? null : Number(row['approved_at']),
    };
  }

  deleteFact(id: string): void {
    this.db.prepare('DELETE FROM brand_facts WHERE id = ?').run(id);
  }

  listColors(): BrandColor[] {
    this.ensureSeeded();
    return (
      this.db
        .prepare('SELECT * FROM brand_colors WHERE brand_id = ? ORDER BY sort ASC, name ASC')
        .all(DEFAULT_BRAND_ID) as Array<Record<string, unknown>>
    ).map((r) => ({
      id: String(r['id']),
      brandId: String(r['brand_id']),
      name: String(r['name']),
      hex: String(r['hex']),
      role: String(r['role']) as ColorRole,
      sort: Number(r['sort'] ?? 0),
    }));
  }

  upsertColor(input: {
    id?: string | undefined;
    name: string;
    hex: string;
    role: ColorRole;
    sort: number;
  }): BrandColor {
    this.ensureSeeded();
    const id = input.id ?? createId();
    this.db
      .prepare(
        `INSERT INTO brand_colors (id, brand_id, name, hex, role, sort) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET name = excluded.name, hex = excluded.hex, role = excluded.role, sort = excluded.sort`,
      )
      .run(id, DEFAULT_BRAND_ID, input.name, input.hex, input.role, input.sort);
    return { id, brandId: DEFAULT_BRAND_ID, name: input.name, hex: input.hex, role: input.role, sort: input.sort };
  }

  deleteColor(id: string): void {
    this.db.prepare('DELETE FROM brand_colors WHERE id = ?').run(id);
  }

  listFonts(): BrandFont[] {
    this.ensureSeeded();
    return (
      this.db
        .prepare('SELECT * FROM brand_fonts WHERE brand_id = ? ORDER BY role ASC')
        .all(DEFAULT_BRAND_ID) as Array<Record<string, unknown>>
    ).map((r) => ({
      id: String(r['id']),
      brandId: String(r['brand_id']),
      role: String(r['role']) as FontRole,
      family: String(r['family']),
      assetId: r['asset_id'] === null || r['asset_id'] === undefined ? null : String(r['asset_id']),
    }));
  }

  upsertFont(input: {
    id?: string | undefined;
    role: FontRole;
    family: string;
    assetId: string | null;
  }): BrandFont {
    this.ensureSeeded();
    const id = input.id ?? createId();
    this.db
      .prepare(
        `INSERT INTO brand_fonts (id, brand_id, role, family, asset_id) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET role = excluded.role, family = excluded.family, asset_id = excluded.asset_id`,
      )
      .run(id, DEFAULT_BRAND_ID, input.role, input.family, input.assetId);
    return { id, brandId: DEFAULT_BRAND_ID, role: input.role, family: input.family, assetId: input.assetId };
  }

  deleteFont(id: string): void {
    this.db.prepare('DELETE FROM brand_fonts WHERE id = ?').run(id);
  }

  getLogo(): { assetId: string; path: string } | undefined {
    const row = this.db
      .prepare(
        `SELECT a.id, a.stored_path FROM brand_profile bp
         JOIN assets a ON a.id = bp.logo_asset_id
         WHERE bp.id = ?`,
      )
      .get(DEFAULT_BRAND_ID) as { id: string; stored_path: string } | undefined;
    if (!row) return undefined;
    return { assetId: row.id, path: row.stored_path };
  }
}
