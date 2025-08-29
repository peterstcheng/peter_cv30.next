"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  ExclamationCircleIcon,
  XMarkIcon,
  CheckIcon,
  ClockIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";

function GameColumn({ time, datas }) {
  const scheduleFirstRef = Array.from({ length: datas.length }, () =>
    useRef(null)
  );
  const scheduleSecondRef = Array.from({ length: datas.length }, () =>
    useRef(null)
  );
  const groupGameFirstRef = Array.from({ length: datas.length }, () =>
    useRef(null)
  );
  const groupGameSecondRef = Array.from({ length: datas.length }, () =>
    useRef(null)
  );
  const placeFirstRef = Array.from({ length: datas.length }, () =>
    useRef(null)
  );
  const placeSecondRef = Array.from({ length: datas.length }, () =>
    useRef(null)
  );

  const [scheduleFirstTruncated, setScheduleFirstTruncated] = useState([]);
  const [scheduleSecondTruncated, setScheduleSecondTruncated] = useState([]);
  const [groupGameFirstTruncated, setGroupGameFirstTruncated] = useState([]);
  const [groupGameSecondTruncated, setGroupGameSecondTruncated] = useState([]);
  const [placeFirstTruncated, setPlaceFirstTruncated] = useState([]);
  const [placeSecondTruncated, setPlaceSecondTruncated] = useState([]);

  // 判斷文本是否被 truncated
  useEffect(() => {
    const scheduleFirstWidth = scheduleFirstRef.map(
      (ref, index) => ref.current.offsetWidth
    );
    const scheduleSecondWidth = scheduleSecondRef.map(
      (ref, index) => ref.current.offsetWidth - 8
    );
    setScheduleFirstTruncated([...scheduleFirstWidth]);
    setScheduleSecondTruncated([...scheduleSecondWidth]);

    const groupGameFirstWidth = groupGameFirstRef.map(
      (ref, index) => ref.current.offsetWidth
    );
    const groupGameSecondWidth = groupGameSecondRef.map(
      (ref, index) => ref.current.offsetWidth - 8
    );
    console.log(groupGameFirstWidth, groupGameSecondWidth);
    setGroupGameFirstTruncated([...groupGameFirstWidth]);
    setGroupGameSecondTruncated([...groupGameSecondWidth]);
    const placeFirstWidth = placeFirstRef.map(
      (ref, index) => ref.current.offsetWidth
    );
    const placeSecondWidth = placeSecondRef.map(
      (ref, index) => ref.current.offsetWidth - 8
    );
    setPlaceFirstTruncated([...placeFirstWidth]);
    setPlaceSecondTruncated([...placeSecondWidth]);

    // if (scheduleFirstWidth < scheduleSecondWidth) setIsScheduleTruncated(true);
  }, []);

  return (
    <div className="bg-white">
      <div className="flex w-full h-[3.5rem] bg-content_bg_100 px-4 gap-2 items-center">
        <ClockIcon className="w-6 h-6" />
        <p>{time}</p>
      </div>
      {datas.map((game, gIdx) => (
        <div
          key={gIdx}
          className="flex w-full h-[3.5rem] border-b-2 border-content_bg_200 items-center px-8 gap-2"
        >
          <EyeIcon className="w-6 h-6 text-primary_500 font-medium" />
          <div className="flex max-w-[25%] w-[25%] border-r-2  gap-2">
            <div className="relative max-w-[8rem] min-w-[8rem] font-medium">
              <p ref={scheduleFirstRef[gIdx]} className="truncate">
                {game.schedule_id.name}
              </p>
              <p
                ref={scheduleSecondRef[gIdx]}
                className={`absolute top-0 left-0 w-max bg-white opacity-0 ${
                  scheduleFirstTruncated[gIdx] < scheduleSecondTruncated[gIdx]
                    ? "hover:opacity-100"
                    : ""
                } -translate-y-3 -translate-x-1 transform duration-150 z-20 p-2 rounded shadow-md`}
              >
                {game.schedule_id.name}
              </p>
            </div>
            <div className="relative max-w-[8rem] min-w-[8rem] font-medium">
              <p ref={groupGameFirstRef[gIdx]} className="truncate">
                {game.gamesGroup_id.name + "#" + game.gamesGroup_id.order}
              </p>
              <p
                ref={groupGameSecondRef[gIdx]}
                className={`absolute top-0 left-0 w-max bg-white opacity-0 ${
                  groupGameFirstTruncated[gIdx] < groupGameSecondTruncated[gIdx]
                    ? "hover:opacity-100"
                    : ""
                } -translate-y-3 -translate-x-1 transform duration-150 z-20 p-2 rounded shadow-md`}
              >
                {game.gamesGroup_id.name + "#" + game.gamesGroup_id.order}
              </p>
            </div>
            <div className="relative max-w-[8rem] min-w-[8rem] font-medium">
              <p ref={placeFirstRef[gIdx]} className="truncate">
                場地{game.game_place}
              </p>
              <p
                ref={placeSecondRef[gIdx]}
                className={`absolute top-0 left-0 w-max bg-white opacity-0 ${
                  placeFirstTruncated[gIdx] < placeSecondTruncated[gIdx]
                    ? "hover:opacity-100"
                    : ""
                } -translate-y-3 -translate-x-1 transform duration-150 z-20 p-2 rounded shadow-md`}
              >
                場地{game.game_place}
              </p>
            </div>
          </div>
          <div className="flex w-[75%] gap-4">
            <div className="flex min-w-[13%] w-max h-10 border-[1px] border-content_bg_200 rounded-[5px] justify-center items-center">
              產生授權碼
            </div>
            <div className="flex min-w-[13%] w-max justify-center items-center">
              ----
            </div>
            <div className="flex min-w-[13%] w-max bg-slate-600 justify-center items-center">
              隊伍名稱
            </div>
            <div className="flex min-w-[13%] w-max font-medium justify-center items-center">
              vs
            </div>
            <div className="flex min-w-[13%] w-max bg-slate-600 justify-center items-center">
              隊伍名稱
            </div>
            <div className="flex min-w-[13%] w-max justify-center items-center">
              ----
            </div>
            <div className="flex min-w-[13%] w-max h-10 border-[1px] border-content_bg_200 rounded-[5px] justify-center items-center">
              產生授權碼
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default GameColumn;
