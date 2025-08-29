"use client";
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useRouter } from "next/navigation.js";
import { getCookie } from "cookies-next";

import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";
import CheckBoxSetupGroup from "@/components/mui/CheckBoxSetupGroup.jsx";

import NoDatasSymbol from "@/components/dashboard/thereIsNoDatas/noDatasSymbol.jsx";

import { Home, Filter, Plus } from "@icon-park/react";
import {
  RectangleStackIcon,
  XMarkIcon,
  CheckIcon,
  PencilIcon,
  InformationCircleIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  useToast,
  Input,
  HStack,
  Text,
  Icon,
  InputGroup,
  InputLeftElement,
  InputRightElement,
} from "@chakra-ui/react";

import { Checkbox, Tooltip } from "@chakra-ui/react";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

import { useRecoilState, useRecoilValue } from "recoil";
import { defaultSocket } from "@/atoms/socket.js";
import webSocket from "socket.io-client";

import LoadingSymbol from "@/components/dashboard/thereIsNoDatas/loadingSymbol.jsx";
import CreateTime from "@/components/dashboard/gameManage/setup/CreateTime.jsx";

function page() {
  const router = useRouter();
  const eventId = getCookie("event_id");
  const gamePreviewFilterRef = useRef(null);
  const optionFilterRef = useRef(null);

  // 時間序列 Modal
  const {
    isOpen: isCreateTimeModalOpen,
    onOpen: onCreateTimeModalOpen,
    onClose: onCreateTimeModalClose,
  } = useDisclosure();

  // 移除時間序列 Modal
  const {
    isOpen: isDeleteTimeModalOpen,
    onOpen: onDeleteTimeModalOpen,
    onClose: onDeleteTimeModalClose,
  } = useDisclosure();

  // 編輯時間序列 Modal
  const {
    isOpen: isEditTimeModalOpen,
    onOpen: onEditTimeModalOpen,
    onClose: onEditTimeModalClose,
  } = useDisclosure();

  // 場地序列 Modal
  const {
    isOpen: isCreatePlaceModalOpen,
    onOpen: onCreatePlaceModalOpen,
    onClose: onCreatePlaceModalClose,
  } = useDisclosure();

  // 移除場地序列 Modal
  const {
    isOpen: isDeletePlaceModalOpen,
    onOpen: onDeletePlaceModalOpen,
    onClose: onDeletePlaceModalClose,
  } = useDisclosure();

  // 編輯時間序列 Modal
  const {
    isOpen: isEditPlaceModalOpen,
    onOpen: onEditPlaceModalOpen,
    onClose: onEditPlaceModalClose,
  } = useDisclosure();

  const {
    isOpen: isAutoArrangeModalOpen,
    onOpen: onAutoArrangeModalOpen,
    onClose: onAutoArrangeModalClose,
  } = useDisclosure();

  const {
    isOpen: isConfirmClearModalOpen,
    onOpen: onConfirmClearModalOpen,
    onClose: onConfirmClearModalClose,
  } = useDisclosure();

  // Chakra -> 提供錯誤訊息的 Toast
  const toast = useToast();

  // 新增 state 來管理多重比賽的顯示索引
  const [multiGameDisplayIndex, setMultiGameDisplayIndex] = useState({});

  // 處理多重比賽的切換
  const handleMultiGameToggle = (key, totalGames) => {
    setMultiGameDisplayIndex((prev) => {
      // 取得目前該格子的顯示索引，如果沒有就預設為 0
      const currentIndex = prev[key] || 0;
      // 計算下一個索引，如果超過總數就回到 0 (循環)
      const nextIndex = (currentIndex + 1) % totalGames;
      // 回傳新的 state 物件
      return {
        ...prev,
        [key]: nextIndex,
      };
    });
  };

  // 場地 行寬、高
  const courtColumnWidth = "w-[10rem]";
  const courtColumnHeight = "h-[4.5rem]";
  // 時間 列寬、高
  const timeRowWidth = "w-[4.5rem]";
  const timeRowHeight = "h-[6rem]";
  const gameRowHeight = "h-[10rem]";

  // web socket 區域

  const [ws, setWs] = useState(null);
  const [wsRes, setWsRes] = useState("defaultMessage");
  const [wsGameResDatas, setWsGameResDatas] = useState(null);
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

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("gameUpdated", (data) => {
      const _wsMatchData = data.datas;
      // console.log("data", data);
      console.log("ws", _wsMatchData);
      setWsGameResDatas({ ..._wsMatchData });
      setPickGame({ ..._wsMatchData });
      // setWsRes(data.message);
    });

    return () => {
      ws.off("dataUpdated");
    };
  };

  // 篩選：處理篩選比賽收合
  const [isOptionFilterOpen, setIsOptionFilterOpen] = useState(true);
  // 篩選：處理篩選賽程名稱
  const [scheduleOptions, setScheduleOptions] = useState(null);
  // 篩選：處理篩選比賽組合
  const [gamesGroupsOptions, setGamesGroupsOptions] = useState(null);
  // 篩選：關鍵字
  const [keyWordInput, setKeyWordInput] = useState(null);
  // 篩選：checkbox 日期
  const [datesOptions, setDateOptions] = useState(null);
  const [checkedDateIndexArr, setCheckedDateIndexArr] = useState(null);
  const [checkboxDateIndexArr, setCheckboxDateIndexArr] = useState(null);

  // 處理比賽list收合
  const [isListFilterOpen, setIsListFilterOpen] = useState(true);

  // 日期選單
  const [dbDateList, setDbDateList] = useState(null);
  // 用於比賽列表的選單
  const [selectDateList, setSelectDateList] = useState([]);
  // 場地陣列
  const [dbPlacesList, setDbPlacesList] = useState(null);
  const [selectPlaceList, setSelectPlaceList] = useState([]);
  // 時間陣列
  const [dbTimeList, setDbTimeList] = useState(null);
  const [timeIdList, setTimeIdList] = useState(null);
  const [selectTimeList, setSelectTimeList] = useState([]);
  // 比賽陣列
  const [dbGameList, setDbGameList] = useState([]);
  const [gameList2, setGameList2] = useState([]);
  // 頁數
  const [gamesNextIndex, setGamesNextIndex] = useState(0);

  // 處理 比賽列表是否可以編輯
  const [pickIdx, setPickIdx] = useState(-1);
  const [pickGame, setPickGame] = useState(null);

  // 現在選擇的賽程
  const [nowSchedule, setNowSchedule] = useState("");
  // 現在選擇的比賽組別
  const [nowGamesGroup, setNowGamesGroup] = useState("");
  const [nowGameNumber, setNowGameNumber] = useState("");
  // 現在選擇的時間地點
  const [nowPlace, setNowPlace] = useState("");
  const [nowTime, setNowTime] = useState("");

  // 現在的日期右邊
  const [nowDate, setNowDate] = useState("");
  // 現在的日期左邊
  const [nowDateLeft, setNowDateLeft] = useState("");

  // 輸入時間：開始時間
  const [startTime, setStartTime] = useState("");
  // 輸入時間：結束時間
  const [endTime, setEndTime] = useState("");
  // 輸入時間：間隔時間
  const [intervalTime, setIntervalTime] = useState(5);

  // 輸入場地：場地數量
  const [placeCounts, setPlaceCounts] = useState(0);
  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // 用 id 刪除時間的 id
  const [deleteTimeId, setDeleteTimeId] = useState("");
  // 用 id 編輯時間的 id
  const [editTimeId, setEditTimeId] = useState("");
  const [editTimeName, setEditTimeName] = useState("");

  // 用 id 刪除場地的 id
  const [deletePlaceId, setDeletePlaceId] = useState("");
  // 用 id 編輯場地的 id
  const [editPlaceId, setEditPlaceId] = useState("");
  const [editPlaceName, setEditPlaceName] = useState("");

  // 自動排程 modal 中，被選擇的場地
  const [checkedPlaces, setCheckedPlaces] = useState([]);

  // 點擊比賽列表以外區域
  useEffect(() => {
    const gamePreviewFilterElement = gamePreviewFilterRef.current;

    const optionFilterElement = optionFilterRef.current;

    // console.log("gameListFilterElement", gamePreviewFilterElement);

    if (gamePreviewFilterElement && optionFilterElement) {
      const onDocumentClick = (event) => {
        if (
          gamePreviewFilterElement.contains(event.target) ||
          optionFilterElement.contains(event.target)
        ) {
          setPickIdx(-1);
          console.log("click", pickIdx);
        }
      };

      document.addEventListener("click", onDocumentClick);

      return () => {
        document.removeEventListener("click", onDocumentClick);
      };
    }
  }, []);

  // 自動排程 modal 開啟時，初始化全選場地
  useEffect(() => {
    if (isAutoArrangeModalOpen && dbPlacesList) {
      // 預設全選
      const allPlaceIds = dbPlacesList.map((p) => p.place_id);
      setCheckedPlaces(allPlaceIds);
    }
  }, [isAutoArrangeModalOpen, dbPlacesList]);

  // 初始化比賽列表
  useEffect(() => {
    async function findGame() {
      try {
        const dbGames = await postNodeApi(`/api/games/byEvent`, {
          event_id: eventId,
          find_index: gamesNextIndex,
          // date: nowDate,
        });

        // console.log("dbPointsFindByTimeId", dbPointsFindByTimeId.data.data);
        // 將資料按 place_id 分組
        const data = [...dbGames.data.data];

        setDbGameList((prevPoints) => [...prevPoints, ...data]);

        setGamesNextIndex(dbGames.data.next_index);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (gamesNextIndex != -1 && nowDate) findGame();
  }, [eventId, gamesNextIndex, nowDate, isNeedUpdate]);

  // 處理右邊的games預覽畫面
  useEffect(() => {
    // const start = new Date();
    // const currentTime = `${start.getHours()}:${start.getMinutes()}:${start.getSeconds()}`;
    // console.log("Start time with seconds:", currentTime);
    if (gamesNextIndex == -1 && dbTimeList && dbPlacesList) {
      // console.log("dbGameList", dbGameList);
      // console.log("dbTimeList", dbTimeList);

      const filterGamesByDate = dbGameList.filter(
        (game) => game.game_date === nowDate
      );
      // console.log("filterGamesByDate", filterGamesByDate);

      filterGamesByDate.sort((a, b) =>
        a.gamesGroup_id.order.localeCompare(b.gamesGroup_id.order, "zh")
      );
      filterGamesByDate.sort(
        (a, b) => a.gamesGroup_id.order.length - b.gamesGroup_id.order.length
      );
      filterGamesByDate.sort((a, b) =>
        a.schedule_id.name.localeCompare(b.schedule_id.name, "zh")
      );

      const result = dbTimeList.reduce((acc, time) => {
        acc[time] = [];
        return acc;
      }, {});

      const groupedData2 = filterGamesByDate.reduce(
        (acc, current) => {
          const key = current.time_id ? current.time_id.time_name : "";
          if (key) {
            if (!acc[key]) {
              acc[key] = [];
            }
            acc[key].push(current);
            return acc;
          }
          return acc;
        },
        { ...result }
      );

      // console.log("groupedData2", groupedData2);

      // 比較 game_id，只保留每組中的一個資料，並透過 place_index 排序

      const uniqueData = Object.values(groupedData2);

      uniqueData.map((data) => {
        const sortedGroup = data
          .filter((item) => item.place_id)
          .sort((a, b) => a.place_id.place_index - b.place_id.place_index); // 按 place_index 排序

        const mergedData = sortedGroup.reduce((acc, curr) => {
          const existingItem = acc.find(
            (item) => item.place_id._id === curr.place_id._id
          );
          if (existingItem) {
            existingItem.game_ids.push(curr);
          } else {
            acc.push({
              place_id: curr.place_id,
              game_ids: [curr],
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
              game_ids: [],
            });
          } else {
            if (!newData[i]) {
              // console.log("null", i);

              newData.push({
                place_id: {
                  place_index: i,
                },
                game_ids: [],
              });
            } else {
              if (
                (newData[i].place_id ? newData[i].place_id.place_index : i) !==
                i
              ) {
                // console.log("!=i", i);

                newData.splice(i, 0, {
                  place_id: {
                    place_index: i,
                  },
                  game_ids: [],
                }); // 在不合的位置上加入一個空物件
              }
            }
          }
        }
        setGameList2((prevData) => [...prevData, [...newData]]);
      });
    }
    // const end = new Date();
    // const currentEndTime = `${end.getHours()}:${end.getMinutes()}:${end.getSeconds()}`;
    // console.log("end time with seconds:", currentEndTime);
  }, [dbGameList, dbTimeList, dbPlacesList, isNeedUpdate]);

  // useEffect(() => {
  //   console.log("GameList2", gameList2);
  // }, [gameList2]);

  // 初始化場地列表
  useEffect(() => {
    async function findPlace() {
      try {
        // 從 place 中 找出 場地陣列
        const dbPlaces = await getNodeApi(
          `/api/place/findPlacesByEvent/${eventId}`
        );
        const places = dbPlaces.data.data;

        // 處理要顯示的場地名稱
        const placeNameArr = places.map((place) => {
          const _returnData = {
            place_id: place._id,
            name: place.place_name,
            place_index: place.place_index,
            state: place.place_index,
            isCheck: true,
          };
          return _returnData;
        });

        // 初始化的場地資料
        if (placeNameArr) setDbPlacesList([...placeNameArr]);

        // 處理比賽列表中的時間選單
        const selectPlaces = places.map((place, tIdx) => {
          return {
            _id: place._id,
            name: place.place_name,
            type: "place",
          };
        });
        // console.log("selectDates", selectDates);
        setSelectPlaceList([...selectPlaces]);
        // 給篩選使用的場地資料
        // setFilterPlaceIndexArr([...placeNameArr]);
        // 給篩選使用的初始化被選擇的場地 -> [0,1,2,3,...]
        const _filteredPlaceIndexArr = placeNameArr.map((place) => place.state);
        // setFilteredPlaceIndexArr([..._filteredPlaceIndexArr]);
      } catch (err) {
        console.log("err", err);
      }
    }
    findPlace();
  }, [eventId, isNeedUpdate]);

  // 初始化時間列表
  useEffect(() => {
    async function findTime() {
      try {
        // 從 place 中 找出 場地陣列
        const dbTimes = await postNodeApi(
          `/api/times/findTimesByEventAndDate`,
          // { event_id: eventId, time_date: dbDateList[0] }
          { event_id: eventId, time_date: nowDate }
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
        if (timeNameArr.length > 0) {
          setDbTimeList([...timeNameArr]);
        } else {
          setDbTimeList(null);
        }
        // console.log("selectDates", selectDates);
        // setGamesTimeNameArr([...timeNameArr]);
        // console.log("timeNameArr", timeNameArr);
        // console.log("timeIdArr", timeIdArr);
        setTimeIdList([...timeIdArr]);
      } catch (err) {
        console.log("err", err);
      }
    }
    // if (dbDateList[0]) findTime();
    findTime();
  }, [eventId, dbDateList, nowDate, isNeedUpdate]);

  // 初始化時間選單左邊
  useEffect(() => {
    const _selectDate = nowDateLeft || (pickGame && pickGame.game_date);
    async function findTime() {
      try {
        // 從 place 中 找出 場地陣列
        const dbTimes = await postNodeApi(
          `/api/times/findTimesByEventAndDate`,
          // { event_id: eventId, time_date: dbDateList[0] }
          { event_id: eventId, time_date: _selectDate }
        );
        const times = dbTimes.data.data;

        // 處理比賽列表中的時間選單
        const selectTimes = times.map((time, tIdx) => {
          return {
            _id: time._id,
            name: time.time_name,
            type: "time",
          };
        });
        // console.log("aaa", selectTimes);
        setSelectTimeList([...selectTimes]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (_selectDate) findTime();
    // console.log("_selectDate", _selectDate);
  }, [nowDateLeft, pickGame]);

  // 篩選：處理篩選賽程名稱、比賽組合
  useEffect(() => {
    // 日期
    async function findEvent() {
      try {
        // 從 賽事中 找出所有日期
        const dbEvents = await getNodeApi(`/api/events/${eventId}`);
        const events = dbEvents.data.data;

        const _dates = [...events.date];
        setDbDateList([..._dates]);
        setNowDate(_dates[0]);

        // 處理比賽列表中的日期選單
        const selectDates = _dates.map((date, dIdx) => {
          return {
            _id: dIdx,
            name: date,
            type: "date",
          };
        });
        // console.log("selectDates", selectDates);
        setSelectDateList([...selectDates]);

        // 篩選日期的選項
        const _options = _dates.map((date, dIdx) => {
          return {
            name: date,
            date_index: dIdx + 2,
            state: dIdx + 2,
            isCheck: true,
          };
        });
        // 全部選項
        const _allOptions = [
          { name: "無日期", date_index: 0, state: 0, isCheck: true },
          { name: "其他日期", date_index: 1, state: 1, isCheck: true },
          ..._options,
        ];
        setDateOptions([..._allOptions]);
        setCheckboxDateIndexArr([..._allOptions]);
        const _checkedDateIndexArr = _allOptions.map((option) => option.state);

        // console.log("jjfffjj", _checkedDateIndexArr);
        setCheckedDateIndexArr([..._checkedDateIndexArr]);
      } catch (err) {
        console.log("err", err);
      }
    }
    // 賽程名稱
    async function findSchedule() {
      try {
        // 從 place 中 找出 場地陣列
        const dbSchedules = await getNodeApi(
          `/api/schedules/findall/${eventId}`
        );
        const schedules = dbSchedules.data.data;

        const _scheduleOptions = schedules.map((schedule) => {
          return {
            _id: schedule._id,
            name: schedule.name,
            type: "schedule",
          };
        });
        // console.log("_scheduleOptions", _scheduleOptions);

        setScheduleOptions([..._scheduleOptions]);
      } catch (err) {
        console.log("err", err);
      }
    }
    findEvent();
    findSchedule();
  }, [eventId]);

  // 篩選：處理比賽組合選項
  useEffect(() => {
    if (gamesNextIndex === -1) {
      // 確保所有比賽都已載入
      // 先根據當前選擇的賽程篩選比賽
      const relevantGames = nowSchedule
        ? dbGameList.filter((game) => game.schedule_id._id === nowSchedule)
        : dbGameList;

      // 從相關比賽中取得不重複的比賽組合
      const uniqueGroups = [
        ...new Map(
          relevantGames.map((game) => [
            game.gamesGroup_id._id,
            {
              _id: game.gamesGroup_id._id,
              name: game.gamesGroup_id.order,
              type: "gamesGroup",
            },
          ])
        ).values(),
      ];

      setGamesGroupsOptions(uniqueGroups);
    }
  }, [dbGameList, nowSchedule, gamesNextIndex]);

  // 處理時間篩選
  useEffect(() => {
    // if (fakeFilter && filterPlaceIndexArr) {
    if (checkedDateIndexArr && checkboxDateIndexArr) {
      // console.log("checkedDateIndexArr1", checkedDateIndexArr);

      const searchDateIndexArr = [...checkedDateIndexArr];

      const newData = checkboxDateIndexArr.map((item) => {
        if (!searchDateIndexArr.includes(item.date_index)) {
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

      // console.log("newData", newData);
      setCheckboxDateIndexArr([...newData]);
    }
  }, [checkedDateIndexArr]);

  // 賽程篩選邏輯 (使用 useMemo 優化，避免不必要的重複計算)
  const gameList = useMemo(() => {
    // 如果資料還在載入中，回傳空陣列
    if (gamesNextIndex !== -1) {
      return [];
    }

    // 1. 在所有篩選之前，先排除輪空的比賽
    const nonByeGames = dbGameList.filter(
      (game) => !game.team_A_is_bye && !game.team_B_is_bye
    );

    let gameNumberFilter = null; // 宣告 gameNumberFilter 函式，用來根據 nowGameNumber 建立對應的篩選邏輯

    // 解析 nowGameNumber 字串，支援格式：單一數字、範圍(10-20)
    if (nowGameNumber) {
      const rangeMatch = nowGameNumber.match(/^(\d+)-(\d+)$/); // 範圍格式：10-20
      const exactMatch = nowGameNumber.match(/^(\d+)$/); // 單一數字：15

      // 建立對應的篩選函式
      if (rangeMatch) {
        const min = parseInt(rangeMatch[1], 10);
        const max = parseInt(rangeMatch[2], 10);
        gameNumberFilter = (num) => num >= min && num <= max;
      } else if (exactMatch) {
        const val = parseInt(exactMatch[1], 10);
        gameNumberFilter = (num) => num === val;
      }
    }

    // 進行篩選
    const filteredGames = nonByeGames.filter((game) => {
      // 是否符合 schedule 條件
      const matchSchedule =
        !nowSchedule || game.schedule_id._id === nowSchedule;

      // 是否符合 gamesGroup 條件
      const matchGamesGroup =
        !nowGamesGroup || game.gamesGroup_id._id === nowGamesGroup;

      // 先將 game_number 轉為數字（避免 '003' 等字串影響判斷）
      const gameNum = Number(game.game_number);

      // 是否符合 game_number 條件
      const matchGameNumber =
        !nowGameNumber || (gameNumberFilter && gameNumberFilter(gameNum));

      // 所有條件都符合才保留
      return matchSchedule && matchGameNumber && matchGamesGroup;
    });

    // 進行排序
    return filteredGames.sort((a, b) => {
      const orderComparison = a.gamesGroup_id.order.localeCompare(
        b.gamesGroup_id.order,
        undefined,
        { numeric: true }
      );
      if (orderComparison !== 0) {
        return orderComparison;
      }
      return Number(a.game_number) - Number(b.game_number);
    });
  }, [dbGameList, gamesNextIndex, nowSchedule, nowGameNumber, nowGamesGroup]);

  // 更新後的比賽
  useEffect(() => {
    // console.log("wsGameResDatas", wsGameResDatas);
    const updateGame = dbGameList.map((game) => {
      if (game._id == wsGameResDatas._id) return wsGameResDatas;
      return game;
    });
    // console.log("updateGame", updateGame);
    setDbGameList([...updateGame]);
    setGameList2([]);
  }, [wsGameResDatas]);

  // 處理選擇日期時的變更
  const onDateFilterChange = (arr) => {
    // const a = [...filteredPlaceIndexArr];
    // // const a = [...arr];
    setCheckedDateIndexArr([...arr]);
    // console.log("setCheckedDateIndexArr", arr);
  };
  // 展開 篩選
  const toggleFilter = (type) => {
    switch (type) {
      case "option":
        // 在 type 為 "option" 時執行這裡的程式碼
        setIsOptionFilterOpen(!isOptionFilterOpen);

        break;
      // 可以添加更多 case 來處理其他情況
      case "list":
        // 在 type 為 "option" 時執行這裡的程式碼
        setIsListFilterOpen(!isListFilterOpen);
        break;
      default:
      // 如果 type 不符合任何 case，則執行這裡的程式碼
    }
  };

  // 處理更新比賽
  const updateGameDateTimePlace = async (type, value) => {
    const updateData = {
      game_date: pickGame.game_date,
      time_id: pickGame.time_id,
      place_id: pickGame.place_id,
    };
    // console.log("updateData =", updateData);

    switch (type) {
      case "date":
        // console.log("type =", type);
        // console.log("value =", value.name);
        // console.log("game =", pickGame);
        if (!value) {
          // console.log("嘎嘎嘎", updateData);
          await patchNodeApi(`/api/games/updateDateTimePlace/${pickGame._id}`, {
            ...updateData,
            game_date: "",
          });
          setNowDateLeft("");
        } else {
          await patchNodeApi(`/api/games/updateDateTimePlace/${pickGame._id}`, {
            ...updateData,
            game_date: value.name,
          });
          setNowDateLeft(value.name);
        }

        break;
      // 可以添加更多 case 來處理其他情況
      case "time":
        // console.log("type =", type);
        // console.log("value =", value.team_id);
        if (!value) {
          // console.log("嘎嘎嘎");
          await patchNodeApi(`/api/games/updateDateTimePlace/${pickGame._id}`, {
            ...updateData,
            time_id: "",
          });
        } else {
          await patchNodeApi(`/api/games/updateDateTimePlace/${pickGame._id}`, {
            ...updateData,
            time_id: value.team_id,
          });
        }
        // console.log("game =", pickGame);
        break;
      case "place":
        // console.log("type =", type);
        // console.log("value =", value.team_id);
        // console.log("game =", pickGame);
        if (!value) {
          // console.log("嘎嘎嘎");
          await patchNodeApi(`/api/games/updateDateTimePlace/${pickGame._id}`, {
            ...updateData,
            place_id: "",
          });
        } else {
          await patchNodeApi(`/api/games/updateDateTimePlace/${pickGame._id}`, {
            ...updateData,
            place_id: value.team_id,
          });
        }

        break;
      default:
      // 如果 type 不符合任何 case，則執行這裡的程式碼
    }
  };

  // 處理自動排程 modal 中的全選功能
  const handleSelectAllChange = (e) => {
    if (e.target.checked) {
      const allPlaceIds = dbPlacesList.map((p) => p.place_id);
      setCheckedPlaces(allPlaceIds);
    } else {
      // 當取消全選時，保留起始場地為選中狀態
      setCheckedPlaces(nowPlace ? [nowPlace.place_id] : []);
    }
  };

  // 處理自動排程 modal 中，單一場地的勾選
  const handlePlaceChange = (e, placeId) => {
    if (e.target.checked) {
      setCheckedPlaces((prev) => [...prev, placeId]);
    } else {
      setCheckedPlaces((prev) => prev.filter((id) => id !== placeId));
    }
  };

  const handlePlaceDoubleClick = (placeId) => {
    const placeIds = dbPlacesList.map((place) => place.place_id);
    const clickedIndex = placeIds.indexOf(placeId);

    // 找出所有已勾選項目的 index
    const checkedIndexes = checkedPlaces
      .map((id) => placeIds.indexOf(id))
      .filter((i) => i !== -1);

    if (checkedIndexes.length === 0 || checkedPlaces.includes(placeId)) return;

    // 找最近的一個已勾選的 index
    const closestIndex = checkedIndexes.reduce((prev, curr) =>
      Math.abs(curr - clickedIndex) < Math.abs(prev - clickedIndex)
        ? curr
        : prev
    );

    const [start, end] = [
      Math.min(clickedIndex, closestIndex),
      Math.max(clickedIndex, closestIndex),
    ];
    const rangeToCheck = placeIds.slice(start, end + 1);

    setCheckedPlaces((prev) => Array.from(new Set([...prev, ...rangeToCheck])));
  };

  // 建立時間間隔
  const createTime = async () => {
    try {
      const b = await postNodeApi("/api/times/createTimesByInterval", {
        event_id: eventId,
        time_date: nowDate,
        start_time: startTime,
        time_interval: intervalTime,
        end_time: endTime,
      });
      // console.log("b", b);
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate(!isNeedUpdate);
    } catch (err) {
      console.log("err", err);
    }
  };

  // 插入單一時間
  const insertSingleTime = async (id) => {
    try {
      const b = await postNodeApi(`/api/times/createTime`, {
        time_id: id,
      });
      // console.log("b", b);
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate(!isNeedUpdate);
    } catch (err) {
      console.log("err", err);
    }
  };

  // 刪除單一時間
  const deleteTimeByTimeId = async () => {
    try {
      const b = await deleteNodeApi(`/api/times/deleteTime/${deleteTimeId}`);
      // console.log("b", b);
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate(!isNeedUpdate);
      onDeleteTimeModalClose();
    } catch (err) {
      console.log("err", err);
    }
  };

  // 編輯單一時間
  const editTimeByTimeId = async () => {
    try {
      const b = await patchNodeApi(`/api/times/updateTime`, {
        time_id: editTimeId,
        time_name: editTimeName,
      });
      // console.log("b", b);
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate(!isNeedUpdate);
      onEditTimeModalClose();
    } catch (err) {
      console.log("err", err);
    }
  };

  // 刪除單一場地
  const deletePlaceByPlaceId = async () => {
    try {
      const b = await deleteNodeApi(`/api/place/deletePlace/${deletePlaceId}`);
      // console.log("b", b);
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate(!isNeedUpdate);
      onDeletePlaceModalClose();
    } catch (err) {
      console.log("err", err);
    }
  };
  // 編輯單一場地
  const editPlaceByPlaceId = async () => {
    try {
      const b = await patchNodeApi(`/api/place/updatePlace`, {
        place_id: editPlaceId,
        place_name: editPlaceName,
      });
      // console.log("b", b);
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate(!isNeedUpdate);
      onEditPlaceModalClose();
    } catch (err) {
      console.log("err", err);
    }
  };
  // 插入單一場地
  const insertSinglePlace = async (id, index) => {
    try {
      const b = await postNodeApi(`/api/place/createPlace`, {
        place_id: id,
      });
      // console.log("b", b);
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate(!isNeedUpdate);
    } catch (err) {
      console.log("err", err);
    }
  };

  // 測試之建立場地
  const createPlace = async () => {
    try {
      const b = await postNodeApi("/api/place/createPlaces", {
        event_id: eventId,
        number_of_place: placeCounts,
      });
      // console.log("b", b);

      setIsNeedUpdate(!isNeedUpdate);
      setGameList2([]);
      onCreatePlaceModalClose();
    } catch (err) {
      console.log("err", err);
    }
  };

  const handleAutoArrange = async () => {
    const gameListToArrange = [...gameList];
    // 0. 讓場地照順序排列 (避免受勾選順序影響)
    checkedPlaces.sort();

    // 1. 從 nowTime 物件中取得要尋找的 _id
    const startTimeId = nowTime._id;

    // 2. 在 timeIdList 中找到該 _id 的索引 (index)
    const startIndex = timeIdList.findIndex((id) => id === startTimeId);

    // 3. 如果找到了 (startIndex 不為 -1)，就從該索引開始切割陣列
    let timeIdsToArrange = [];
    if (startIndex !== -1) {
      timeIdsToArrange = timeIdList.slice(startIndex);
    } else {
      console.error("在 timeIdList 中找不到指定的 nowTime._id");
      return; // 找不到就中斷函式，或做其他錯誤處理
    }
    // 讓場地照順序排列 (避免受勾選順序影響)
    checkedPlaces.sort();
    // 4. 檢查起始場地是否在選中的場地列表中，並取得其索引
    const startPlaceIndex = checkedPlaces.indexOf(nowPlace.place_id);
    if (startPlaceIndex === -1) {
      console.error("起始場地未被勾選，無法進行排程。");
      toast({
        title: "發生錯誤",
        description: `起始時間場地載入失敗，請重新再試一次...`,
        position: "top-right",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    let gameIndex = 0; // 目前處理到第幾個 game
    const arrangedGamesPayload = []; // 準備要發送到後端的資料 (Payload)

    // 5. 遍歷所有可用的時間和場地，來產生要更新的資料
    timeIdsToArrange.forEach((timeId, tIdx) => {
      if (gameIndex >= gameListToArrange.length) return; // 所有比賽都已排定，提前結束

      checkedPlaces.forEach((placeId, pIdx) => {
        if (gameIndex >= gameListToArrange.length) return; // 所有比賽都已排定，提前結束

        // 跳過起始時間/場地之前的位置 (continue 的效果)
        if (tIdx === 0 && pIdx < startPlaceIndex) {
          return;
        }

        const gameToUpdate = gameListToArrange[gameIndex];

        // 準備這場比賽要更新的資料，並加入到 payload 中
        arrangedGamesPayload.push({
          _id: gameToUpdate._id,
          time_id: timeId,
          place_id: placeId,
          game_date: nowDate, // 排程使用當前選擇的日期
        });

        // 處理下一場比賽
        gameIndex++;
      });
    });

    // 還有比賽未處理，提示錯誤
    if (gameIndex < gameList.length - 1) {
      toast({
        title: "尚有比賽未排定",
        description: `時間與場地不足，仍有${
          gameList.length - gameIndex
        }場比賽未排定`,
        position: "top-right",
        status: "warning",
        duration: 5000,
        isClosable: true,
      });
    }

    // 6. 如果有需要更新的比賽，就發送 API 請求
    if (arrangedGamesPayload.length > 0) {
      try {
        // 假設後端有一個批量更新的 API endpoint
        await patchNodeApi("/api/games/bulkUpdateGamePlaceAndTime", {
          games: arrangedGamesPayload,
        });

        // 7. 更新成功後的操作
        onAutoArrangeModalClose(); // 關閉 Modal
        toast({
          title: "排程成功",
          description: `${arrangedGamesPayload.length}場比賽已排定`,
          position: "top-right",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        // 刷新頁面資料
        setDbGameList([]);
        setGamesNextIndex(0);
        setGameList2([]);
        setIsNeedUpdate((prev) => !prev);
      } catch (err) {
        console.error("自動排程失敗:", err);
        toast({
          title: "排程失敗失敗",
          description: `發生錯誤，請重新再試一次...`,
          position: "top-right",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
    }
  };

  // 清空所有排程
  const handleClearPlaceAndTime = async () => {
    const gameListToClear = [...gameList];

    if (gameListToClear.length === 0) {
      onConfirmClearModalClose();
      return;
    }

    const clearedGamesPayload = gameListToClear.map((game) => ({
      _id: game._id,
      place_id: undefined,
      time_id: undefined,
      game_date: "",
    }));

    try {
      await patchNodeApi("/api/games/bulkUpdateGamePlaceAndTime", {
        games: clearedGamesPayload,
      });

      onConfirmClearModalClose();
      toast({
        title: "清空成功",
        description: `已清空 ${clearedGamesPayload.length} 場比賽的排程。`,
        position: "top-right",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
      setDbGameList([]);
      setGamesNextIndex(0);
      setGameList2([]);
      setIsNeedUpdate((prev) => !prev);
    } catch (err) {
      console.error("清空排程失敗:", err);
      toast({
        title: "清空失敗",
        description: "清空排程時發生錯誤，請稍後再試。",
        position: "top-right",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const autoArrangeHandler = (timeIndex, placeIndex) => {
    onAutoArrangeModalOpen();
    setNowTime({
      _id: timeIdList[timeIndex],
      name: dbTimeList[timeIndex],
      time_index: timeIndex,
    });
    setNowPlace(dbPlacesList[placeIndex]);
  };

  const hoverHintBlock = ({ onClick }) => (
    <div
      className="hidden group-hover:flex items-center justify-center absolute top-0 right-0 bottom-0 left-0 cursor-pointer"
      onClick={(e) => {
        e.stopPropagation(); // 避免觸發父層的點擊事件
        if (onClick) onClick();
      }}
    >
      <div className="absolute bg-primary_900 w-full h-full opacity-80"></div>
      <div className="flex flex-col justify-center items-center text-white z-50">
        <span>點此設定</span>
        <span>批量排程</span>
      </div>
    </div>
  );

  return (
    <>
      {gamesNextIndex != -1 ? (
        <LoadingSymbol />
      ) : (
        <div className="w-full h-full bg-primary_content_bg_100">
          {/* 2+1 格結構 container */}
          <div className="flex w-full h-full">
            {/* 2 篩選、列表 */}
            <div className="flex w-max h-full border-r-[2px] border-primary_500 bg-content_bg_0">
              {/* 2 篩選 */}
              <div
                className={`w-${
                  isOptionFilterOpen
                    ? "[16rem] min-w-max items-start"
                    : "[2rem] max-w-[2rem] items-center"
                } h-full border-r-[1px] border-primary_content_bg_100 overflow-auto`}
                ref={gamePreviewFilterRef}
              >
                <div className="flex flex-col h-max">
                  {/* title */}
                  <div
                    className={`sticky top-0 left-0 flex w-full h-max bg-content_bg_100 border-b-[1px] border-primary_content_bg_100 px-2 z-10`}
                  >
                    <div
                      className={`flex w-max ${courtColumnHeight} items-center gap-2 text-text_color_300 font-bold`}
                    >
                      <button
                        className="w-[1rem] text-primary_500"
                        onClick={() => toggleFilter("option")}
                      >
                        {isOptionFilterOpen ? "<" : ">"}
                      </button>
                      {isOptionFilterOpen && "篩選比賽"}
                    </div>
                  </div>
                  <div
                    className={`${
                      isOptionFilterOpen ? "flex" : "hidden"
                    } flex-col w-full h-max overflow-auto gap-2 px-4 py-4`}
                  >
                    {/* 賽程名稱 */}
                    <div className="flex w-full h-max gap-2 items-center">
                      <Filter />
                      <span className="font-bold">依賽程名稱篩選</span>
                    </div>
                    <div className="flex w-full h-max gap-2 items-center">
                      <AutoInputSelect
                        defaultValue={
                          scheduleOptions && nowSchedule
                            ? scheduleOptions.find(
                                (option) => option._id === nowSchedule
                              ).name
                            : null
                        }
                        datas={scheduleOptions && [...scheduleOptions]}
                        placeholder="依賽程名稱篩選比賽"
                        isSelect
                        onChange={(type, value) => {
                          setNowSchedule(value?.team_id);
                          setNowGamesGroup(""); // When schedule changes, reset the game group filter
                        }}
                      />
                    </div>
                    {nowSchedule && (
                      <>
                        {/* 比賽組合 */}
                        <div className="flex w-full h-max gap-2 items-center">
                          <Filter />
                          <span className="font-bold">依比賽組合篩選</span>
                        </div>
                        <div className="flex w-full h-max gap-2 items-center">
                          <AutoInputSelect
                            defaultValue={
                              gamesGroupsOptions && nowGamesGroup
                                ? gamesGroupsOptions.find(
                                    (option) => option._id === nowGamesGroup
                                  ).name
                                : null
                            }
                            datas={
                              gamesGroupsOptions && [...gamesGroupsOptions]
                            }
                            placeholder="依比賽組合篩選比賽"
                            isSelect
                            onChange={(type, value) => {
                              setNowGamesGroup(value?.team_id);
                            }}
                          />
                        </div>
                      </>
                    )}
                    {/* 關鍵字 */}
                    <div className="flex w-full h-max gap-2 items-center">
                      <Filter />
                      <span className="font-bold">依編號搜尋</span>
                    </div>
                    <div className="flex w-full h-max gap-2 items-center">
                      <Input
                        value={nowGameNumber || ""}
                        placeholder="輸入編號或區間: 1, 5-32"
                        onChange={(e) => setNowGameNumber(e.target.value)}
                      />
                    </div>
                    {/* 日期 */}
                    {/* <div className="flex w-full h-max gap-2 items-center">
                  <Filter />
                  <span className="font-bold">依日期篩選</span>
                </div> */}
                    {/* <div className="flex w-full h-max gap-2 items-center">
                  <CheckBoxSetupGroup
                    datas={checkboxDateIndexArr}
                    nowCheckedArr={checkedDateIndexArr}
                    onFilterChange={onDateFilterChange}
                  />
                </div> */}
                    {/* 場地 */}
                    {/* <div className="flex w-full h-max gap-2 items-center">
                  <Filter />
                  <span className="font-bold">依場地篩選</span>
                </div> */}
                    {/* <div className="flex w-full h-max gap-2 items-center">
                  <CheckBoxSetupGroup
                    datas={[
                      { name: "有場地", isCheck: true },
                      { name: "無場地", isCheck: true },
                    ]}
                    nowCheckedArr={[0, 1]}
                    onFilterChange={() => console.log("依場地篩選")}
                  />
                </div> */}
                    {/* 時間 */}
                    {/* <div className="flex w-full h-max gap-2 items-center">
                  <Filter />
                  <span className="font-bold">依時間篩選</span>
                </div> */}
                    {/* <div className="flex w-full h-max gap-2 items-center">
                  <CheckBoxSetupGroup
                    datas={[
                      { name: "有時間", isCheck: true },
                      { name: "無時間", isCheck: true },
                    ]}
                    nowCheckedArr={[0, 1]}
                    onFilterChange={() => console.log("依時間篩選")}
                  />
                </div> */}
                    {/* 隊伍 */}
                    {/* <div className="flex w-full h-max gap-2 items-center">
                  <Filter />
                  <span className="font-bold">依隊伍篩選</span>
                </div>
                <div className="flex w-full h-max gap-2 items-center">
                  <CheckBoxSetupGroup
                    datas={[
                      { name: "有隊伍", isCheck: true },
                      { name: "無隊伍", isCheck: true },
                    ]}
                    nowCheckedArr={[0, 1]}
                    onFilterChange={() => console.log("依隊伍篩選")}
                  />
                </div> */}
                  </div>
                </div>
              </div>
              {/* 2 列表 */}
              <div
                className={`w-${
                  isListFilterOpen
                    ? "[20rem] min-w-max items-start"
                    : "[2rem] max-w-[2rem] items-center"
                } h-full border-r-[1px] border-primary_content_bg_100 overflow-auto`}
              >
                {dbGameList ? (
                  <div className="flex flex-col h-max">
                    {/* title */}
                    <div
                      className={`sticky top-0 left-0 flex w-full h-max bg-content_bg_100 border-b-[1px] border-primary_content_bg_100 px-2 z-10`}
                    >
                      <div
                        className={`flex w-full ${courtColumnHeight} items-center gap-2 text-text_color_300 font-bold`}
                      >
                        <button
                          className="w-[1rem] text-primary_500"
                          onClick={() => toggleFilter("list")}
                        >
                          {isListFilterOpen ? "<" : ">"}
                        </button>
                        {isListFilterOpen && (
                          <>
                            比賽列表 ({gameList.length})
                            <button
                              className="ml-auto border-[1px] border-gray-400 hover:bg-gray-500 hover:text-white  text-sm px-2 py-1 font-normal rounded"
                              onClick={onConfirmClearModalOpen}
                            >
                              清空排程
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <div
                      className={`${
                        isListFilterOpen ? "flex" : "hidden"
                      } flex-col w-full h-max overflow-auto`}
                    >
                      <div className="p-2 text-sm text-text_color_300">
                        點擊右方時間場地表之欄位，即可將以下比賽進行批量排程設定
                      </div>
                      {gameList.map((game, gIdx) => (
                        <div
                          key={gIdx}
                          className="w-max h-max border-b-[2px] border-content_bg_200 hover:bg-primary_content_bg_100"
                        >
                          {/* Title */}
                          <div className="flex flex-col w-max h-max justify-center items-center p-4 gap-1">
                            <div className="flex w-full text-lg font-bold justify-between">
                              {/* 比賽名稱 */}
                              <div className="w-max">
                                {game.schedule_id.name +
                                  " " +
                                  game.gamesGroup_id.order}
                              </div>
                              <div className="w-max">
                                編號：{game.game_number}
                              </div>
                            </div>
                            <div className="flex w-full text-base justify-between">
                              {/* 隊伍名稱 */}
                              <div className="w-max">
                                {game.team_A_id?.name} vs {game.team_B_id?.name}
                              </div>
                            </div>
                            <div className="flex w-max h-max text-base justify-between gap-1">
                              {/* 日期、場地、時間、 */}
                              <div
                                className="w-[11rem]"
                                onClick={() => {
                                  setPickIdx(gIdx);
                                  setPickGame({ ...game });
                                  console.log("click1");
                                }}
                              >
                                {pickIdx == gIdx ? (
                                  <AutoInputSelect
                                    datas={
                                      selectDateList && [...selectDateList]
                                    }
                                    defaultValue={game.game_date}
                                    block="date"
                                    onChange={updateGameDateTimePlace}
                                  />
                                ) : (
                                  <div className="w-full min-h-[2rem] border-[1px] rounded px-2 py-1 cursor-pointer">
                                    {game.game_date}
                                  </div>
                                )}
                              </div>
                              <div
                                className="w-[8rem]"
                                onClick={() => {
                                  setPickIdx(gIdx);
                                  setPickGame({ ...game });
                                  console.log("click2", game);
                                }}
                              >
                                {pickIdx == gIdx ? (
                                  <AutoInputSelect
                                    datas={
                                      selectTimeList && [...selectTimeList]
                                    }
                                    defaultValue={
                                      game.time_id && game.time_id.time_name
                                    }
                                    block="time"
                                    onChange={updateGameDateTimePlace}
                                  />
                                ) : (
                                  <div className="w-full min-h-[2rem] border-[1px] rounded px-2 py-1 cursor-pointer">
                                    {game.time_id && game.time_id.time_name}
                                  </div>
                                )}
                              </div>
                              <div
                                className="w-[8rem]"
                                onClick={() => {
                                  setPickIdx(gIdx);
                                  setPickGame({ ...game });
                                  console.log("click3");
                                }}
                              >
                                {pickIdx == gIdx ? (
                                  <AutoInputSelect
                                    datas={
                                      selectPlaceList && [...selectPlaceList]
                                    }
                                    defaultValue={
                                      game.place_id && game.place_id.place_name
                                    }
                                    block="place"
                                    onChange={updateGameDateTimePlace}
                                  />
                                ) : (
                                  <div className="w-full min-h-[2rem] border-[1px] rounded px-2 py-1 cursor-pointer">
                                    {game.place_id && game.place_id.place_name}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`flex flex-col w-full h-full bg-content_bg_100 border-b-[1px] border-primary_content_bg_100 px-2 z-10`}
                  >
                    <div
                      className={`flex w-max ${courtColumnHeight} items-center gap-2 text-text_color_300 font-bold`}
                    >
                      <button
                        className="w-[1rem] text-primary_500"
                        onClick={() => toggleFilter("list")}
                      >
                        {isListFilterOpen ? "<" : ">"}
                      </button>
                      {isListFilterOpen && "比賽列表"}
                    </div>
                    <div className="flex flex-col w-full h-full justify-center items-center">
                      <NoDatasSymbol />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 1 可以 overflow 的 比賽預覽 */}
            <div
              className="flex flex-col w-full h-full overflow-hidden"
              ref={optionFilterRef}
            >
              {/* 1 日期 */}
              <div
                className={`sticky flex top-0 left-[4.5rem] w-full min-h-[3rem] font-bold text-text_color_500 border-b-[1px] border-primary_content_bg_400 px-4 gap-2 items-center`}
              >
                <span>賽事日期</span>
                {dbDateList &&
                  dbDateList.map((date, dIdx) => (
                    <div
                      key={dIdx}
                      className={`w-max h-max ${
                        nowDate != date
                          ? "bg-white text-primary_500"
                          : "bg-primary_500 text-white"
                      } rounded px-2 py-1 cursor-pointer`}
                      onClick={() => {
                        setNowDate(date);
                        setGameList2([]);
                        setDbTimeList(null);
                      }}
                    >
                      {date}
                    </div>
                  ))}
              </div>
              {/* 1 場地:可以 overflow 的 container */}
              <div
                className={`flex flex-grow w-full h-full bg-primary_content_bg_100 overflow-auto hover:scrollbar hover:scrollbar-w-1 hover:scrollbar-h-1 hover:scrollbar-thumb-text_color_100 hover:scrollbar-track-gray-100`}
              >
                {/* 1 場地:sticky 住的時間 */}
                {dbTimeList ? (
                  <div className="sticky top-0 left-0 flex flex-col h-max bg-primary_content_bg_100 border-r-[1px] border-primary_content_bg_400 z-10">
                    {/* 篩選場地時間 */}
                    <div
                      className={`sticky top-0 left-0 flex ${timeRowWidth} h-[4.5rem] bg-primary_content_bg_100 border-b-[1px] border-primary_content_bg_400 justify-center items-center hover:cursor-pointer mt-[1px] z-10`}
                      // onClick={testDeleteTime}
                    >
                      {/* 刪除時間 */}
                    </div>
                    {/* 時間 columns */}
                    <Modal
                      isOpen={isDeleteTimeModalOpen}
                      onClose={onDeleteTimeModalClose}
                    >
                      <ModalOverlay />
                      <ModalContent backgroundColor="#F7F7F7">
                        <ModalHeader>
                          <div className="flex gap-2">
                            <p>刪除時間序列</p>
                          </div>
                        </ModalHeader>
                        <ModalCloseButton />
                        <ModalBody>
                          <div className="flex flex-col w-full text-text_color_300 gap-4">
                            <span>您即將刪除時間序列</span>
                          </div>
                        </ModalBody>
                        <ModalFooter className="gap-4">
                          <Button
                            backgroundColor="#F56060"
                            className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-warn_color_300 gap-2 hover:bg-warn_color_300 hover:border-warn_color_500 hover:text-warn_color_500"
                            onClick={() => {
                              deleteTimeByTimeId();
                            }}
                          >
                            <CheckIcon className="w-6 h-6" />
                            <p>刪除</p>
                          </Button>
                        </ModalFooter>
                      </ModalContent>
                    </Modal>
                    <Modal
                      isOpen={isEditTimeModalOpen}
                      onClose={onEditTimeModalClose}
                    >
                      <ModalOverlay />
                      <ModalContent backgroundColor="#F7F7F7">
                        <ModalHeader>
                          <div className="flex gap-2">
                            <p>編輯時間</p>
                          </div>
                        </ModalHeader>
                        <ModalCloseButton />
                        <ModalBody>
                          <div className="flex flex-col w-full text-text_color_300 gap-4">
                            <span>您正在修正時間</span>
                            <div className="flex flex-col gap-2">
                              <Input
                                placeholder="09:00"
                                defaultValue={editTimeName}
                                onBlur={(e) => setEditTimeName(e.target.value)}
                              />
                              <span className="text-xs text-text_color_100">
                                採用24h制
                              </span>
                            </div>
                          </div>
                        </ModalBody>
                        <ModalFooter className="gap-4">
                          <Button
                            backgroundColor="#23B4CB"
                            className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                            onClick={() => {
                              // createTime();
                              editTimeByTimeId();
                            }}
                          >
                            <CheckIcon className="w-6 h-6" />
                            <p>儲存</p>
                          </Button>
                        </ModalFooter>
                      </ModalContent>
                    </Modal>

                    <Modal
                      isOpen={isAutoArrangeModalOpen}
                      onClose={onAutoArrangeModalClose}
                      size={"lg"}
                    >
                      <ModalOverlay />
                      <ModalContent backgroundColor="#F7F7F7">
                        <ModalHeader>
                          <div className="flex gap-2">
                            <p>批量排入比賽</p>
                          </div>
                        </ModalHeader>
                        <ModalCloseButton />
                        <ModalBody>
                          <div className="flex flex-col w-full text-text_color_300 gap-4">
                            <div>
                              <span>
                                系統將自您當前選中的起始位置開始，依照以下選中的場地，依序由左至右、由早至晚，排入當前
                                <span className="text-primary_500">
                                  比賽列表
                                </span>
                                中的所有比賽。
                              </span>
                            </div>
                            <div>
                              <span className="font-bold">選中比賽: </span>
                              <br />
                              {nowSchedule &&
                                scheduleOptions.find(
                                  (schedule) => schedule._id === nowSchedule
                                ).name + ":"}{" "}
                              {nowGameNumber && nowGameNumber + "號"}{" "}
                              {!nowSchedule && !nowGameNumber && "所有賽程"} (
                              共{gameList.length}場 )
                            </div>
                            <div>
                              <span className="font-bold">起始時間/場地: </span>
                              <br />
                              {nowTime.name} - {nowPlace.name}
                            </div>
                            <div>
                              <span className="font-bold">排定範圍: </span>

                              <div className="grid grid-cols-5 gap-2 mt-2">
                                <Checkbox
                                  isChecked={
                                    dbPlacesList &&
                                    checkedPlaces.length === dbPlacesList.length
                                  }
                                  isIndeterminate={
                                    dbPlacesList &&
                                    checkedPlaces.length > 0 &&
                                    checkedPlaces.length < dbPlacesList.length
                                  }
                                  onChange={handleSelectAllChange}
                                  className="col-span-full mb-2 border-b pb-2"
                                >
                                  全選
                                </Checkbox>
                                {dbPlacesList &&
                                  dbPlacesList.map((place) => (
                                    <Checkbox
                                      key={place.place_id}
                                      isChecked={checkedPlaces.includes(
                                        place.place_id
                                      )}
                                      isDisabled={
                                        place.place_id === nowPlace?.place_id
                                      }
                                      onChange={(e) =>
                                        handlePlaceChange(e, place.place_id)
                                      }
                                      onDoubleClick={() =>
                                        handlePlaceDoubleClick(place.place_id)
                                      }
                                      sx={{
                                        ".chakra-checkbox__label": {
                                          cursor: "pointer",
                                        },
                                        // 當 checkbox 被禁用時，游標樣式調整
                                        "&[data-disabled]": {
                                          cursor: "not-allowed",
                                          ".chakra-checkbox__label": {
                                            cursor: "not-allowed",
                                          },
                                        },
                                      }}
                                    >
                                      {place.name}
                                    </Checkbox>
                                  ))}
                              </div>
                              <HStack spacing="1" alignItems="center" mt="1">
                                <Icon
                                  as={InformationCircleIcon}
                                  color="gray.500"
                                  w={4}
                                  h={4}
                                />
                                <Text fontSize="xs" color="gray.500">
                                  提示： 點選可單一選取場地，<b>雙擊</b>
                                  可選取與最靠近的已勾選項目之間的所有場地。
                                </Text>
                              </HStack>
                            </div>
                          </div>
                        </ModalBody>
                        <ModalFooter className="gap-4">
                          <Button
                            backgroundColor="#23B4CB"
                            className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                            onClick={handleAutoArrange}
                          >
                            <CheckIcon className="w-6 h-6" />
                            <p>排程</p>
                          </Button>
                        </ModalFooter>
                      </ModalContent>
                    </Modal>
                    <Modal
                      isOpen={isConfirmClearModalOpen}
                      onClose={onConfirmClearModalClose}
                      size={"lg"}
                    >
                      <ModalOverlay />
                      <ModalContent backgroundColor="#F7F7F7">
                        <ModalHeader>
                          <div className="flex gap-2">
                            <p>確定清空排程?</p>
                          </div>
                        </ModalHeader>
                        <ModalCloseButton />
                        <ModalBody>
                          此操作會將目前比賽列表中
                          <span className="text-red-500 font-bold">
                            所有比賽(共
                            {gameList.length}
                            場)
                          </span>
                          的日期、場地與時間都進行清空，確認後將
                          <span className="text-red-500 font-bold">
                            無法復原
                          </span>
                          ，是否確定執行?
                        </ModalBody>
                        <ModalFooter className="gap-4">
                          <Button
                            colorScheme="red"
                            className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-red-200 hover:border-red-500 hover:text-white"
                            onClick={handleClearPlaceAndTime}
                          >
                            <TrashIcon className="w-6 h-6" />
                            <p>清空</p>
                          </Button>
                        </ModalFooter>
                      </ModalContent>
                    </Modal>
                    {dbTimeList.map((time, tIdx) => (
                      <div
                        key={tIdx}
                        className={`relative flex flex-col bg-primary_content_bg_100 text-primary_500 z-0`}
                      >
                        <div
                          className="absolute top-0 left-0 flex text-warn_color_500 cursor-pointer group p-1"
                          onClick={() => {
                            setDeleteTimeId(timeIdList[tIdx]);
                            onDeleteTimeModalOpen();
                          }}
                        >
                          <span className="w-max hidden group-hover:block">
                            刪除
                          </span>
                          <span className="group-hover:hidden">
                            <XMarkIcon className="w-4 h-4" />
                          </span>
                        </div>

                        <div
                          className="absolute top-[4rem] right-0 flex cursor-pointer group p-1"
                          onClick={() => {
                            setEditTimeId(timeIdList[tIdx]);
                            setEditTimeName(time);
                            onEditTimeModalOpen();
                          }}
                        >
                          <span className="w-max hidden group-hover:block text-primary_500">
                            編輯
                          </span>
                          <span className="group-hover:hidden">
                            <PencilIcon className="w-4 h-4" />
                          </span>
                        </div>
                        <div
                          className={`flex ${timeRowWidth} ${timeRowHeight} text-text_color_300 font-[700] justify-center items-center`}
                        >
                          {time}
                        </div>
                        <div
                          className={`flex ${timeRowWidth} h-[1.25rem] border-y-[1px] border-dotted border-primary_content_bg_400 hover:text-primary_500 text-primary_content_bg_100 hover:cursor-pointer font-[700] justify-center items-center`}
                          onClick={() => {
                            console.log("id", timeIdList[tIdx]);
                            insertSingleTime(timeIdList[tIdx]);
                          }}
                        >
                          <Plus />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className="flex min-w-[4.5rem] h-full text-primary_500 font-bold border-r-[1px] border-primary_content_bg_400 writing-mode-vertical tracking-widest justify-center items-center gap-2 cursor-pointer"
                    onClick={() => onCreateTimeModalOpen()}
                  >
                    <Plus />
                    產生時間序列
                    <Modal
                      isOpen={isCreateTimeModalOpen}
                      onClose={onCreateTimeModalClose}
                    >
                      <ModalOverlay />
                      <ModalContent backgroundColor="#F7F7F7">
                        <ModalHeader>
                          <div className="flex gap-2">
                            <p>時間</p>
                          </div>
                        </ModalHeader>
                        <ModalCloseButton />
                        <ModalBody>
                          <div className="flex flex-col w-full text-text_color_300 gap-4">
                            <span>
                              以具體的時間作為比賽的順序，例如：08:15、08:30
                              等。你可以定義當日賽事開始與結束的時間，並設定每場比賽中間的間隔時間，系統會自動建立出時間序列。
                            </span>
                            <div className="flex flex-col gap-2">
                              <span>起始時間</span>
                              <Input
                                placeholder="09:00"
                                onBlur={(e) => setStartTime(e.target.value)}
                              />
                              <span className="text-xs text-text_color_100">
                                採用24h制
                              </span>
                            </div>
                            <div className="flex flex-col gap-2">
                              <span className="required">間隔時間</span>
                              <Input
                                placeholder="30"
                                onBlur={(e) => setIntervalTime(e.target.value)}
                              />
                              <span className="text-xs text-text_color_100">
                                採用分鐘單位
                              </span>
                            </div>
                            <div className="flex flex-col gap-2">
                              <span>結束時間</span>
                              <Input
                                placeholder="18:00"
                                onBlur={(e) => setEndTime(e.target.value)}
                              />
                              <span className="text-xs text-text_color_100">
                                採用24h制
                              </span>
                            </div>
                          </div>
                        </ModalBody>
                        <ModalFooter className="gap-4">
                          <Button
                            backgroundColor="white"
                            className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
                            onClick={() => {
                              onCreateTimeModalClose();
                            }}
                          >
                            <XMarkIcon className="w-6 h-6" />
                            <p>取消</p>
                          </Button>
                          <Button
                            backgroundColor="#23B4CB"
                            className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                            onClick={() => {
                              createTime();
                            }}
                          >
                            <CheckIcon className="w-6 h-6" />
                            <p>儲存</p>
                          </Button>
                        </ModalFooter>
                      </ModalContent>
                    </Modal>
                  </div>
                )}
                {/* 1 場地:sticky 住的場地與比賽 */}
                <div className="flex flex-col w-full h-max bg-primary_content_bg_100 z-0">
                  {/* 1 場地:場地 */}
                  {dbPlacesList?.length > 0 ? (
                    <div className="sticky top-0 left-0 flex w-max h-max bg-primary_content_bg_100 border-b-[1px] border-primary_content_bg_400 z-20">
                      {/* 場地 rows */}
                      {/* 刪除場地 MODAL */}
                      <Modal
                        isOpen={isDeletePlaceModalOpen}
                        onClose={onDeletePlaceModalClose}
                      >
                        <ModalOverlay />
                        <ModalContent backgroundColor="#F7F7F7">
                          <ModalHeader>
                            <div className="flex gap-2">
                              <p>刪除場地序列</p>
                            </div>
                          </ModalHeader>
                          <ModalCloseButton />
                          <ModalBody>
                            <div className="flex flex-col w-full text-text_color_300 gap-4">
                              <span>您即將刪除場地序列</span>
                            </div>
                          </ModalBody>
                          <ModalFooter className="gap-4">
                            <Button
                              backgroundColor="#F56060"
                              className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-warn_color_300 gap-2 hover:bg-warn_color_300 hover:border-warn_color_500 hover:text-warn_color_500"
                              onClick={() => {
                                deletePlaceByPlaceId();
                              }}
                            >
                              <CheckIcon className="w-6 h-6" />
                              <p>刪除</p>
                            </Button>
                          </ModalFooter>
                        </ModalContent>
                      </Modal>
                      {/* 編輯場地 MODAL */}
                      <Modal
                        isOpen={isEditPlaceModalOpen}
                        onClose={onEditPlaceModalClose}
                      >
                        <ModalOverlay />
                        <ModalContent backgroundColor="#F7F7F7">
                          <ModalHeader>
                            <div className="flex gap-2">
                              <p>編輯場地</p>
                            </div>
                          </ModalHeader>
                          <ModalCloseButton />
                          <ModalBody>
                            <div className="flex flex-col w-full text-text_color_300 gap-4">
                              <span>您正在修正場地</span>
                              <div className="flex flex-col gap-2">
                                <Input
                                  placeholder="場地1"
                                  defaultValue={editPlaceName}
                                  onBlur={(e) =>
                                    setEditPlaceName(e.target.value)
                                  }
                                />
                              </div>
                            </div>
                          </ModalBody>
                          <ModalFooter className="gap-4">
                            <Button
                              backgroundColor="#23B4CB"
                              className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                              onClick={() => {
                                // createTime();
                                editPlaceByPlaceId();
                              }}
                            >
                              <CheckIcon className="w-6 h-6" />
                              <p>儲存</p>
                            </Button>
                          </ModalFooter>
                        </ModalContent>
                      </Modal>
                      {dbPlacesList &&
                        dbPlacesList.map((place, pIdx) => (
                          <div
                            key={pIdx}
                            className={`relative flex bg-primary_content_bg_100 text-primary_500`}
                          >
                            <div
                              className="absolute top-0 left-0 flex text-warn_color_500 cursor-pointer group p-1"
                              onClick={() => {
                                console.log("place", place);
                                setDeletePlaceId(place.place_id);
                                onDeletePlaceModalOpen();
                              }}
                            >
                              <span className="w-max hidden group-hover:block">
                                刪除
                              </span>
                              <span className="group-hover:hidden">
                                <XMarkIcon className="w-4 h-4" />
                              </span>
                            </div>

                            <div
                              className="absolute top-[2.5rem] right-[1.5rem] flex cursor-pointer group p-1"
                              onClick={() => {
                                setEditPlaceId(place.place_id);
                                setEditPlaceName(place.name);
                                onEditPlaceModalOpen();
                              }}
                            >
                              <span className="w-max hidden group-hover:block text-primary_500">
                                編輯
                              </span>
                              <span className="group-hover:hidden">
                                <PencilIcon className="w-4 h-4" />
                              </span>
                            </div>
                            <div
                              className={`flex ${place && courtColumnWidth} ${
                                !place && "hidden"
                              } ${courtColumnHeight} text-text_color_300 font-[700] tracking-widest justify-center items-center`}
                            >
                              {place.name}
                            </div>
                            <div
                              className={`flex w-[1.25rem] ${courtColumnHeight}  border-x-[1px] border-dotted border-primary_content_bg_400 hover:text-primary_500 text-primary_content_bg_100 hover:cursor-pointer font-[700] justify-center items-center`}
                              // onClick={() => insertSinglePlace(place.place_id)}
                            >
                              {/* <Plus /> */}
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div
                      className="flex w-full min-h-[4.5rem] text-primary_500 font-bold border-b-[1px] border-primary_content_bg_400 tracking-widest justify-center items-center gap-2 cursor-pointer"
                      onClick={() => {
                        onCreatePlaceModalOpen();
                      }}
                    >
                      <Plus />
                      產生場地序列
                      <Modal
                        isOpen={isCreatePlaceModalOpen}
                        onClose={onCreatePlaceModalClose}
                      >
                        <ModalOverlay />
                        <ModalContent backgroundColor="#F7F7F7">
                          <ModalHeader>
                            <div className="flex gap-2">
                              <p>場地</p>
                            </div>
                          </ModalHeader>
                          <ModalCloseButton />
                          <ModalBody>
                            <div className="flex flex-col w-full text-text_color_300 gap-4">
                              <span>整場賽事所有場地數量</span>
                              <div className="flex flex-col gap-2">
                                <span>場地數量</span>
                                <Input
                                  placeholder="6"
                                  onChange={(e) =>
                                    setPlaceCounts(e.target.value)
                                  }
                                />
                              </div>
                            </div>
                          </ModalBody>
                          <ModalFooter className="gap-4">
                            <Button
                              backgroundColor="white"
                              className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
                              onClick={() => {
                                onCreatePlaceModalClose();
                              }}
                            >
                              <XMarkIcon className="w-6 h-6" />
                              <p>取消</p>
                            </Button>
                            <Button
                              backgroundColor="#23B4CB"
                              className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                              onClick={() => {
                                // console.log("up", updateTeamsList);
                                createPlace();
                              }}
                            >
                              <CheckIcon className="w-6 h-6" />
                              <p>排點</p>
                            </Button>
                          </ModalFooter>
                        </ModalContent>
                      </Modal>
                    </div>
                  )}
                  {/* 1 場地:比賽 */}
                  {/* 沒有資料 */}
                  {!dbPlacesList || !dbTimeList ? (
                    <div className="flex w-full justify-center items-center mt-[50%]">
                      <NoDatasSymbol />
                    </div>
                  ) : (
                    [...gameList2].map((time, idx) => (
                      <div key={idx} className={`flex w-max text-primary_500`}>
                        {time.map((t, tIdx) => (
                          <div key={tIdx} className={`flex flex-col`}>
                            <div className="flex w-max h-max">
                              <div
                                className={` flex flex-col ${courtColumnWidth} ${timeRowHeight} bg-primary_content_bg_100 text-primary_900 font-[700] justify-between items-between`}
                              >
                                {t.game_ids.length > 0 ? (
                                  (() => {
                                    // 產生唯一的 key
                                    const key = `${idx}-${tIdx}`;
                                    // 取得目前要顯示的比賽索引，若無則為 0
                                    const displayIndex =
                                      multiGameDisplayIndex[key] || 0;
                                    // 根據索引取得要顯示的比賽資料
                                    const gameToShow = t.game_ids[displayIndex];

                                    return (
                                      <>
                                        {/* 標題: 賽程名稱 + 比賽組合 */}
                                        <div className="flex w-full h-[2.5rem] bg-primary_200 text-primary_900 px-2 py-1 justify-between items-center">
                                          <span
                                            className="truncate"
                                            title={
                                              gameToShow &&
                                              gameToShow.schedule_id.name +
                                                gameToShow.gamesGroup_id.order
                                            }
                                          >
                                            {gameToShow &&
                                              gameToShow.schedule_id.name +
                                                gameToShow.gamesGroup_id.order}
                                          </span>
                                          {t.game_ids.length > 1 && (
                                            <Tooltip
                                              label="點擊切換比賽"
                                              placement="top"
                                            >
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleMultiGameToggle(
                                                    key,
                                                    t.game_ids.length
                                                  );
                                                }}
                                              >
                                                <RectangleStackIcon className="w-4 h-4" />
                                              </button>
                                            </Tooltip>
                                          )}
                                        </div>
                                        <div className="group relative flex flex-col px-2 py-1 ">
                                          {/* 隊伍名稱 */}
                                          <div
                                            className="w-full h-[1.75rem] border-b-[1px] border-dotted truncate"
                                            title={
                                              gameToShow &&
                                              gameToShow.team_A_id.name
                                            }
                                          >
                                            {gameToShow &&
                                              gameToShow.team_A_id.name}
                                          </div>
                                          <div
                                            className="w-full h-[1.75rem] truncate"
                                            title={
                                              gameToShow &&
                                              gameToShow.team_B_id.name
                                            }
                                          >
                                            {gameToShow &&
                                              gameToShow.team_B_id.name}
                                          </div>
                                          {/* 比賽編號 */}
                                          <span className="absolute min-w-5 min-h-5 text-center text-sm font-normal bottom-0 right-0 bg-primary_900 text-white ">
                                            {gameToShow.game_number}
                                          </span>
                                          {/* 懸浮時顯示提示 */}
                                          {hoverHintBlock({
                                            onClick: () =>
                                              autoArrangeHandler(idx, tIdx),
                                          })}
                                        </div>
                                      </>
                                    );
                                  })()
                                ) : (
                                  <>
                                    {/* 懸浮時顯示提示 */}
                                    <div className="group relative w-full h-full">
                                      {hoverHintBlock({
                                        onClick: () =>
                                          autoArrangeHandler(idx, tIdx),
                                      })}
                                    </div>
                                  </>
                                )}
                              </div>
                              <div
                                className={`flex ${timeRowHeight} w-[1.25rem] border-x-[1px] border-dotted border-primary_content_bg_400`}
                              />
                            </div>
                            <div
                              className={`flex ${courtColumnWidth} h-[1.25rem] border-y-[1px] border-dotted border-primary_content_bg_400`}
                            ></div>
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>
                {/* </div> */}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default page;
