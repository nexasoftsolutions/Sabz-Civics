import { createSlice } from '@reduxjs/toolkit';

export const ROUTE_ID_STORAGE_KEY = 'sabz_route_id';

const getInitialRouteId = () => {
  const savedId = sessionStorage.getItem(ROUTE_ID_STORAGE_KEY);
  if (savedId) return savedId;

  const id = crypto.randomUUID();
  sessionStorage.setItem(ROUTE_ID_STORAGE_KEY, id);
  return id;
};

const routeIdSlice = createSlice({
  name: 'routeId',
  initialState: { id: getInitialRouteId() },
  reducers: {
    setRouteId: (state, action) => {
      state.id = action.payload;
    },
  },
});

export const { setRouteId } = routeIdSlice.actions;
export default routeIdSlice.reducer;
