import type { Product } from '../../domain/product';

export interface ProductRepository {
  getAll(signal?: AbortSignal): Promise<readonly Product[]>;
}
