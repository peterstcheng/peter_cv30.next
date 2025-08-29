"use client";
import { CheckIcon } from "@heroicons/react/24/outline";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation.js";

import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";
import InputField from "@/components/user/Authorized/InputField.jsx";

import { setCookie, getCookie } from "cookies-next";

import { getNodeApi } from "@/lib/adminApi";

function page({ params }) {
  const { team_id } = params;
  const router = useRouter();

  // 檢查cookie是否存在，若不存在則設定預設值

  let eventIdCookie = getCookie("userEventId");
  let eventNameCookie = getCookie("userEventName");

  // TODO: 這裡的預設的 eventIdCookie 和 eventNameCookie 可以考慮改成從 API 取得，抓最新的一個 event
  if (!eventIdCookie) {
    setCookie("userEventId", "683553d3b7bd23f315bb4f1c");
    eventIdCookie = getCookie("userEventId");
  }

  if (!eventNameCookie) {
    setCookie(
      "userEventName",
      "2025%E5%B9%B4%E7%AC%AC19%E5%B1%86%E5%85%A8%E6%B0%91%E6%9C%83%E9%95%B7%E7%9B%83%E5%9C%8B%E9%9A%9B%E7%BE%BD%E7%90%83%E9%8C%A6%E6%A8%99%E8%B3%BD%E6%9A%A8%E9%9D%92%E5%B0%91%E5%B9%B4%E7%BE%BD%E7%90%83%E5%88%86%E9%BD%A1%E9%8C%A6%E6%A8%99%E8%B3%BD"
    );
    eventNameCookie = getCookie("userEventName");
  }

  const userEventId = eventIdCookie;
  const userEventName = eventNameCookie;

  // decode userEventName
  const decodedUserEventName = decodeURIComponent(userEventName);

  const [emailValue, setEmailValue] = useState("");
  const [passwordValue, setPasswordValue] = useState("");
  // eventName
  const [eventName, setEventName] = useState("");

  const handleEmailAndPasswordSubmit = () => {
    let isValidEmail = false;
    const email = emailValue;

    function isValidEmailFunc(email) {
      const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
      return emailRegex.test(email);
    }

    if (isValidEmailFunc(email)) {
      isValidEmail = true;
    } else {
      isValidEmail = false;
    }

    if (!emailValue || !passwordValue) {
      console.log("請輸入帳號與密碼");
    } else {
      router.push(
        `/tournament/teams/showGames/${emailValue + "/" + passwordValue}`
      );
    }

    // if (!isValidEmail || !passwordValue) {
    //   console.log("錯誤的email格式或密碼");
    // } else {
    //   router.push(
    //     `/tournament/teams/showGames/${emailValue + "/" + passwordValue}`
    //   );
    // }

    // console.log("Login", emailValue, passwordValue);
  };

  useEffect(() => {
    setEventName(decodedUserEventName);
  }, []);

  useEffect(() => {
    // console.log("team_id", team_id);
    const decodedString = decodeURIComponent(team_id);
    // console.log("decodedString", decodedString);
    if (team_id) {
      setEmailFocus(true);
      setEmailValue(decodedString);
    }
  }, [team_id]);

  // useEffect(() => {
  //   // 使用 getNodeApi 取得資料
  //   async function fetchData() {
  //     try {
  //       const res = await getNodeApi(`/api/events/all/withoutLogin`);
  //       console.log("res", res.data.data);
  //     } catch (err) {
  //       console.log(err);
  //     }
  //   }
  //   fetchData();
  // }, []);

  return (
    <>
      <div className="w-full px-6 py-14">
        <div className="w-full text-lg font-bold mb-8">{eventName}</div>
        <InputField
          type="text"
          value={emailValue}
          onChange={(e) => setEmailValue(e.target.value)}
          label="帳號"
          placeholder="請輸入報名時的聯絡用帳號"
        />
        <InputField
          type="password"
          value={passwordValue}
          onChange={(e) => setPasswordValue(e.target.value)}
          label="密碼"
          // placeholder="4 位數密碼"
          placeholder="請輸入報名時的聯絡電話"
        />
        <button
          className="flex w-full bg-gradient-to-r from-[#64F5D2] to-[#557DFF] bg-200% animate-gradient-x text-white py-2 px-4 rounded-[5px] justify-center items-center gap-2"
          onClick={handleEmailAndPasswordSubmit}
        >
          <CheckIcon className="w-5 h-5" />
          <p>登入</p>
        </button>
      </div>
    </>
  );
}

export default page;
