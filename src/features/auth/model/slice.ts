import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../../shared/domain/types";

export const authSlice = createSlice({
  name: "auth",
  initialState: { user: null as User | null },
  reducers: {
    setUser: (s, a: PayloadAction<User | null>) => {
      s.user = a.payload;
    },
  },
});

export const { setUser } = authSlice.actions;
