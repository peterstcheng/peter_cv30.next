"use client";
import React, { useState, useEffect, useCallback, use } from "react";
import StartingGameInfoCard from "@/components/dashboard/overview/monitor/StartingGameInfoCard.jsx";
import NextGameInfoCard from "@/components/dashboard/overview/monitor/NextGameInfoCard.jsx";

import { getCookie, setCookie } from "cookies-next";
import { defaultSocket } from "@/atoms/socket.js";

import { getNodeApi, postNodeApi } from "@/lib/adminApi";

function page() {
  const courtColumnWidth = "w-[32rem]";
  const gameRowHeight = "h-[10rem]";
  const event_id = getCookie("event_id");

  // 2024-07-05 新增
  // 存取 賽事場地資料
  const [place, setPlace] = useState([]);
  // 存取 比賽資訊
  const [gameInfo, setGameInfo] = useState([]);

  // 2024-07-05 新增
  useEffect(() => {
    async function fetchPlace() {
      try {
        const { data } = await getNodeApi(
          `/api/place/findPlacesByEvent/${event_id}`
        );
        const _places = data.data.map((place) => {
          return place._id.toString();
        });
        // console.log("_places", _places);

        setPlace([..._places]);
      } catch (err) {
        console.log(err);
      }
    }
    fetchPlace();
  }, []);

  // 2024-07-05 新增
  // 以 event_id 、 place_id 、 status == "starting || preparing" 查詢比賽資訊
  useEffect(() => {
    async function fetchGameInfo() {
      const place_ids = [...place]; // 多個 place_id

      try {
        const promises = place_ids.map((place_id) =>
          postNodeApi("/api/games/byEventPlaceStatus", {
            event_id,
            place_id,
          })
        );

        const results = await Promise.all(promises);
        // console.log("results", results);

        const data = results.map((result) => result.data.data);
        console.log("setGameInfo", data);
        setGameInfo([...data]);
      } catch (err) {
        console.log(err);
      }
    }
    fetchGameInfo();

    // 每一分鐘更新一次
    const interval = setInterval(() => {
      fetchGameInfo();
    }, 5000);
    // 移除 interval
    return () => clearInterval(interval);
  }, [place]);

  return (
    <div className="flex flex-wrap w-full h-full justify-between items-start p-4 gap-4 overflow-auto">
      {gameInfo.map((game, gIdx) => (
        <div key={gIdx} className="flex flex-col gap-2 shadow-xl">
          <p className="flex w-full font-bold text-[28px] justify-center">
            {game ? game[0]?.place_id?.place_name : `場地${gIdx + 1}`}
          </p>
          <StartingGameInfoCard
            game={game}
            gIdx={0}
            ccWidth={courtColumnWidth}
            trHeight={gameRowHeight}
          />
          <NextGameInfoCard
            game={game}
            gIdx={0}
            ccWidth={courtColumnWidth}
            trHeight={gameRowHeight}
          />
        </div>
      ))}
    </div>
  );
}

export default page;
