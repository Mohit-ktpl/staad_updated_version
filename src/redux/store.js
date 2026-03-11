import { configureStore } from "@reduxjs/toolkit";
import { structureTransFormReducer } from "../slices/structureTransFormSlice";

export const store = configureStore({
  reducer: {
    structure: structureTransFormReducer,
  },
});
