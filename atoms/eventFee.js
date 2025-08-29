import { atom, selector } from "recoil";

// 定義一個狀態
export const eventPoint = atom({
  key: "eventPoint",
  default: null,
});

// 定義一個狀態
export const eventGame = atom({
  key: "eventGame",
  default: null,
});

// 定義一個狀態
export const eventEnabled = atom({
  key: "eventEnabled",
  default: false,
});
