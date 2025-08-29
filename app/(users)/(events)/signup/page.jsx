"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";

// cookies
import { getCookie, deleteCookie } from "cookies-next";

// error toast
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

import { createTheme, ThemeProvider } from "@mui/material/styles";

import { postNodeApi } from "@/lib/adminApi";

import { postNodeApi as postAuthApi } from "@/lib/accountApi";

export default function Home() {
  const router = useRouter();

  // 顯示密碼
  // 密碼與確認密碼的input元素
  const passwordInputRef = useRef("");
  const passwordConfirmInputRef = useRef("");
  // 是否顯示
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

  // 註冊資料
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");

  // error toast
  const [open, setOpen] = useState(false);
  // error message
  const [errorMessage, setErrorMessage] = useState("");

  const muiTheme = createTheme();

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }

    setOpen(false);
  };

  const action = (
    <React.Fragment>
      <IconButton
        size="small"
        aria-label="close"
        color="inherit"
        onClick={handleClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </React.Fragment>
  );

  // 刪除 cookie
  useEffect(() => {
    const handleDeleteCookie = () => {
      deleteCookie("cv-register-token");
    };
    handleDeleteCookie();
  }, []);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleTogglePasswordConfirm = () => {
    setShowPasswordConfirm(!showPasswordConfirm);
  };

  const handleSubmit = async (event) => {
    if (name == "" || email == "" || password == "" || passwordConfirm == "") {
      handleOpen();
      setErrorMessage("請輸入完整資料");
      return;
    }

    if (password !== passwordConfirm) {
      handleOpen();
      setErrorMessage("密碼不一致");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      handleOpen();
      setErrorMessage("不是有效的電子郵件");
      return;
    }

    try {
      const signup = await postNodeApi("/auth/signup", {
        account: email,
        password: password,
        name: name,
      });

      const httpStatus = signup.status;

      if (httpStatus == 200) {
        if (!signup.data.data._id) {
          throw new Error("無法取得使用者ID");
        }
        // 在帳號管理建立資料

        await postAuthApi("/api/signup", {
          type: "organizer",
          userId: signup.data.data._id,
          account: email,
          email: email,
          password,
        });

        router.push("/login");
      }
    } catch (err) {
      if (err.response) {
        const errorMessage = err.response.data.message || "註冊失敗";
        handleOpen();
        setErrorMessage(errorMessage);
      } else {
        handleOpen();
        setErrorMessage(err.message);
      }
      console.log("錯誤提示", err.message);
    }
  };
  return (
    <>
      <div className="flex w-full h-full bg-primary_content_bg_100 items-center justify-center">
        <div className="flex w-[80%] lg:w-[50%] justify-center">
          <div className="flex flex-col w-[30rem] bg-white text-text_color_300 rounded-lg p-8">
            <div className="rounded-t">
              <div className="text-center mb-3">
                <p className="text-4xl text-primary_500 font-bold pt-3">註冊</p>
              </div>
            </div>
            <div className="flex-auto p-3">
              <div className="relative w-full mb-3">
                <label
                  className="block uppercase font-bold zhBasicColorOutline text-xs  mb-2"
                  htmlFor="grid-password"
                >
                  單位名稱
                </label>
                <div className="flex justify-center">
                  <input
                    type={"text"}
                    className="w-full border-[1px] border-content_bg_200 rounded p-2"
                    placeholder="請輸入單位名稱"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
              <div className="relative w-full mb-3">
                <label
                  className="block uppercase font-bold zhBasicColorOutline text-xs  mb-2"
                  htmlFor="grid-password"
                >
                  Email
                </label>
                <div className="flex justify-center">
                  <input
                    type={"text"}
                    className="w-full border-[1px] border-content_bg_200 rounded p-2"
                    placeholder="請輸入Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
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
              <div className="relative w-full mb-3">
                <label
                  className="block uppercase font-bold zhBasicColorOutline text-xs  mb-2"
                  htmlFor="grid-password"
                >
                  再次輸入密碼
                </label>
                <div className="flex justify-center">
                  <input
                    type={showPasswordConfirm ? "text" : "password"}
                    className="w-full border-[1px] border-content_bg_200 rounded p-2"
                    placeholder="請輸入密碼"
                    value={passwordConfirm}
                    ref={passwordConfirmInputRef}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                  />
                  <button
                    className="absolute inset-y-3 right-0 flex items-center justify-center h-full mr-2"
                    onClick={handleTogglePasswordConfirm}
                  >
                    {showPasswordConfirm ? (
                      <VisibilityOutlinedIcon />
                    ) : (
                      <VisibilityOffOutlinedIcon />
                    )}
                  </button>
                </div>
              </div>
              <div className="flex text-center mt-6 gap-2">
                <button
                  className="flex w-full bg-primary_500 text-white rounded p-2 justify-center items-center"
                  type="submit"
                  onClick={handleSubmit}
                >
                  <CheckOutlinedIcon />
                  <p className="inline-block px-2">註冊</p>
                </button>
              </div>
            </div>
            <div className="relative">
              <ThemeProvider theme={muiTheme}>
                <Snackbar
                  open={open}
                  anchorOrigin={{ vertical: "top", horizontal: "center" }}
                  autoHideDuration={6000}
                  onClose={handleClose}
                  message={errorMessage}
                  action={action}
                />
              </ThemeProvider>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
