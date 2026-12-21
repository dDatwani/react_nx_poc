import { configureStore } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import { useState, type ReactNode } from "react";
import { savedProductsReducer } from "./saved-products";

export function createStore() {
  return configureStore({ reducer: { savedProducts: savedProductsReducer } });
}

type Store = ReturnType<typeof createStore>;
type RootState = ReturnType<Store["getState"]>;

export const useAppDispatch = useDispatch.withTypes<Store["dispatch"]>();
export const useAppSelector = useSelector.withTypes<RootState>();

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createStore);
  return <Provider store={store}>{children}</Provider>;
}
