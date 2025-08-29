"use client";
import React from "react";

import { ClockIcon, ViewColumnsIcon } from "@heroicons/react/24/outline";
import TruncateText from "@/components/dashboard/text/TruncateText";

import RightMenu from "@/components/mui/RightMenu";

function PointCard({
  data,
  placeId,
  currentGameIndex,
  currentPointIndex,
  currentMatchIndex,
  onGameIdDrawerOpen,
  onGameExcelDownload,
  handleSelectGame,
}) {
  // 點擊比賽標題時觸發事件
  const handleGameIdDrawerOpen = (id) => {
    console.log("select game id", id);
    onGameIdDrawerOpen(id.toString());
  };

  const handleGameExcelDownload = (game) => {
    onGameExcelDownload(game);
  };

  // 當前賽點
  const currentPoint = data.games[currentGameIndex].points[currentPointIndex];

  // team A
  // match比分
  const match_team_A_score =
    currentMatchIndex > -1
      ? currentPoint.match_datas[currentMatchIndex].team_A_score
      : 0;

  // team B
  // match比分
  const match_team_B_score =
    currentMatchIndex > -1
      ? currentPoint.match_datas[currentMatchIndex].team_B_score
      : 0;

  return (
    <>
      <div className="bg-white h-full flex flex-col" key={placeId}>
        <div
          className={`flex justify-between w-full ${
            data.games[currentGameIndex].points[currentPointIndex]
              .game_status === "preparing"
              ? "bg-primary_200"
              : data.games[currentGameIndex].points[currentPointIndex]
                  .game_status === "starting"
              ? "bg-success_color_003"
              : "bg-content_bg_200"
          } text-primary_900 mx-auto py-2 px-4 overflow-hidden`}
        >
          <div className="flex-1">
            <p className="font-bold text-[14px] w-max">
              <span
                className="w-[12rem] font-black hover:text-primary_500 truncate cursor-pointer"
                onClick={() =>
                  handleGameIdDrawerOpen(data.games[currentGameIndex]._id)
                }
              >
                {data.games[currentGameIndex].schedule_id.name}
                {
                  data.games[currentGameIndex].points[currentPointIndex]
                    .game_order
                }
                {data.games[currentGameIndex].game_round}
              </span>
            </p>
            <p className="flex justify-between text-[14px]">
              <span>比賽編號: {data.games[currentGameIndex].game_number}</span>
              {currentMatchIndex > -1 &&
                data.games[currentGameIndex].points[currentPointIndex]
                  .game_status === "starting" && (
                  <span>
                    第
                    {
                      data.games[currentGameIndex].points[currentPointIndex]
                        .point_number
                    }
                    點 第{currentMatchIndex + 1}局
                  </span>
                )}
            </p>
          </div>
          <div className="flex w-[50px] h-full text-base justify-end items-center gap-2">
            <RightMenu
              games={data.games}
              seletedIndex={currentGameIndex}
              handleSelectGame={handleSelectGame}
              onGameIdDrawerOpen={() =>
                handleGameIdDrawerOpen(data.games[currentGameIndex]._id)
              }
              onGameExcelDownload={() =>
                handleGameExcelDownload(data.games[currentGameIndex])
              }
              placeId={placeId}
            />
          </div>
        </div>

        {data.games[currentGameIndex].game_status !== "finished" ? (
          <div className="flex flex-1">
            <div className="w-1/2 text-center">
              <div className="flex flex-col items-center justify-center h-[40%] border-r-[1px] border-primary_content_bg_100 p-2">
                <div className="flex justify-center w-full font-bold text-[16px] leading-4">
                  <TruncateText
                    text={
                      data.games[currentGameIndex].points[currentPointIndex]
                        .team_A.name
                    }
                    maxWidth={"152px"}
                  />
                </div>
                <TruncateText
                  text={data.games[currentGameIndex].points[
                    currentPointIndex
                  ].team_A_players
                    ?.map((player) => player.name)
                    .join(", ")}
                  maxWidth={"152px"}
                />
              </div>
              <div className="flex h-[30%]">
                <div className="flex-1 p-2 border-y-[1px] border-r-[1px] border-primary_content_bg_100 relative">
                  <span className="absolute text-[12px] top-0 left-1">P</span>
                  <span className="font-bold">
                    {data.games[currentGameIndex].team_A_win_count}
                  </span>
                </div>
                <div className="flex-1 p-2 border-y-[1px] border-r-[1px] border-primary_content_bg_100 relative">
                  <span className="absolute text-[12px] top-0 left-1">M</span>
                  <span className="font-bold">
                    {
                      data.games[currentGameIndex].points[currentPointIndex]
                        .team_A_win_count
                    }
                  </span>
                </div>
              </div>
              <div className="flex h-[30%]">
                <div className="flex-1 p-2 border-b-[1px] border-r-[1px] border-primary_content_bg_100">
                  <span className="font-bold">{match_team_A_score}</span>
                </div>
              </div>
            </div>
            <div className="w-1/2 text-center">
              <div className="flex flex-col items-center justify-center h-[40%] border-r-[1px] border-primary_content_bg_100 p-2">
                <div className="flex justify-center w-full font-bold text-[16px] leading-4">
                  <TruncateText
                    text={
                      data.games[currentGameIndex].points[currentPointIndex]
                        .team_B.name
                    }
                    maxWidth={"152px"}
                  />
                </div>
                <TruncateText
                  text={data.games[currentGameIndex].points[
                    currentPointIndex
                  ].team_B_players
                    ?.map((player) => player.name)
                    .join(", ")}
                  maxWidth={"152px"}
                />
              </div>
              <div className="flex h-[30%]">
                <div className="flex-1 p-2 border-y-[1px] border-r-[1px] border-primary_content_bg_100 relative">
                  <span className="absolute text-[12px] top-0 left-1">P</span>
                  <span className="font-bold">
                    {data.games[currentGameIndex].team_B_win_count}
                  </span>
                </div>
                <div className="flex-1 p-2 border-y-[1px] border-r-[1px] border-primary_content_bg_100 relative">
                  <span className="absolute text-[12px] top-0 left-1">M</span>
                  <span className="font-bold">
                    {
                      data.games[currentGameIndex].points[currentPointIndex]
                        .team_B_win_count
                    }
                  </span>
                </div>
              </div>
              <div className="flex h-[30%]">
                <div className="flex-1 p-2 border-b-[1px] border-r-[1px] border-primary_content_bg_100">
                  <span className="font-bold">{match_team_B_score}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1">
            <div className="w-1/2 text-center">
              <div className="flex flex-col justify-center h-[40%] border-r-[1px] border-b-[1px] border-primary_content_bg_100 p-2">
                <div className="w-full  font-bold text-[16px] leading-4">
                  <TruncateText
                    text={
                      data.games[currentGameIndex].points[currentPointIndex]
                        .team_A.name
                    }
                    maxWidth={"152px"}
                  />
                </div>
                {data.games[currentGameIndex].schedule_id.game_rule === 1 && (
                  <div className="w-full text-[14px]">
                    <TruncateText
                      text={data.games[currentGameIndex].points[
                        currentPointIndex
                      ].team_A_players
                        ?.map((player) => player.name)
                        .join(", ")}
                      maxWidth={"152px"}
                    />
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-center h-[20%] border-r-[1px]  font-bold text-[18px] border-primary_content_bg_100">
                {data.games[currentGameIndex].winner ===
                  data.games[currentGameIndex].team_A_id && "winner"}
              </div>
              <div className="flex flex-col justify-center h-[40%] border-r-[1px] border-b-[1px] font-bold text-[18px] border-primary_content_bg_100">
                {data.games[currentGameIndex].gamesGroup_id.point_rule.length >
                1
                  ? data.games[currentGameIndex].team_A_score
                  : data.games[currentGameIndex].points[0].team_A_score}
              </div>
            </div>
            <div className="w-1/2 text-center">
              <div className="flex flex-col justify-center h-[40%] border-r-[1px] border-b-[1px] border-primary_content_bg_100 p-2">
                <div className="w-full  font-bold text-[16px] leading-4">
                  <TruncateText
                    text={
                      data.games[currentGameIndex].points[currentPointIndex]
                        .team_B.name
                    }
                    maxWidth={"152px"}
                  />
                </div>
                {data.games[currentGameIndex].schedule_id.game_rule === 1 && (
                  <div className="w-full text-[14px]">
                    <TruncateText
                      text={data.games[currentGameIndex].points[
                        currentPointIndex
                      ].team_B_players
                        ?.map((player) => player.name)
                        .join(", ")}
                      maxWidth={"152px"}
                    />
                  </div>
                )}
              </div>
              <div className="flex flex-col justify-center h-[20%] font-bold text-[18px] border-primary_content_bg_100">
                {data.games[currentGameIndex].winner ===
                  data.games[currentGameIndex].team_B_id && "winner"}
              </div>
              <div className="flex flex-col justify-center h-[40%] border-b-[1px] font-bold text-[18px] border-primary_content_bg_100">
                {data.games[currentGameIndex].gamesGroup_id.point_rule.length >
                1
                  ? data.games[currentGameIndex].team_B_score
                  : data.games[currentGameIndex].points[0].team_B_score}
              </div>
            </div>
          </div>
        )}
        <div className="flex w-full h-[1.5rem] text-[12px] leading-3 text-text_color_100 gap-5 items-center justify-center overflow-hidden px-2">
          <span className="flex gap-1 items-center">
            <ClockIcon className="w-4 h-4" />
            {
              data.games[currentGameIndex].points[currentPointIndex].time
                .time_name
            }
          </span>
          <span className="flex gap-1 items-center">
            <ViewColumnsIcon className="w-4 h-4" />
            {
              data.games[currentGameIndex].points[currentPointIndex].place
                .place_name
            }
          </span>
        </div>
      </div>
    </>
  );
}

export default PointCard;
