import { atom } from "recoil";
import { getCookie, deleteCookie } from "cookies-next";
import jwt_decode from "jwt-decode";

const userEnabledEffect =
  (key) =>
  ({ setSelf, onSet }) => {
    if (typeof window !== "undefined") {
      const savedValue = getCookie("accessToken");
      if (savedValue) {
        try {
          const decodedToken = jwt_decode(savedValue);
          console.log(decodedToken);
          if (decodedToken.exp * 1000 > Date.now()) {
            setSelf(decodedToken.is_enable);
          }
        } catch (error) {
          console.error("Error decoding token:", error);
        }
      }
    }
  };

export const userEnabled = atom({
  key: "userEnabled",
  default: false,
  effects_UNSTABLE: [userEnabledEffect("userEnabled")],
});
