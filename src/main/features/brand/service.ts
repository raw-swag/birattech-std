import type { Db } from '../../db/client';
import { buildBrandContext } from './context';
import { BrandRepository } from './repository';

export class BrandService {
  readonly repo: BrandRepository;

  constructor(db: Db) {
    this.repo = new BrandRepository(db);
  }

  getFull() {
    return this.repo.getFull();
  }

  buildContext(maxChars = 4000) {
    const full = this.repo.getFull();
    return buildBrandContext(full, { maxChars });
  }
}
