import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';
import uiReducer from './uiSlice';

// Le Store unique rassemble tous les slices : state.cart et state.ui
export const store = configureStore({
  reducer: {
    cart: cartReducer,
    ui: uiReducer
  }
});
