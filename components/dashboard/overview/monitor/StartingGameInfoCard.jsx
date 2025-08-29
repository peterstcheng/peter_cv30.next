"use client";
import React, { useEffect, useState, useCallback } from "react";

import RightMenu from "@/components/mui/RightMenu.jsx";
import {
  ClockIcon,
  RectangleStackIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";

import { getNodeApi, postNodeApi } from "@/lib/adminApi";

import { useRecoilState, useRecoilValue } from "recoil";

import webSocket from "socket.io-client";
import { defaultSocket } from "@/atoms/socket.js";

const options = ["完整資訊", "變更場地", "編輯比賽", "下載出賽表單"];

function StartingGameInfoCard({
  game,
  gIdx,
  ccWidth,
  trHeight,
  onGameIdDrawerOpen,
}) {
  // 處理重疊比賽的顯示 index
  const [showingGameIndex, setShowingGameInƒdex] = useState(0);

  // 存取 賽點分數資料
  const [gamePointScore, setGamePointScore] = useState(null);
  // 存取 賽局分數資料
  const [gameMatchScore, setGameMatchScore] = useState([]);

  const game_id = game ? game[showingGameIndex]?._id?.toString() : "";
  // console.log("game_id", game_id);

  console.log("game", game);

  // web socket 區域

  const [ws, setWs] = useState(null);
  // socket url
  const socketUrl = useRecoilValue(defaultSocket);

  // socket start
  const connectWebSocket = useCallback(() => {
    if (!ws) {
      setWs(new webSocket(`${socketUrl}`));
    }
  }, [ws]);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [connectWebSocket, ws]);

  useEffect(() => {
    if (ws) {
      //連線成功在 console 中打印訊息
      console.log("success connect!");
      //設定監聽
      initWebSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws, gameMatchScore]);

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("dataUpdated_match", (data) => {
      const _wsMatchData = data.datas;
      // console.log("data", data);
      console.log("ws", _wsMatchData);

      if (_wsMatchData._id) {
        const wsUpdateMatchId = _wsMatchData._id.toString();

        // 在 gameMatchScore 中 找到對應的賽局，並將 team_A_score, team_B_score 更新
        const matchIndex = gameMatchScore.findIndex(
          (match) => match._id.toString() === wsUpdateMatchId
        );
        console.log("matchIndex", matchIndex);
        if (matchIndex !== -1) {
          const _newMatch = {
            ...gameMatchScore[matchIndex],
            team_A_score: _wsMatchData.team_A_score,
            team_B_score: _wsMatchData.team_B_score,
            game_status: _wsMatchData.game_status,
          };
          const _newMatches = [...gameMatchScore];
          _newMatches[matchIndex] = _newMatch;
          setGameMatchScore(_newMatches);
        }
      } else {
        let hasMatch = false;
        // 在 _wsMatchData 看看有沒有 gameMatchScore 裡面的賽局
        const matchIndex = gameMatchScore.findIndex((match) => {
          hasMatch = _wsMatchData.some((wsMatch) => {
            return match._id.toString() === wsMatch._id.toString();
          });
        });
        if (hasMatch) {
          setGameMatchScore([..._wsMatchData]);
        }
      }

      // console.log("game", game[showingGameIndex]);

      console.log(`比賽排成更新請重新整理`);
    });
    ws.on("dataUpdated_mixGameAndPointData", (data) => {
      const _wsmixGameAndPointData = data.datas;
      // console.log("data", data);
      console.log("wspoint", _wsmixGameAndPointData);

      // console.log("game", game[showingGameIndex]);

      console.log(`比賽排成更新請重新整理`);
    });

    return () => {
      ws.off("dataUpdated_match");
      ws.off("dataUpdated_mixGameAndPointData");
    };
  };

  // 2024-07-05 新增
  // 存取 賽點分數資料
  useEffect(() => {
    async function fetchGamePointScore() {
      try {
        const { data } = await getNodeApi(
          `/api/points/byGameIdForMonitor/${game_id}`
        );
        // console.log("data", data);
        const _pointsScore = data.data[0];
        setGamePointScore({
          ..._pointsScore,
        });
      } catch (err) {
        console.error(err);
      }
    }
    if (game_id) fetchGamePointScore();
  }, [game]);

  // 2024-07-05 新增
  // 存取 賽局分數資料
  useEffect(() => {
    async function fetchGameMatchScore() {
      try {
        const { data } = await getNodeApi(
          `/api/matches/byGameIdForMonitor/${game_id}`
        );
        const _matchesScore = data.data;
        console.log("_matchesScore", _matchesScore);
        setGameMatchScore([..._matchesScore]);
      } catch (err) {
        console.log(err);
      }
    }
    if (game_id) fetchGameMatchScore();
  }, [game]);

  return (
    <div
      key={gIdx}
      className={`${ccWidth} ${trHeight} font-bold overflow-hidden`}
    >
      {/* 透過傳進來的 game 陣列 */}
      {game && game.length > 0 ? (
        <div className="flex flex-col w-full h-full shadow-matchCard">
          {/* Title 比賽名稱 */}
          <div
            className={`flex w-full h-[3rem] ${
              game[showingGameIndex].game_status == "starting"
                ? "bg-success_color_300"
                : "bg-primary_200"
            } text-primary_900 px-4 py-2 justify-between items-center overflow-hidden`}
          >
            <div className="flex flex-col w-max text-[14px] leading-4 justify-between items-start">
              {/* 需要 truncate 的文字 */}
              <span
                className="w-[12rem] font-black hover:text-primary_500 truncate cursor-pointer"
                // onClick={handleGameIdDrawerOpen}
              >
                {`${game[showingGameIndex].schedule_id?.name} ${
                  game[showingGameIndex].gamesGroup_id?.order
                } ${
                  game[showingGameIndex].game_round?.includes("_")
                    ? game[showingGameIndex].game_round
                    : ""
                }`}
              </span>
              <span className="text-[12px] leading-4 font-normal">
                {"比賽編號：" + game[showingGameIndex].game_number}
              </span>
            </div>
            {/* 判斷是否重複 */}
            <div className="flex w-max h-full justify-center items-center gap-2">
              <p>
                {game[showingGameIndex].game_status == "starting"
                  ? "進行中"
                  : "NEXT"}
              </p>
            </div>
          </div>
          {/* Data 比賽資料 */}
          <div className="flex flex-col w-full h-[7.5rem] bg-white text-[16px] leading-4 text-text_color_500 overflow-hidden">
            {["A", "B"].map((team, index) => (
              <div className="flex w-full h-[3rem] overflow-hidden" key={index}>
                {/* 隊伍 */}
                <div className="flex w-[50%] min-w-[5rem] h-full border-b-[1px] border-primary_content_bg_100 justify-start items-center p-2">
                  {game[showingGameIndex][`team_${team}_id`]?.name}
                </div>
                {/* 比賽 */}
                <div className="relative flex w-[30%] min-w-[3rem] h-full border-b-[1px] border-l-[1px] border-primary_content_bg_100 justify-start items-center pl-8 gap-2">
                  <div className="absolute top-1 left-1 text-black text-[12px] leading-3 rounded-full">
                    M
                  </div>
                  {gameMatchScore.map((score, index) => (
                    <p
                      key={index}
                      className="border-r-2 border-black pr-2"
                      style={{
                        color:
                          score.game_status === "starting" ? "red" : "black",
                      }}
                    >
                      {score[`team_${team}_score`]}
                    </p>
                  ))}
                </div>

                {/* 賽點 */}
                <div className="relative flex w-[10%] min-w-[3rem] h-full border-b-[1px] border-primary_content_bg_100 justify-center items-center"></div>
                <div
                  // 我想要再 hover 的時候 w 有 transition 變成 50%
                  className="relative flex w-[10%] min-w-[3rem] h-full border-b-[1px] border-l-[1px] border-primary_content_bg_100 overflow-hidden"
                  onClick={() => {
                    console.log("p", gamePointScore);
                  }}
                >
                  <div className="absolute top-1 left-1 text-black text-[12px] leading-3 rounded-full">
                    P
                  </div>
                  <div className="flex w-full h-full justify-center items-center">
                    {gamePointScore && gamePointScore[`totalTeam${team}Score`]}
                  </div>
                </div>
              </div>
            ))}
            <div className="flex w-full h-[1.5rem] text-[12px] leading-3 text-text_color_100 gap-2 justify-between items-center overflow-hidden px-4">
              <div className="flex gap-1 items-center">
                <ClockIcon className="w-4 h-4" />
                {game[showingGameIndex].time_id &&
                  game[showingGameIndex].time_id.time_name}
              </div>
              <div className="flex gap-1 items-center">
                <ViewColumnsIcon className="w-4 h-4" />
                {game[showingGameIndex].place_id &&
                  game[showingGameIndex].place_id.place_name}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex w-full h-full text-[22px] text-text_color_300 bg-[#E6F0F5] shadow-matchCard justify-center items-center">
          沒有比賽進行
        </div>
      )}
    </div>
  );
}

export default StartingGameInfoCard;
