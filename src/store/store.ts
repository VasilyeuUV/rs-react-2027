import { combineReducers, configureStore } from '@reduxjs/toolkit';
import type { ProductRepository } from '../data/repository/productRepository';
import { productsReducer } from './product-store/productsSlice';
import { PRODUCTS_SLICE_NAME } from './product-store/productsConstants';
import { cartReducer } from './cart-store/cartSlice';
import { CART_SLICE_NAME } from './cart-store/cartConstants';

export interface AppDependencies {
  readonly productRepository: ProductRepository;
}

const rootReducer = combineReducers({
  [PRODUCTS_SLICE_NAME]: productsReducer,
  [CART_SLICE_NAME]: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(dependencies: AppDependencies, preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: dependencies,
        },
      }),
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
