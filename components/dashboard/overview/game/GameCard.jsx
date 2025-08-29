"use client";
import React, { useEffect, useState, useCallback } from "react";

import RightMenu from "@/components/mui/RightMenu.jsx";

import { getNodeApi } from "@/lib/adminApi";

import TruncateText from "../../text/TruncateText.jsx";

import {
  ClockIcon,
  RectangleStackIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";

import RemoveRedEyeTwoToneIcon from "@mui/icons-material/RemoveRedEyeTwoTone";
import VisibilityOffTwoToneIcon from "@mui/icons-material/VisibilityOffTwoTone";

// socket
import { useRecoilState, useRecoilValue } from "recoil";
import webSocket from "socket.io-client";
// 自製的 Hooks or Atom or 元件 or UI
import { defaultSocket } from "@/atoms/socket.js";

const options = ["完整資訊", "變更場地", "編輯比賽", "下載出賽表單"];

function GameCard({ game, gIdx, ccWidth, trHeight, onGameIdDrawerOpen }) {
  // 處理重疊比賽的顯示 index
  const [showingGameIndex, setShowingGameIndex] = useState(0);

  // points status
  const [pointsStatus, setPointsStatus] = useState([]);
  // select point
  const [selectedPoint, setSelectedPoint] = useState(0);
  // match
  const [match, setMatch] = useState([]);

  // switch team or player
  const [switchTeamOrPlayer, setSwitchTeamOrPlayer] = useState("team");

  // 重新整理件
  const [refresh, setRefresh] = useState(false);

  useEffect(() => {
    // get points by game id
    async function findPointsByGameId() {
      try {
        const gameId = game[showingGameIndex]._id.toString();
        // 賽程資訊
        const dbPoints = await getNodeApi(`/api/points/byGame/${gameId}`);
        // console.log("dbPoints", dbPoints.data.data);
        setPointsStatus([...dbPoints.data.data]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (game) findPointsByGameId();
  }, [game]);

  // 當 selectPoint 改變時，透過 pointId 查詢 match
  // useEffect(() => {
  //   // get points by game id
  //   async function findMatchByPointId() {
  //     try {
  //       const pointId = pointsStatus[selectedPoint]._id.toString();
  //       // 賽程資訊
  //       const dbMatch = await getNodeApi(`/api/matches/byPoint/${pointId}`);
  //       console.log("dbMatch", dbMatch.data.data);
  //       setMatch([...dbMatch.data.data]);
  //     } catch (err) {
  //       console.log("err", err);
  //     }
  //   }
  //   if (pointsStatus.length) findMatchByPointId();
  // }, [selectedPoint, pointsStatus]);

  // console.log("game", game);
  // 處理選擇 重複比賽
  const handleSelectGame = (index) => {
    setShowingGameIndex(index);
  };

  const handleGameIdDrawerOpen = () => {
    onGameIdDrawerOpen(game[showingGameIndex]._id.toString());
  };

  // 選擇點
  const handleSelectPoint = (index) => {
    setSelectedPoint(index);
  };

  // 切換選擇 team or player
  const handleSwitchTeamOrPlayer = () => {
    setSwitchTeamOrPlayer((prev) => (prev === "team" ? "player" : "team"));
  };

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
              game[showingGameIndex].game_status === "preparing"
                ? "bg-primary_200"
                : game[showingGameIndex].game_status === "starting"
                ? "bg-success_color_003"
                : "bg-content_bg_200"
            } text-primary_900 px-4 py-2 justify-between items-center overflow-hidden`}
          >
            <div className="flex flex-col w-max text-[14px] leading-4 justify-between items-start">
              {/* 需要 truncate 的文字 */}
              <span
                className="w-[12rem] font-black hover:text-primary_500 truncate cursor-pointer"
                onClick={handleGameIdDrawerOpen}
              >
                {`${game[showingGameIndex].schedule_id.name} ${
                  game[showingGameIndex].gamesGroup_id.order
                } ${
                  game[showingGameIndex].game_round.includes("_")
                    ? game[showingGameIndex].game_round
                    : ""
                }`}
              </span>
              <div className="flex text-[12px] gap-2 items-center">
                <span className="leading-4 font-normal">
                  {"比賽編號：" + game[showingGameIndex].game_number}
                </span>
                {/* 一個圓圈 */}
                {pointsStatus.length > 0 &&
                  pointsStatus.map(
                    (point, index) =>
                      point.game_status === "starting" && (
                        <div className="cursor-pointer" key={index}>
                          <span>
                            第 {`${index + 1}/${pointsStatus.length}`} 點
                          </span>
                        </div>
                      )
                  )}
                {match.length > 0 &&
                  match.map(
                    (m, index) =>
                      m.game_status === "starting" && (
                        <div className="cursor-pointer" key={index}>
                          <span>第 {`${index + 1}/${match.length}`} 局</span>
                        </div>
                      )
                  )}
              </div>
            </div>
            {/* 判斷是否重複 */}
            <div className="flex w-1/2 h-full text-base justify-end items-center gap-2">
              <RightMenu
                games={game}
                seletedIndex={showingGameIndex}
                handleSelectGame={handleSelectGame}
                onGameIdDrawerOpen={handleGameIdDrawerOpen}
              />
            </div>
          </div>
          {/* Data 比賽資料 */}
          <div className="flex flex-col w-full h-[7.5rem] bg-white text-[16px] leading-4 text-text_color_500 overflow-hidden">
            {["A", "B"].map((team, index) => (
              <div className="flex w-full h-[3rem] overflow-hidden" key={index}>
                <div className="flex w-[3rem] h-full border-b-[1px] border-r-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game[showingGameIndex].winner ===
                  game[showingGameIndex][`team_${team}_id`]._id
                    ? "win"
                    : null}
                </div>
                <div
                  className="flex w-[10rem] h-full border-b-[1px] border-primary_content_bg_100 justify-center items-center cursor-pointer"
                  onClick={() => handleSwitchTeamOrPlayer()}
                >
                  {switchTeamOrPlayer === "team" ? (
                    game[showingGameIndex][`team_${team}_id`].name
                  ) : (
                    <TruncateText
                      text={
                        pointsStatus[selectedPoint] &&
                        [
                          ...new Set(
                            pointsStatus[selectedPoint][
                              `team_${team}_players`
                            ].map((player) => player.name)
                          ),
                        ].join(",")
                      }
                      maxWidth="10rem"
                    />
                  )}
                </div>
                <div className="flex w-[3rem] h-full border-b-[1px] border-l-[1px] border-primary_content_bg_100 justify-center items-center">
                  {game[showingGameIndex][`team_${team}_score`]}
                  {/* {pointsStatus[selectedPoint] &&
                    pointsStatus[selectedPoint][`team_${team}_score`]} */}
                  {/* {match.length > 0 && match[0][`team_${team}_score`]} */}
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
        <div className="flex w-full h-full bg-[#E6F0F5] shadow-matchCard" />
      )}
    </div>
  );
}

export default GameCard;
