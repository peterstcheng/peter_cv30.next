import { atom } from "recoil";

// 創建 Atom 來儲存可用點數
export const amountState = atom({
  key: "amountState", // 唯一的鍵，這個鍵必須是唯一的
  default: null, // 初始值
});
