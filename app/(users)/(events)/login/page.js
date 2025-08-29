"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { Input } from "@chakra-ui/react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";

import { useRecoilState } from "recoil";
import { amountState } from "@/atoms/amount.js";
import { userEnabled } from "@/atoms/userEnabled";
import { postNodeApi as postAuthApi } from "@/lib/accountApi";

import { getCookie } from "cookies-next";

export default function Home() {
  const router = useRouter();
  const emailInputRef = useRef("");
  const passwordInputRef = useRef("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [amount, setAmount] = useRecoilState(amountState);
  const [isUserEnabled, setIsUserEnabled] = useRecoilState(userEnabled);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  // 跳轉 註冊頁
  const handleGoToSignUp = () => {
    router.push("/signup");
  };

  const handleSubmit = async (event) => {
    console.log("mail", email);
    console.log("password", password);

    try {
      // 透過帳號管理系統登入
      const res = await postAuthApi("/api/signin", {
        type: "organizer",
        account: email,
        password: password,
      });

      // 帳號是否開通
      const is_enable = res.data.is_enable;
      setIsUserEnabled(is_enable);
      // 餘額
      setAmount(res.data.balance);
      // 跳頁
      if (is_enable) {
        router.push("/dashboard");
      } else {
        router.push("/deposit");
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <div className="flex w-full h-full bg-primary_content_bg_100 items-center justify-center">
        <div className="flex w-[50%] justify-center">
          <div className="flex flex-col w-[30rem] bg-white text-text_color_300 rounded-lg p-8">
            <div className="rounded-t">
              <div className="text-center mb-3">
                <p className="text-4xl text-primary_500 font-bold pt-3">
                  主辦單位登入
                </p>
              </div>
            </div>
            <div className="flex-auto p-3">
              <div className="relative w-full mb-3">
                <label
                  className="block uppercase font-bold zhBasicColorOutline text-xs mb-2"
                  htmlFor="grid-password"
                >
                  電子郵件
                </label>
                <input
                  type="email"
                  className="w-full border-[1px] border-content_bg_200 rounded p-2"
                  placeholder="請輸入電子郵件"
                  value={email}
                  ref={emailInputRef}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative w-full mb-3">
                <label
                  className="block uppercase font-bold zhBasicColorOutline text-xs  mb-2"
                  htmlFor="grid-password"
                >
                  密碼
                </label>
                <div className="flex justify-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full border-[1px] border-content_bg_200 rounded p-2"
                    placeholder="請輸入密碼"
                    value={password}
                    ref={passwordInputRef}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    className="absolute inset-y-3 right-0 flex items-center justify-center h-full mr-2"
                    onClick={handleTogglePassword}
                  >
                    {showPassword ? (
                      <VisibilityOutlinedIcon />
                    ) : (
                      <VisibilityOffOutlinedIcon />
                    )}
                  </button>
                </div>
              </div>
              <div className="py-2">
                <label className="inline-flex items-center cursor-pointer">
                  <input
                    id="customCheckLogin"
                    type="checkbox"
                    className="rounded zhPrimary ml-1 w-5 h-5 ease-linear transition-all duration-150"
                    onChange={(e) => setRememberMe(e.target.checked)}
                    checked={rememberMe}
                  />
                  <span className="ml-2 font-bold zhH5 zhBasicColorBlack">
                    記住我
                  </span>
                </label>
              </div>
              <div className="flex text-center mt-6 gap-2">
                <button
                  className="flex w-full bg-primary_500 text-white rounded p-2 justify-center items-center"
                  type="submit"
                  onClick={handleGoToSignUp}
                >
                  <CheckOutlinedIcon />
                  <p className="inline-block px-2">註冊</p>
                </button>
                <button
                  className="flex w-full bg-primary_500 text-white rounded p-2 justify-center items-center"
                  type="submit"
                  onClick={handleSubmit}
                >
                  <CheckOutlinedIcon />
                  <p className="inline-block px-2">登入</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
