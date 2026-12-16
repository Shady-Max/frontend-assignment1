import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "../../shared/api/baseApi";
import { authSlice } from "../../features/auth/model/slice";

export const store = configureStore({
  reducer: { auth: authSlice.reducer, [baseApi.reducerPath]: baseApi.reducer },
  middleware: (g) => g().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
