import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'techstore_cart';
const PROMO_CODE = 'POLY2027';

// Défi 1 : on recharge le panier sauvegardé (ou un tableau vide)
const savedItems = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const calculer = (items) => ({
  totalCount: items.reduce((sum, item) => sum + item.quantity, 0),
  totalPrice: items.reduce((sum, item) => sum + item.price * item.quantity, 0)
});

const initialState = {
  items: savedItems,
  ...calculer(savedItems),
  discountPercent: 0, // Défi 2
  promoMessage: ''
};

// Recalcule les totaux ET sauvegarde (Défi 1)
const recalculateTotals = (state) => {
  const { totalCount, totalPrice } = calculer(state.items);
  state.totalCount = totalCount;
  state.totalPrice = totalPrice;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // action.payload = le produit complet
    addItem: (state, action) => {
      const existing = state.items.find((item) => item.id === action.payload.id);
      if (existing) {
        existing.quantity += 1; // « mutation » autorisée : Immer produit une copie immuable
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
      recalculateTotals(state);
    },
    // action.payload = l'id du produit
    removeItem: (state, action) => {
      const existing = state.items.find((item) => item.id === action.payload);
      if (existing) {
        if (existing.quantity > 1) {
          existing.quantity -= 1;
        } else {
          state.items = state.items.filter((item) => item.id !== action.payload);
        }
      }
      recalculateTotals(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.discountPercent = 0;
      state.promoMessage = '';
      recalculateTotals(state);
    },
    // Défi 2 : action.payload = le code saisi
    applyPromoCode: (state, action) => {
      if (action.payload.trim().toUpperCase() === PROMO_CODE) {
        state.discountPercent = 20;
        state.promoMessage = 'Code POLY2027 appliqué : -20 %';
      } else {
        state.discountPercent = 0;
        state.promoMessage = 'Code promo invalide';
      }
    }
  }
});

export const { addItem, removeItem, clearCart, applyPromoCode } = cartSlice.actions;
export default cartSlice.reducer;
