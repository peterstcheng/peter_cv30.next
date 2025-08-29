"use client";
import React from "react";

const GameCard = ({ game, selectedTeamName, handleRouterPush = null }) => {
  return (
    <div
      className="flex flex-col w-full bg-white border border-gray-300 rounded-[5px] p-4 mb-4 items-start gap-2"
      onClick={() => {
        const teamName = selectedTeamName.split(" - ");
        const _teamSide = game.team_A_name === teamName[0] ? "A" : "B";
        if (handleRouterPush) handleRouterPush(game.gameId, _teamSide);
      }}
    >
      <div className="flex text-xl text-primary_900 justify-center items-start gap-2">
        {/* 比賽名稱 */}
        <p className="font-semibold mb-1">{game.scheduleName}</p>
        <p className="font-semibold mb-1">{game.groupName}</p>

        {/* GAME Number - Round */}
        <p className=" mb-4">{game.game_round + "-" + game.game_number}</p>
      </div>
      {/* 雙方隊伍 */}
      <div className="flex flex-col items-start">
        <div>
          <p className="text-gray-800">{game.team_A_name}</p>
        </div>
        <div>
          <p className="text-gray-800">{game.team_B_name}</p>
        </div>
      </div>
      {/* 比賽時間及地點 */}
      <div className="flex w-full text-base text-primary_900 justify-between">
        {/* 比賽名稱 */}
        <p className="font-semibold mb-1">{game.time_name}</p>
        <p className="font-semibold mb-1">{game.place_name}</p>
      </div>
    </div>
  );
};

export default GameCard;
