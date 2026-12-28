import type { Url } from '../shared/types/url';

export interface Product {
  readonly id: number;
  readonly title: string;
  readonly priceCents: number;
  readonly category: string;
  readonly imageUrl: Url | null;
}
