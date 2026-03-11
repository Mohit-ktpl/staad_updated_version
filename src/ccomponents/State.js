import { proxy } from "valtio";

export const modes = ["translate", "rotate"];

export const state = proxy({
  current: null,
  mode: 0,
});
