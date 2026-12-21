import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const initialState: { ids: string[] } = { ids: [] };

const savedProducts = createSlice({
  name: "savedProducts",
  initialState,
  reducers: {
    toggleSavedProduct(state, action: PayloadAction<string>) {
      const index = state.ids.indexOf(action.payload);
      if (index === -1) {
        state.ids.push(action.payload);
      } else {
        state.ids.splice(index, 1);
      }
    },
  },
});

export const { toggleSavedProduct } = savedProducts.actions;
export const savedProductsReducer = savedProducts.reducer;
