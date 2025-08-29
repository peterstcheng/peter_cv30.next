"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image.js";

import AutoInput from "@/components/mui/AutoInput";
import GameCard from "@/components/dashboard/overview/game/GameCard4UserScheduleSearch.jsx";

import { getNodeApi, postNodeApi } from "@/lib/frontApi";
import { getCookie } from "cookies-next";

function page() {
  // 設定一個 ref 來保存 計時器 (10分鐘刷一次) 的 id，以便清除
  const intervalRef = useRef(null);
  const event_id = getCookie("userEventId");
  // 存取輸入的文字
  const [inputText, setInputText] = useState("");
  // game datas
  const [gameDatas, setGameDatas] = useState([]);
  // loading state
  const [loading, setLoading] = useState(false);

  // 避免英文過短時，查出過多內容: 限制總長度 ≥ 3 且至少一個詞長度 ≥ 3 ex: Ji Long (O)、Tom (O)、Wu (X)
  const isEnglish = /^[a-zA-Z\s.,'-]*$/.test(inputText);
  const words = inputText.trim().split(/[\s-]+/);
  const shouldSearch =
    (isEnglish &&
      inputText.length >= 3 &&
      words.some((word) => word.length >= 3)) ||
    (!isEnglish && inputText.length >= 2);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (shouldSearch) {
        fuzzyFindAllGamesByTeam();
      } else {
        setGameDatas([]);
      }
    }, 500);

    if (shouldSearch && !intervalRef.current) {
      // 每 5 分鐘執行一次（5 分鐘 = 300000 毫秒）
      intervalRef.current = setInterval(() => {
        fuzzyFindAllGamesByTeam();
      }, 300000); // 5 分鐘
    }

    async function fuzzyFindAllGamesByTeam() {
      console.log("fuzzyFindAllGamesByPlayer");
      try {
        const games = await postNodeApi(`/api/games/fuzzySearchByTeamName`, {
          event_id,
          keyword: inputText.trim(),
        });

        const datas = games.data.data;

        // format datas
        const formatDatas = datas.map((item) => {
          const details = item.gameDetails;
          return {
            game_id: details._id,
            game_date: details.game_date,
            name: details.schedule_id.name + " " + details.gamesGroup_id.order, // 根據需要，可以添加自定義名稱
            game_number: details.game_number,
            game_round: details.game_round,
            team_A_id: details.team_A_id,
            team_B_id: details.team_B_id,
            winner: details.winner,
            game_status: details.game_status,
            team_A_score: details.team_A_score,
            team_B_score: details.team_B_score,
            place_name: details.place_id.place_name,
            time_name: details.time_id.time_name,
          };
        });

        // sort by game_date
        formatDatas.sort((a, b) => {
          return new Date(a.game_date) - new Date(b.game_date);
        });

        setGameDatas([...formatDatas]);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    }

    // 清除 timeout 和 interval
    return () => {
      clearTimeout(timeoutId);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [inputText, event_id, shouldSearch]);

  // 文字變化
  const handleChange = (e) => {
    setInputText(e.target.value);
  };

  return (
    <div className="flex flex-col w-full h-max max-h-full overflow-auto px-4 py-2">
      <div className="flex flex-col w-full my-8 gap-4">
        <AutoInput handleChange={handleChange} />
      </div>
      <div name={"title"} className="flex w-full gap-2 mb-4 items-center">
        {/* <p>Icon</p> */}
        <Image
          src={`${process.env.NEXT_PUBLIC_BASE_PATH}/icon_svg/triangle.svg`}
          alt="ko"
          width={32}
          height={32}
          className="w-8 h-8"
        />
        <p className="text-xl font-bold">查詢結果</p>
      </div>
      <div className="flex flex-col w-full h-max gap-4">
        {loading ? (
          <div className="flex flex-col justify-start items-center text-lg font-bold">
            <Spinner size="xl" className="mb-2" /> 查詢中，請稍後...
          </div>
        ) : (
          shouldSearch && (
            <>
              {gameDatas.length === 0 ? (
                <div className="text-lg">查無結果</div>
              ) : (
                <>
                  {gameDatas.map((game, idx) => (
                    <GameCard key={idx} game={[{ ...game }]} />
                  ))}
                </>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
}

export default page;
