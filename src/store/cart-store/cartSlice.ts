import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem } from '../../domain/cart';
import {
  CART_MIN_QUANTITY,
  CART_QUANTITY_STEP,
  CART_REDUCER_NAMES,
  CART_SLICE_NAME,
} from './cartConstants';

export interface CartState {
  readonly items: readonly CartItem[];
}

const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: CART_SLICE_NAME,
  initialState,
  reducers: {
    [CART_REDUCER_NAMES.addItem]: (state, action: PayloadAction<number>) => {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        existing.quantity += CART_QUANTITY_STEP;
      } else {
        state.items.push({ id: action.payload, quantity: CART_MIN_QUANTITY });
      }
    },
    [CART_REDUCER_NAMES.incrementItem]: (state, action: PayloadAction<number>) => {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        existing.quantity += CART_QUANTITY_STEP;
      }
    },
    [CART_REDUCER_NAMES.decrementItem]: (state, action: PayloadAction<number>) => {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing && existing.quantity > CART_MIN_QUANTITY) {
        existing.quantity -= CART_QUANTITY_STEP;
      }
    },
    [CART_REDUCER_NAMES.removeItem]: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    [CART_REDUCER_NAMES.clearCart]: (state) => {
      state.items = [];
    },
  },
});

export const { addItem, incrementItem, decrementItem, removeItem, clearCart } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;
