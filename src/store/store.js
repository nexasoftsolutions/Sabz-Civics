import { configureStore } from '@reduxjs/toolkit';
import routeIdReducer from './routeIdSlice';
import cartReducer from './cartSlice';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    routeId: routeIdReducer,
  },
});
