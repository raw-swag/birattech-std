import type { FontRole } from '@shared/schemas/brand-tokens';
import type { Db } from '../../db/client';
import { saveFontAsset } from '../fonts/validate';
import { buildBrandContext } from './context';
import { saveLogoAsset } from './logo';
import { BrandRepository } from './repository';
import { buildBrandTokens } from './tokens';

export class BrandService {
  readonly repo: BrandRepository;

  constructor(
    private readonly db: Db,
    private readonly workspaceDir = '',
  ) {
    this.repo = new BrandRepository(db);
  }

  getFull() {
    return this.repo.getFull();
  }

  buildContext(maxChars = 4000) {
    const full = this.repo.getFull();
    return buildBrandContext(full, { maxChars });
  }

  getTokens() {
    const colors = this.repo.listColors();
    const fonts = this.repo.listFonts();
    const logo = this.repo.getLogo();
    return {
      tokens: buildBrandTokens(colors, fonts, logo),
      colors,
      fonts,
    };
  }

  importLogo(fileName: string, base64Data: string) {
    const buffer = Buffer.from(base64Data, 'base64');
    return saveLogoAsset(this.db, this.workspaceDir, fileName, buffer);
  }

  importFont(
    role: FontRole,
    family: string,
    fileName: string,
    base64Data: string,
    licenseNote: string,
  ) {
    const buffer = Buffer.from(base64Data, 'base64');
    const { assetId } = saveFontAsset(this.db, this.workspaceDir, fileName, buffer, licenseNote);
    return this.repo.upsertFont({ role, family, assetId });
  }
}
