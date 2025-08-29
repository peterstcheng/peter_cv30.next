"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image.js";

import AutoInputSelect4SearchBySchedule from "@/components/mui/AutoInputSelect4SearchBySchedule.jsx";

import PlaceBlock from "@/components/user/search/placesGames/PlaceBlock.jsx";
import { getNodeApi, postNodeApi } from "@/lib/frontApi";

import { getCookie } from "cookies-next";

function pages() {
  const status = [
    { _id: "preparing", name: "準備中" },
    { _id: "starting", name: "進行中" },
    { _id: "finished", name: "已結束" },
  ];

  // cookies userEventId
  const event_id = getCookie("userEventId");
  // cookies userEventName
  const event_name = getCookie("userEventName");

  // event name
  const [eventName, setEventName] = useState("");
  // date
  const [dateDates, setDateDates] = useState([]);
  // selected date
  const [selectedDate, setSelectedDate] = useState(null);
  // places
  const [placesDatas, setPlacesDatas] = useState([]);
  // selected place
  const [selectedPlace, setSelectedPlace] = useState("");
  // selected status
  const [selectedStatus, setSelectedStatus] = useState(null);
  // games
  const [gamesDatas, setGamesDatas] = useState([]);

  // find index
  const [findIndex, setFindIndex] = useState(0);

  // await getNodeApi to get event date
  useEffect(() => {
    async function findEvent() {
      try {
        const event = await getNodeApi(`/api/events/${event_id}`);
        const datas = event.data.data;
        // console.log("datas", datas);
        // date
        const dateArr = [...datas.date];
        // format date
        const formatDates = dateArr.map((date, idx) => ({
          _id: date,
          name: date,
          type: "date",
        }));
        setDateDates([...formatDates]);
        setSelectedDate(formatDates[0]);
      } catch (err) {
        console.log(err);
      }
    }

    findEvent();
  }, [event_id]);

  // await getNodeApi to get places data
  useEffect(() => {
    async function findPlaces() {
      try {
        const places = await getNodeApi(
          `/api/place/findPlacesByEvent/${event_id}`
        );
        const datas = places.data.data;
        // console.log("datas", datas);

        // format datas
        const formatPlaces = datas.map((data, idx) => ({
          _id: data._id,
          name: data.place_name,
          type: "place",
        }));
        setPlacesDatas([...formatPlaces]);

        const status = ["準備中", "進行中", "已結束"];
        const formatState = status.map((s, sId) => ({
          _id: s,
          name: s,
          type: "status",
        }));

        setSelectedStatus("");
      } catch (err) {
        console.log(err);
      }
    }

    findPlaces();
  }, [event_id]);

  // await postNodeApi to get games data group by place
  useEffect(() => {
    async function findGames() {
      // console.log("start find game", selectedDate);
      try {
        const games = await postNodeApi(`/api/games/byEventDateStatus`, {
          event_id: event_id,
          event_date: selectedDate.name,
          place_id: selectedPlace._id,
          status: selectedStatus._id,
          find_index: findIndex,
        });
        const datas = games.data.data;
        // console.log("datas", datas);
        // format datas
        const formatDatas = datas.map((item) => {
          // sort by item.games.time_name
          item.games.sort((a, b) => {
            if (a.time_id.time_name < b.time_id.time_name) {
              return -1;
            }
            if (a.time_id.time_name > b.time_id.time_name) {
              return 1;
            }
            return 0;
          });

          const details = item.games.map((game) => {
            const returnData = {
              game_id: game.game_id,
              game_date: game.game_date,
              name: game.schedule_id.name + " " + game.gamesGroup_id.order, // 根據需要，可以添加自定義名稱
              game_number: game.game_number,
              game_round: game.game_round,
              team_A_id: game.team_A_id,
              team_B_id: game.team_B_id,
              winner: game.winner,
              game_status: game.game_status,
              team_A_score: game.team_A_score,
              team_B_score: game.team_B_score,
              place_id: game.place_id._id,
              place_name: game.place_id.place_name,
              time_name: game.time_id.time_name,
            };

            return returnData;
          });
          return details;
        });

        console.log("formatDatas", formatDatas);
        // 存入資料時帶入新資料而非直接覆蓋
        if (findIndex === 0) {
          setGamesDatas([...formatDatas]);
        } else {
          setGamesDatas((preGames) => [...preGames, ...formatDatas]);
        }

        // 更新 findIndex
        const _nextIndex = games.data.next_index;
        if (_nextIndex != -1) {
          setFindIndex(_nextIndex);
        }
      } catch (err) {
        console.log(err);
      }
    }

    if (selectedDate) {
      findGames();
    }
  }, [selectedStatus, selectedDate, selectedPlace, findIndex]);

  // 換日期
  const handleSelectDate = (block, newValue) => {
    newValue.name = newValue.label;
    setSelectedDate(newValue);
    setFindIndex(0);
  };

  // 換狀態
  const handleSelectStatus = (block, newValue) => {
    newValue.name = newValue.label;
    setSelectedStatus(newValue);
    setFindIndex(0);
  };

  // 換場地
  const handleSelectPlace = (block, newValue) => {
    newValue.name = newValue.label;
    setSelectedPlace(newValue);
    setFindIndex(0);
  };

  return (
    <div className="flex flex-col w-full h-max max-f-full overflow-auto px-4 py-2">
      <div className="flex flex-col w-full my-8 gap-4">
        <AutoInputSelect4SearchBySchedule
          optiondatas={[...dateDates]}
          placeholder="請選擇日期"
          defaultValue={selectedDate ? selectedDate.name : ""}
          handleChange={handleSelectDate}
        />
        <AutoInputSelect4SearchBySchedule
          optiondatas={[...status]}
          placeholder="請選擇狀態"
          defaultValue={selectedStatus ? selectedStatus.name : ""}
          handleChange={handleSelectStatus}
        />
        <AutoInputSelect4SearchBySchedule
          optiondatas={[...placesDatas]}
          placeholder="請選擇場地"
          defaultValue={selectedPlace ? selectedPlace.name : ""}
          handleChange={handleSelectPlace}
        />
      </div>
      <div className="flex flex-col w-full h-max gap-4">
        {gamesDatas.map((g, gId) => (
          <PlaceBlock
            key={gId}
            placeName={g[0].place_name}
            place_id={g[0].place_id}
            games={[...g]}
          />
        ))}
      </div>
    </div>
  );
}

export default pages;
