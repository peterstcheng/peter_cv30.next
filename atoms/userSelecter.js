import { atom, selector } from "recoil";

// 定義一個狀態
export const userSelecterState = atom({
  key: "userSelecterState",
  default: 1,
});
