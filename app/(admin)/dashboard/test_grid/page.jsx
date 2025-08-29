"use client";
import React, { useEffect, useState, useCallback } from "react";

import axios from "axios";

import { ClockIcon, ViewColumnsIcon } from "@heroicons/react/24/outline";
import PointCardsRow from "@/components/dashboard/test_grid/PointCardsRow";

import { getCookie, setCookie } from "cookies-next";

import { useDisclosure } from "@chakra-ui/react";

import GameIdDrawer from "@/components/dashboard/test_grid/gameIdDrawer.jsx";
import LoadingSymbol from "@/components/dashboard/thereIsNoDatas/loadingSymbol.jsx";
import GameTimeAndPlaceFilterModal from "@/components/dashboard/overview/game/GameTimeAndPlaceFilterModal.jsx";

// socket 相關
import { useRecoilState, useRecoilValue } from "recoil";
import webSocket from "socket.io-client";
import { defaultSocket } from "@/atoms/socket.js";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

function Page() {
  const eventId = getCookie("event_id");

  // 時間
  const [timeArr, setTimeArr] = useState([]);

  // 選取的 game id
  const [selectGameId, setSelectGameId] = useState("");

  const [renderedIndex, setRenderedIndex] = useState(0); // 控制渲染的索引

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
    if (ws) {
      //連線成功在 console 中打印訊息
      console.log("success connect!");
      //設定監聽
      initWebSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws]);

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("pointMatchUpdated", (data) => {
      const _wsMatchData = data.datas._doc || data.datas;
      // console.log("data", data);
      console.log("ws", _wsMatchData);
      console.log(`比賽排成更新請重新整理`);

      // TODO: 將更新後的 point 資料更新至 PointCardsRow 中

      // const gameId = _wsMatchData._id;
      // const placeIndex = _wsMatchData.place_id.place_index;
      // const timeIndex = _wsMatchData.time_id.time_index;
      // // console.log("points", points, placeIndex, timeIndex);
      // const wspdateData = points[timeIndex][placeIndex].game_ids.map((game) => {
      //   if (gameId == game._id) {
      //     return _wsMatchData;
      //   }
      //   return game;
      // });

      // let wsUpdateGames = [...points];
      // wsUpdateGames[timeIndex][placeIndex].game_ids = [...wspdateData];
      // console.log("wsUpdateGames", wsUpdateGames);

      // setDbPoints([...wsUpdateGames]);
    });

    return () => {
      ws.off("pointMatchUpdated"); // 修正：應取消監聽 pointMatchUpdated
    };
  };

  const cellWidth = "20rem";
  const cellHeight = "14rem";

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
            // 若當日有比賽則優先顯示當日內容
            // 將當天日期轉為 "YYYY-MM-DD"
            const today = new Date().toISOString().split("T")[0];
            // 在array中尋找對應日期
            const todayDateIndex = _dateArr.findIndex(
              (date) => date.name === today
            );
            if (todayDateIndex > 0) {
              setNowFilterDateIndex(todayDateIndex);
              setCookie("nowFilterDateIndex", todayDateIndex);
            } else {
              // 當天沒有比賽，則預設顯示第一天
              setCookie("nowFilterDateIndex", 0);
            }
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
            _id: place._id,
            name: place.place_name,
            place_index: place.place_index,
            state: place.place_index,
            isCheck: true,
          };
          return _returnData;
        });
        // console.log("placeNameArr", placeNameArr);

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
        console.log("findTime", nowFilterDateIndex);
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

        setTimeArr(times);
        console.log("times", times);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (dbDateList) findTime();
  }, [eventId, dbDateList, nowFilterDateIndex]);

  // 處理篩選
  useEffect(() => {
    if (filteredPlaceIndexArr) {
      console.log("_filterPlaceIndexArr1", filteredPlaceIndexArr);

      // 要篩選的 場地編號陣列
      const searchPlaceIndexArr = [...filteredPlaceIndexArr];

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

        setFilterPlaceIndexArr([...newFilterPlaceData]);
      }
    }
  }, [filteredPlaceIndexArr]);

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

  // 展開 比賽資訊
  const {
    isOpen: isFullGameInFoDrawerOpen,
    onOpen: onFullGameInFoDrawerOpen,
    onClose: onFullGameInFoDrawerClose,
  } = useDisclosure();

  // 處理 下載 出賽名單
  const handleDownloadGameExcel = (game) => {
    const fileName = game.schedule_id.name + game.game_round + game.game_number;
    newGroupGameExcel(game._id, fileName);
  };

  const newGroupGameExcel = async (gameId, fileName) => {
    try {
      // 比賽資訊 game
      const response = await getNodeApi(`/getExcel/${gameId}`, {
        responseType: "blob",
      });

      // 這裡將響應數據設置為 Blob，並進行下載處理
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${fileName}.xlsx`; // 設定下載的文件名稱
      a.click();
      window.URL.revokeObjectURL(url); // 釋放 URL 資源
    } catch (err) {
      console.log("err", err);
    }
  };

  useEffect(() => {
    // 如果還有剩餘的 timeArr 要渲染，繼續渲染下一個
    if (renderedIndex < timeArr.length) {
      const timer = setTimeout(() => {
        setRenderedIndex((prev) => prev + 1); // 增加渲染的索引，渲染下一個 place
      }, 100); // 設置渲染間隔時間，這裡假設為 100ms

      return () => clearTimeout(timer); // 清除定時器，避免無限渲染
    }
  }, [renderedIndex, timeArr.length]);

  // ====== 篩選功能 ======
  // 展開 篩選資訊
  const {
    isOpen: isFilterOpen,
    onOpen: onFilterOpen,
    onClose: onFilterClose,
  } = useDisclosure();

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
      {timeArr?.length < 1 || filterPlaceIndexArr?.length < 1 ? (
        <LoadingSymbol />
      ) : (
        <div className="overflow-auto h-screen w-screen bg-primary_content_bg_100">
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
          <div className="grid grid-rows-[auto,1fr] grid-cols-[auto,1fr] min-w-max">
            {/* 固定行列的標題 */}
            <div
              className="sticky top-0 left-0 text-center p-4 z-20 bg-primary_content_bg_100 border-b-[1px] border-r-[1px] border-primary_content_bg_400 mb-[1px] hover:cursor-pointer"
              onClick={handleFilterOpen}
            >
              篩選
            </div>

            {/* 固定場地行 */}
            <div
              className="grid gap-4 sticky top-0 border-b-[1px] border-primary_content_bg_400 bg-primary_content_bg_100 font-[700] z-10"
              style={{
                gridTemplateColumns: `repeat(${
                  filterPlaceIndexArr.filter((item) => item.isCheck).length
                }, ${cellWidth})`, // 根據 filterPlaceIndexArr 動態生成列數
              }}
            >
              {filterPlaceIndexArr
                .filter((item) => item.isCheck)
                .map((place, index) => (
                  <div
                    key={index}
                    className={`flex w-[${cellWidth}] text-center text-primary_500  p-4 justify-center items-center`}
                  >
                    {place.name}
                  </div>
                ))}
            </div>

            {/* 固定時間列 */}
            <div
              className="grid gap-4 sticky left-0 border-r-[1px] border-primary_content_bg_400 bg-primary_content_bg_100 font-[700] z-10"
              style={{
                gridTemplateRows: `repeat(${timeArr.length}, ${cellHeight})`, // 根據 timeArr 動態生成行數
              }}
            >
              {timeArr.map((time, index) => (
                <div
                  key={index}
                  className={`flex h-[${cellHeight}] text-center text-primary_500 border-y-[1px] border-primary_content_bg_400 border-dotted p-4 justify-center items-center`}
                >
                  {time.time_name}
                </div>
              ))}
            </div>
            {/* 可滾動的主要內容區域 */}
            <div
              className="grid gap-4"
              style={{
                gridTemplateColumns: `repeat(${
                  filterPlaceIndexArr.filter((item) => item.isCheck).length
                }, ${cellWidth})`,
                gridTemplateRows: `repeat(${timeArr.length}, ${cellHeight})`,
              }}
            >
              {timeArr.slice(0, renderedIndex).map((time, index) => (
                // {timeArr.map((time, index) => (
                <PointCardsRow
                  key={time._id} // 確保每個 PointCardsRow 有唯一的 key
                  time_id={time._id}
                  places={filterPlaceIndexArr}
                  onGameIdDrawerOpen={handleOpenGameIdDrawer}
                  onGameExcelDownload={handleDownloadGameExcel}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Page;
