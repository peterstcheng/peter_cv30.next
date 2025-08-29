"use client";
import React, { useRef, useEffect, useState, useCallback } from "react";
import { useInView } from "react-intersection-observer";

import { postNodeApi } from "@/lib/adminApi";
import PointCard from "./PointCard";

// socket 相關
import { useRecoilValue } from "recoil";
import webSocket from "socket.io-client";
import { defaultSocket } from "@/atoms/socket.js";

function PointCardsRow({
  time_id,
  places,
  onGameIdDrawerOpen,
  onGameExcelDownload,
  cellWidth,
  inView,
}) {
  const [points, setPoints] = useState([]);
  const [selectedGameIndex, setSelectedGameIndex] = useState({}); //控制顯示中的卡片
  const [loaded, setLoaded] = useState(false);

  // 使用 ref 來儲存 WebSocket 實例，避免在重新渲染時遺失
  const wsRef = useRef(null);
  // 使用 ref 來追蹤是否有比賽正在進行，以決定是否斷開 ws
  const isAnyGameInProgressRef = useRef(false);

  // 用來記錄原本的time_id & places (避免重新進入可視區時重新觸發api)
  const lastRunRef = useRef({ time_id: null, placesStr: null });

  useEffect(() => {
    if (!inView) return;

    // 判斷場地時間是否有更新
    const placesStr = JSON.stringify(places);
    const last = lastRunRef.current;

    const isSameTimeId = last.time_id === time_id;
    const isSamePlaces = last.placesStr === placesStr;

    if (isSameTimeId && isSamePlaces) return;

    // 執行你的 findPoint
    findPoint();

    // 紀錄本次查詢的場地時間
    lastRunRef.current = { time_id, placesStr };
  }, [time_id, places, inView]);

  // 這個 effect 專門用來根據 points 狀態更新 isAnyGameInProgressRef
  useEffect(() => {
    // 遍歷所有比賽，檢查是否有任何一個的狀態是 'starting'
    const isStarting = points.some((place) =>
      place.games.some((game) => game.game_status === "starting")
    );
    isAnyGameInProgressRef.current = isStarting;
  }, [points]);

  // socket url
  const socketUrl = useRecoilValue(defaultSocket);

  // WebSocket 連線管理
  useEffect(() => {
    if (inView) {
      // 如果在可視區內且尚未連線，則建立新連線
      if (!wsRef.current) {
        const ws = new webSocket(`${socketUrl}`);
        wsRef.current = ws; // 將連線實例存入 ref
        console.log(`ws connect and join room ${time_id}`);
        ws.emit("joinRoom", time_id);

        // 監聽 pointMatchUpdated 事件
        const handlePointMatchUpdated = (data) => {
          const wsData = data.datas._doc || data.datas;
          if (time_id === wsData.time_id) {
            setPoints((prevPoints) =>
              // 採用不可變更新 (Immutable Update)，效能更好且更安全
              prevPoints.map((place) => {
                if (place.place_id !== wsData.place_id) return place;
                const newGames = place.games.map((game) => {
                  if (game._id !== wsData.game_id) return game;
                  const newPoints = game.points.map((point) =>
                    point._id === wsData._id ? wsData : point
                  );
                  return { ...game, points: newPoints };
                });
                return { ...place, games: newGames };
              })
            );
          }
        };

        // 監聽 gamesUpdated 事件
        const handleGamesUpdated = (data) => {
          const wsData = data.datas._doc || data.datas;
          if (wsData.length >= 1) {
            setPoints((prevPoints) => {
              // 使用 reduce 進行不可變的更新、新增或刪除
              return wsData.reduce((currentPoints, update) => {
                if (time_id !== update.time_id) return currentPoints;
                const placeIndex = currentPoints.findIndex(
                  (p) => p.place_id === update.place_id
                );
                if (placeIndex !== -1) {
                  if (update.datas.length === 0) {
                    return currentPoints.filter((_, i) => i !== placeIndex);
                  } else {
                    const nextPoints = [...currentPoints];
                    nextPoints[placeIndex] = update.datas[0];
                    return nextPoints;
                  }
                } else if (update.datas.length > 0) {
                  return [...currentPoints, update.datas[0]];
                }
                return currentPoints;
              }, prevPoints);
            });
          }
        };

        ws.on("pointMatchUpdated", handlePointMatchUpdated);
        ws.on("gamesUpdated", handleGamesUpdated);
      }
    }

    // 清除函式：當元件卸載或依賴項改變時執行
    return () => {
      // 如果有比賽正在進行，則不關閉連線
      if (isAnyGameInProgressRef.current) {
        console.log(
          `Game in progress for ${time_id}, keeping WebSocket connection alive.`
        );
        return;
      }

      // 只有在元件不可見且沒有比賽進行時，才關閉連線
      if (!inView && wsRef.current) {
        console.log(`ws close ${time_id}`);
        // 移除所有監聽器以防止記憶體洩漏
        wsRef.current.off("pointMatchUpdated");
        wsRef.current.off("gamesUpdated");
        wsRef.current.close();
        wsRef.current = null; // 清空 ref，以便下次可以重新連線
      }
    };
    // 依賴項：當 inView, time_id, 或 socketUrl 改變時，重新建立連線
  }, [inView, time_id, socketUrl]);

  // 更新選中的game索引
  const handleSelectGame = (index, place_id) => {
    setSelectedGameIndex((prev) => {
      return {
        ...prev,
        [place_id]: index,
      };
    });
  };

  async function findPoint() {
    try {
      const dbPointsFindByTimeIdAndPlaceId = await postNodeApi(
        `/api/points/findPointsByPlaceIdAndTimeId`,
        { time_id, places }
      );
      const data = [...dbPointsFindByTimeIdAndPlaceId.data.data];
      setPoints(data);
    } catch (error) {
      console.error("取得資料時發生錯誤:", error);
    }
  }

  // 優先顯示的比賽 (game & point 通用)
  function getCurrentIndex(datas) {
    if (!datas || datas.length <= 1) return 0;

    // 定義狀態優先級 (數字越小，優先級越高)
    const statusPriority = {
      starting: 1,
      preparing: 2,
      finished: 3,
    };

    // 使用 reduce 找到優先級最高的項目索引
    const bestIndex = datas.reduce(
      (bestIdx, currentItem, currentIndex, arr) => {
        const bestItem = arr[bestIdx];
        const currentPriority = statusPriority[currentItem.game_status] || 4;
        const bestPriority = statusPriority[bestItem.game_status] || 4;

        return currentPriority < bestPriority ? currentIndex : bestIdx;
      },
      0 // 預設第一個為最佳
    );

    return bestIndex;
  }

  return (
    <div
      className="h-full grid gap-x-4"
      style={{
        gridTemplateColumns: `repeat(${places.length}, ${cellWidth}`,
      }}
    >
      {inView
        ? places.map((place) => {
            if (!place.isCheck) return null;
            // 根據 place_id 在 data 中找到對應的資料
            const matchingData = points.filter(
              (item) => item.place_id === place._id
            );
            // 如果有對應的資料，就渲染
            return matchingData.length > 0 ? (
              matchingData.map((item) => {
                // 如果沒有選擇過game，用 `getCurrentIndex` 來顯示
                const currentGameIndex =
                  selectedGameIndex[item.place_id] !== undefined
                    ? selectedGameIndex[item.place_id]
                    : getCurrentIndex(item.games);

                const currentPointIndex = getCurrentIndex(
                  item.games[currentGameIndex].points
                );

                // 當前賽點
                const currentPoint =
                  item.games[currentGameIndex].points[currentPointIndex];
                // 當前賽局索引
                const currentMatchIndex = currentPoint.currentMatchIndex;
                return (
                  <PointCard
                    key={item._id} // 使用 item 的唯一 _id 作為 key
                    data={item}
                    placeId={place._id}
                    currentGameIndex={currentGameIndex}
                    currentPointIndex={currentPointIndex}
                    currentMatchIndex={currentMatchIndex}
                    onGameIdDrawerOpen={onGameIdDrawerOpen}
                    onGameExcelDownload={onGameExcelDownload}
                    handleSelectGame={handleSelectGame}
                  />
                );
              })
            ) : (
              <div
                key={`${time_id}-${place._id}`}
                className="w-full h-full bg-[#E6F0F5] border-[1px] border-[#d9e7ed]"
              ></div>
            ); // 如果沒有對應資料，則不渲染該場地
          })
        : // 在組件不可見時渲染一個占位符
          places.map(
            (place) =>
              place.isCheck && (
                <div
                  key={`${time_id}-${place._id}`}
                  className="w-full h-[300px] bg-[#E6F0F5] border-[1px] border-[#d9e7ed]" // 設置一個最小高度
                ></div>
              )
          )}
    </div>
  );
}

export default PointCardsRow;
