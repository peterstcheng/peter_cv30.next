"use client";
import React, { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation.js";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/frontApi";

import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";

function page() {
  const pathname = usePathname();
  // 查詢選單列表
  const searchItemList = ["查詢賽程", "依選手查詢", "依場地查詢"];

  // 查詢的賽事id
  const [eventId, setEventId] = useState("");

  // 目前選擇的查詢選項 index
  const [nowSearchItemIndex, setNowSearchItemIndex] = useState(0);

  // 賽事下的所有 賽程 schedules
  const [dbSchedules, setDbSchedules] = useState(null);
  // 目前選擇的 賽程
  const [nowScheduleId, setNowScheduleId] = useState("");

  // 賽程下的所有 賽制組合 TypesGroup
  const [dbTypesGroups, setDbTypesGroups] = useState(null);
  // 目前選擇的 賽制組合
  const [nowTypesGroupId, setNowTypesGroupId] = useState("");
  const [nowTypesGroupIndex, setNowTypesGroupIndex] = useState(0);

  // 賽制組合下的所有 比賽組合 gamesGroup
  const [dbGamesGroups, setDbGamesGroups] = useState(null);

  // 比賽組合下的所有 比賽 games
  const [dbGames, setDbGames] = useState([]);

  const [testCell, setTestCell] = useState([]);

  // 從 URL 中取得 pathname
  useEffect(() => {
    const pathnameArr = pathname.split("/");
    // console.log("pathnameArr", pathnameArr);
    // 限定第 2 個資料是 id -> ["", "events", "id"]
    setEventId(pathnameArr[2]);
  }, [pathname]);

  // 取得賽事中 所有 賽程
  useEffect(() => {
    async function findSchedules() {
      try {
        const _dbSchedules = await getNodeApi(
          `/api/schedules/findall/${eventId}`
        );
        const _schedules = _dbSchedules.data.data;
        // console.log("_schedules", _schedules);
        const scheduleList = _schedules.map((schedule) => {
          return {
            _id: schedule._id,
            name: schedule.name,
            type: "schedule",
          };
        });
        setDbSchedules([...scheduleList]);
        // 預設第一組 schedule id
        setNowScheduleId(scheduleList[0]._id);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (eventId) findSchedules();
  }, [eventId]);

  // 取得賽程中所有 賽制組合 TypesGroup
  useEffect(() => {
    async function findTypesGroup() {
      try {
        const _dbTypesGroup = await getNodeApi(
          `/api/typesGroup/bySchedule/${nowScheduleId}`
        );
        const _typesGroups = _dbTypesGroup.data.data;
        console.log("_TypesGroup", _typesGroups);
        const typesGroupList = _typesGroups.map((typesGroup) => {
          return {
            _id: typesGroup._id,
            name: typesGroup.name,
            type: "typesGroup",
          };
        });
        setDbTypesGroups([...typesGroupList]);
        setNowTypesGroupId(typesGroupList[0]._id);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (nowScheduleId) findTypesGroup();
  }, [nowScheduleId]);

  // 取得賽制組中所有 比賽組合
  useEffect(() => {
    async function findGamesGroup() {
      try {
        const _dbGamesGroup = await getNodeApi(
          `/api/gamesGroup/byTypesGroup/${nowTypesGroupId}`
        );
        const _gamesGroups = _dbGamesGroup.data.data;
        console.log("_gamesGroups", _gamesGroups);
        const gamesGroupList = _gamesGroups.map((gamesGroup) => {
          return {
            _id: gamesGroup._id,
            name: gamesGroup.name,
            order: gamesGroup.order,
            isCycle: gamesGroup.group_type[0].isCycle,
            type: "gamesGroup",
          };
        });
        setDbGamesGroups([...gamesGroupList]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (nowTypesGroupId) findGamesGroup();
  }, [nowTypesGroupId]);

  // 取得比賽組合所有 比賽
  useEffect(() => {
    async function findGames(gamesGroup) {
      console.log("gamesGroup", gamesGroup);
      // gamesGroup id
      const id = gamesGroup._id;
      const name = gamesGroup.name;
      const isCycle = gamesGroup.isCycle;
      try {
        const _dbGames = await getNodeApi(`/api/games/byGamesGroup/${id}`);
        const games = _dbGames.data.data;
        console.log("games", games);

        console.log("1");
        let _GroupedGames = {
          gamesGroupId: id,
          gamesGroupName: name,
          isCycle: isCycle,
          games: [...games],
        };
        setDbGames((prevGame) => [...prevGame, { ..._GroupedGames }]);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (dbGamesGroups) {
      const promises = dbGamesGroups.map((item) => {
        // 將每個物件轉換為 Promise
        return findGames({ ...item });
      });
      // 使用 Promise.all 等待所有 Promise 完成
      Promise.all(promises)
        .then((ids) => {
          console.log("Games 搜集完成！");
          // 在這裡處理所有 ID 的邏輯
        })
        .catch((error) => {
          console.error("發生錯誤！", error);
        });
    }
  }, [dbGamesGroups]);

  useEffect(() => {
    if (dbGames.length) {
      console.log("dbGames", dbGames);
    }
  }, [dbGames]);

  // 處理選擇的 scheduleId
  const handleSelectScheduleId = (type, value) => {
    console.log("type:", type, "value", value);
    const _id = value.team_id;
    setDbGames([]);
    setNowScheduleId(_id);
  };

  // 測試 Column
  const teams = [0, 1, 2, 3, 4];
  function Column({ outIdx }) {
    return (
      <div className="flex">
        {teams.map((team, inIdx) => (
          <div
            key={inIdx}
            className="w-[5rem] h-[5rem] border-b-[1px] border-l-[1px] border-blue-100 p-1"
          >
            {outIdx == inIdx ? null : `${outIdx}, ${inIdx}`}
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      {/* container */}
      <div className="flex flex-col w-full h-full bg-primary_content_bg_100 overflow-y-auto">
        {/* 查詢選單 */}
        <div
          className={`flex flex-col lg:flex-row w-full h-max px-4 py-2 bg-white gap-2 lg:gap-8`}
        >
          <span className="font-bold">112年神貓背羽球錦標賽</span>
          <div className="flex w-max gap-4 lg:gap-8">
            {searchItemList.map((item, idx) => (
              <span
                key={idx}
                style={{
                  color: nowSearchItemIndex == idx ? "#343A40" : "#AEB6BF",
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
        {/* 賽程選單 */}
        <div className="flex flex-col w-full h-max p-4 bg-primary_content_bg_100 gap-4 lg:px-[15rem]">
          <div className={`w-full lg:w-1/4`}>
            <AutoInputSelect
              datas={dbSchedules ? [...dbSchedules] : []}
              isSelect
              defaultValue={dbSchedules && dbSchedules[0].name}
              onChange={handleSelectScheduleId}
            />
          </div>
          {/* 賽制組合選單 */}
          <div className="flex w-full max-w-full overflow-auto">
            <div className="flex w-max gap-4">
              {dbTypesGroups &&
                dbTypesGroups.map((typesGroup, tIdx) => (
                  <button
                    key={tIdx}
                    className={`w-max rounded-[33px] bg-white p-2`}
                    style={{
                      color: nowTypesGroupIndex == tIdx ? "#125C66" : "#A1CCDB",
                    }}
                  >
                    {typesGroup.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
        {/* 比賽們 */}
        <div className="w-full h-max bg-green-100">
          <div className="flex flex-col w-full max-w-full h-[40rem] bg-green-100 overflow-auto">
            <div className="flex flex-col w-max">
              {teams.map((teams, outIdx) => (
                <Column key={outIdx} outIdx={outIdx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default page;
