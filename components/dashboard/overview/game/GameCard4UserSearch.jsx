"use client";
import React, { useEffect, useState } from "react";

import RightMenu from "@/components/mui/RightMenuUser.jsx";
import {
  ClockIcon,
  RectangleStackIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";

const options = ["完整資訊"];

function GameCard4UserSearch({ game, gIdx, onGameIdDrawerOpen }) {
  // 處理重疊比賽的顯示 index
  const [showingGameIndex, setShowingGameIndex] = useState(0);

  return (
    <div key={gIdx} className={`w-full font-bold overflow-hidden`}>
      {/* 透過傳進來的 game 陣列 */}
      {game && game.length > 0 ? (
        <div className="flex flex-col w-full h-full shadow-matchCard">
          {/* Title 比賽名稱 */}
          <div
            className={`flex w-full h-[3rem] ${
              game[showingGameIndex].game_status === "preparing"
                ? "bg-primary_200"
                : game[showingGameIndex].game_status === "starting"
                ? "bg-success_color_300"
                : "bg-content_bg_200"
            } text-primary_900 px-4 py-2 justify-between items-center overflow-hidden`}
          >
            <div className="flex flex-col w-full text-[14px] leading-4 justify-between items-start">
              {/* 需要 truncate 的文字 */}
              <span className="w-[12rem] font-black hover:text-primary_500 truncate cursor-pointer">
                {`${game[showingGameIndex].name} ${
                  game[showingGameIndex].game_round.includes("_")
                    ? game[showingGameIndex].game_round
                    : ""
                }`}
              </span>
              <span className="text-[12px] leading-4 font-normal">
                {"比賽編號：" + game[showingGameIndex].game_number}
              </span>
            </div>
            {/* 判斷是否重複 */}
            <div className="flex w-max h-full justify-center items-center">
              <RightMenu
                games={[...game]}
                seletedIndex={showingGameIndex}
                // handleSelectGame={handleSelectGame}
              />
            </div>
          </div>
          {/* Data 比賽資料 */}
          <div className="flex flex-col w-full h-[7.5rem] bg-white text-[16px] leading-4 text-text_color_500 overflow-hidden">
            {["A", "B"].map((team, index) => (
              <div className="flex w-full h-[3rem] overflow-hidden" key={index}>
                <div className="flex w-[15%] h-full border-b-[1px] border-r-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game[showingGameIndex].winner ===
                  game[showingGameIndex][`team_${team}_id`]._id
                    ? "win"
                    : null}
                </div>
                <div className="flex w-[70%] h-full border-b-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game[showingGameIndex][`team_${team}_id`].name}
                </div>
                <div className="flex w-[15%] h-full border-b-[1px] border-l-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game[showingGameIndex][`team_${team}_score`]}
                </div>
              </div>
            ))}
            <div className="flex w-full h-[1.5rem] text-[12px] leading-3 text-text_color_100 gap-2 justify-between items-center overflow-hidden px-4">
              <div className="flex gap-1 items-center">
                {game[showingGameIndex].game_date}
              </div>
              <div className="flex gap-1 items-center">
                <ClockIcon className="w-4 h-4" />
                {game[showingGameIndex].time_name}
                <ViewColumnsIcon className="w-4 h-4" />
                {game[showingGameIndex].place_name}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex w-full h-full bg-[#E6F0F5] shadow-matchCard" />
      )}
    </div>
  );
}

export default GameCard4UserSearch;
