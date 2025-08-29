"use client";
import React, { useEffect, useState } from "react";

import RightMenu from "@/components/mui/RightMenuUser.jsx";
import {
  ClockIcon,
  RectangleStackIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";

import TruncateText from "../../text/TruncateText.jsx";

const options = ["完整資訊"];

function PointCard({ game, gIdx }) {
  // 處理重疊比賽的顯示 index
  const [showingGameIndex, setShowingGameIndex] = useState(0);
  // console.log("pointCardGame", game);
  // 處理選擇 重複比賽
  const handleSelectGame = (index) => {
    setShowingGameIndex(index);
  };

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
            <div className="flex w-full text-[14px] leading-4 justify-between items-start">
              <span className="text-[12px] leading-4 font-normal">
                {"比賽編號：" + game[showingGameIndex].game_number}
              </span>
              <span className="text-[12px] leading-4 font-normal">
                {["A", "B"].map((team, index) => (
                  <div
                    key={index}
                    className="flex w-max h-full border-b-[1px] border-primary_content_bg_100 justify-center items-center"
                  >
                    {game[showingGameIndex][`team_${team}_info`].name}
                  </div>
                ))}
              </span>
            </div>
          </div>
          {/* Data 比賽資料 */}
          <div className="flex flex-col w-full h-[7.5rem] bg-white text-[16px] leading-4 text-text_color_500 overflow-hidden">
            {["A", "B"].map((team, index) => (
              <div className="flex w-full h-[3rem] overflow-hidden" key={index}>
                <div className="flex w-[15%] h-full border-b-[1px] border-r-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game[showingGameIndex].winner ===
                  game[showingGameIndex][`team_${team}_info`]._id
                    ? "win"
                    : null}
                </div>
                <div className="flex w-[70%] h-full border-b-[1px] border-primary_content_bg_100 justify-center items-center">
                  <TruncateText
                    text={
                      // 2024-09-04 chou 更新
                      // 當比賽在準備中，且為團體賽時，隱藏選手資訊
                      // 首先檢查 是否在準備中、以及是否為團體賽，都滿足時，根據選手數量顯示 已排點 或 未排點
                      // 若非團體賽，或是比賽已經開始，則顯示選手名稱
                      game[showingGameIndex]["game_info"].game_status ===
                        "preparing" &&
                      game[showingGameIndex]["schedule_info"].game_rule === 2
                        ? game[showingGameIndex]["point_info"][
                            `team_${team}_players`
                          ].length > 0
                          ? "已排點" // 當有選手時，顯示已排點
                          : "未排點" // 當沒有選手時，顯示未排點
                        : game[showingGameIndex]["point_info"]
                        ? game[showingGameIndex]["point_info"][
                            `team_${team}_players`
                          ]
                            .map((item) => item.name)
                            .join(",")
                        : ""
                    }
                    maxWidth={"100%"}
                  ></TruncateText>
                </div>
                <div className="flex w-[15%] h-full border-b-[1px] border-l-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game[showingGameIndex][`team_${team}_score`]}
                </div>
              </div>
            ))}
            <div className="flex w-full h-[1.5rem] text-[12px] leading-3 text-text_color_100 gap-2 justify-between items-center overflow-hidden px-4">
              <div className="flex gap-1 items-center">
                {game[showingGameIndex]["point_info"].game_date}
              </div>
              <div className="flex gap-1 items-center">
                <ClockIcon className="w-4 h-4" />
                {game[showingGameIndex].time_id.time_name}
                <ViewColumnsIcon className="w-4 h-4" />
                {game[showingGameIndex].place_id.place_name}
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

export default PointCard;
