"use client";
import React from "react";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { getCookie, getCookies } from "cookies-next";

import { postNodeApi } from "@/lib/adminApi";
import { getNodeApi as getAuthApi } from "@/lib/accountApi";
import { useRecoilState } from "recoil";
import { userEnabled } from "@/atoms/userEnabled"; // 引入 使用者開通結果 Atom
import { eventGame, eventPoint, eventEnabled } from "@/atoms/eventFee"; // 引入 比賽費用相關 Atom
import { amountState } from "@/atoms/amount"; // 引入 可用點數的 Atom

function Header() {
  const [pathNameState, setPathNameState] = useState();
  const pathName = usePathname();

  const [eventId, setEventId] = useState("");
  const [points, setPoints] = useRecoilState(eventPoint);
  const [gameNumber, setGameNumber] = useRecoilState(eventGame);
  const [isEventEnabled, setIsEventEnabled] = useRecoilState(eventEnabled);
  const [isUserEnabled, setIsUserEnabled] = useRecoilState(userEnabled);

  // 可用點數的 recoil state
  const [amount, setAmount] = useRecoilState(amountState);

  useEffect(() => {
    if (pathName == "/dashboard" || pathName == "/deposit") {
      setPathNameState(false);
    } else {
      const { event_id } = getCookies();
      setEventId(event_id);
      setPathNameState(true);
    }
  }, [pathName]);

  useEffect(() => {
    if (pathNameState && eventId) {
      const getDeposit = async () => {
        const res = await postNodeApi("/api/games/calcEventMaxFee", {
          event_id: eventId,
        });
        const data = res.data.data;
        setGameNumber(data.length);
        setPoints(data.estimatePrice);
      };

      getDeposit();
    }
  }, [pathNameState, eventId]);

  useEffect(() => {
    const fetchCreditBalance = async () => {
      const accessToken = getCookie("accessToken");
      const res = await getAuthApi(
        "/api/user/credits/balance" +
          (!isUserEnabled
            ? "?isUserEnabled=false" // 註記用戶尚未開通
            : ""),
        { token: accessToken }
      );
      console.log(res);

      setAmount(res.data.balance);
      if (res.data.isUserEnabled) {
        setIsUserEnabled(res.data.isUserEnabled);
      }
    };

    if (!amount) {
      fetchCreditBalance();
    }
  }, [amount]);
  return (
    <div className="flex w-[100%] h-[5%] bg-primary_200 px-5 text-[16px] gap-5 items-center pr-8">
      {/* <button onClick={handleSubmit}>使用者登入</button> */}
      {isUserEnabled ? (
        <>
          <div>
            <span className="font-bold">可用點數: </span>$
            {amount?.toLocaleString()}
          </div>
          {pathNameState && eventId && !isEventEnabled && (
            <>
              <div>
                <span className="font-bold">本賽事預估最高金額: </span> $
                {points?.toLocaleString()}
              </div>
              <div>
                <span className="font-bold">總比賽數量: </span> {gameNumber}場
              </div>
            </>
          )}
        </>
      ) : (
        <span>
          帳號尚未開通，請先<a>儲值</a>
        </span>
      )}
    </div>
  );
}

export default Header;
