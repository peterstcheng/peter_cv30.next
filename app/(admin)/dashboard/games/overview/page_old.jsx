"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image.js";

import { getCookie, setCookie } from "cookies-next";
import { useRecoilState, useRecoilValue } from "recoil";
import webSocket from "socket.io-client";

// 自製的 Hooks or Atom or 元件 or UI
import { defaultSocket } from "@/atoms/socket.js";
import { RectangleStackIcon } from "@heroicons/react/24/outline";

import { useDisclosure } from "@chakra-ui/react";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

import GameCard from "@/components/dashboard/overview/game/GameCard.jsx";
import GameIdDrawer from "@/components/dashboard/gameManage/gameIdDrawer.jsx";
import GameTimeAndPlaceFilterModal from "@/components/dashboard/overview/game/GameTimeAndPlaceFilterModal.jsx";
import StatusButton from "@/components/dashboard/overview/game/statusButton.js";
import NoDatasSymbol from "@/components/dashboard/thereIsNoDatas/noDatasSymbol.jsx";
import LoadingSymbol from "@/components/dashboard/thereIsNoDatas/loadingSymbol.jsx";
import { parseUrl } from "next/dist/shared/lib/router/utils/parse-url.js";

function page() {
  const eventId = getCookie("event_id");
  // 場地 行寬、高
  const courtColumnWidth = "w-[16rem]";
  const courtColumnHeight = "h-[3rem]";
  // 時間 列寬、高
  const timeRowWidth = "w-[4.5rem]";
  const timeRowHeight = "h-[10rem]";
  const gameRowHeight = "h-[10rem]";

  //TODO:
  // 場地
  const [dbPlacesList, setDbPlacesList] = useState([]);
  // db games 資料
  const [games, setGames] = useState([]);
  const [points, setPoints] = useState([]);
  const [dbPoints, setDbPoints] = useState([]);
  const [gamesNextIndex, setGamesNextIndex] = useState(0);
  const [gamesTimeIdNextIndex, setGamesTimeIdNextIndex] = useState(0);
  const [gamesTimeIdArr, setGamesTimeIdArr] = useState([]);
  const [gamesTimeNameArr, setGamesTimeNameArr] = useState([]);

  const [selectGameId, setSelectGameId] = useState("");

  // 篩選
  const [filteredPlaceIndexArr, setFilteredPlaceIndexArr] = useState(null);
  const [filterPlaceIndexArr, setFilterPlaceIndexArr] = useState(null);

  // 現在篩選日期index
  // 日期
  const [dbDateList, setDbDateList] = useState(null);
  const [nowFilterDateIndex, setNowFilterDateIndex] = useState(0);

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
    if (ws && gamesNextIndex == -1) {
      //連線成功在 console 中打印訊息
      console.log("success connect!");
      //設定監聽
      initWebSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws, gamesNextIndex, dbPoints]);

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("gameUpdated", (data) => {
      const _wsMatchData = data.datas._doc || data.datas;
      // console.log("data", data);
      console.log("ws", _wsMatchData);
      console.log(`比賽排成更新請重新整理`);

      const gameId = _wsMatchData._id;
      const placeIndex = _wsMatchData.place_id.place_index;
      const timeIndex = _wsMatchData.time_id.time_index;
      // console.log("points", points, placeIndex, timeIndex);
      const wspdateData = points[timeIndex][placeIndex].game_ids.map((game) => {
        if (gameId == game._id) {
          return _wsMatchData;
        }
        return game;
      });

      let wsUpdateGames = [...points];
      wsUpdateGames[timeIndex][placeIndex].game_ids = [...wspdateData];
      console.log("wsUpdateGames", wsUpdateGames);

      setDbPoints([...wsUpdateGames]);
    });

    return () => {
      ws.off("gameUpdated");
    };
  };

  // 展開 比賽資訊
  const {
    isOpen: isFullGameInFoDrawerOpen,
    onOpen: onFullGameInFoDrawerOpen,
    onClose: onFullGameInFoDrawerClose,
  } = useDisclosure();

  // 展開 篩選資訊
  const {
    isOpen: isFilterOpen,
    onOpen: onFilterOpen,
    onClose: onFilterClose,
  } = useDisclosure();

  // 透過 event_id 查詢 event 中擁有的日期
  useEffect(() => {
    async function findEvent() {
      try {
        const dbEvent = await getNodeApi(`/api/events/${eventId}`);
        const event = dbEvent.data.data;
        const _dateArr = [...event.date].map((date, dIdx) => {
          return {
            _id: dIdx,
            name: date,
            type: "date",
          };
        });
        // 取得查詢的日期
        const cookieDateIndex = getCookie("nowFilterDateIndex");
        // 如果有查詢過的日期，則顯示查詢過的日期
        if (cookieDateIndex) {
          setNowFilterDateIndex(cookieDateIndex);
        } else {
          if (_dateArr.length > 0) {
            setCookie("nowFilterDateIndex", 0);
          }
        }
        console.log("date", _dateArr);
        setDbDateList([..._dateArr]);
        // console.log("event", [...event.courts]);
      } catch (err) {
        console.log("err", err);
      }
    }
    findEvent();
  }, [eventId]);

  // 透過 event_id 查詢 所屬場地
  useEffect(() => {
    async function findPlace() {
      try {
        // 從 place 中 找出 場地陣列
        const dbPlaces = await getNodeApi(
          `/api/place/findPlacesByEvent/${eventId}`
        );
        const places = dbPlaces.data.data;
        // console.log("places", places);

        // 處理要顯示的場地名稱
        const placeNameArr = places.map((place) => {
          const _returnData = {
            name: place.place_name,
            place_index: place.place_index,
            state: place.place_index,
            isCheck: true,
          };
          return _returnData;
        });
        // console.log("placeNameArr", placeNameArr);

        // 初始化的場地資料
        setDbPlacesList([...placeNameArr]);
        // 給篩選使用的場地資料
        setFilterPlaceIndexArr([...placeNameArr]);
        // 給篩選使用的初始化被選擇的場地 -> [0,1,2,3,...]
        const _filteredPlaceIndexArr = placeNameArr.map((place) => place.state);
        // console.log("_filteredPlaceIndexArr", _filteredPlaceIndexArr);
        // 取得篩選過的場地
        const cookiePlaceIndex = getCookie("placeIndex");
        // console.log("cookiePlaceIndex", cookiePlaceIndex);

        // 2024-09-05 chou 調整
        // 將檢查是否有 cookiePlaceIndex 前移，避免 cookiePlaceIndex 為空時，會導致程式出錯
        // 如果有篩選過的場地，則顯示篩選過的場地
        if (cookiePlaceIndex) {
          const str = cookiePlaceIndex;
          const arr = str
            .substring(1, str.length - 1)
            .split(",")
            .map(Number);

          console.log("arr", arr);

          setFilteredPlaceIndexArr([...arr]);
          // 如果沒有篩選過的場地，則顯示全部場地
        } else {
          setFilteredPlaceIndexArr([..._filteredPlaceIndexArr]);
        }
      } catch (err) {
        console.log("err", err);
      }
    }
    findPlace();
  }, [eventId]);

  // 透過 event_id 查詢 所屬時間
  useEffect(() => {
    async function findTime() {
      try {
        // 從 place 中 找出 場地陣列
        const dbTimes = await postNodeApi(
          `/api/times/findTimesByEventAndDate`,
          { event_id: eventId, time_date: dbDateList[nowFilterDateIndex].name }
          // { event_id: eventId, time_date: "2023-12-17" }
        );
        const times = dbTimes.data.data;
        // 要顯示的時間序列名稱
        const timeNameArr = times.map((time) => {
          const _returnData = time.time_name;
          return _returnData;
        });
        // 要顯示的時間序列 id
        const timeIdArr = times.map((time) => {
          const _returnData = time._id;
          return _returnData;
        });
        setGamesTimeIdArr([...timeIdArr]);
        setGamesTimeNameArr([...timeNameArr]);
        // console.log("timeNameArr", timeNameArr);
        // console.log("timeIdArr", timeIdArr);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (dbDateList) findTime();
  }, [eventId, dbDateList, nowFilterDateIndex]);

  // 從 場地id array 找到 games

  // 處理找到 Points 處理成 可以顯示的 Games
  useEffect(() => {
    // console.log("start", gamesNextIndex, gamesTimeIdNextIndex);
    async function findGame() {
      try {
        const dbPointsFindByTimeId = await postNodeApi(
          `/api/points/findPointsBySingleTimeId`,
          {
            timeId: gamesTimeIdArr[gamesTimeIdNextIndex],
            find_index: gamesNextIndex,
          }
        );

        // console.log("dbPointsFindByTimeId", dbPointsFindByTimeId.data.data);
        // 將資料按 place_id 分組
        const data = [...dbPointsFindByTimeId.data.data];
        // 將資料按 place_id 分組
        const groupedData = data
          .filter((item) => item.place_id)
          .reduce((acc, current) => {
            const key = current.place_id._id;
            if (!acc[key]) {
              acc[key] = [];
            }
            acc[key].push(current);
            return acc;
          }, {});

        // 比較 game_id，只保留每組中的一個資料，並透過 place_index 排序

        const uniqueData = Object.values(groupedData)
          .map((group) => {
            const uniqueGameIds = new Set();

            return group.filter((item) => {
              if (!uniqueGameIds.has(item.game_id._id)) {
                // console.log("true");
                uniqueGameIds.add(item.game_id._id);
                return true;
              }
              return false;
            });
          })
          .flat();

        const sortedGroup = uniqueData.sort(
          (a, b) => a.place_id.place_index - b.place_id.place_index
        ); // 按 place_index 排序

        // console.log("sortedGroup", sortedGroup);

        const mergedData = sortedGroup.reduce((acc, curr) => {
          const existingItem = acc.find(
            (item) => item.place_id._id === curr.place_id._id
          );
          if (existingItem) {
            existingItem.game_ids.push(curr.game_id);
          } else {
            acc.push({
              place_id: curr.place_id,
              game_ids: [curr.game_id],
            });
          }
          return acc;
        }, []);
        // console.log("mergedData", mergedData);

        const newData = [...mergedData];

        for (let i = 0; i < dbPlacesList.length; i++) {
          // console.log(i);
          if (mergedData.length == 0) {
            // const missingPlaces = new Array(6).fill({});
            newData.push({
              place_id: {
                place_index: i,
              },
              game_id: [],
            });
          } else {
            if (!newData[i]) {
              // console.log("null", i);

              newData.push({
                place_id: {
                  place_index: i,
                },
                game_id: [],
              });
            } else {
              if (newData[i].place_id.place_index !== i) {
                // console.log("!=i", i);

                newData.splice(i, 0, {
                  place_id: {
                    place_index: i,
                  },
                  game_id: [],
                }); // 在不合的位置上加入一個空物件
              }
            }
          }
        }

        // console.log("newData", newData);

        setDbPoints((prevPoints) => [...prevPoints, [...newData]]);
        setPoints((prevPoints) => [...prevPoints, [...newData]]);

        setGamesNextIndex(dbPointsFindByTimeId.data.next_index);
        if (gamesTimeIdArr.length - 1 != gamesTimeIdNextIndex) {
          setGamesTimeIdNextIndex(gamesTimeIdNextIndex + 1);
          setGamesNextIndex(0);
        }
      } catch (err) {
        console.log("err", err);
      }
    }
    if (gamesTimeIdArr.length && gamesNextIndex != -1) findGame();
  }, [gamesTimeIdArr, gamesNextIndex, gamesTimeIdNextIndex]);

  // 處理篩選
  useEffect(() => {
    // if (fakeFilter && filterPlaceIndexArr) {
    if (filteredPlaceIndexArr && gamesNextIndex == -1) {
      console.log("_filterPlaceIndexArr1", filteredPlaceIndexArr);

      // 要篩選的 場地編號陣列

      const searchPlaceIndexArr = [...filteredPlaceIndexArr];

      console.log("searchPlaceIndexArr", searchPlaceIndexArr);

      // 找出 在初始化場地陣列中有要篩選的場地
      const filteredDataOfPlaces = dbPlacesList.filter((item) =>
        searchPlaceIndexArr.includes(item.place_index)
      );

      // 找出 在初始化比賽中有要篩選的場地的比賽
      const filteredDataOfPoints = dbPoints.map((item) =>
        item.filter((game) =>
          searchPlaceIndexArr.includes(game.place_id.place_index)
        )
      );

      setDbPlacesList([...filteredDataOfPlaces]);
      setPoints([...filteredDataOfPoints]);
      console.log("filteredDataOfPoints", filteredDataOfPoints);

      // 處理 場地checkbox 中的資料
      if (filterPlaceIndexArr && filterPlaceIndexArr.length) {
        const newFilterPlaceData = filterPlaceIndexArr.map((item) => {
          if (!searchPlaceIndexArr.includes(item.place_index)) {
            return {
              ...item,
              isCheck: false,
            };
          }
          return {
            ...item,
            isCheck: true,
          };
        });

        // console.log("newFilterPlaceData", newFilterPlaceData);
        setFilterPlaceIndexArr([...newFilterPlaceData]);
      }
    }
  }, [filteredPlaceIndexArr, gamesNextIndex]);

  // 處理 展開 比賽資訊
  const handleOpenGameIdDrawer = (id) => {
    onFullGameInFoDrawerOpen();
    setSelectGameId(id);
  };

  // 處理 關閉 比賽資訊
  const handleCloseGameIdDrawer = (id) => {
    onFullGameInFoDrawerClose();
    // setSelectGameId("");
  };

  // 篩選
  const handleFilterOpen = () => {
    onFilterOpen();
    // setFakeFilter(!fakeFilter);
  };

  // 處理選擇日期時的變更
  const onDateFilterChange = (type, value) => {
    // const selectedDateIndex = value ? value.team_id : 0;
    const selectedDateIndex = value ? value.team_id : 0;
    // console.log("selectedDateIndex", selectedDateIndex);

    if (selectedDateIndex != nowFilterDateIndex) {
      setNowFilterDateIndex(selectedDateIndex);
      setCookie("nowFilterDateIndex", selectedDateIndex);
      setDbPoints([]);
      setPoints([]);
      setGamesTimeIdArr([]);
      setGamesNextIndex(0);
      setGamesTimeIdNextIndex(0);
    }
  };

  // 處理選擇查詢場地時的變更
  const onPlaceFilterChange = (arr) => {
    // const a = [...filteredPlaceIndexArr];
    // // const a = [...arr];
    setFilteredPlaceIndexArr([...arr]);
    setCookie("placeIndex", [...arr]);
    const a = getCookie("placeIndex");
    console.log("a", a);
    // console.log("pppppe", arr);
  };

  return (
    <>
      {gamesNextIndex != -1 ? (
        <LoadingSymbol />
      ) : (
        <>
          <div className="flex w-full h-full bg-primary_content_bg_100 overflow-auto hover:scrollbar hover:scrollbar-w-1 hover:scrollbar-h-1 hover:scrollbar-thumb-text_color_100 hover:scrollbar-track-gray-100">
            {/* overflow 的 div */}
            <GameIdDrawer
              gameId={selectGameId}
              isGameIdDrawerOpen={isFullGameInFoDrawerOpen}
              onGameIdDrawerOpen={handleOpenGameIdDrawer}
              onGameIdDrawerClose={handleCloseGameIdDrawer}
            />
            <GameTimeAndPlaceFilterModal
              isModalOpen={isFilterOpen}
              onModalClose={onFilterClose}
              dateOption={dbDateList ? [...dbDateList] : []}
              placeOption={filterPlaceIndexArr ? [...filterPlaceIndexArr] : []}
              nowDateIndex={nowFilterDateIndex}
              nowPlaceArr={
                filteredPlaceIndexArr ? [...filteredPlaceIndexArr] : []
              }
              filterDateChange={onDateFilterChange}
              filterPlaceChange={onPlaceFilterChange}
            />
            {/* 用內容撐開 div 寬、高 */}
            <div className="sticky top-0 left-0 flex flex-col h-max bg-primary_content_bg_100 border-r-[1px] border-primary_content_bg_400 mb-4 z-10">
              {/* 篩選場地時間 */}
              <div
                className={`sticky top-[1px] left-0 flex ${timeRowWidth} ${courtColumnHeight} bg-primary_content_bg_100 border-b-[1px] border-primary_content_bg_400 justify-center items-center mb-[1px] hover:cursor-pointer`}
                onClick={handleFilterOpen}
              >
                篩選
              </div>
              {/* 時間 columns */}
              {gamesTimeNameArr.map((time, tIdx) => (
                <div
                  key={tIdx}
                  className={`flex text-primary_500`}
                  style={{
                    marginTop: tIdx != 0 ? "1.25rem" : "0",
                    borderTop: tIdx != 0 ? "1px dotted" : "0",
                    borderBottom: "1px dotted",
                  }}
                >
                  <div
                    className={`flex ${timeRowWidth} ${timeRowHeight} bg-primary_content_bg_100 text-primary_500 font-[700] justify-center items-center`}
                  >
                    {time}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-col h-max bg-primary_content_bg_100 pb-5 z-0">
              <div className="sticky top-0 left-0 flex w-max bg-primary_content_bg_100 border-b-[1px] border-primary_content_bg_400 gap-5 z-20">
                {/* 場地 rows */}
                {filterPlaceIndexArr &&
                  filterPlaceIndexArr.map((place, pIdx) => (
                    <p
                      key={pIdx}
                      className={`flex ${place.isCheck && courtColumnWidth} ${
                        !place.isCheck && "hidden"
                      } ${courtColumnHeight} text-primary_500 font-[700] tracking-widest justify-center items-center`}
                    >
                      {place.isCheck && place.name}
                    </p>
                  ))}
              </div>
              {/* 比賽卡片s */}
              {points.length &&
                points.map((time, tIdx) => (
                  <div
                    key={tIdx}
                    className="flex gap-5 text-lg"
                    style={{
                      marginTop: tIdx != 0 ? "1.25rem" : "0",
                      borderTop: tIdx != 0 ? "1px dotted #EAF2F6" : "0",
                      borderBottom: "1px dotted #EAF2F6",
                    }}
                  >
                    {time &&
                      time.map((game, gIdx) => (
                        <GameCard
                          key={gIdx}
                          game={game.game_ids}
                          gIdx={gIdx}
                          ccWidth={courtColumnWidth}
                          trHeight={gameRowHeight}
                          onGameIdDrawerOpen={handleOpenGameIdDrawer}
                        />
                      ))}
                  </div>
                ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default page;
