"use client";
import React, { useEffect, useState } from "react";

import RightMenu from "@/components/mui/RightMenu.jsx";
import {
  ClockIcon,
  RectangleStackIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";

import { getNodeApi, postNodeApi } from "@/lib/adminApi";

const options = ["完整資訊", "變更場地", "編輯比賽", "下載出賽表單"];

function NextGameInfoCard({
  game,
  gIdx,
  ccWidth,
  trHeight,
  onGameIdDrawerOpen,
}) {
  // 處理重疊比賽的顯示 index
  const [showingGameIndex, setShowingGameIndex] = useState(0);

  // 2024-07-05 新增
  // 存取 下一場比賽賽點
  const [nextGamePoint, setNextGamePoint] = useState([]);
  const [isNext, setIsNext] = useState(true);

  // console.log("game2", game);
  // 2024-07-05 新增
  // 存取 下ㄧ場比賽賽點
  useEffect(() => {
    async function fetchNextGamePoint() {
      const place_id = game[showingGameIndex]?.place_id?._id;
      const time_datas = game[showingGameIndex]?.time_id;
      // console.log("place_id", place_id, time_datas);

      try {
        const { data } = await postNodeApi(
          `/api/points/byTimeIndexAndPlaceId`,
          {
            place_id,
            time_datas,
            isNext,
          }
        );
        const _points = data.data;
        // console.log("_points", _points);
        // if (_points.length === 0) setIsNext(false);
        setNextGamePoint([..._points]);
      } catch (err) {
        console.error(err);
      }
    }
    if (game) fetchNextGamePoint();
  }, [isNext, game]);

  return (
    <div key={gIdx} className={`${ccWidth} h-max font-bold`}>
      {/* 透過傳進來的 game 陣列 */}
      {nextGamePoint && nextGamePoint.length > 0 ? (
        <div className="flex flex-col w-full h-full shadow-matchCard">
          {/* Title 比賽名稱 */}
          <div
            className={`flex w-full h-[3rem] text-[14px] leading-4 bg-primary_200 text-primary_900 px-4 py-2 justify-between items-center overflow-hidden`}
          >
            <div className="flex flex-col w-max text-[14px] leading-4 justify-between items-start">
              {/* 需要 truncate 的文字 */}
              <span className="w-[12rem] font-black hover:text-primary_500 truncate cursor-pointer">
                {`${nextGamePoint[0]?.schedule_id.name} ${
                  nextGamePoint[0]?.gamesGroup_id.order
                } ${
                  nextGamePoint[0]?.game_round?.includes("_")
                    ? nextGamePoint[0]?.game_round
                    : ""
                }`}
              </span>
              <span className="text-[12px] leading-4 font-normal">
                {"比賽編號：" + nextGamePoint[0]?.game_number}
              </span>
            </div>
            <div className="flex gap-4">
              <p
                className={`${
                  isNext ? "text-text_color_100" : "text-primary_900"
                } cursor-pointer`}
                onClick={() => {
                  setIsNext(false);
                }}
              >
                NOW
              </p>
              <p
                className={`${
                  isNext ? "text-primary_900" : "text-text_color_100"
                } cursor-pointer`}
                onClick={() => {
                  setIsNext(true);
                  console.log("nextGamePoint", nextGamePoint);
                }}
              >
                NEXT
              </p>
            </div>
          </div>
          {/* Data 比賽資料 */}
          <div className="flex flex-col w-full min-h-[7.5rem] h-max bg-white text-[16px] leading-8 text-text_color_500">
            <div className="flex flex-col w-full min-h-[6rem] h-max">
              {nextGamePoint.length > 0 && (
                <div className="flex h-max border-b-[1px] border-primary_content_bg_100">
                  <div className="w-1/2 h-max p-2">
                    {nextGamePoint[0]?.team_A_id?.name || "Team A"}
                  </div>
                  <div className="flex w-1/2 h-max p-2 justify-end">
                    {nextGamePoint[0]?.team_B_id?.name || "Team B"}
                  </div>
                </div>
              )}
              {nextGamePoint.map((point, pIdx) => (
                <div
                  key={pIdx}
                  className="flex h-max border-b-[1px] border-primary_content_bg_100 items-center"
                >
                  {["team_A_players", "team_B_players"].map((team, idx) => (
                    <div
                      key={idx}
                      className="flex w-1/2 h-max items-center p-2 gap-2"
                    >
                      {!idx ? (
                        <>
                          <p className="w-1/2">{`第${pIdx + 1}賽點`}</p>
                          <div className="flex flex-col flex-wrap w-1/2 items-center">
                            {point[team].map((player, playerIdx) => (
                              <p key={playerIdx}>{player.name}</p>
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-col flex-wrap w-1/2 items-center">
                            {point[team].map((player, playerIdx) => (
                              <p key={playerIdx}>{player.name}</p>
                            ))}
                          </div>
                          <p className="flex w-1/2 justify-end">{`第${
                            pIdx + 1
                          }賽點`}</p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex w-full h-[1.5rem] text-[12px] leading-3 text-text_color_100 gap-2 justify-between items-center overflow-hidden px-4">
              <div className="flex gap-1 items-center">
                <ClockIcon className="w-4 h-4" />
                {nextGamePoint[0]?.time_id &&
                  nextGamePoint[0]?.time_id.time_name}
              </div>
              <div className="flex gap-1 items-center">
                <ViewColumnsIcon className="w-4 h-4" />
                {nextGamePoint[0]?.place_id &&
                  nextGamePoint[0]?.place_id.place_name}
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

export default NextGameInfoCard;
