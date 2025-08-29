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

// 2024-12-04 kao 更新
// 因移除資料庫移除Match, 改用point查詢的資料進行訊染
function PointMatchCard({ game, mIdx }) {
  return (
    <div key={mIdx} className={`w-full font-bold `}>
      {/* 透過傳進來的 game 陣列 */}
      {game ? (
        <div className="flex flex-col w-full h-full shadow-matchCard">
          {/* Title 比賽名稱 */}
          <div
            className={`flex w-full h-[3rem] ${
              game.game_status === "starting"
                ? mIdx > game.currentMatchIndex
                  ? "bg-primary_200"
                  : mIdx === game.currentMatchIndex
                  ? "bg-success_color_300"
                  : "bg-content_bg_200"
                : game.game_status === "preparing"
                ? "bg-primary_200"
                : "bg-content_bg_200"
            } text-primary_900 px-4 py-2 justify-between items-center overflow-hidden`}
          >
            <div className="flex w-full text-[14px] leading-4 justify-between items-start">
              <span className="text-[12px] leading-4 font-normal">
                {"比賽編號：" + game.game_number}
              </span>
              <span className="text-[12px] leading-4 font-normal">
                {["A", "B"].map((team, index) => (
                  <div
                    key={index}
                    className="flex w-max h-full border-b-[1px] border-primary_content_bg_100 justify-center items-center"
                  >
                    {game[`team_${team}_id`].name}
                  </div>
                ))}
              </span>
            </div>
          </div>
          {/* Data 比賽資料 */}
          <div className="flex flex-col w-full h-[7.5rem] bg-white text-[16px] leading-4 text-text_color_500">
            {["A", "B"].map((team, index) => (
              <div className="flex w-full h-[3rem]" key={index}>
                <div className="flex w-[15%] h-full border-b-[1px] border-r-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game.match_datas[mIdx].winner === game[`team_${team}_id`]._id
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
                      game.game_status === "preparing" &&
                      game["schedule_id"].game_rule === 2
                        ? game[`team_${team}_players`].length > 0
                          ? "已排點" // 當有選手時，顯示已排點
                          : "未排點" // 當沒有選手時，顯示未排點
                        : game
                        ? game[`team_${team}_players`]
                            .map((item) => item.name)
                            .join(",")
                        : ""
                    }
                    maxWidth={"100%"}
                  ></TruncateText>
                </div>
                <div className="flex w-[15%] h-full border-b-[1px] border-l-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game.match_datas[mIdx][`team_${team}_score`]}
                </div>
              </div>
            ))}
            <div className="flex w-full h-[1.5rem] text-[12px] leading-3 text-text_color_100 gap-2 justify-between items-center overflow-hidden px-4">
              <div className="flex gap-1 items-center">{game.game_date}</div>
              <div className="flex gap-1 items-center">
                <ClockIcon className="w-4 h-4" />
                {game.time_id?.time_name}
                <ViewColumnsIcon className="w-4 h-4" />
                {game.place_id?.place_name}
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

export default PointMatchCard;
