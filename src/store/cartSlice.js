import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    changeCartItem: (state, action) => {
      const { tree, delta } = action.payload;
      const existingIndex = state.items.findIndex((item) => item.id === tree.id);

      if (existingIndex === -1) {
        if (delta > 0) {
          state.items.push({
            id: tree.id,
            name: tree.name,
            description: tree.description || '',
            price: Number(tree.price) || 0,
            image_url: tree.image_url || '',
            qty: delta,
          });
        }
        return;
      }

      const existing = state.items[existingIndex];
      const qty = Math.max(0, existing.qty + delta);
      if (qty === 0) {
        state.items.splice(existingIndex, 1);
        return;
      }

      existing.qty = qty;
      existing.name = tree.name;
      existing.description = tree.description || '';
      existing.price = Number(tree.price) || 0;
      existing.image_url = tree.image_url || '';
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { changeCartItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;