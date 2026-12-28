import { createSelector } from '@reduxjs/toolkit';
import type { CartItem } from '../../domain/cart';
import type { Product } from '../../domain/product';
import type { RootState } from '../store';
import { selectProducts } from '../product-store/productsSelectors';

export interface CartLine {
  readonly item: CartItem;
  readonly product: Product | null;
  readonly lineTotalCents: number;
}

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectItemQuantity = (state: RootState, id: number): number =>
  state.cart.items.find((item) => item.id === id)?.quantity ?? 0;

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((count, item) => count + item.quantity, 0),
);

export const selectCartLines = createSelector(
  [selectCartItems, selectProducts],
  (items, products) => {
    const productsById = new Map(products.map((product) => [product.id, product]));

    return items.map((item) => {
      const product = productsById.get(item.id) ?? null;

      return {
        item,
        product,
        lineTotalCents: product === null ? 0 : product.priceCents * item.quantity,
      };
    });
  },
);

export const selectCartTotalCents = createSelector([selectCartLines], (lines) =>
  lines.reduce((total, line) => total + line.lineTotalCents, 0),
);
