import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Product } from '../../domain/product';
import type { AppDependencies, RootState } from '../store';
import {
  PRODUCTS_ACTION_TYPES,
  PRODUCTS_ERROR_MESSAGES,
  PRODUCTS_SLICE_NAME,
  PRODUCTS_STATUS,
  type ProductsStatus,
} from './productsConstants';

interface ProductsState {
  readonly items: readonly Product[];
  readonly status: ProductsStatus;
  readonly error: string | null;
}

const initialState: ProductsState = {
  items: [],
  status: PRODUCTS_STATUS.idle,
  error: null,
};

export const loadProducts = createAsyncThunk<
  readonly Product[],
  void,
  { state: RootState; extra: AppDependencies }
>(PRODUCTS_ACTION_TYPES.load, (_arg, { extra, signal }) => extra.productRepository.getAll(signal), {
  condition: (_arg, { getState }) => {
    const { status } = getState().products;
    return status === PRODUCTS_STATUS.idle || status === PRODUCTS_STATUS.error;
  },
});

const productsSlice = createSlice({
  name: PRODUCTS_SLICE_NAME,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => {
        state.status = PRODUCTS_STATUS.loading;
        state.error = null;
      })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.status = PRODUCTS_STATUS.ready;
        state.items = [...action.payload];
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.status = PRODUCTS_STATUS.error;
        state.error = action.error.message ?? PRODUCTS_ERROR_MESSAGES.loadFailed;
      });
  },
});

export const productsReducer = productsSlice.reducer;
