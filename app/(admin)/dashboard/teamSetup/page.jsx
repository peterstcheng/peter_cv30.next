"use client";

import React, { useEffect, useState, useCallback } from "react";

import { getNodeApi, postNodeApi } from "@/lib/adminApi";

import { getCookie } from "cookies-next";

import GameIdDrawer from "@/components/dashboard/gameManage/gameIdDrawer.jsx";
import AutoInputSelectDate from "@/components/mui/AutoInputSelect4AuthorizedDate.jsx";
import AutoInputSelectSchedule from "@/components/mui/AutoInputSelect4AuthorizedSchedule.jsx";
import AutoInputSelectStatus from "@/components/mui/AutoInputSelect4AuthorizedStatus.jsx";
import TruncateText from "@/components/dashboard/text/TruncateText.jsx";

import { ClockIcon, EyeIcon } from "@heroicons/react/24/outline";
import { useDisclosure } from "@chakra-ui/react";

import { useRecoilState, useRecoilValue } from "recoil";
import webSocket from "socket.io-client";

// 自製的 Hooks or Atom or 元件 or UI
import { defaultSocket } from "@/atoms/socket.js";

function page() {
  // 比賽授權狀態 options
  const gameAuthorizedStatusOptions = [
    {
      _id: "關閉排點授權",
      name: "關閉排點授權",
      type: "status",
    },
    {
      _id: "開放排點授權",
      name: "開放排點授權",
      type: "status",
    },
  ];
  // Event_id
  const event_id = getCookie("event_id");

  // 展開 比賽資訊
  const {
    isOpen: isFullGameInFoDrawerOpen,
    onOpen: onFullGameInFoDrawerOpen,
    onClose: onFullGameInFoDrawerClose,
  } = useDisclosure();

  // Date state
  const [eventDates, setEventDates] = useState([]);
  // selected date
  const [selectedDate, setSelectedDate] = useState("");
  // GameDatas
  const [gameDatas, setGameDatas] = useState({});
  // times
  const [times, setTimes] = useState([]);
  // schedules
  const [schedules, setSchedules] = useState([]);
  // selected schedule
  const [selectedScheduleName, setSelectedScheduleName] = useState("");
  // selected schedule id
  const [selectedScheduleId, setSelectedScheduleId] = useState("");
  // selected game id
  const [selectGameId, setSelectGameId] = useState("");

  // web socket 區域

  const [ws, setWs] = useState(null);
  const [wsCount, setWsCount] = useState(0);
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
  }, [ws, wsCount]);

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("authorizedComplete", (data) => {
      const authorizedComplete = data.datas;
      // console.log("data", data);
      console.log("ws", authorizedComplete);
      console.log(`authorizedComplete`);

      const _gameDatas = { ...gameDatas };
      const game_id = authorizedComplete.game_id;
      const _time = authorizedComplete.time_name;
      const team_side = authorizedComplete.team_side;
      console.log("game", _gameDatas, _gameDatas[_time]);

      if (_gameDatas[_time]) {
        // _gameDatas[_time] 中 的 gameId == game_id 的時候 _gameDatas[_time] 中的 team_${team_side}_isAuthorized = false 並且 team_${team_side}_authorizedStatus = "排點完成"
        _gameDatas[_time].forEach((game, idx) => {
          if (game.gameId === game_id) {
            game[`team_${team_side}_isAuthorized`] = false;
            game[`team_${team_side}_authorizedStatus`] = "排點完成";
          }
        });
        setGameDatas({ ..._gameDatas });
      }
    });

    return () => {
      ws.off("authorizedComplete");
    };
  };

  // 查詢 event 中的日期
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getNodeApi(`/api/events/${event_id}`);
        // console.log("res", res);
        // dates
        const dates = res.data.data.date;
        // console.log("dates", dates);
        // format dates
        const formatDates = dates.map((date, idx) => {
          return {
            _id: date,
            name: date,
            type: "date",
          };
        });
        setEventDates([...formatDates]);
        setSelectedDate(formatDates[0].name);
      } catch (err) {
        console.log(err);
      }
    }
    fetchData();
  }, []);
  // 查詢屬於此賽事的賽程資料
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getNodeApi(`/api/schedules/findAll/${event_id}`);
        // console.log("res", res);
        const _schedules = res.data.data;
        console.log("schedules", _schedules);
        // format dates
        const formatschedules = _schedules.map((schedule, idx) => {
          return {
            _id: schedule._id,
            name: schedule.name,
            type: "schedule",
          };
        });
        setSchedules([...formatschedules]);
      } catch (err) {
        console.log(err);
      }
    }
    fetchData();
  }, []);

  // 查詢準備中需要授權的比賽資料
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await postNodeApi("/api/games/findAllGameForAuthorized", {
          event_id: event_id,
          game_date: selectedDate,
          schedule_id: selectedScheduleId,
        });
        console.log("res", res.data.data);
        // games
        const games = res.data.data;
        setGameDatas({ ...games });
        // times
        const _times = Object.keys(games);
        setTimes([..._times]);
        setWsCount((prev) => prev + 1);
      } catch (err) {
        console.log(err);
      }
    }
    fetchData();
  }, [selectedDate, selectedScheduleId]);

  // 切換日期
  const handleDateChange = (e, newValue) => {
    if (!newValue.label) {
      setSelectedDate(eventDates[0].name);
    } else {
      setSelectedDate(newValue.label);
    }
  };
  // 切換賽程
  const handleScheduleChange = (e, newValue) => {
    setSelectedScheduleName(newValue.label);
    setSelectedScheduleId(newValue._id);
  };
  // 變更 比賽排點授權狀態
  const handlegameAuthorizedStatusChange = async (
    e,
    newValue,
    dataIndex,
    team_side,
    time
  ) => {
    // console.log("newValue", newValue);
    // console.log("dataIndex", dataIndex);
    // console.log("team_side", team_side);
    // console.log("time", time);
    // console.log("game", gameDatas[time][dataIndex]);

    const _gameDatas = { ...gameDatas };

    switch (newValue.label) {
      case "開放排點授權":
        _gameDatas[time][dataIndex][`team_${team_side}_isAuthorized`] = true;
        _gameDatas[time][dataIndex][`team_${team_side}_authorizedStatus`] =
          "排點中";
        break;
      case "關閉排點授權":
        _gameDatas[time][dataIndex][`team_${team_side}_isAuthorized`] = false;
        _gameDatas[time][dataIndex][`team_${team_side}_authorizedStatus`] =
          "尚未開放";
        break;
    }
    // console.log("gameDatas", _gameDatas[time][dataIndex]);

    try {
      const res = await postNodeApi("/api/games/updateGameAuthStatus", {
        ..._gameDatas[time][dataIndex],
      });
      // console.log("res", res);
      setGameDatas({ ..._gameDatas });
      setWsCount((prev) => prev + 1);
    } catch (err) {
      console.log(err);
    }
  };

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

  return (
    <div className="flex flex-col w-full h-full bg-red-100">
      <div className="flex w-full bg-primary_200 p-4 justify-start items-center gap-4">
        <div className="flex w-max justify-start items-center gap-2">
          <p className="w-max">日期</p>
          <div className="w-[15rem]">
            <AutoInputSelectDate
              optiondatas={[...eventDates]}
              defaultValue={selectedDate}
              handleChange={handleDateChange}
            />
          </div>
        </div>
        <div className="flex w-max justify-start items-center gap-2">
          <p className="w-max">賽程</p>
          <div className="w-[20rem]">
            <AutoInputSelectSchedule
              optiondatas={[...schedules]}
              defaultValue={selectedScheduleName}
              handleChange={handleScheduleChange}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-col w-full h-full bg-content_bg_100">
        {times.map((time, idx) => (
          <div key={idx} className="flex flex-col w-full h-max">
            <div className="flex w-full justify-start items-center p-4 gap-2">
              <ClockIcon className="w-6 h-6" />
              <p>{time}</p>
            </div>
            <div className="flex flex-col w-full h-max bg-white">
              {gameDatas[time] &&
                gameDatas[time].map((data, idx) => (
                  <div
                    key={idx}
                    className="flex border-b-[2px] px-12 py-4 gap-4 items-center"
                  >
                    <EyeIcon
                      className="w-6 h-6 cursor-pointer"
                      style={{ color: "#A1CCDB" }}
                      onClick={() => {
                        console.log("clicked", data);
                        handleOpenGameIdDrawer(data.gameId);
                      }}
                    />
                    <TruncateText
                      text={data["scheduleName"]}
                      maxWidth={"10rem"}
                    />
                    <TruncateText text={data["groupName"]} maxWidth={"10rem"} />
                    <TruncateText text={data["placeName"]} maxWidth={"10rem"} />
                    <div className="w-[2px] h-[2rem] bg-content_bg_100"></div>
                    <div className="w-[12rem]">
                      <AutoInputSelectStatus
                        optiondatas={[...gameAuthorizedStatusOptions]}
                        defaultValue={
                          !data["team_A_isAuthorized"]
                            ? gameAuthorizedStatusOptions[0].name
                            : gameAuthorizedStatusOptions[1].name
                        }
                        handleChange={handlegameAuthorizedStatusChange}
                        dataIndex={idx}
                        team_side={"A"}
                        time={time}
                        color={
                          data["team_A_isAuthorized"] ? "#23B4C8" : "black"
                        }
                      />
                    </div>
                    <div
                      className="flex w-[10rem] justify-center"
                      style={{
                        color:
                          data["team_A_authorizedStatus"] === "排點中"
                            ? "#23B4C8"
                            : data["team_A_authorizedStatus"] === "排點完成"
                            ? "#F44336"
                            : "black",
                      }}
                    >
                      <p>{data["team_A_authorizedStatus"]}</p>
                    </div>
                    <div className="flex w-[10rem] justify-center">
                      <TruncateText
                        text={data["team_A_name"]}
                        maxWidth={"10rem"}
                      />
                    </div>
                    <div className="flex w-[10rem] justify-center">
                      <p>VS</p>
                    </div>
                    <div className="flex w-[10rem] justify-center">
                      <TruncateText
                        text={data["team_B_name"]}
                        maxWidth={"10rem"}
                      />
                    </div>
                    <div
                      className="flex w-[10rem] justify-center"
                      style={{
                        color:
                          data["team_B_authorizedStatus"] === "排點中"
                            ? "#23B4C8"
                            : data["team_B_authorizedStatus"] === "排點完成"
                            ? "#F44336"
                            : "black",
                      }}
                    >
                      <p>{data["team_B_authorizedStatus"]}</p>
                    </div>
                    <div
                      className="w-[12rem]"
                      style={{
                        color: data["team_B_isAuthorized"]
                          ? "#23B4C8"
                          : "#F44336",
                      }}
                    >
                      <AutoInputSelectStatus
                        optiondatas={[...gameAuthorizedStatusOptions]}
                        defaultValue={
                          !data["team_B_isAuthorized"]
                            ? gameAuthorizedStatusOptions[0].name
                            : gameAuthorizedStatusOptions[1].name
                        }
                        handleChange={handlegameAuthorizedStatusChange}
                        dataIndex={idx}
                        team_side={"B"}
                        time={time}
                        color={
                          data["team_B_isAuthorized"] ? "#23B4C8" : "black"
                        }
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      <GameIdDrawer
        gameId={selectGameId}
        isGameIdDrawerOpen={isFullGameInFoDrawerOpen}
        onGameIdDrawerOpen={handleOpenGameIdDrawer}
        onGameIdDrawerClose={handleCloseGameIdDrawer}
      />
    </div>
  );
}

export default page;
