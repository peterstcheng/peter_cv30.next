"use client";
import React, { useEffect, useState, useCallback } from "react";

import RightMenu from "@/components/mui/RightMenuUser.jsx";
import {
  ClockIcon,
  RectangleStackIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";

import { useRecoilState, useRecoilValue } from "recoil";

import webSocket from "socket.io-client";
import { defaultSocket } from "@/atoms/socket.js";

import { getNodeApi, postNodeApi } from "@/lib/frontApi";
import TruncateText from "../../text/TruncateText.jsx";
import PointMatchDatasModal from "@/components/mui/PointMatchDatasModal";

const options = ["完整資訊"];

function GameCard4UserScheduleSearch({ game, gIdx }) {
  // 處理重疊比賽的顯示 index
  const [currentGames, setCurrentGames] = useState([]);
  const [showingGameIndex, setShowingGameIndex] = useState(0);
  const [points, setPoints] = useState([]);
  const [matchScoreInPoint, setMatchScoreInPoint] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // 顯示當局分數
  const [showMatchScore, setShowMatchScore] = useState(true);

  // // web socket 區域
  // const [ws, setWs] = useState(null);
  // // socket url
  // const socketUrl = useRecoilValue(defaultSocket);

  // // socket start
  // const connectWebSocket = useCallback(() => {
  //   if (!ws) {
  //     setWs(new webSocket(`${socketUrl}`));
  //   }
  // }, [ws]);

  // useEffect(() => {
  //   connectWebSocket();
  //   return () => {
  //     if (ws) {
  //       ws.close();
  //     }
  //   };
  // }, [connectWebSocket, ws]);

  // useEffect(() => {
  //   if (ws) {
  //     // 連線成功在 console 中打印訊息
  //     console.log("success connect!");
  //     initWebSocket();
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [ws]);

  // const initWebSocket = () => {
  //   if (ws) {
  //     //對 pointMatchUpdated 設定監聽，如果 server 有透過 pointMatchUpdated 傳送訊息，將會在此被捕捉
  //     ws.on("pointMatchScoreUpdated", (data) => {
  //       setIsNeedUpdate((prev) => !prev);
  //       console.log("pointMatchUpdated ok!!");
  //     });

  //     return () => {
  //       ws.off("pointMatchUpdated");
  //     };
  //   }
  // };

  useEffect(() => {
    async function httpFindAllPoints() {
      if (game[0].game_status === "starting") {
        setShowMatchScore(true);
        try {
          const points = await getNodeApi(
            `/api/points/byGame/${game[0]["game_id"]}`
          );
          const datas = points.data.data;

          // 取得當前應顯示賽點 (優先序: 進行中 準備中 已結束)
          const startingGame = datas.find((g) => g.game_status === "starting");
          const preparingGame = datas.find(
            (g) => g.game_status === "preparing"
          );
          const finishedGame = [...datas]
            .reverse()
            .find((g) => g.game_status === "finished");
          const result = startingGame || preparingGame || finishedGame;

          setPoints(result);
          const _matchScoreInPoint = result.match_datas;
          setMatchScoreInPoint(_matchScoreInPoint);
        } catch (err) {
          console.log(err);
        }
      } else {
        setShowMatchScore(false);
      }
    }
    httpFindAllPoints();
    const interval = setInterval(() => {
      httpFindAllPoints();
    }, 10000);
    return () => clearInterval(interval);
  }, [game, isNeedUpdate]);

  // 切換顯示當局分數
  const handleShowMatchScore = () => {
    setShowMatchScore((prev) => !prev);
  };
  const handleGameIdModalClose = () => {
    setIsModalOpen(false);
  };

  const handleShowGameDetail = (showingGameIndex, game) => {
    setShowingGameIndex(showingGameIndex);
    setCurrentGames(game);
    setIsModalOpen(true);
  };

  return (
    <div key={gIdx} className={`w-full font-bold overflow-hidden`}>
      {/* 透過傳進來的 game 陣列 */}
      {game && game.length > 0 ? (
        <div
          className="flex flex-col w-full h-full shadow-matchCard cursor-pointer"
          onClick={() => handleShowGameDetail(showingGameIndex, [...game])}
        >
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
            <div className="flex flex-col w-[10rem] text-[14px] leading-4 justify-between items-start">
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
            {/* <div
              className="w-max h-max border-[1px] rounded text-xs p-1"
              onClick={handleShowMatchScore}
            >
              {!showMatchScore ? "點擊顯示當局分數" : "點擊顯示全局分數"}
            </div> */}
            {/* 判斷是否重複 */}
            <div className="flex w-max h-full justify-center items-center text-base">
              顯示詳情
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
                  <TruncateText
                    text={game[showingGameIndex][`team_${team}_id`].name}
                    maxWidth={"8rem"}
                  />
                  {/* {game[showingGameIndex][`team_${team}_id`].name} */}
                </div>
                {showMatchScore ? (
                  <div className="flex w-[15%] overflow-auto h-full border-l-[1px] border-b-[1px] border-primary_content_bg_100">
                    <div className="flex w-full">
                      {matchScoreInPoint.map((m, mIdx) => (
                        <div
                          key={mIdx}
                          className="flex w-full h-full border-r-[1px] border-primary_content_bg_100 justify-center items-center"
                        >
                          {m[`team_${team}_score`]}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex w-[15%] h-full border-b-[1px] border-l-[1px] border-primary_content_bg_100 justify-center items-center">
                    {game[showingGameIndex][`team_${team}_score`]}
                  </div>
                )}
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
      <PointMatchDatasModal
        isModalOpen={isModalOpen}
        onClose={handleGameIdModalClose}
        game={currentGames ? currentGames[showingGameIndex] : null}
      />
    </div>
  );
}

export default GameCard4UserScheduleSearch;
