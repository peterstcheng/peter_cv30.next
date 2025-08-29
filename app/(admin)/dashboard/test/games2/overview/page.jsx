"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image.js";
import { getCookie } from "cookies-next";
import moment from "moment";
import { useRecoilState, useRecoilValue } from "recoil";
import axios from "axios";

import { defaultSocket } from "@/atoms/socket.js";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";
import StatusButton from "@/components/dashboard/overview/game/statusButton.js";

import {
  PlusIcon,
  CheckIcon,
  XMarkIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

import {
  Square3Stack3DIcon,
  FlagIcon,
  PencilIcon,
} from "@heroicons/react/24/solid";

import {
  Toast,
  Button,
  Input,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useToast,
  useDisclosure,
  Select,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  Drawer,
  DrawerBody,
  DrawerOverlay,
  DrawerContent,
  FormControl,
  FormLabel,
  Textarea,
} from "@chakra-ui/react";

import webSocket from "socket.io-client";

function page() {
  const eventId = getCookie("event_id");

  const toast = useToast();

  // 全局修改中央 Modal game+point+match
  const {
    isOpen: isGamesSettingModalOpen,
    onOpen: onGamesSettingModalOpen,
    onClose: onGamesSettingModalClose,
  } = useDisclosure();

  // 全局修改中央 Modal
  const {
    isOpen: isGamesEditModalOpen,
    onOpen: onGamesEditModalOpen,
    onClose: onGamesEditModalClose,
  } = useDisclosure();

  // 點編輯
  const {
    isOpen: isPointSettingModalOpen,
    onOpen: onPointSettingModalOpen,
    onClose: onPointSettingModalClose,
  } = useDisclosure();

  // 局編輯
  const {
    isOpen: isMatchSettingModalOpen,
    onOpen: onMatchSettingModalOpen,
    onClose: onMatchSettingModalClose,
  } = useDisclosure();

  // 離開預覽編輯
  const {
    isOpen: isGamesSettingAlertOpen,
    onOpen: onGamesSettingAlertOpen,
    onClose: onGamesSettingAlertClose,
  } = useDisclosure();

  // 側邊欄 預覽編輯
  const {
    isOpen: isFullGameInFoDrawerOpen,
    onOpen: onFullGameInFoDrawerOpen,
    onClose: onFullGameInFoDrawerClose,
  } = useDisclosure();

  // 右下角按鈕
  const [isNewIconOnClick, setIsNewIconOnClick] = useState(false);

  // 時間區塊 scrollerbar hover
  const [isHoverDateSection, setIsHoverDateSection] = useState(false);
  // 目前選擇的時間
  const [selectedDate, setSelectedDate] = useState("");
  // DB event裡 日期陣列
  const [dbDateList, setDbDateList] = useState([]);
  // DB event裡 場地陣列
  const [dbCourtsList, setDbCourtsList] = useState([]);
  // DB games 陣列
  const [dbGamesList, setDbGamesList] = useState([]);
  // DB games 分頁 index
  const [dbGamesPageIndex, setDbGamesPageIndex] = useState(0);
  // 等待設定的 games 數量
  const [pendingGamesNum, setPendingGamesNum] = useState(0);
  // gmaes 時間陣列
  const [dbGamesTimesList, setDbGamesTimesList] = useState([]);
  // 是否為預設的時間陣列
  const [isDefaultTimesList, setIsDefaultTimesList] = useState(false);

  // DB pointes 陣列
  const [dbPointsList, setDbPointsList] = useState([]);

  // DB matches 陣列
  const [dbMatchesList, setDbMatchesList] = useState([]);
  // DB games 分頁 index
  const [dbMatchesPageIndex, setDbMatchesPageIndex] = useState(0);
  // show with times matches 陣列
  const [timeMatchesList, setTimeMatchesList] = useState([]);
  // 是否為預設的 matches 時間陣列
  const [isDefaultTimesMatchList, setIsDefaultTimesMatchList] = useState(false);
  // matchRightMenu
  const [matchRightMenu, setMatchRightMenu] = useState([-1, -1]);
  // 點數
  const [pointRightMenu, setPointRightMenu] = useState([-1]);
  // 點擊設定要edit的point
  const [settingPoint, setSettingPoint] = useState({});
  // 點擊設定要edit的match
  const [settingMatch, setSettingMatch] = useState({});
  // matchRightMenu
  const [settingGameId, setSettingGameId] = useState("");
  // matchRightMenu
  const [settingGameDatas, setSettingGameDatas] = useState({});
  // 存取 schedule 隊伍
  const [scheduleTeamList, setScheduleTeanList] = useState([]);
  // 我是全局編輯的隊伍Ａ有 change 時顯示選單
  const [isShowTeamAEdit, setIsShowTeamAEdit] = useState(false);
  // matchRightMenu
  const [settingGameName, setSettingGameName] = useState("");
  // matchRightMenu
  const [settingGameTeams, setSettingGameTeams] = useState([]);
  // matchRightMenu
  const [settingGamePromotionMode, setSettingGamePromotionMode] = useState("");
  // matchRightMenu
  const [settingGamePoints, setSettingGamePoints] = useState([]);
  // matchRightMenu
  const [settingPointId, setSettingPointId] = useState("");
  // matchRightMenu
  const [settingPointMatches, setSettingPointMatches] = useState([]);

  // 使否需要 render 更新資料
  const [isNeedUpdate, setIsNeedUpdate] = useState(false);
  const [isGameNeedUpdate, setIsGameNeedUpdate] = useState(false);
  const [isPointNeedUpdate, setIsPointNeedUpdate] = useState(false);
  const [isMatchNeedUpdate, setIsMatchNeedUpdate] = useState(false);
  const [isCodeNeedUpdate, setIsCodeNeedUpdate] = useState(false);
  const [gameQueuedUpdates, setGameQueuedUpdates] = useState([]);
  const [pointQueuedUpdates, setPointQueuedUpdates] = useState([]);
  const [matchQueuedUpdates, setMatchQueuedUpdates] = useState([]);
  const [codeQueuedUpdates, setCodeQueuedUpdates] = useState([]);

  // 暫存區的時間和地點物件
  const [pendingTimeAndPlace, setpendingTimeAndPlace] = useState({});

  // 暫存區的時間和地點物件
  const [pendingGameList, setpendingGameList] = useState([]);

  const [excelGameId, setExcelGameId] = useState("");
  const [excelFileName, setExcelFileName] = useState("");

  // web socket 區域

  const [ws, setWs] = useState(null);
  const [wsRes, setWsRes] = useState("defaultMessage");
  const [wsMatchResDatas, setWsMatchResDatas] = useState({});
  const [batchDatas, setBatchDatas] = useState([]);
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
  }, [ws, wsRes]);

  const handleWebSocketData = (wsResDatas, kindOfData) => {
    // 将数据添加到队列中等待处理
    switch (kindOfData) {
      case "game":
        setGameQueuedUpdates((prevQueue) => [...prevQueue, wsResDatas]);
        if (!isGameNeedUpdate && wsResDatas._id) {
          console.log("game updated");
          setIsGameNeedUpdate(true);
        }
        break;
      case "point":
        setPointQueuedUpdates((prevQueue) => [...prevQueue, wsResDatas]);
        if (!isPointNeedUpdate && wsResDatas._id) {
          console.log("point updated");
          setIsPointNeedUpdate(true);
        }
        break;
      case "match":
        if (wsResDatas.length > 0) {
          wsResDatas.forEach((data) => {
            if (data.length > 0) {
              data.forEach((d) => {
                setMatchQueuedUpdates((prevQueue) => [...prevQueue, d]);
              });
            } else {
              setMatchQueuedUpdates((prevQueue) => [...prevQueue, data]);
            }
          });
        } else {
          setMatchQueuedUpdates((prevQueue) => [...prevQueue, wsResDatas]);
        }
        // 如果没有标记需要更新，标记需要更新
        if (!isMatchNeedUpdate) {
          setIsMatchNeedUpdate(true);
        }
        break;
      case "code":
        setCodeQueuedUpdates((prevQueue) => [...prevQueue, wsResDatas]);
        // 如果没有标记需要更新，标记需要更新
        if (!isCodeNeedUpdate) {
          setIsCodeNeedUpdate(true);
        }
        break;
      default:
        break;
    }
  };

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("dataUpdated_match", (data) => {
      const _wsMatchData = data.datas;
      // console.log("data", data);
      console.log("ws", _wsMatchData);
      setWsRes(data.message);
      setWsMatchResDatas(data.datas);
      // 这里处理 WebSockets 数据的函数
      handleWebSocketData(_wsMatchData, "match");
    });
    ws.on("dataUpdated_mixGameAndPointData", (data) => {
      console.log("dataUpdated_mixGameAndPointData", data);
      const _wsGameData = data.datas.gameData;
      const _wsPointData = data.datas.pointData;
      // 这里处理 WebSockets 数据的函数
      handleWebSocketData(_wsGameData, "game");
      handleWebSocketData(_wsPointData, "point");
    });
    ws.on("dataUpdated_code", (data) => {
      console.log("dataUpdated_code", data);
      const _wsCodeData = data.datas.updateDatas;
      handleWebSocketData(_wsCodeData, "code");
    });

    return () => {
      ws.off("dataUpdated_match");
      ws.off("dataUpdated_mixGameAndPointData");
      ws.off("dataUpdated_code");
    };
  };

  // socket end

  // 僅更新來自 socket:match 的資料，並處來存放在暫存陣列中的資料
  useEffect(() => {
    // 更新外部裁判總表，所以需要全部的 matches
    let matchesBatch = [...dbMatchesList];

    // 在 socket init 中，接收到新資料後觸發 isMatchNeedUpdate，並且存放需要更新的資料的暫存區。
    if (isMatchNeedUpdate && matchQueuedUpdates.length > 0) {
      async function updateMatchSocketData() {
        const targetId = matchQueuedUpdates[0]._id;

        // 更新外部裁判總表
        const matchUpdatedDatas = matchesBatch.map((item) => {
          if (item._id === targetId) {
            // 如果找到匹配的 ID，将其替换为新数据
            return matchQueuedUpdates[0];
          }
          // 否则保持原始数据不变
          return item;
        });

        const pointUpdatedDatas = settingPointMatches.map((item) => {
          if (item._id === targetId) {
            // 如果找到匹配的 ID，将其替换为新数据
            return matchQueuedUpdates[0];
          }
          // 否则保持原始数据不变
          return item;
        });

        // console.log("SettingPointMatches", settingPointMatches);
        setDbMatchesList([...matchUpdatedDatas]);
        setSettingPointMatches([...pointUpdatedDatas]);
        // 处理完数据后，从队列中移除已处理的数据
        setMatchQueuedUpdates((prevQueue) => prevQueue.slice(1));
      }

      if (!matchQueuedUpdates.length) setIsMatchNeedUpdate(false);

      updateMatchSocketData();
    }
    // 在 socket init 中，接收到新資料後觸發 isPointNeedUpdate，並且存放需要更新的資料的暫存區。
    if (isPointNeedUpdate && pointQueuedUpdates.length > 0) {
      async function updatePointSocketData() {
        const targetId = pointQueuedUpdates[0]._id;

        const pointUpdatedDatas = settingGamePoints.map((item) => {
          if (item._id === targetId) {
            // 如果找到匹配的 ID，将其替换为新数据
            return pointQueuedUpdates[0];
          }
          // 否则保持原始数据不变
          return item;
        });

        setSettingGamePoints([...pointUpdatedDatas]);
        // 处理完数据后，从队列中移除已处理的数据
        setPointQueuedUpdates((prevQueue) => prevQueue.slice(1));
      }

      if (!pointQueuedUpdates.length) setIsPointNeedUpdate(false);

      updatePointSocketData();
    }
    // 在 socket init 中，接收到新資料後觸發 isGameNeedUpdate，並且存放需要更新的資料的暫存區。
    if (isGameNeedUpdate && gameQueuedUpdates.length > 0) {
      async function updateGameSocketData() {
        const targetId = gameQueuedUpdates[0]._id;

        let gameUpdatedDatas = settingGameDatas;
        if (gameUpdatedDatas._id == targetId)
          gameUpdatedDatas = { ...gameQueuedUpdates[0] };
        console.log("gameUpdatedDatas", gameUpdatedDatas);
        setSettingGameDatas({ ...gameUpdatedDatas });
        // 处理完数据后，从队列中移除已处理的数据
        setGameQueuedUpdates((prevQueue) => prevQueue.slice(1));
      }

      if (!gameQueuedUpdates.length) setIsGameNeedUpdate(false);

      updateGameSocketData();
    }
  }, [
    matchQueuedUpdates,
    pointQueuedUpdates,
    gameQueuedUpdates,
    isMatchNeedUpdate,
    isGameNeedUpdate,
    isPointNeedUpdate,
  ]);
  // 取消瀏覽器右鍵預設功能
  useEffect(() => {
    document.oncontextmenu = () => false;
  }, []);

  // 透過 event_id 查詢 event 中擁有的日期與場地
  useEffect(() => {
    async function findEvent() {
      try {
        const dbEvent = await getNodeApi(`/api/events/${eventId}`);
        const event = dbEvent.data.data;
        // console.log("event", event, eventId);
        setDbDateList([...event.date]);
        setDbCourtsList([...event.courts]);
      } catch (err) {
        console.log("err", err);
      }
    }
    findEvent();
  }, [eventId]);

  // 預設把第一組日期設定被選擇的日期
  useEffect(() => {
    const today = new Date();

    if (dbDateList.length != 0) {
      let found = false;

      const formattedDateList = dbDateList.map((d) => new Date(d));

      for (const date of formattedDateList) {
        if (
          date.getDate() === today.getDate() &&
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear()
        ) {
          found = true;
          break;
        }
      }
      const formattedDate = `${today.getFullYear()}-${
        today.getMonth() < 9
          ? "0" + (today.getMonth() + 1)
          : today.getMonth() + 1
      }-${today.getDate()}`;
      // console.log("formattedDate", formattedDate, dbDateList);

      if (found) {
        setSelectedDate(formattedDate);
      } else {
        setSelectedDate(dbDateList[0]);
      }
    }
  }, [dbDateList]);

  // 透過 event_id 查詢所有 games :給預排用
  useEffect(() => {
    async function findAllEventGames() {
      try {
        if (dbGamesPageIndex != -1) {
          const dbGames = await postNodeApi(`/api/games/byEvent`, {
            event_id: eventId,
            find_index: dbGamesPageIndex,
          });

          setDbGamesList((prevGames) => [...prevGames, ...dbGames.data.data]);
          setpendingGameList((prevPendingGames) => [
            ...prevPendingGames,
            ...dbGames.data.data,
          ]);
          // setTimeout(() => {
          //   setDbGamesPageIndex(dbGames.data.next_index);
          // }, 2000);
          setDbGamesPageIndex(dbGames.data.next_index);
        }
      } catch (err) {
        console.log("err", err);
      }
    }
    findAllEventGames();
  }, [eventId, dbGamesPageIndex, isNeedUpdate]);

  // 每一次更新 dbGames 重新設定一次 pendingGames數量 和 暫存區的時間地點
  useEffect(() => {
    const pendingGamesList = dbGamesList.reduce((acc, curr) => {
      const isGameDateEqualToSelectedDate =
        curr.game_date == selectedDate ? true : false;
      const isGameHasPlace = curr.game_time ? true : false;
      const isGameHasTime = curr.game_place ? true : false;

      if (isGameDateEqualToSelectedDate && !isGameHasPlace && !isGameHasTime) {
        acc.push(curr);
      }
      return acc;
    }, []);

    // 尚未設定的比賽的數量
    setPendingGamesNum(pendingGamesList.length);
    // console.log("pendingGamesList", pendingGamesList.length);

    // note1
    // 將每一場個別的比賽做成比賽 Map，將用於存放區修改比賽時直接透過 id 修改
    const pending_input = dbGamesList.reduce((acc, game) => {
      acc[game._id] = {
        time: game.game_time,
        place: game.game_place,
        date: game.game_date,
      };
      return acc;
    }, {});
    // console.log("pending_input", pending_input);
    setpendingTimeAndPlace({ ...pending_input });
  }, [dbGamesList]);

  // 當存放區改變比賽的 時間 or 場地 時修正 pendingGameList
  useEffect(() => {
    // console.log("testTime", pendingTimeAndPlace);
    // console.log("pendingGameList", pendingGameList);
    // const keyArr = Object.keys(pendingTimeAndPlace);

    let _oldPendingGameList = [...pendingGameList];
    // gpt 優化
    _oldPendingGameList = _oldPendingGameList.map((game) => {
      const key = game._id;
      if (pendingTimeAndPlace[key]) {
        const { place, time, date } = pendingTimeAndPlace[key];
        return {
          ...game,
          game_place: place,
          game_time: time,
          game_date: date,
        };
      }
      return game;
    });

    // console.log("oldPendingGameList", _oldPendingGameList);
    setpendingGameList([..._oldPendingGameList]);
    // console.log("moment", moment("2016-12-31 11:32").format("HH:mm"));
  }, [pendingTimeAndPlace]);

  // 從 pendingGameList 抽取時間陣列
  useEffect(() => {
    function reduceGamesTimeList() {
      // 從中抓取時間和資料存成陣列
      const timeList = pendingGameList.reduce((acc, curr) => {
        // 判斷是否與當前選擇日期相同
        const isSameDate = curr.game_date === selectedDate;
        // 存取 curr 時間
        const currTime = curr.game_time;
        // 檢查 個時間是否已經存在 acc 中
        const existingTimeIndex = acc.findIndex(
          (item) => item.time == currTime
        );
        // 時間不存在於 acc 且 有時間 且 日期與 selected 相同
        if (isSameDate && currTime && existingTimeIndex === -1) {
          let initialData = dbCourtsList.map((i, idx) => ({
            place: idx + 1,
            playerA: ["隊伍1"],
            playerB: ["隊伍2"],
            isDefault: true,
          }));

          const placeIdx = initialData.findIndex(
            (push) => push.place == curr.game_place
          );
          initialData[placeIdx] = {
            place: curr.game_place,
            playerA: curr.team_A_id ? [curr.team_A_id.name] : [""],
            playerB: curr.team_B_id ? [curr.team_B_id.name] : [""],
            isDefault: false,
          };

          acc.push({
            time: curr.game_time,
            datas: initialData,
          });
        } else if (
          isSameDate &&
          currTime &&
          curr.game_place &&
          existingTimeIndex !== -1
        ) {
          let savedDatas = [...acc[existingTimeIndex].datas];
          const placeIdx = savedDatas.findIndex(
            (save) => save.place == curr.game_place
          );
          // console.log("placeIdx", placeIdx, savedDatas, curr.game_place);

          !savedDatas[placeIdx].isDefault
            ? (savedDatas[placeIdx] = {
                place: curr.game_place,
                playerA: curr.team_A_id
                  ? [...savedDatas[placeIdx].playerA, curr.team_A_id.name]
                  : [...savedDatas[placeIdx].playerA, ""],
                playerB: curr.team_B_id
                  ? [...savedDatas[placeIdx].playerB, curr.team_B_id.name]
                  : [...savedDatas[placeIdx].playerB, ""],
                isDefault: false,
              })
            : (savedDatas[placeIdx] = {
                place: curr.game_place,
                playerA: [curr.team_A_id.name],
                playerB: [curr.team_B_id.name],
                isDefault: false,
              });
          savedDatas.sort((a, b) => {
            const placeA = parseInt(a.place);
            const placeB = parseInt(b.place);

            if (placeA < placeB) return -1;
            if (placeA > placeB) return 1;

            return 0;
          });
          // console.log(isTimeInList, savedDatas);
          acc[existingTimeIndex].datas = [...savedDatas];
        }

        return acc;
      }, []);

      // console.log("timeList", timeList);
      timeList.sort((a, b) => {
        const timeA = moment(`1996-02-11 ${a.time}`).format("HH:mm");
        const timeB = moment(`1996-02-11 ${b.time}`).format("HH:mm");

        if (timeA < timeB) return -1;
        if (timeA > timeB) return 1;

        return 0;
      });
      if (timeList.length !== 0) {
        setDbGamesTimesList([...timeList]);
        setIsDefaultTimesList(false);
      } else {
        setIsDefaultTimesList(true);
        const defaultTimeList = [
          "08:00",
          "08:30",
          "09:00",
          "09:30",
          "10:00",
          "10:30",
          "11:00",
          "11:30",
          "13:00",
          "13:30",
        ];
        const fixed = defaultTimeList.map((time, tIdx) => {
          return {
            time: time,
            datas: dbCourtsList.map((i, idx) => {
              const data = {
                place: idx + 1,
                playerA: ["隊伍1"],
                playerB: ["隊伍2"],
                isDefault: true,
              };

              return data;
            }),
          };
        });
        // console.log("fixed", fixed);
        setDbGamesTimesList([...fixed]);
      }
    }
    reduceGamesTimeList();
  }, [pendingGameList, dbCourtsList, selectedDate, isNeedUpdate]);

  // 透過 event_id 查詢所有 matches
  useEffect(() => {
    async function findAllEventMatches() {
      console.log("init matches");
      try {
        if (dbMatchesPageIndex != -1) {
          const dbGames = await postNodeApi(`/api/matches/byEvent`, {
            event_id: eventId,
            find_index: dbMatchesPageIndex,
          });
          setDbMatchesList((prevMatchessList) => [
            ...prevMatchessList,
            ...dbGames.data.data,
          ]);
          setDbMatchesPageIndex(dbGames.data.next_index);

          // setTimeout(() => {
          //   setDbMatchesPageIndex(dbGames.data.next_index);
          // }, 2000);
        }
      } catch (err) {
        console.log("err", err);
      }
    }
    if (!wsMatchResDatas._id) findAllEventMatches();
  }, [
    eventId,
    wsMatchResDatas,
    dbMatchesPageIndex,
    isNeedUpdate,
    codeQueuedUpdates,
  ]);

  // 從 DbMatchesList 抽取時間陣列
  useEffect(() => {
    function reduceGamesTimeList() {
      // 從中抓取時間和資料存成陣列
      const timeList = dbMatchesList.reduce((acc, curr) => {
        // 判斷是否與當前選擇日期相同
        const currDate = curr.point_id.game_date == selectedDate ? true : false;
        // 存取 curr 時間
        const currTime = curr.point_id.game_time;
        // 檢查 個時間是否已經存在 acc 中
        const isTimeInList = acc.findIndex((item) => item.time == currTime);
        // 時間不存在於 acc 且 有時間 且 日期與 selected 相同
        if (isTimeInList == -1 && currTime && currDate) {
          let earlyData = dbCourtsList.map((i, idx) => {
            const data = {
              place: idx + 1,
              datas: [],
              isDefault: true,
            };
            return data;
          });

          const placeIdx = earlyData.findIndex(
            (push) => push.place == curr.point_id.game_place
          );
          earlyData[placeIdx] = {
            place: curr.point_id.game_place,
            datas: [{ ...curr }],
            order: [curr.game_id._id],
            isDefault: false,
          };

          acc.push({
            time: curr.point_id.game_time,
            datas: earlyData,
          });
        } else if (
          // 時間已存在
          isTimeInList != -1 &&
          currTime &&
          currDate &&
          curr.point_id.game_place
        ) {
          let savedDatas = [...acc[isTimeInList].datas];
          const placeIdx = savedDatas.findIndex(
            (save) => save.place == curr.point_id.game_place
          );
          // console.log(
          //   "placeIdx",
          //   placeIdx,
          //   savedDatas,
          //   curr.point_id.game_place
          // );
          !savedDatas[placeIdx].isDefault
            ? (savedDatas[placeIdx] = {
                place: curr.point_id.game_place,
                datas: [...savedDatas[placeIdx].datas, { ...curr }],
                order:
                  [...savedDatas[placeIdx].order].findIndex(
                    (id) => id == curr.game_id._id
                  ) != -1
                    ? [...savedDatas[placeIdx].order]
                    : [...savedDatas[placeIdx].order, curr.game_id._id],
                isDefault: false,
              })
            : (savedDatas[placeIdx] = {
                place: curr.point_id.game_place,
                datas: [{ ...curr }],
                order: [curr.game_id._id],
                isDefault: false,
              });
          savedDatas[placeIdx].datas.sort((a, b) => {
            const statusA =
              a.game_status == "starting"
                ? 1
                : a.game_status == "preparing"
                ? 2
                : 3;
            const statusB =
              b.game_status == "starting"
                ? 1
                : b.game_status == "preparing"
                ? 2
                : 3;

            if (statusA < statusB) return -1;
            if (statusA > statusB) return 1;

            if (statusA == 3 && statusB == 3) return -1;

            return 0;
          });

          savedDatas.sort((a, b) => {
            const placeA = parseInt(a.place);
            const placeB = parseInt(b.place);

            if (placeA < placeB) return -1;
            if (placeA > placeB) return 1;

            return 0;
          });
          // console.log(isTimeInList, savedDatas);
          acc[isTimeInList].datas = [...savedDatas];
        }

        return acc;
      }, []);

      // console.log("timeListjdbvjldnklv", timeList);
      timeList.sort((a, b) => {
        const timeA = moment(`1996-02-11 ${a.time}`).format("HH:mm");
        const timeB = moment(`1996-02-11 ${b.time}`).format("HH:mm");

        if (timeA < timeB) return -1;
        if (timeA > timeB) return 1;

        return 0;
      });
      if (timeList.length !== 0) {
        setTimeMatchesList([...timeList]);
        setIsDefaultTimesMatchList(false);
      } else {
        setTimeMatchesList([]);
      }
    }
    reduceGamesTimeList();
  }, [dbMatchesList, dbCourtsList, selectedDate, isNeedUpdate]);

  // 當右鍵選單 -> 完整資訊 打開 -> 查詢此 game_id 資料
  useEffect(() => {
    async function findGameById() {
      try {
        // 比賽資訊 game
        const gameInfo = await getNodeApi(`/api/games/${settingGameId}`);
        const gameData = gameInfo.data.data;
        // console.log("games", gameData);
        setSettingGameDatas({ ...gameData });

        const gamesGroupId = gameData.gamesGroup_id._id;
        const scheduleId = gameData.schedule_id;
        const teamAId = gameData.team_A_id;
        const teamBId = gameData.team_B_id;

        // console.log("lololo", gamesGroupId, scheduleId, teamAId, teamBId);

        // 比賽名稱組合
        const scheduleData = await getNodeApi(
          `/api/schedules/findone/${scheduleId}`
        );
        const scheduleGroupAndName =
          scheduleData.data.data.group + scheduleData.data.data.name;
        // console.log("scheduleData", scheduleData.data.data);
        // console.log("scheduleGroupAndName", scheduleGroupAndName);
        setSettingGameName(`${scheduleGroupAndName}`);

        // 隊伍名稱
        const teamA = await getNodeApi(`/api/teams/${teamAId}`);
        const teamAName = teamA.data.data.name;
        // console.log("teamAName", teamAName);
        const teamB = await getNodeApi(`/api/teams/${teamBId}`);
        const teamBName = teamB.data.data.name;
        // console.log("teamBName", teamBName);
        setSettingGameTeams([teamAName, teamBName]);

        // 比賽組合
        const gamesGroup = await getNodeApi(`/api/gamesGroup/${gamesGroupId}`);
        const data = gamesGroup.data.data;
        const promotionMode = data.promotion_mode;
        // console.log("promotionMode", promotionMode);
        const modeName = promotionMode == 1 ? "局數制" : "積分制";
        setSettingGamePromotionMode(`${modeName}`);

        // 賽程隊伍
        const dbTeamList = await getNodeApi(
          `/api/teams/bySchedule/${scheduleId}`
        );
        const teamList = dbTeamList.data.data;
        setScheduleTeanList([...teamList]);
        // console.log("teamList", teamList);
      } catch (err) {
        console.log("err", err);
      }
    }
    async function findPointById() {
      try {
        // 比賽資訊 game
        const points = await getNodeApi(`/api/points/byGame/${settingGameId}`);
        const pointData = points.data.data;
        // console.log("pointData");
        setSettingGamePoints([...pointData]);
        setSettingPointId(`${pointData[0]._id}`);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (settingGameId) findGameById();
    if (settingGameId) findPointById();
  }, [settingGameId, isNeedUpdate]);

  // 當右鍵選單 -> 完整資訊 打開 -> 查詢此 game_id 資料 -> 點擊 point
  useEffect(() => {
    async function findMatchByPointId() {
      try {
        // 比賽資訊 game
        const matches = await getNodeApi(
          `/api/matches/byPoint/${settingPointId}`
        );
        const matchData = matches.data.data;
        console.log("matchData");
        matchData.reverse();
        setSettingPointMatches([...matchData]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (settingPointId) findMatchByPointId();
  }, [settingPointId, isNeedUpdate]);

  useEffect(() => {
    async function newGroupGameExcel() {
      try {
        // 比賽資訊 game
        await axios
          .get(
            // `https://3.0.web.node.convensports.com/getExcel/${excelGameId}`,
            // `http://localhost:3001/getExcel/${excelGameId}`,
            `https://conven3nodedev.zhshihpoan.com/getExcel/${excelGameId}`,
            {
              responseType: "blob",
            }
          )
          .then((response) => {
            const blob = new Blob([response.data]);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${excelFileName}.xlsx`; // 设置下载文件名
            a.click();
            window.URL.revokeObjectURL(url);
            setExcelGameId("");
            setExcelFileName("");
          });
      } catch (err) {
        console.log("err", err);
      }
    }
    if (excelGameId) newGroupGameExcel();
  }, [excelGameId]);

  async function updateGameDateAndPlace() {
    try {
      const updatedDatas = await patchNodeApi(
        "/api/games/updateGameDateAndPlace",
        pendingGameList
      );
      // console.log("updatedDatas", updatedDatas);
      setIsNeedUpdate(!isNeedUpdate);
      setTimeout(() => {
        onGamesSettingModalClose();
      }, 500);
    } catch (err) {
      console.log("err", err);
    }
  }

  function handleEditGame(key, value) {
    let fixedData = { ...settingGameDatas };

    switch (key) {
      case "status":
        fixedData.game_status = value;
        break;
      case "number":
        // console.log("number", value);
        // console.log("fixedData", fixedData.game_number);
        fixedData.game_number = value;
        break;
      case "date":
        // console.log("date", value);
        // console.log("fixedData", fixedData.game_date);
        fixedData.game_date = value;
        break;
      case "time":
        // console.log("time", value);
        // console.log("fixedData", fixedData.game_time);
        fixedData.game_time = value;
        break;
      case "place":
        value.trim();
        // console.log("place", value);
        const splitPlace = value.split("場地");
        const placeNumber = parseInt(splitPlace[1]);
        // console.log("fixedData", fixedData.game_place, splitPlace, placeNumber);
        fixedData.game_place = placeNumber;
        break;
      case "team_A":
        // console.log("team_A", value);
        // console.log("fixedData", fixedData.team_A_id);
        fixedData.team_A_id = value;
        break;
      case "team_A_score":
        // console.log("team_A_score", value);
        // console.log("fixedData", fixedData.team_A_score);
        fixedData.team_A_score = value;
        break;
      case "team_B":
        // console.log("team_B", value);
        // console.log("fixedData", fixedData.team_B_id);
        fixedData.team_B_id = value;
        break;
      case "team_B_score":
        // console.log("team_B_score", value);
        // console.log("fixedData", fixedData.team_B_score);
        fixedData.team_B_score = value;
        break;
      case "winner":
        // console.log("winner", value);
        // console.log("fixedData", fixedData.winner);
        fixedData.winner = value[0];
        fixedData.loser = value[1];
        break;
      case "abstain":
        // console.log("abstain", value);
        // console.log("fixedData1", fixedData.team_A_is_abstain);
        // console.log("fixedData2", fixedData.team_B_is_abstain);
        if (value == "隊伍A") {
          fixedData.team_A_is_abstain = true;
          fixedData.team_B_is_abstain = false;
        }
        if (value == "隊伍B") {
          fixedData.team_A_is_abstain = false;
          fixedData.team_B_is_abstain = true;
        }
        if (value == "雙棄") {
          fixedData.team_A_is_abstain = true;
          fixedData.team_B_is_abstain = true;
        }
        if (value == "reset") {
          fixedData.team_A_is_abstain = false;
          fixedData.team_B_is_abstain = false;
        }

        break;
      case "memo":
        // console.log("memo", value);
        // console.log("fixedData", fixedData.memo);
        fixedData.memo = value;
        break;
    }

    console.log("fixedData", fixedData);
    setSettingGameDatas({ ...fixedData });
  }
  function handleEditPoint(key, value) {
    let fixedData = { ...settingPoint };

    switch (key) {
      case "status":
        fixedData.game_status = value;
        break;
      case "number":
        // console.log("number", value);
        // console.log("fixedData", fixedData.game_number);
        fixedData.game_number = value;
        break;
      case "date":
        // console.log("date", value);
        // console.log("fixedData", fixedData.game_date);
        fixedData.game_date = value;
        break;
      case "time":
        // console.log("time", value);
        // console.log("fixedData", fixedData.game_time);
        fixedData.game_time = value;
        break;
      case "place":
        value.trim();
        // console.log("place", value);
        const splitPlace = value.split("場地");
        const placeNumber = parseInt(splitPlace[1]);
        // console.log("fixedData", fixedData.game_place, splitPlace, placeNumber);
        fixedData.game_place = placeNumber;
        break;
      case "team_A":
        // console.log("team_A", value);
        // console.log("fixedData", fixedData.team_A_id);
        fixedData.team_A_id = value;
        break;
      case "team_A_score":
        // console.log("team_A_score", value);
        // console.log("fixedData", fixedData.team_A_score);
        fixedData.team_A_score = value;
        break;
      case "team_B":
        // console.log("team_B", value);
        // console.log("fixedData", fixedData.team_B_id);
        fixedData.team_B_id = value;
        break;
      case "team_B_score":
        // console.log("team_B_score", value);
        // console.log("fixedData", fixedData.team_B_score);
        fixedData.team_B_score = value;
        break;
      case "winner":
        // console.log("winner", value);
        // console.log("fixedData", fixedData.winner);
        fixedData.winner = value[0];
        fixedData.loser = value[1];
        break;
      case "abstain":
        // console.log("abstain", value);
        // console.log("fixedData1", fixedData.team_A_is_abstain);
        // console.log("fixedData2", fixedData.team_B_is_abstain);
        if (value == "隊伍A") {
          fixedData.team_A_is_abstain = true;
          fixedData.team_B_is_abstain = false;
        }
        if (value == "隊伍B") {
          fixedData.team_A_is_abstain = false;
          fixedData.team_B_is_abstain = true;
        }
        if (value == "雙棄") {
          fixedData.team_A_is_abstain = true;
          fixedData.team_B_is_abstain = true;
        }
        if (value == "reset") {
          fixedData.team_A_is_abstain = false;
          fixedData.team_B_is_abstain = false;
        }

        break;
      case "memo":
        // console.log("memo", value);
        // console.log("fixedData", fixedData.memo);
        fixedData.memo = value;
        break;
    }

    // console.log("fixedData", fixedData);
    setSettingPoint({ ...fixedData });
  }
  function handleEditMatchStatus(value) {
    let fixedData = { ...settingMatch };

    fixedData.game_status = value;

    // console.log("fixedData", fixedData, value);
    // setSettingMatch({ ...fixedData });
    async function onSubmitEditMatchStatus() {
      try {
        const updatedDatas = await patchNodeApi(
          `/api/matches/updateStatus/${settingMatch._id}`,
          fixedData
        );
        // console.log("updatedDatas", updatedDatas);
        setSettingMatch({ ...updatedDatas.data.data });
        setIsNeedUpdate(!isNeedUpdate);
      } catch (err) {
        console.log("err", err.message);
      }
    }
    onSubmitEditMatchStatus();
  }
  function handleEditMatch(key, value) {
    let fixedData = { ...settingMatch };

    switch (key) {
      case "status":
        // console.log("status", value);
        // console.log("fixedData", fixedData.game_status);
        fixedData.game_status = value;
        break;
      case "team_A_score":
        // console.log("team_A_score", value);
        // console.log("fixedData", fixedData.team_A_score);
        fixedData.team_A_score = parseInt(value);
        break;
      case "team_B_score":
        // console.log("team_B_score", value);
        // console.log("fixedData", fixedData.team_B_score);
        fixedData.team_B_score = parseInt(value);
        break;
      case "winner":
        // console.log("winner", value);
        // console.log("fixedData", fixedData.winner);
        fixedData.winner = value[0];
        fixedData.loser = value[1];
        break;
      case "abstain":
        // console.log("abstain", value);
        // console.log("fixedData1", fixedData.team_A_is_abstain);
        // console.log("fixedData2", fixedData.team_B_is_abstain);
        if (value == "隊伍A") {
          fixedData.team_A_is_abstain = true;
          fixedData.team_B_is_abstain = false;
        }
        if (value == "隊伍B") {
          fixedData.team_A_is_abstain = false;
          fixedData.team_B_is_abstain = true;
        }
        if (value == "雙棄") {
          fixedData.team_A_is_abstain = true;
          fixedData.team_B_is_abstain = true;
        }
        if (value == "reset") {
          fixedData.team_A_is_abstain = false;
          fixedData.team_B_is_abstain = false;
        }

        break;
    }

    // console.log("fixedData", fixedData);
    setSettingMatch({ ...fixedData });
  }

  async function onSubmitEditGameData() {
    try {
      let fixedDatas = { ...settingGameDatas };
      const teamA = settingGameDatas.team_A_id;
      const teamB = settingGameDatas.team_B_id;
      const indexOfTeamANameInTeamList = scheduleTeamList.findIndex(
        (team) => team.name == teamA || team._id == teamA
      );
      const indexOfTeamBNameInTeamList = scheduleTeamList.findIndex(
        (team) => team.name == teamB || team._id == teamB
      );

      if (indexOfTeamANameInTeamList == -1) throw new Error("沒有這個隊伍A啦");
      if (indexOfTeamBNameInTeamList == -1) throw new Error("沒有這個隊伍B啦");
      if (fixedDatas.game_place > dbCourtsList.length)
        throw new Error("沒有這個場地啦");
      if (isNaN(fixedDatas.game_place)) throw new Error("沒有這個場地啦");

      // console.log(
      //   "indexOfTeamANameInTeamList",
      //   indexOfTeamANameInTeamList,
      //   scheduleTeamList[indexOfTeamANameInTeamList],
      //   fixedDatas.game_place == NaN
      // );

      fixedDatas.team_A_id = scheduleTeamList[indexOfTeamANameInTeamList]._id;
      fixedDatas.team_B_id = scheduleTeamList[indexOfTeamBNameInTeamList]._id;

      const updatedDatas = await patchNodeApi(
        `/api/games/${settingGameDatas._id}`,
        fixedDatas
      );
      // console.log("updatedDatas", updatedDatas);
      setIsNeedUpdate(!isNeedUpdate);
      onGamesEditModalClose();
    } catch (err) {
      console.log("err", err.message);
      if (err.message == "沒有這個場地啦") {
        toast({
          title: "場地錯誤",
          description: "沒有這個場地啦",
          position: "top",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
      if (err.message == "沒有這個隊伍A啦") {
        toast({
          title: "隊伍錯誤",
          description: "沒有這個隊伍A啦",
          position: "top",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
      if (err.message == "沒有這個隊伍B啦") {
        toast({
          title: "隊伍錯誤",
          description: "沒有這個隊伍B啦",
          position: "top",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
    }
  }

  function onEditGameCancel() {
    // setIsNeedUpdate(!isNeedUpdate);
    onGamesEditModalClose();
  }

  // now part
  async function onSubmitEditPointData() {
    try {
      let fixedDatas = { ...settingPoint };
      const teamA = settingPoint.team_A_id._id
        ? settingPoint.team_A_id._id
        : settingPoint.team_A_id;
      const teamB = settingPoint.team_B_id._id
        ? settingPoint.team_B_id._id
        : settingPoint.team_B_id;
      const indexOfTeamANameInTeamList = scheduleTeamList.findIndex(
        (team) => team.name == teamA || team._id == teamA
      );
      const indexOfTeamBNameInTeamList = scheduleTeamList.findIndex(
        (team) => team.name == teamB || team._id == teamB
      );

      if (indexOfTeamANameInTeamList == -1) throw new Error("沒有這個隊伍A啦");
      if (indexOfTeamBNameInTeamList == -1) throw new Error("沒有這個隊伍B啦");
      if (fixedDatas.game_place > dbCourtsList.length)
        throw new Error("沒有這個場地啦");
      if (isNaN(fixedDatas.game_place)) throw new Error("沒有這個場地啦");

      fixedDatas.team_A_id = {
        _id: scheduleTeamList[indexOfTeamANameInTeamList]._id,
        name: scheduleTeamList[indexOfTeamANameInTeamList].name,
      };
      fixedDatas.team_B_id = {
        _id: scheduleTeamList[indexOfTeamBNameInTeamList]._id,
        name: scheduleTeamList[indexOfTeamBNameInTeamList].name,
      };

      const allTeamAPlayers = await getNodeApi(
        `/api/players/byTeam/${fixedDatas.team_A_id._id}`
      );
      const allTeamBPlayers = await getNodeApi(
        `/api/players/byTeam/${fixedDatas.team_B_id._id}`
      );

      const newTeamAPlayer = allTeamAPlayers.data.data.reduce((acc, curr) => {
        const player = {
          _id: curr._id,
          name: curr.name,
        };
        acc.push(player);
        return acc;
      }, []);
      const newTeamBPlayer = allTeamBPlayers.data.data.reduce((acc, curr) => {
        const player = {
          _id: curr._id,
          name: curr.name,
        };
        acc.push(player);
        return acc;
      }, []);

      if (fixedDatas.schedule_id.game_rule == 1) {
        fixedDatas.team_A_players = [...newTeamAPlayer];
        fixedDatas.team_B_players = [...newTeamBPlayer];
      }

      const updatedDatas = await patchNodeApi(
        `/api/points/updatePoint/${fixedDatas._id}`,
        fixedDatas
      );
      // setIsNeedUpdate(!isNeedUpdate);
      onPointSettingModalClose();
    } catch (err) {
      console.log("err", err.message);
      if (err.message == "沒有這個場地啦") {
        toast({
          title: "場地錯誤",
          description: "沒有這個場地啦",
          position: "top",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
      if (err.message == "沒有這個隊伍A啦") {
        toast({
          title: "隊伍錯誤",
          description: "沒有這個隊伍A啦",
          position: "top",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
      if (err.message == "沒有這個隊伍B啦") {
        toast({
          title: "隊伍錯誤",
          description: "沒有這個隊伍B啦",
          position: "top",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
    }
  }

  async function onSubmitEditMatchData() {
    try {
      let fixedDatas = { ...settingMatch };

      const updatedDatas = await patchNodeApi(
        `/api/matches/update/${fixedDatas._id}`,
        fixedDatas
      );
      // console.log("updatedDatas", updatedDatas);
      // setIsNeedUpdate(!isNeedUpdate);
      onMatchSettingModalClose();
    } catch (err) {
      console.log("err", err.message);
    }
  }

  return (
    <div
      key="pageContainer"
      className="flex w-[100%] h-[100%] bg-primary_content_bg_100 select-none"
    >
      <div
        key="mainContainer"
        className={`relative flex flex-col w-[100%] h-[100%]`}
      >
        <div
          className={`absolute right-[3rem] bottom-[3rem] flex w-[4rem] h-[4rem] text-white bg-primary_500 rounded-[100%] justify-center items-center ${
            isNewIconOnClick ? "rotate-[0deg]" : "rotate-0"
          } duration-500 cursor-pointer z-20`}
          onClick={() => {
            setIsNewIconOnClick(!isNewIconOnClick);
            onGamesSettingModalOpen();
          }}
        >
          <PlusIcon className="w-6 h-6" />
        </div>
        <div className="absolute top-0 left-0 flex w-max h-[4.5rem] text-xs justify-center items-center p-2 z-30">
          <Select
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
            }}
          >
            {dbDateList.length > 0 ? (
              dbDateList.map((date, dIdx) => (
                <option key={dIdx} value={date}>
                  {date}
                </option>
              ))
            ) : (
              <option>{"no time"}</option>
            )}
          </Select>
        </div>
        <Modal
          isOpen={isGamesEditModalOpen}
          onClose={() => {
            onEditGameCancel();
            onFullGameInFoDrawerOpen();
          }}
          scrollBehavior={"inside"}
        >
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>全局編輯</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <FormControl>
                <div className="w-[100%] h-[100%] max-h-[100%] overflow-y-auto">
                  <div className="flex flex-col w-[100%] h-[100%] gap-2">
                    <div className="flex w-[100%] h-[10rem] gap-2 items-center">
                      <StatusButton
                        gameStatus={settingGameDatas.game_status}
                        currentStatus="preparing"
                        text="準備中"
                        onClick={() => handleEditGame("status", "preparing")}
                      />
                      <StatusButton
                        gameStatus={settingGameDatas.game_status}
                        currentStatus="starting"
                        text="進行中"
                        onClick={() => handleEditGame("status", "starting")}
                      />
                      <StatusButton
                        gameStatus={settingGameDatas.game_status}
                        currentStatus="finished"
                        text="已結束"
                        onClick={() => handleEditGame("status", "finished")}
                      />
                    </div>
                    <div className="flex w-max h-max rounded-l-[33px] rounded-r-[33px] bg-primary_content_bg_100 text-primary_900 p-2 justify-center items-center gap-1">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clip-path="url(#clip0_1078_8177)">
                          <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M6.83329 2.5C6.83329 1.94772 6.38558 1.5 5.83329 1.5C5.28101 1.5 4.83329 1.94772 4.83329 2.5V4H2.91663C1.67399 4 0.666626 5.00736 0.666626 6.25V15.4167C0.666626 16.6593 1.67399 17.6667 2.91663 17.6667H8.74996H9.99996H11.25H17.0833C18.3259 17.6667 19.3333 16.6593 19.3333 15.4167V6.25C19.3333 5.00736 18.3259 4 17.0833 4H15.1666V2.5C15.1666 1.94772 14.7189 1.5 14.1666 1.5C13.6143 1.5 13.1666 1.94772 13.1666 2.5V4H11.25H9.99996H8.74996H6.83329V2.5ZM11.25 15.6667H17.0833C17.2214 15.6667 17.3333 15.5547 17.3333 15.4167V6.25C17.3333 6.11193 17.2214 6 17.0833 6H14.1666H11.25H11V15.6667H11.25ZM8.99996 15.6667V6H8.74996H5.83329H2.91663C2.77855 6 2.66663 6.11193 2.66663 6.25V15.4167C2.66663 15.5547 2.77855 15.6667 2.91663 15.6667H8.74996H8.99996ZM7.25021 7.92358C7.25021 7.51521 7.0019 7.14787 6.62296 6.99565C6.24402 6.84343 5.81059 6.93692 5.52809 7.23181L3.53893 9.30823C3.15687 9.70704 3.17046 10.3401 3.56927 10.7221C3.96808 11.1042 4.6011 11.0906 4.98316 10.6918L5.25021 10.413V13.75C5.25021 14.3023 5.69793 14.75 6.25021 14.75C6.80249 14.75 7.25021 14.3023 7.25021 13.75V7.92358ZM13.9166 10.8333C13.9166 10.1823 14.023 9.62905 14.1666 9.25214C14.3103 9.62905 14.4166 10.1823 14.4166 10.8333C14.4166 11.4843 14.3103 12.0376 14.1666 12.4145C14.023 12.0376 13.9166 11.4843 13.9166 10.8333ZM14.1666 6.91667C13.6559 6.91667 13.2529 7.16243 12.9776 7.43413C12.7066 7.70158 12.5085 8.039 12.3636 8.37702C12.0723 9.05661 11.9166 9.92573 11.9166 10.8333C11.9166 11.7409 12.0723 12.6101 12.3636 13.2896C12.5085 13.6277 12.7066 13.9651 12.9776 14.2325C13.2529 14.5042 13.6559 14.75 14.1666 14.75C14.6774 14.75 15.0803 14.5042 15.3556 14.2325C15.6266 13.9651 15.8248 13.6277 15.9697 13.2896C16.2609 12.6101 16.4166 11.7409 16.4166 10.8333C16.4166 9.92573 16.2609 9.05661 15.9697 8.37702C15.8248 8.039 15.6266 7.70158 15.3556 7.43413C15.0803 7.16243 14.6774 6.91667 14.1666 6.91667Z"
                            fill="#23B4C8"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_1078_8177">
                            <rect width="20" height="20" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                      <p>{settingGamePromotionMode}</p>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽編號</FormLabel>
                      <Input
                        type="text"
                        placeholder="ex. 水哥邀請賽"
                        defaultValue={settingGameDatas.game_number}
                        onChange={(e) => {
                          handleEditGame("number", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽日期</FormLabel>
                      <Input
                        type="text"
                        placeholder="ex. 水哥集團"
                        defaultValue={settingGameDatas.game_date}
                        onChange={(e) => {
                          handleEditGame("date", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽時間</FormLabel>
                      <Input
                        type="text"
                        placeholder="ex. 水哥運動中心"
                        defaultValue={settingGameDatas.game_time}
                        onChange={(e) => {
                          handleEditGame("time", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽場地</FormLabel>
                      <Input
                        type="text"
                        placeholder="ex. 6"
                        defaultValue={
                          "場地" + " " + settingGameDatas.game_place
                        }
                        onChange={(e) => {
                          handleEditGame("place", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex flex-col w-[17rem]">
                        <FormLabel color="#657280">隊伍A</FormLabel>
                        <Input
                          type="text"
                          placeholder="隊伍A"
                          defaultValue={settingGameTeams[0]}
                          onChange={(e) => {
                            handleEditGame("team_A", e.target.value);
                            setIsShowTeamAEdit(true);
                          }}
                        />
                      </div>
                      <div className="flex flex-col w-[8rem]">
                        <FormLabel color="#657280">分數</FormLabel>
                        <Input
                          type="text"
                          disabled
                          placeholder="1"
                          defaultValue={settingGameDatas.team_A_score}
                          onChange={(e) => {
                            handleEditGame("team_A_score", e.target.value);
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex flex-col w-[17rem]">
                        <FormLabel color="#657280">隊伍B</FormLabel>
                        <Input
                          type="text"
                          placeholder="隊伍B"
                          defaultValue={settingGameTeams[1]}
                          onChange={(e) => {
                            handleEditGame("team_B", e.target.value);
                          }}
                        />
                      </div>
                      <div className="flex flex-col w-[8rem]">
                        <FormLabel color="#657280">分數</FormLabel>
                        <Input
                          type="text"
                          disabled
                          placeholder="2"
                          defaultValue={settingGameDatas.team_B_score}
                          onChange={(e) => {
                            handleEditGame("team_B_score", e.target.value);
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">晉級方</FormLabel>
                      <Select
                        defaultValue={settingGameDatas.winner}
                        onChange={(e) => {
                          let valueArr = [];
                          e.target.value == settingGameDatas.team_A_id
                            ? (valueArr = [
                                settingGameDatas.team_A_id,
                                settingGameDatas.team_B_id,
                              ])
                            : e.target.value == settingGameDatas.team_B_id
                            ? (valueArr = [
                                settingGameDatas.team_B_id,
                                settingGameDatas.team_A_id,
                              ])
                            : (valueArr = ["", ""]);
                          handleEditGame("winner", valueArr);
                        }}
                      >
                        <option>請選擇晉級方</option>
                        <option value={settingGameDatas.team_A_id}>
                          隊伍A
                        </option>
                        <option value={settingGameDatas.team_B_id}>
                          隊伍B
                        </option>
                      </Select>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">棄權方</FormLabel>
                      <Select
                        defaultValue={
                          settingGameDatas.team_A_is_abstain &&
                          settingGameDatas.team_B_is_abstain
                            ? "雙棄"
                            : settingGameDatas.team_A_is_abstain &&
                              !settingGameDatas.team_B_is_abstain
                            ? "隊伍A"
                            : !settingGameDatas.team_A_is_abstain &&
                              settingGameDatas.team_B_is_abstain
                            ? "隊伍B"
                            : "reset"
                        }
                        onChange={(e) => {
                          handleEditGame("abstain", e.target.value);
                        }}
                      >
                        <option value={"reset"}>請選擇棄權方</option>
                        <option value={"隊伍A"}>隊伍A</option>
                        <option value={"隊伍B"}>隊伍B</option>
                        <option value={"雙棄"}>雙棄</option>
                      </Select>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">備註</FormLabel>
                      <Textarea
                        defaultValue={settingGameDatas.memo}
                        onChange={(e) => {
                          handleEditGame("memo", e.target.value);
                        }}
                      />
                    </div>
                  </div>
                </div>
              </FormControl>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                border="1px"
                borderColor="#23B4CB"
                color="#23B4CB"
                className="gap-2"
                mr={3}
                onClick={onEditGameCancel}
              >
                <XMarkIcon className="w-4 h-4" />
                <p>取消</p>
              </Button>
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                backgroundColor="#23B4CB"
                color="white"
                className="gap-2"
                _hover={{
                  backgroundColor: "#C7EFF1",
                  border: "1px",
                  borderColor: "#23B4CB",
                  color: "#23B4CB",
                }}
                onClick={() => {
                  onSubmitEditGameData();
                }}
              >
                <CheckIcon className="w-4 h-4" />
                <p>儲存</p>
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
        <Modal
          isOpen={isPointSettingModalOpen}
          onClose={() => {
            onPointSettingModalClose();
            onFullGameInFoDrawerOpen();
          }}
          scrollBehavior={"inside"}
        >
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>點編輯</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <FormControl>
                <div className="w-[100%] h-[100%] max-h-[100%] overflow-y-auto">
                  <div className="flex flex-col w-[100%] h-[100%] gap-2">
                    <div className="flex w-[100%] h-[10rem] gap-2 items-center">
                      <StatusButton
                        gameStatus={settingPoint.game_status}
                        currentStatus="preparing"
                        text="準備中"
                        onClick={() => handleEditPoint("status", "preparing")}
                      />
                      <StatusButton
                        gameStatus={settingPoint.game_status}
                        currentStatus="starting"
                        text="進行中"
                        onClick={() => handleEditPoint("status", "starting")}
                      />
                      <StatusButton
                        gameStatus={settingPoint.game_status}
                        currentStatus="finished"
                        text="已結束"
                        onClick={() => handleEditPoint("status", "finished")}
                      />
                    </div>
                    <div className="flex w-max h-max rounded-l-[33px] rounded-r-[33px] bg-primary_content_bg_100 text-primary_900 p-2 justify-center items-center gap-1">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clip-path="url(#clip0_1078_8177)">
                          <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M6.83329 2.5C6.83329 1.94772 6.38558 1.5 5.83329 1.5C5.28101 1.5 4.83329 1.94772 4.83329 2.5V4H2.91663C1.67399 4 0.666626 5.00736 0.666626 6.25V15.4167C0.666626 16.6593 1.67399 17.6667 2.91663 17.6667H8.74996H9.99996H11.25H17.0833C18.3259 17.6667 19.3333 16.6593 19.3333 15.4167V6.25C19.3333 5.00736 18.3259 4 17.0833 4H15.1666V2.5C15.1666 1.94772 14.7189 1.5 14.1666 1.5C13.6143 1.5 13.1666 1.94772 13.1666 2.5V4H11.25H9.99996H8.74996H6.83329V2.5ZM11.25 15.6667H17.0833C17.2214 15.6667 17.3333 15.5547 17.3333 15.4167V6.25C17.3333 6.11193 17.2214 6 17.0833 6H14.1666H11.25H11V15.6667H11.25ZM8.99996 15.6667V6H8.74996H5.83329H2.91663C2.77855 6 2.66663 6.11193 2.66663 6.25V15.4167C2.66663 15.5547 2.77855 15.6667 2.91663 15.6667H8.74996H8.99996ZM7.25021 7.92358C7.25021 7.51521 7.0019 7.14787 6.62296 6.99565C6.24402 6.84343 5.81059 6.93692 5.52809 7.23181L3.53893 9.30823C3.15687 9.70704 3.17046 10.3401 3.56927 10.7221C3.96808 11.1042 4.6011 11.0906 4.98316 10.6918L5.25021 10.413V13.75C5.25021 14.3023 5.69793 14.75 6.25021 14.75C6.80249 14.75 7.25021 14.3023 7.25021 13.75V7.92358ZM13.9166 10.8333C13.9166 10.1823 14.023 9.62905 14.1666 9.25214C14.3103 9.62905 14.4166 10.1823 14.4166 10.8333C14.4166 11.4843 14.3103 12.0376 14.1666 12.4145C14.023 12.0376 13.9166 11.4843 13.9166 10.8333ZM14.1666 6.91667C13.6559 6.91667 13.2529 7.16243 12.9776 7.43413C12.7066 7.70158 12.5085 8.039 12.3636 8.37702C12.0723 9.05661 11.9166 9.92573 11.9166 10.8333C11.9166 11.7409 12.0723 12.6101 12.3636 13.2896C12.5085 13.6277 12.7066 13.9651 12.9776 14.2325C13.2529 14.5042 13.6559 14.75 14.1666 14.75C14.6774 14.75 15.0803 14.5042 15.3556 14.2325C15.6266 13.9651 15.8248 13.6277 15.9697 13.2896C16.2609 12.6101 16.4166 11.7409 16.4166 10.8333C16.4166 9.92573 16.2609 9.05661 15.9697 8.37702C15.8248 8.039 15.6266 7.70158 15.3556 7.43413C15.0803 7.16243 14.6774 6.91667 14.1666 6.91667Z"
                            fill="#23B4C8"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_1078_8177">
                            <rect width="20" height="20" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                      <p>{settingGamePromotionMode}</p>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽編號</FormLabel>
                      <Input
                        type="text"
                        disabled
                        placeholder="100-1"
                        defaultValue={
                          settingPoint.game_number +
                          "-" +
                          settingPoint.point_number
                        }
                        onChange={(e) => {
                          handleEditPoint("number", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽日期</FormLabel>
                      <Input
                        type="text"
                        placeholder="2023-02-11"
                        defaultValue={settingPoint.game_date}
                        onChange={(e) => {
                          handleEditPoint("date", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽時間</FormLabel>
                      <Input
                        type="text"
                        placeholder="ex. 水哥運動中心"
                        defaultValue={settingPoint.game_time}
                        onChange={(e) => {
                          handleEditPoint("time", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽場地</FormLabel>
                      <Input
                        type="text"
                        placeholder="ex. 6"
                        defaultValue={"場地" + " " + settingPoint.game_place}
                        onChange={(e) => {
                          handleEditPoint("place", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex flex-col w-[17rem]">
                        <FormLabel color="#657280">隊伍A</FormLabel>
                        <Input
                          type="text"
                          placeholder="隊伍A"
                          defaultValue={
                            settingPoint.team_A_id
                              ? settingPoint.team_A_id.name
                              : ""
                          }
                          onChange={(e) => {
                            handleEditPoint("team_A", e.target.value);
                            // setIsShowTeamAEdit(true);
                          }}
                        />
                      </div>
                      <div className="flex flex-col w-[8rem]">
                        <FormLabel color="#657280">分數</FormLabel>
                        <Input
                          type="text"
                          disabled
                          placeholder="1"
                          defaultValue={settingPoint.team_A_score}
                          onChange={(e) => {
                            handleEditPoint("team_A_score", e.target.value);
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex flex-col w-[17rem]">
                        <FormLabel color="#657280">隊伍B</FormLabel>
                        <Input
                          type="text"
                          placeholder="隊伍B"
                          defaultValue={
                            settingPoint.team_B_id
                              ? settingPoint.team_B_id.name
                              : ""
                          }
                          onChange={(e) => {
                            handleEditPoint("team_B", e.target.value);
                          }}
                        />
                      </div>
                      <div className="flex flex-col w-[8rem]">
                        <FormLabel color="#657280">分數</FormLabel>
                        <Input
                          type="text"
                          disabled
                          placeholder="2"
                          defaultValue={settingPoint.team_B_score}
                          onChange={(e) => {
                            handleEditPoint("team_B_score", e.target.value);
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">晉級方</FormLabel>
                      <Select
                        defaultValue={settingPoint.winner}
                        onChange={(e) => {
                          let valueArr = [];
                          e.target.value == settingPoint.team_A_id._id
                            ? (valueArr = [
                                settingPoint.team_A_id._id,
                                settingPoint.team_B_id._id,
                              ])
                            : e.target.value == settingPoint.team_B_id._id
                            ? (valueArr = [
                                settingPoint.team_B_id._id,
                                settingPoint.team_A_id._id,
                              ])
                            : (valueArr = ["", ""]);
                          handleEditPoint("winner", valueArr);
                        }}
                      >
                        <option>請選擇晉級方</option>
                        <option
                          value={
                            settingPoint.team_A_id
                              ? settingPoint.team_A_id._id
                              : ""
                          }
                        >
                          隊伍A
                        </option>
                        <option
                          value={
                            settingPoint.team_B_id
                              ? settingPoint.team_B_id._id
                              : ""
                          }
                        >
                          隊伍B
                        </option>
                      </Select>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">棄權方</FormLabel>
                      <Select
                        defaultValue={
                          settingPoint.team_A_is_abstain &&
                          settingPoint.team_B_is_abstain
                            ? "雙棄"
                            : settingPoint.team_A_is_abstain &&
                              !settingPoint.team_B_is_abstain
                            ? "隊伍A"
                            : !settingPoint.team_A_is_abstain &&
                              settingPoint.team_B_is_abstain
                            ? "隊伍B"
                            : "reset"
                        }
                        onChange={(e) => {
                          handleEditPoint("abstain", e.target.value);
                        }}
                      >
                        <option value={"reset"}>請選擇棄權方</option>
                        <option value={"隊伍A"}>隊伍A</option>
                        <option value={"隊伍B"}>隊伍B</option>
                        <option value={"雙棄"}>雙棄</option>
                      </Select>
                    </div>
                  </div>
                </div>
              </FormControl>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                border="1px"
                borderColor="#23B4CB"
                color="#23B4CB"
                className="gap-2"
                mr={3}
                onClick={onPointSettingModalClose}
              >
                <XMarkIcon className="w-4 h-4" />
                <p>取消</p>
              </Button>
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                backgroundColor="#23B4CB"
                color="white"
                className="gap-2"
                _hover={{
                  backgroundColor: "#C7EFF1",
                  border: "1px",
                  borderColor: "#23B4CB",
                  color: "#23B4CB",
                }}
                onClick={() => {
                  onSubmitEditPointData();
                }}
              >
                <CheckIcon className="w-4 h-4" />
                <p>儲存</p>
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
        <Modal
          isOpen={isMatchSettingModalOpen}
          onClose={() => {
            onMatchSettingModalClose();
            onFullGameInFoDrawerOpen();
          }}
          scrollBehavior={"inside"}
        >
          <ModalOverlay />
          <ModalContent backgroundColor={"#F7F7F7"}>
            <ModalHeader>局編輯</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <FormControl>
                <div className="w-[100%] h-[100%] max-h-[100%] overflow-y-auto">
                  <div className="flex flex-col w-[100%] h-[100%] gap-2">
                    <div className="flex w-[100%] h-[10rem] gap-2 items-center">
                      <div className="flex w-[100%] h-[10rem] gap-2 items-center">
                        <StatusButton
                          gameStatus={settingMatch.game_status}
                          currentStatus="preparing"
                          text="準備中"
                          onClick={() => handleEditMatch("status", "preparing")}
                        />
                        <StatusButton
                          gameStatus={settingMatch.game_status}
                          currentStatus="starting"
                          text="進行中"
                          onClick={() => handleEditMatch("status", "starting")}
                        />
                        <StatusButton
                          gameStatus={settingMatch.game_status}
                          currentStatus="finished"
                          text="已結束"
                          onClick={() => handleEditMatch("status", "finished")}
                        />
                      </div>
                    </div>
                    <div className="flex w-max h-max rounded-l-[33px] rounded-r-[33px] bg-primary_content_bg_100 text-primary_900 p-2 justify-center items-center gap-1">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clip-path="url(#clip0_1078_8177)">
                          <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M6.83329 2.5C6.83329 1.94772 6.38558 1.5 5.83329 1.5C5.28101 1.5 4.83329 1.94772 4.83329 2.5V4H2.91663C1.67399 4 0.666626 5.00736 0.666626 6.25V15.4167C0.666626 16.6593 1.67399 17.6667 2.91663 17.6667H8.74996H9.99996H11.25H17.0833C18.3259 17.6667 19.3333 16.6593 19.3333 15.4167V6.25C19.3333 5.00736 18.3259 4 17.0833 4H15.1666V2.5C15.1666 1.94772 14.7189 1.5 14.1666 1.5C13.6143 1.5 13.1666 1.94772 13.1666 2.5V4H11.25H9.99996H8.74996H6.83329V2.5ZM11.25 15.6667H17.0833C17.2214 15.6667 17.3333 15.5547 17.3333 15.4167V6.25C17.3333 6.11193 17.2214 6 17.0833 6H14.1666H11.25H11V15.6667H11.25ZM8.99996 15.6667V6H8.74996H5.83329H2.91663C2.77855 6 2.66663 6.11193 2.66663 6.25V15.4167C2.66663 15.5547 2.77855 15.6667 2.91663 15.6667H8.74996H8.99996ZM7.25021 7.92358C7.25021 7.51521 7.0019 7.14787 6.62296 6.99565C6.24402 6.84343 5.81059 6.93692 5.52809 7.23181L3.53893 9.30823C3.15687 9.70704 3.17046 10.3401 3.56927 10.7221C3.96808 11.1042 4.6011 11.0906 4.98316 10.6918L5.25021 10.413V13.75C5.25021 14.3023 5.69793 14.75 6.25021 14.75C6.80249 14.75 7.25021 14.3023 7.25021 13.75V7.92358ZM13.9166 10.8333C13.9166 10.1823 14.023 9.62905 14.1666 9.25214C14.3103 9.62905 14.4166 10.1823 14.4166 10.8333C14.4166 11.4843 14.3103 12.0376 14.1666 12.4145C14.023 12.0376 13.9166 11.4843 13.9166 10.8333ZM14.1666 6.91667C13.6559 6.91667 13.2529 7.16243 12.9776 7.43413C12.7066 7.70158 12.5085 8.039 12.3636 8.37702C12.0723 9.05661 11.9166 9.92573 11.9166 10.8333C11.9166 11.7409 12.0723 12.6101 12.3636 13.2896C12.5085 13.6277 12.7066 13.9651 12.9776 14.2325C13.2529 14.5042 13.6559 14.75 14.1666 14.75C14.6774 14.75 15.0803 14.5042 15.3556 14.2325C15.6266 13.9651 15.8248 13.6277 15.9697 13.2896C16.2609 12.6101 16.4166 11.7409 16.4166 10.8333C16.4166 9.92573 16.2609 9.05661 15.9697 8.37702C15.8248 8.039 15.6266 7.70158 15.3556 7.43413C15.0803 7.16243 14.6774 6.91667 14.1666 6.91667Z"
                            fill="#23B4C8"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_1078_8177">
                            <rect width="20" height="20" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>
                      <p>{settingGamePromotionMode}</p>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽編號</FormLabel>
                      <Input
                        type="text"
                        disabled
                        placeholder="100-1"
                        defaultValue={
                          settingMatch.game_id
                            ? settingMatch.game_id.game_number +
                              "-" +
                              settingMatch.point_id.point_number +
                              "-" +
                              settingMatch.game_number
                            : ""
                        }
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽日期</FormLabel>
                      <Input
                        type="text"
                        placeholder="2023-02-11"
                        disabled
                        defaultValue={
                          settingMatch.point_id
                            ? settingMatch.point_id.game_date
                            : ""
                        }
                        onChange={(e) => {
                          handleEditMatch("date", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽時間</FormLabel>
                      <Input
                        type="text"
                        disabled
                        placeholder="08:00"
                        defaultValue={
                          settingMatch.point_id
                            ? settingMatch.point_id.game_time
                            : ""
                        }
                        onChange={(e) => {
                          handleEditMatch("time", e.target.value);
                        }}
                      />
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">比賽場地</FormLabel>
                      <Input
                        type="text"
                        disabled
                        placeholder="ex. 6"
                        defaultValue={
                          "場地" +
                          " " +
                          (settingMatch.point_id
                            ? settingMatch.point_id.game_place
                            : "")
                        }
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex flex-col w-[17rem]">
                        <FormLabel color="#657280">隊伍A</FormLabel>
                        <Input
                          type="text"
                          disabled
                          placeholder="隊伍A"
                          defaultValue={
                            settingMatch.point_id
                              ? settingMatch.point_id.team_A_id.name
                              : ""
                          }
                        />
                      </div>
                      <div className="flex flex-col w-[8rem]">
                        <FormLabel color="#657280">分數</FormLabel>
                        <Input
                          type="number"
                          placeholder="1"
                          defaultValue={settingMatch.team_A_score}
                          onChange={(e) => {
                            handleEditMatch("team_A_score", e.target.value);
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex flex-col w-[17rem]">
                        <FormLabel color="#657280">隊伍B</FormLabel>
                        <Input
                          type="text"
                          disabled
                          placeholder="隊伍B"
                          defaultValue={
                            settingMatch.point_id
                              ? settingMatch.point_id.team_B_id.name
                              : ""
                          }
                        />
                      </div>
                      <div className="flex flex-col w-[8rem]">
                        <FormLabel color="#657280">分數</FormLabel>
                        <Input
                          type="number"
                          placeholder="2"
                          defaultValue={settingMatch.team_B_score}
                          onChange={(e) => {
                            handleEditMatch("team_B_score", e.target.value);
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">晉級方</FormLabel>
                      <Select
                        defaultValue={settingMatch.winner}
                        onChange={(e) => {
                          let valueArr = [];
                          e.target.value == settingMatch.point_id.team_A_id._id
                            ? (valueArr = [
                                settingMatch.point_id.team_A_id._id,
                                settingMatch.point_id.team_B_id._id,
                              ])
                            : e.target.value ==
                              settingMatch.point_id.team_B_id._id
                            ? (valueArr = [
                                settingMatch.point_id.team_B_id._id,
                                settingMatch.point_id.team_A_id._id,
                              ])
                            : (valueArr = ["", ""]);
                          handleEditMatch("winner", valueArr);
                        }}
                      >
                        <option value={""}>請選擇晉級方</option>
                        <option
                          value={
                            settingMatch.point_id
                              ? settingMatch.point_id.team_A_id._id
                              : ""
                          }
                        >
                          隊伍A
                        </option>
                        <option
                          value={
                            settingMatch.point_id
                              ? settingMatch.point_id.team_B_id._id
                              : ""
                          }
                        >
                          隊伍B
                        </option>
                      </Select>
                    </div>
                    <div className="flex flex-col">
                      <FormLabel color="#657280">棄權方</FormLabel>
                      <Select
                        defaultValue={
                          settingMatch.team_A_is_abstain &&
                          settingMatch.team_B_is_abstain
                            ? "雙棄"
                            : settingMatch.team_A_is_abstain &&
                              !settingMatch.team_B_is_abstain
                            ? "隊伍A"
                            : !settingMatch.team_A_is_abstain &&
                              settingMatch.team_B_is_abstain
                            ? "隊伍B"
                            : "reset"
                        }
                        onChange={(e) => {
                          handleEditMatch("abstain", e.target.value);
                        }}
                      >
                        <option value={"reset"}>請選擇棄權方</option>
                        <option value={"隊伍A"}>隊伍A</option>
                        <option value={"隊伍B"}>隊伍B</option>
                        <option value={"雙棄"}>雙棄</option>
                      </Select>
                    </div>
                  </div>
                </div>
              </FormControl>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                border="1px"
                borderColor="#23B4CB"
                color="#23B4CB"
                className="gap-2"
                mr={3}
                onClick={onMatchSettingModalClose}
              >
                <XMarkIcon className="w-4 h-4" />
                <p>取消</p>
              </Button>
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                backgroundColor="#23B4CB"
                color="white"
                className="gap-2"
                _hover={{
                  backgroundColor: "#C7EFF1",
                  border: "1px",
                  borderColor: "#23B4CB",
                  color: "#23B4CB",
                }}
                onClick={() => {
                  onSubmitEditMatchData();
                }}
              >
                <CheckIcon className="w-4 h-4" />
                <p>儲存</p>
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
        <Drawer
          onClose={() => {
            setSettingGameId("");
            onFullGameInFoDrawerClose();
          }}
          isOpen={isFullGameInFoDrawerOpen}
          size={"xl"}
        >
          <DrawerOverlay />
          <DrawerContent>
            <DrawerBody backgroundColor={"black"} padding="0px">
              <div className="flex w-[100%] h-[100%]">
                {/* left */}
                <div className="flex flex-col w-[50%] h-[100%]">
                  <div className="flex w-[100%] h-[2.5rem] bg-content_bg_200 text-black px-4">
                    <div className="flex w-[50%] h-[100%] justify-start items-center">
                      局數 {`(${settingPointMatches.length})`}
                    </div>
                  </div>
                  <div className="flex flex-col w-[100%] h-[100%] max-h-[100%] overflow-y-auto">
                    <div className="flex flex-col w-[100%] h-[100%] bg-content_bg_200">
                      {settingPointMatches.map((match, mIdx) => {
                        return (
                          <div
                            key={mIdx}
                            className="flex flex-col w-[100%] h-max bg-content_bg_0 border-b-[1px]"
                            onClick={() => {
                              setSettingMatch({ ...match });
                              onMatchSettingModalOpen();
                              onFullGameInFoDrawerClose();
                            }}
                          >
                            <div className="flex w-[100%] h-[2.3rem] bg-content_bg_0 py-1 px-4 items-center">
                              {match.game_number +
                                "-" +
                                match.point_id.point_number +
                                "-" +
                                match.match_number}
                            </div>
                            <div className="flex flex-col w-[100%] h-[5rem] bg-content_bg_100 px-4 justify-center">
                              <div className="flex w-[100%] h-[50%] border-b-[1px] border-dotted border-content_bg_200 text-[18px] font-[700] justify-center items-center">
                                <div className="flex w-[40%] justify-start items-center">
                                  {match.point_id.team_A_players.length > 0
                                    ? match.point_id.team_A_players.map(
                                        (player, pIdx) => (
                                          <p key={pIdx}>
                                            {player.name +
                                              (pIdx !=
                                              match.point_id.team_A_players
                                                .length -
                                                1
                                                ? ","
                                                : "")}
                                          </p>
                                        )
                                      )
                                    : match.game_id.team_A_is_bye
                                    ? "選手輪空"
                                    : "尚未設定選手"}
                                </div>
                                <p className="flex w-[20%] justify-center items-center">
                                  {match.team_A_score +
                                    "：" +
                                    match.team_B_score}
                                </p>
                                <div className="flex w-[40%] justify-end items-center">
                                  {match.point_id.team_B_players.length > 0
                                    ? match.point_id.team_B_players.map(
                                        (player, pIdx) => (
                                          <p key={pIdx}>
                                            {player.name +
                                              (pIdx !=
                                              match.point_id.team_B_players
                                                .length -
                                                1
                                                ? ","
                                                : "")}
                                          </p>
                                        )
                                      )
                                    : match.game_id.team_B_is_bye
                                    ? "選手輪空"
                                    : "尚未設定選手"}
                                </div>
                              </div>
                              <div className="flex w-[100%] h-[50%] border-b-[1px] border-dotted border-content_bg_200 text-[14px] justify-center items-center">
                                <div className="flex w-[40%] justify-start items-center gap-1">
                                  <ClockIcon className="w-4 h-4" />
                                  {match.point_id.game_date +
                                    " " +
                                    match.point_id.game_time}
                                </div>
                                <p
                                  className={`flex w-[20%] rounded-[5px] ${
                                    match.game_status == "starting"
                                      ? "bg-success_color_300"
                                      : match.game_status == "preparing"
                                      ? "bg-primary_200"
                                      : "bg-text_color_500"
                                  } text-content_bg_0 justify-center items-center`}
                                >
                                  {match.game_status == "starting"
                                    ? "進行中"
                                    : match.game_status == "preparing"
                                    ? "準備中"
                                    : "已結束"}
                                </p>
                                <p className="flex w-[40%] justify-end items-center">
                                  {"場地" + match.point_id.game_place}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                {/* left */}
                {/* right */}
                <div className="flex flex-col w-[50%] h-[100%] bg-content_bg_100 shadow-matchCardDrawer">
                  {/* bar */}
                  <div className="flex w-[100%] h-[2.5rem] bg-primary_500 text-content_bg_0 px-4">
                    <div className="flex w-[50%] h-[100%] justify-start items-center">
                      比賽卡片
                    </div>
                    <div className="flex w-[50%] h-[100%] justify-end items-center">
                      <XMarkIcon
                        className="w-4 h-4 cursor-pointer"
                        onClick={onFullGameInFoDrawerClose}
                      />
                    </div>
                  </div>
                  {/* bar */}
                  {/* Name */}
                  <div className="flex flex-col w-[100%] h-[100%] max-h-[100%] overflow-y-auto">
                    <div className="flex flex-col w-[100%] h-max">
                      <div className="flex w-[100%] h-[5.5rem] bg-primary_200 text-content_bg_0 px-4">
                        <div className="flex w-[100%] h-[100%] justify-start items-center gap-4">
                          <div className="flex w-[4rem] h-[4rem] bg-primary_500 rounded-[5px] justify-center items-center">
                            <FlagIcon className="w-[2rem] h-[2rem] text-content_bg_0" />
                          </div>
                          <p className="w-max text-primary_500 text-[22px] font-[700]">
                            {settingGameName +
                              " " +
                              settingGameDatas.game_round}
                          </p>
                        </div>
                      </div>
                      {/* Name */}
                      {/* Team */}
                      <div className="flex flex-col w-[100%] h-[12rem] bg-content_bg_0 text-content_bg_0">
                        <div className="flex w-[100%] h-[50%] bg-yellow-100 border-t-[1px] border-content_bg_200 justify-start items-center">
                          <div className="flex w-[15%] h-[100%] bg-content_bg_0 border-r-[1px] border-b-[1px] border-content_bg_200 text-primary_500 justify-center items-center">
                            <p className="text-primary_500 text-[15px] font-[700]">
                              {settingGameDatas.winner ==
                              settingGameDatas.team_A_id
                                ? "WIN"
                                : ""}
                            </p>
                          </div>
                          <div className="flex w-[60%] h-[100%] bg-content_bg_0 border-r-[1px] border-b-[1px] border-content_bg_200 text-primary_500 justify-center items-center">
                            <p className="text-primary_500 text-[22px] font-[700]">
                              {settingGameTeams[0]}
                            </p>
                          </div>
                          <div className="flex w-[25%] h-[100%] bg-content_bg_0 border-r-[1px] border-b-[1px] border-content_bg_200 text-primary_500 justify-center items-center">
                            <p className="text-primary_500 text-[22px] font-[700]">
                              {settingGameDatas.team_A_score}
                            </p>
                          </div>
                        </div>
                        <div className="flex w-[100%] h-[50%] bg-yellow-100 border-content_bg_200 justify-start items-center">
                          <div className="flex w-[15%] h-[100%] bg-content_bg_0 border-r-[1px] border-b-[1px] border-content_bg_200 text-primary_500 justify-center items-center">
                            <p className="text-primary_500 text-[15px] font-[700]">
                              {settingGameDatas.winner ==
                              settingGameDatas.team_B_id
                                ? "WIN"
                                : ""}
                            </p>
                          </div>
                          <div className="flex w-[60%] h-[100%] bg-content_bg_0 border-r-[1px] border-b-[1px] border-content_bg_200 text-primary_500 justify-center items-center">
                            <p className="text-primary_500 text-[22px] font-[700]">
                              {settingGameTeams[1]}
                            </p>
                          </div>
                          <div className="flex w-[25%] h-[100%] bg-content_bg_0 border-r-[1px] border-b-[1px] border-content_bg_200 text-primary_500 justify-center items-center">
                            <p className="text-primary_500 text-[22px] font-[700]">
                              {settingGameDatas.team_B_score}
                            </p>
                          </div>
                        </div>
                      </div>
                      {/* Team */}
                      {/* game Info */}
                      <div className="flex flex-col w-[100%] h-max bg-content_bg_100 text-content_bg_0 py-2 px-4">
                        {/* rule during */}
                        <div className="flex w-[100%] py-4 gap-4">
                          <div className="flex w-max rounded-l-[33px] rounded-r-[33px] bg-primary_content_bg_100 text-primary_900 p-2 justify-center items-center gap-1">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 20 20"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <g clip-path="url(#clip0_1078_8177)">
                                <path
                                  fill-rule="evenodd"
                                  clip-rule="evenodd"
                                  d="M6.83329 2.5C6.83329 1.94772 6.38558 1.5 5.83329 1.5C5.28101 1.5 4.83329 1.94772 4.83329 2.5V4H2.91663C1.67399 4 0.666626 5.00736 0.666626 6.25V15.4167C0.666626 16.6593 1.67399 17.6667 2.91663 17.6667H8.74996H9.99996H11.25H17.0833C18.3259 17.6667 19.3333 16.6593 19.3333 15.4167V6.25C19.3333 5.00736 18.3259 4 17.0833 4H15.1666V2.5C15.1666 1.94772 14.7189 1.5 14.1666 1.5C13.6143 1.5 13.1666 1.94772 13.1666 2.5V4H11.25H9.99996H8.74996H6.83329V2.5ZM11.25 15.6667H17.0833C17.2214 15.6667 17.3333 15.5547 17.3333 15.4167V6.25C17.3333 6.11193 17.2214 6 17.0833 6H14.1666H11.25H11V15.6667H11.25ZM8.99996 15.6667V6H8.74996H5.83329H2.91663C2.77855 6 2.66663 6.11193 2.66663 6.25V15.4167C2.66663 15.5547 2.77855 15.6667 2.91663 15.6667H8.74996H8.99996ZM7.25021 7.92358C7.25021 7.51521 7.0019 7.14787 6.62296 6.99565C6.24402 6.84343 5.81059 6.93692 5.52809 7.23181L3.53893 9.30823C3.15687 9.70704 3.17046 10.3401 3.56927 10.7221C3.96808 11.1042 4.6011 11.0906 4.98316 10.6918L5.25021 10.413V13.75C5.25021 14.3023 5.69793 14.75 6.25021 14.75C6.80249 14.75 7.25021 14.3023 7.25021 13.75V7.92358ZM13.9166 10.8333C13.9166 10.1823 14.023 9.62905 14.1666 9.25214C14.3103 9.62905 14.4166 10.1823 14.4166 10.8333C14.4166 11.4843 14.3103 12.0376 14.1666 12.4145C14.023 12.0376 13.9166 11.4843 13.9166 10.8333ZM14.1666 6.91667C13.6559 6.91667 13.2529 7.16243 12.9776 7.43413C12.7066 7.70158 12.5085 8.039 12.3636 8.37702C12.0723 9.05661 11.9166 9.92573 11.9166 10.8333C11.9166 11.7409 12.0723 12.6101 12.3636 13.2896C12.5085 13.6277 12.7066 13.9651 12.9776 14.2325C13.2529 14.5042 13.6559 14.75 14.1666 14.75C14.6774 14.75 15.0803 14.5042 15.3556 14.2325C15.6266 13.9651 15.8248 13.6277 15.9697 13.2896C16.2609 12.6101 16.4166 11.7409 16.4166 10.8333C16.4166 9.92573 16.2609 9.05661 15.9697 8.37702C15.8248 8.039 15.6266 7.70158 15.3556 7.43413C15.0803 7.16243 14.6774 6.91667 14.1666 6.91667Z"
                                  fill="#23B4C8"
                                />
                              </g>
                              <defs>
                                <clipPath id="clip0_1078_8177">
                                  <rect width="20" height="20" fill="white" />
                                </clipPath>
                              </defs>
                            </svg>
                            {settingGamePromotionMode}
                          </div>
                          {/* <div className="flex w-max rounded-l-[5px] rounded-r-[5px] bg-content_bg_0 text-primary_900 p-2 justify-center items-center gap-1">
                            <ClockIcon className="w-5 h-5" />
                            <p>比賽耗時：</p>
                          </div> */}
                        </div>
                        {/* rule during */}
                        {/* Info */}
                        <div className="flex flex-col w-[100%] h-max text-text_color_300 gap-1">
                          <p>比賽時間</p>
                          <div className="flex w-[100%] border-b-[1px] border-content_bg_200 text-text_color_500 py-2">
                            {settingGameDatas.game_date +
                              " " +
                              settingGameDatas.game_time}
                          </div>
                          <p>比賽場地</p>
                          <div className="flex w-[100%] border-b-[1px] border-content_bg_200 text-text_color_500 py-2">
                            {"場地" + " " + settingGameDatas.game_place}
                          </div>
                          <p>備註</p>
                          <div className="block w-[100%] border-b-[1px] border-content_bg_200 text-text_color_500 py-2 break-words">
                            {settingGameDatas.memo}
                          </div>
                          <div
                            className="flex w-[100%] bg-content_bg_0 border-[1px] border-primary_500 rounded-[5px] text-primary_500 py-2 gap-2 mt-4 justify-center items-center cursor-pointer"
                            onClick={() => {
                              onGamesEditModalOpen();
                              onFullGameInFoDrawerClose();
                            }}
                          >
                            <PencilIcon className="w-4 h-4" />
                            <p className="font-[700]">全局修改</p>
                          </div>
                        </div>
                        {/* Info */}
                      </div>
                      {/* game Info */}
                      {/* point Info */}
                      <div className="flex flex-col w-[100%] h-max bg-content_bg_100 text-content_bg_0 pb-4 cursor-pointer">
                        {/* title */}
                        <div className="flex w-[100%] h-[2.5rem] bg-content_bg_200 text-black px-4 items-center">
                          <p>點數{settingGamePoints.length}</p>
                        </div>
                        <div className="flex flex-col w-[100%] h-max bg-content_bg_200 text-black items-center">
                          {settingGamePoints.map((point, pIdx) => {
                            return (
                              <div
                                key={pIdx}
                                className="group relative flex flex-col w-[100%] h-max bg-content_bg_0 border-b-[1px]"
                                onClick={() => {
                                  setSettingPointId(`${point._id}`);
                                }}
                                onMouseDown={(e) => {
                                  if (e.button == 2) {
                                    setPointRightMenu([pIdx]);
                                  }
                                }}
                              >
                                <div
                                  className={`${
                                    pointRightMenu[0] == pIdx ? "" : "hidden"
                                  } absolute top-[50%] left-[50%] flex flex-col w-[9rem] h-max bg-rightMenu text-content_bg_100 rounded-[5px] z-20`}
                                  onMouseLeave={() => {
                                    setPointRightMenu([-1]);
                                  }}
                                >
                                  <div
                                    className="flex w-[100%] h-[2rem] hover:bg-primary_500 border-b-[1px] border-content_bg_100 rounded-[5px] px-2 cursor-pointer items-center"
                                    onClick={() => {
                                      setSettingPoint(point);
                                      // console.log("pointtttt", point);
                                      onPointSettingModalOpen();
                                      onFullGameInFoDrawerClose();
                                    }}
                                  >
                                    編輯比賽
                                  </div>
                                  <div className="flex w-[100%] h-[2rem] hover:bg-primary_500 rounded-[5px] px-2 cursor-pointer items-center">
                                    下載計分表
                                  </div>
                                </div>
                                <div className="flex w-[100%] h-[2.3rem] bg-content_bg_0 group-hover:text-warn_color_500 py-1 px-4 items-center">
                                  {point.game_number + "-" + point.point_number}
                                </div>
                                <div className="flex flex-col w-[100%] h-[5rem] bg-content_bg_100 px-4 justify-center">
                                  <div className="flex w-[100%] h-[50%] border-b-[1px] border-dotted border-content_bg_200 text-[18px] font-[700] justify-center items-center">
                                    <div className="flex w-[40%] justify-start items-center">
                                      {point.team_A_players.length > 1 ? (
                                        point.team_A_players.map(
                                          (team, tIdx) => (
                                            <p key={tIdx}>
                                              {team.name +
                                                (tIdx !=
                                                point.team_A_players.length - 1
                                                  ? ","
                                                  : "")}
                                            </p>
                                          )
                                        )
                                      ) : (
                                        <p>
                                          {point.team_A_players.length > 0
                                            ? point.team_A_players[0].name
                                            : point.game_id.team_A_is_bye
                                            ? "選手輪空"
                                            : "尚未設定選手"}
                                        </p>
                                      )}
                                    </div>
                                    <p className="flex w-[20%] justify-center items-center">
                                      {point.team_A_score +
                                        "：" +
                                        point.team_B_score}
                                    </p>
                                    <p className="flex w-[40%] justify-end items-center">
                                      {point.team_B_players.length > 1 ? (
                                        point.team_B_players.map(
                                          (team, tIdx) => (
                                            <p key={tIdx}>
                                              {team.name +
                                                (tIdx !=
                                                point.team_B_players.length - 1
                                                  ? ","
                                                  : "")}
                                            </p>
                                          )
                                        )
                                      ) : (
                                        <p>
                                          {point.team_B_players.length > 0
                                            ? point.team_B_players[0].name
                                            : point.game_id.team_B_is_bye
                                            ? "選手輪空"
                                            : "尚未設定選手"}
                                        </p>
                                      )}
                                    </p>
                                  </div>
                                  <div className="flex w-[100%] h-[50%] border-b-[1px] border-dotted border-content_bg_200 text-[14px] justify-center items-center">
                                    <div className="flex w-[40%] justify-start items-center gap-1">
                                      <ClockIcon className="w-4 h-4" />
                                      {point.game_date + " " + point.game_time}
                                    </div>
                                    <p
                                      className={`flex w-[20%] rounded-[5px] ${
                                        point.game_status == "starting"
                                          ? "bg-success_color_300"
                                          : point.game_status == "preparing"
                                          ? "bg-primary_200"
                                          : "bg-text_color_500"
                                      } text-content_bg_0 justify-center items-center`}
                                    >
                                      {point.game_status == "starting"
                                        ? "進行中"
                                        : point.game_status == "preparing"
                                        ? "準備中"
                                        : "已結束"}
                                    </p>
                                    <p className="flex w-[40%] justify-end items-center">
                                      {"場地" + " " + point.game_place}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {/* title */}
                      </div>
                      {/* point Info */}
                    </div>
                  </div>
                </div>
              </div>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
        {timeMatchesList.length == 0 ? (
          <div className="flex w-[100%] h-[100%] justify-center items-center">
            <div className="relative flex flex-col w-[100%] h-[100%] text-text_color_300 font-[700] justify-center items-center gap-2">
              <Image
                alt="no_datas"
                src="/no_datas_icon.svg"
                width={88}
                height={86}
                priority
              />
              <p>沒有資料哦</p>
            </div>
          </div>
        ) : (
          <div
            key="body"
            className="w-full h-full bg-content_bg_100 border-t-[2px] border-text_color_200 text-text_color_300"
          >
            <div className="relative flex flex-col w-full h-full">
              {/* 左邊下面 body 場地 */}
              {/* 左邊下面 body 場地 名稱 */}
              <div className="flex w-[100%] h-[100%] bg-content_bg_100 overflow-auto hover:scrollbar hover:scrollbar-w-1 hover:scrollbar-h-1 hover:scrollbar-thumb-text_color_100 hover:scrollbar-track-gray-100">
                <div className="relative flex w-max h-max bg-content_bg_100 gap-5">
                  <div className="sticky top-0 left-0 flex flex-col h-max bg-content_bg_100 gap-5 z-10">
                    <div className="sticky top-0 left-0 flex w-[7.1rem] h-[4.5rem] bg-content_bg_100 text-xs justify-center items-center p-2 z-30">
                      {/* <Select
                        onChange={(e) => {
                          setSelectedDate(e.target.value);
                        }}
                      >
                        {dbDateList.length > 0 ? (
                          dbDateList.map((date, dIdx) => (
                            <option key={dIdx}>{date}</option>
                          ))
                        ) : (
                          <option>{"no time"}</option>
                        )}
                      </Select> */}
                    </div>
                    {timeMatchesList.map((time, tIdx) => (
                      <div
                        key={tIdx}
                        className="flex bg-content_bg_100 text-primary_500 pl-4"
                      >
                        <div
                          className={`flex w-[5.6rem] h-[16rem] text-primary_500 font-[700] justify-center items-center`}
                        >
                          {time.time}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="relative flex flex-col bg-content_bg_100 gap-5 z-0">
                    <div className="sticky top-0 left-0 flex w-max bg-content_bg_100 gap-5 z-20">
                      {dbCourtsList.map((court, cIdx) => (
                        <p
                          key={cIdx}
                          className="flex w-[16rem] h-[4.5rem] bg-content_bg_100 text-primary_500 font-[700] tracking-widest justify-center items-center"
                        >
                          {court}
                        </p>
                      ))}
                    </div>
                    {timeMatchesList.map((time, tIdx) => (
                      <div key={tIdx} className="flex gap-5 bg-content_bg_100">
                        {time.datas
                          ? time.datas.map((data, dIdx) => (
                              <div
                                key={dIdx}
                                className={`flex flex-col w-[16rem] h-[16rem] bg-content_bg_100  rounded-[5px] justify-center items-center gap-2`}
                              >
                                {data.isDefault ? (
                                  <div className="flex w-[100%] h-[100%] bg-matchCard shadow-matchCard rounded-[5px]" />
                                ) : (
                                  // 比賽卡片
                                  <div
                                    className="relative flex flex-col w-[100%] h-[100%] bg-content_bg_0 rounded-[5px] shadow-matchCardHaveDatas justify-center items-center"
                                    onMouseDown={(e) => {
                                      if (e.button == 2) {
                                        setMatchRightMenu([tIdx, dIdx]);
                                      }
                                    }}
                                  >
                                    <div
                                      className={`${
                                        matchRightMenu[0] == tIdx &&
                                        matchRightMenu[1] == dIdx
                                          ? ""
                                          : "hidden"
                                      } absolute top-[7rem] left-[8rem] flex flex-col w-[9rem] h-[12rem] bg-rightMenu text-content_bg_100 rounded-[5px] z-20 py-2`}
                                      onMouseLeave={() => {
                                        setMatchRightMenu([-1, -1]);
                                      }}
                                    >
                                      <div
                                        className="flex w-[100%] h-[20%] px-4 items-center cursor-pointer hover:bg-primary_500"
                                        onClick={() => {
                                          setSettingGameId(data.order[0]);
                                          onFullGameInFoDrawerOpen();
                                        }}
                                      >
                                        完整資訊
                                      </div>
                                      <div className="flex w-[100%] h-[20%] px-4 items-center cursor-pointer hover:bg-primary_500">
                                        變更場地
                                      </div>
                                      <div
                                        className="flex w-[100%] h-[20%] px-4 items-center cursor-pointer hover:bg-primary_500"
                                        onClick={() => {
                                          setSettingMatch(data.datas[0]);
                                          onMatchSettingModalOpen();
                                        }}
                                      >
                                        編輯比賽
                                      </div>
                                      <div
                                        className="flex w-[100%] h-[20%] px-4 items-center cursor-pointer hover:bg-primary_500"
                                        onClick={() => {
                                          setExcelGameId(
                                            data.datas[0].game_id._id
                                          );
                                          setExcelFileName(
                                            data.datas[0].schedule_id.name +
                                              data.datas[0].game_id.game_round +
                                              data.datas[0].game_id.game_number
                                          );
                                        }}
                                      >
                                        下載團體點單
                                      </div>
                                      {/* <div className="flex w-[100%] h-[20%] px-4 items-center cursor-pointer hover:bg-primary_500">
                                        下載團體點單
                                      </div> */}
                                    </div>
                                    <div
                                      className={`flex w-[100%] h-[20%] ${
                                        data.datas[0].game_status == "starting"
                                          ? "bg-success_color_300"
                                          : data.datas[0].game_status ==
                                            "preparing"
                                          ? "bg-primary_200"
                                          : "bg-content_bg_200"
                                      } rounded-tr-[5px] rounded-tl-[5px] px-4 py-2`}
                                    >
                                      <div
                                        className={`flex flex-col w-[80%] h-[100%] justify-center items-start`}
                                      >
                                        <p
                                          className={`text-[16px] font-[700] ${
                                            data.datas[0].game_status ==
                                            "starting"
                                              ? "text-success_color_800"
                                              : data.datas[0].game_status ==
                                                "preparing"
                                              ? "text-primary_900"
                                              : "text-text_color_500"
                                          }`}
                                        >
                                          {/* match卡片標題欄 */}
                                          {data.datas[0].game_id.game_round.indexOf(
                                            "_"
                                          ) > 0
                                            ? data.datas[0].schedule_id.name +
                                              " " +
                                              data.datas[0].gamesGroup_id
                                                .order +
                                              "  " +
                                              data.datas[0].game_id.game_round
                                            : data.datas[0].schedule_id.name +
                                              "  " +
                                              data.datas[0].game_id.game_round}
                                        </p>
                                        <p
                                          className={`text-[12px] font-[500] ${
                                            data.datas[0].game_status ==
                                            "starting"
                                              ? "text-success_color_800"
                                              : data.datas[0].game_status ==
                                                "preparing"
                                              ? "text-primary_900"
                                              : "text-text_color_500"
                                          }`}
                                        >
                                          {data.datas[0].game_id.game_number +
                                            " - " +
                                            data.datas[0].point_id
                                              .point_number +
                                            " - " +
                                            data.datas[0].match_number +
                                            "先呈現 x - x - x ，之後要改成 game Card，順便改一改超過字數時的 UI"}
                                        </p>
                                      </div>
                                      <div className="flex w-[20%] h-[100%] justify-center items-center">
                                        {data.order.length > 1 ? (
                                          <Square3Stack3DIcon
                                            className={`w-5 h-5 ${
                                              data.datas[0].game_status ==
                                              "starting"
                                                ? "text-success_color_800"
                                                : data.datas[0].game_status ==
                                                  "preparing"
                                                ? "text-primary_900"
                                                : "text-text_color_500"
                                            }`}
                                          />
                                        ) : (
                                          ""
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex w-[100%] h-[80%] px-4 pt-5">
                                      <div className="flex flex-col w-[50%] h-[100%] gap-1">
                                        <h1 className="flex text-[24px] font-[700]">
                                          {data.datas[0].team_A_score}
                                        </h1>
                                        <h2 className="block w-[100%] max-w-[100%] font-[700] truncate">
                                          {data.datas[0].point_id.team_A_id
                                            ? data.datas[0].point_id.team_A_id
                                                .name
                                            : "尚未設定隊伍"}
                                        </h2>
                                        <div className="flex flex-col w-[100%] max-h-[50%] overflow-hidden">
                                          {data.datas[0].point_id
                                            .team_A_players[0]
                                            ? data.datas[0].point_id.team_A_players.map(
                                                (player, pIdx) => (
                                                  <p key={pIdx}>
                                                    {player.name}
                                                  </p>
                                                )
                                              )
                                            : data.datas[0].game_id
                                                .team_A_is_bye
                                            ? "選手輪空"
                                            : "尚未設定選手"}
                                        </div>
                                      </div>
                                      <div className="flex flex-col w-[50%] h-[100%] gap-1">
                                        <h1 className="flex text-[24px] font-[700]">
                                          {data.datas[0].team_B_score}
                                        </h1>
                                        <h2 className="block w-[100%] max-w-[100%] font-[700] truncate">
                                          {data.datas[0].point_id.team_B_id
                                            ? data.datas[0].point_id.team_B_id
                                                .name
                                            : "尚未設定隊伍"}
                                        </h2>
                                        <div className="flex flex-col w-[100%] max-h-[50%] overflow-hidden">
                                          {data.datas[0].point_id
                                            .team_B_players[0]
                                            ? data.datas[0].point_id.team_B_players.map(
                                                (player, pIdx) => (
                                                  <p key={pIdx}>
                                                    {player.name}
                                                  </p>
                                                )
                                              )
                                            : data.datas[0].game_id
                                                .team_B_is_bye
                                            ? "選手輪空"
                                            : "尚未設定選手"}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))
                          : ""}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        <Modal
          isOpen={isGamesSettingModalOpen}
          onClose={onGamesSettingModalClose}
          size="full"
          scrollBehavior="inside"
        >
          <ModalContent
            backgroundColor="#F7F7F7"
            className="w-[100vw] h-[100vh]"
          >
            {/* <ModalHeader></ModalHeader> */}
            <ModalBody>
              {/* 要放進 Modal 的區塊 */}
              <div className="flex w-[100%] h-[100%] bg-content_bg_0">
                {/* 左邊預覽 */}
                <div key="left" className="flex flex-col w-[74%] bg-red-50">
                  {/* 左邊 topbar */}
                  <div
                    key="topBar"
                    className="flex w-[100%] h-[5.25rem] bg-slate-50"
                  >
                    {/* 左邊 時間按鈕 */}
                    <div
                      className={`flex w-[80%] max-w-[80%] h-[100%] px-8 items-center overflow-auto scrollbar ${
                        isHoverDateSection ? "scrollbar-h-2" : "scrollbar-h-0"
                      } scrollbar-thumb-text_color_100 scrollbar-track-gray-100`}
                      onMouseEnter={() => setIsHoverDateSection(true)}
                      onMouseLeave={() => setIsHoverDateSection(false)}
                    >
                      <div className="flex gap-2">
                        {dbDateList.map((i, idx) => {
                          return (
                            <Button
                              key={idx}
                              backgroundColor={
                                selectedDate == i ? "#23B4C8" : "white"
                              }
                              _hover={{ backgroundColor: "#C7EFF1" }}
                              className={`flex w-[8rem] h-[2.25rem] ${
                                selectedDate == i
                                  ? "text-content_bg_0"
                                  : "text-primary_500"
                              }`}
                              onClick={() => {
                                setSelectedDate(i);
                              }}
                            >
                              {i}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                    {/* 左邊 時間按鈕 */}
                    {/* 左邊 尚未設定的比賽（數量） */}
                    {/* <div className={`flex w-[20%] h-[100%] px-8 items-center`}>
                      <p>尚未設定的比賽：{pendingGamesNum}</p>
                    </div> */}
                    {/* 左邊 尚未設定的比賽（數量） */}
                  </div>
                  {/* 左邊 topbar */}
                  {/* 左邊 body */}
                  <div
                    key="body"
                    className="w-[100%] h-[100%] max-w-[100%] max-h-[100%] overflow-x-auto bg-content_bg_0 border-t-[2px] border-text_color_200 text-text_color_300 scrollbar scrollbar-w-2 scrollbar-thumb-text_color_100 scrollbar-track-gray-100"
                  >
                    <div className="relative flex flex-col w-[100%] h-[100%] overflow-y-auto">
                      {/* 左邊下面 body 場地 */}
                      {/* 左邊下面 body 場地 名稱 */}
                      <div className="flex w-[100%] h-[100%] max-w-[100%] max-h-[100%] bg-content_bg_0 overflow-auto hover:scrollbar hover:scrollbar-w-2 hover:scrollbar-h-2 hover:scrollbar-thumb-text_color_100 hover:scrollbar-track-gray-100 pr-4">
                        <div className="relative flex w-max h-max bg-content_bg_0 pb-4 gap-5">
                          <div className="sticky top-0 left-0 flex flex-col h-max bg-content_bg_0 gap-5 z-20">
                            <div className="sticky top-0 left-0 flex w-[6rem] h-[6rem] bg-content_bg_0 z-30"></div>
                            {dbGamesTimesList.map((time, tIdx) => (
                              <div
                                key={tIdx}
                                className="flex bg-content_bg_0 pl-4"
                              >
                                <div
                                  className={`flex w-[6rem] h-[5.6rem] ${
                                    isDefaultTimesList
                                      ? "text-content_bg_200"
                                      : "text-primary_900"
                                  } justify-center items-center`}
                                >
                                  {time.time}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="relative flex flex-col bg-content_bg_0 gap-5">
                            <div className="sticky top-0 left-0 flex w-max bg-content_bg_0 gap-5 z-10">
                              {dbCourtsList.map((court, cIdx) => (
                                <div
                                  key={cIdx}
                                  className="flex w-[5.6rem] h-[5.6rem] bg-content_bg_0 justify-center items-center"
                                >
                                  {court}
                                </div>
                              ))}
                            </div>
                            {dbGamesTimesList.map((time, tIdx) => (
                              <div
                                key={tIdx}
                                className="flex gap-5 bg-content_bg_0"
                              >
                                {time.datas
                                  ? time.datas.map((data, dIdx) => (
                                      <div
                                        key={dIdx}
                                        className={`flex flex-col w-[5.6rem] h-[5.6rem] ${
                                          data.isDefault
                                            ? "text-content_bg_200 border-[1px] border-dashed"
                                            : "text-primary_900 border-[1px] border-primary_500"
                                        } bg-content_bg_0  rounded-[5px] justify-center items-center gap-2`}
                                      >
                                        {data.playerA.length > 1 ? (
                                          <>
                                            <p>Multiple</p>
                                            {/* {console.log("data", data)} */}
                                          </>
                                        ) : (
                                          <div className={"text-xs"}>
                                            <p>{data.playerA}</p>
                                            <p>{data.playerB}</p>
                                          </div>
                                        )}
                                      </div>
                                    ))
                                  : ""}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      {/* 左邊下面 body 場地 */}
                      <div className="flex w-2 h-[1rem]" />
                    </div>
                  </div>
                  {/* 左邊 body */}
                </div>
                {/* 左邊預覽 */}
                {/* 右邊設定 */}
                <div
                  key="right"
                  className="flex flex-col w-[26%] h-[100%] bg-content_bg_0 border-l-[2px] border-content_bg_200 text-content_bg_0"
                >
                  {/* 右邊設定 HEADER */}
                  <div
                    id="header"
                    className="flex w-[100%] h-[2.5rem] bg-primary_500 px-4 py-2"
                  >
                    <div className="flex w-[90%] h-[100%] font-[700] justify-start items-center">
                      比賽存放區
                    </div>
                    <div className="flex w-[10%] h-[100%] justify-end items-center">
                      <XMarkIcon
                        className="w-5 h-5 hover:cursor-pointer hover:border-[1px] hover:border-primary_200 hover:rounded-[5px]"
                        onClick={() => onGamesSettingAlertOpen()}
                      />
                    </div>
                  </div>
                  {/* 右邊設定 HEADER */}
                  {/* 右邊設定 BODY */}
                  <div className="w-[100%] h-[100%] max-h-[100%] overflow-auto">
                    <div
                      id="body"
                      className="flex flex-col w-[100%] bg-content_bg_0 justify-center items-start"
                    >
                      <div className="flex w-max h-[3rem] text-lg text-text_color_800 font-[700] bg-content_bg_0 justify-start items-center p-4">
                        排定比賽場地和時間
                      </div>
                      {dbGamesList.map((game, gIdx) => (
                        <div
                          key={gIdx}
                          className="flex w-[100%] h-[7rem] text-text_color_800 bg-content_bg_0 border-b-[1px] border-content_bg_200 justify-start items-center p-4"
                        >
                          <div className="flex flex-col w-[60%] h-[100%] justify-center items-start gap-2">
                            <p className="block w-max max-w-[100%] hover:max-w-max min-h-[30%] bg-content_bg_0 truncate z-10">
                              {/* game卡片標題欄 */}
                              {game.game_round.indexOf("_") > 0
                                ? game.schedule_id
                                  ? // game.schedule_id.group +
                                    // "." +
                                    game.schedule_id.name +
                                    " " +
                                    game.gamesGroup_id.order +
                                    " " +
                                    game.game_round +
                                    " No." +
                                    game.game_number
                                  : ""
                                : game.schedule_id
                                ? // game.schedule_id.group +
                                  // "." +
                                  game.schedule_id.name +
                                  " " +
                                  game.game_round +
                                  " No." +
                                  game.game_number
                                : ""}
                            </p>
                            <p className="w-max bg-content_bg_0">
                              {game.team_A_id ? game.team_A_id.name : ""} VS{" "}
                              {game.team_B_id ? game.team_B_id.name : ""}
                            </p>
                            <p className="w-max bg-content_bg_0">
                              {game.game_date}
                            </p>
                          </div>
                          <div className="flex flex-col w-[40%] h-[100%] justify-center items-start gap-2">
                            <div className="relative flex w-[9.2rem] h-[50%] border-[1px] border-content_bg_200 rounded-[5px]">
                              <Input
                                width="9rem"
                                height="2rem"
                                border="0px solid #AEB6BF"
                                type="time"
                                defaultValue={game.game_time}
                                _focusVisible={{ outline: "none" }}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  // console.log("v", value);

                                  let test_time = pendingTimeAndPlace;
                                  // let test_time = {};
                                  test_time[game._id]
                                    ? (test_time[game._id] = {
                                        ...test_time[game._id],
                                        place: pendingTimeAndPlace[game._id]
                                          ? pendingTimeAndPlace[game._id].place
                                          : "",
                                        time: value,
                                        date: selectedDate,
                                      })
                                    : (test_time[game._id] = {
                                        time: value,
                                        place: pendingTimeAndPlace[game._id]
                                          ? pendingTimeAndPlace[game._id].place
                                          : "",
                                        date: selectedDate,
                                      });
                                  setpendingTimeAndPlace({ ...test_time });
                                }}
                              />
                            </div>
                            <div className="flex w-[9.2rem] h-[50%] border-[1px] border-content_bg_200 rounded-[5px]">
                              <Select
                                width="8.5rem"
                                height="2rem"
                                border="0px solid #AEB6BF"
                                defaultValue={game.game_place}
                                _focusVisible={{ outline: "none" }}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  // console.log("v", value);

                                  let test_place = pendingTimeAndPlace;
                                  // let test_place = {};
                                  test_place[game._id]
                                    ? (test_place[game._id] = {
                                        ...test_place[game._id],
                                        time: pendingTimeAndPlace[game._id]
                                          ? pendingTimeAndPlace[game._id].time
                                          : "",
                                        place: value,
                                        date: selectedDate,
                                      })
                                    : (test_place[game._id] = {
                                        place: value,
                                        time: pendingTimeAndPlace[game._id]
                                          ? pendingTimeAndPlace[game._id].time
                                          : "",
                                        date: selectedDate,
                                      });
                                  setpendingTimeAndPlace({ ...test_place });
                                }}
                              >
                                <option value={0} disabled>
                                  請選擇場地
                                </option>
                                {dbCourtsList.map((court, cIdx) => (
                                  <option key={cIdx} id={cIdx} value={cIdx + 1}>
                                    {court}
                                  </option>
                                ))}
                              </Select>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* 右邊設定 BODY */}
                  {/* 右邊設定 FOOTER */}
                  <div
                    id="footer"
                    className="flex w-[100%] h-[5rem] bg-content_bg_0 border-t-[1px] border-content_bg_200 px-4 justify-center items-center"
                  >
                    <div
                      className="flex w-[100%] h-[2.5rem] font-[700] rounded-[5px] bg-primary_500 justify-center items-center hover:cursor-pointer"
                      onClick={() => {
                        updateGameDateAndPlace();
                      }}
                    >
                      儲存
                    </div>
                  </div>
                  {/* 右邊設定 FOOTER */}
                </div>
                {/* 右邊設定 */}
              </div>
              {/* 要放進 Modal 的區塊 */}
            </ModalBody>
          </ModalContent>
        </Modal>
        <AlertDialog
          isOpen={isGamesSettingAlertOpen}
          onClose={onGamesSettingAlertClose}
        >
          <AlertDialogOverlay>
            <AlertDialogContent>
              <AlertDialogHeader fontSize="lg" fontWeight="bold">
                離開比賽場地和時間設定
              </AlertDialogHeader>

              <AlertDialogBody>
                尚未儲存修改資料，確定要離開嗎？
              </AlertDialogBody>

              <AlertDialogFooter>
                <Button onClick={onGamesSettingAlertClose}>留下</Button>
                <Button
                  colorScheme="red"
                  onClick={() => {
                    onGamesSettingModalClose();
                    onGamesSettingAlertClose();
                  }}
                  ml={3}
                >
                  離開
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogOverlay>
        </AlertDialog>
      </div>
    </div>
  );
}

export default page;
