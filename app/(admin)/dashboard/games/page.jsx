"use client";
// ----------- React 原生 -----------
import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image.js";
// ----------- React 原生 -----------

// ----------- 第三方 -----------
import { getCookies } from "cookies-next";
import webSocket from "socket.io-client";
import { useRecoilState, useRecoilValue } from "recoil";
// ----------- 第三方 -----------

// ----------- 自製 -----------
import { defaultSocket } from "@/atoms/socket.js";
import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";
import PlayerSelect from "@/components/mui/PlayerSelect.jsx";
import GameIdDrawer from "@/components/dashboard/test_grid/gameIdDrawer.jsx";

import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";
import RankTable from "@/components/mui/RankTable.jsx";
import LoadingSymbol from "@/components/dashboard/thereIsNoDatas/loadingSymbol.jsx";

import RoundsGameCard from "@/components/dashboard/test_games/RoundsGameCard";
import TruncateText from "@/components/dashboard/text/TruncateText.jsx";

import DDDrawer from "@/components/mui/DragAndDropList/DDDrawer";

import UploadPage from "@/components/test/UploadGamesSche.jsx";

// ----------- 自製 -----------

// ----------- ICON -----------
import {
  XMarkIcon,
  XCircleIcon,
  CheckIcon,
  CursorArrowRippleIcon,
} from "@heroicons/react/24/outline";
// ----------- ICON -----------

// ----------- CHAKRA、MUI -----------
import {
  Button,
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
  Checkbox,
} from "@chakra-ui/react";
import Lottery from "@/components/dashboard/test_games/Lottery";
import { eventEnabled, eventGame, eventPoint } from "@/atoms/eventFee";
// ----------- CHAKRA、MUI -----------

// 比賽管理頁面
function page() {
  // 循環賽 -> 設定隊伍 Modal
  const {
    isOpen: isUpdateTeamModalOpen,
    onOpen: onUpdateTeamModalOpen,
    onClose: onUpdateTeamModalClose,
  } = useDisclosure();

  // 淘汰賽 -> 設定隊伍 Modal
  const {
    isOpen: isUpdateKnockoutTeamModalOpen,
    onOpen: onUpdateKnockoutTeamModalOpen,
    onClose: onUpdateKnockoutTeamModalClose,
  } = useDisclosure();

  // 循環賽 -> 修正名次 Modal
  const {
    isOpen: isUpdateCycleOrderModalOpen,
    onOpen: onUpdateCycleOrderModalOpen,
    onClose: onUpdateCycleOrderModalClose,
  } = useDisclosure();

  // 複合第一輪 -> 選手抽籤 Modal
  const {
    isOpen: isLotteryOrderModalOpen,
    onOpen: onLotteryOrderModalOpen,
    onClose: onLotteryOrderModalClose,
  } = useDisclosure();

  // Game -> 側邊欄 Drawer
  const {
    isOpen: isFullGameInFoDrawerOpen,
    onOpen: onFullGameInFoDrawerOpen,
    onClose: onFullGameInFoDrawerClose,
  } = useDisclosure();

  // 清除循環賽隊伍 Modal
  const {
    isOpen: isClearGamesTeamModalOpen,
    onOpen: onClearGamesTeamModalOpen,
    onClose: onClearGamesTeamModalClose,
  } = useDisclosure();

  const handleGameDrawerFromRound = (gameId) => {
    setGameId4Drawer(gameId);
    onFullGameInFoDrawerOpen();
  };

  const handleUpdateTeamsAndGameFromRound = (game) => {
    setUpdateTeamsList([game.team_A_id, game.team_B_id]);
    setUpdateGameInfo([
      game._id.toString(),
      game.gamesGroup_id.name,
      game.gamesGroup_id.order,
      game.team_A_id,
      game.team_B_id,
      game.team_A_previous_index,
      game.team_B_previous_index,
    ]);
  };

  // Chakra -> 提供錯誤訊息的 Toast
  const toast = useToast();

  // 寬度相關
  const [gameBoxWidth, setGamBoxWidth] = useState(0); // game盒子的內容寬度(gamebox扣掉padding)
  const [roundBoxWidth, setRoundBoxWidth] = useState(0); // round盒子的內容寬度
  const [roundBoxPaddingX, setRoundBoxPaddingX] = useState(0); // round盒子的左右邊距

  // cookie -> 中的 event_id
  const [eventId, setEventId] = useState("");
  // 透過 event_id 找到的 schdules(賽程)
  const [scheduleList, setScheduleList] = useState([]);
  // 透過 event_id 找到的 typesGroup(賽制組合) tags
  const [typesTags, setTypesTags] = useState([]);
  // 檢查賽事是否開通
  const [isEventEnabled, setIsEventEnabled] = useRecoilState(eventEnabled);

  // 當前選擇的 schedule_id
  const [nowScheduleId, setNowScheduleId] = useState("");
  // 當前選擇的 schedule_id name 顯示在 auto input defaultValue
  const [nowScheduleName, setNowScheduleName] = useState("");
  // 當前選擇的 tag_id
  const [nowTagId, setNowTagId] = useState("");

  // 存取當前尚未群組化的 games
  const [dbGames, setDbGames] = useState([]);
  // DB games 分頁 find_index
  const [dbGamesPageIndex, setDbGamesPageIndex] = useState(0);

  // 存取當前群組化的 games
  const [groupedGames, setGroupedGames] = useState([]);

  // 存取當前 schedule 的 teams
  const [teamsList, setTeamsList] = useState([]);

  // 我是階段任務分隔線 1

  // 循環賽規則變更，修正名次
  const [originCycleOrder, setOriginCycleOrder] = useState([]);
  const [willUpdateCycleOrder, setWillUpdateCycleOrder] = useState([]);

  // 不需要倍抽籤的 teams 包含種子隊伍與已經排進去的隊伍
  const [doNotNeedlotteryTeamsList, setDoNotNeedLotteryTeamsList] = useState(
    []
  );
  // 抽籤的比賽是循環賽或淘汰賽
  const [lotteryIsCycle, setLotteryIsCycle] = useState(0);
  // 按下本輪抽籤時設定當輪次基本隊伍數
  const [lotteryBasicNumber, setLotteryBasicNumber] = useState(0);
  // 將要拿來抽籤的 schedule 的 teams
  const [lotteryTeamsList, setLotteryTeamsList] = useState([]);
  // 抽籤完的 schedule 的 teams
  const [lotteriedTeamsList, setLotteriedTeamsList] = useState([]);
  // 當前抽籤輪次
  const [lotteryRound, setLotteryRound] = useState("");
  // 當前抽籤gamesGroup_id
  const [lotteryGamesGroupId, setLotteryGamesGroupId] = useState("");
  // 當前抽籤已儲存
  const [lotteryTeamsListSaved, setLotteryTeamsListSaved] = useState(false);
  // 存取當前 輸入所需搜尋的 teams
  const [inputTeam, setInputTeam] = useState(null);
  // 存取當前 輸入所需搜尋的 teams
  const [inputTeamIdx, setInputTeamIdx] = useState(0);
  // 存取當前需要的 teams 數量
  const [teamsCount, setTeamsCount] = useState([]);
  // 存取當前要更新隊伍的 gamesGroup_id
  const [updateGamesGroup, setUpdateGamesGroup] = useState([]);
  // 存取當前要更新隊伍的 List
  const [updateTeamsList, setUpdateTeamsList] = useState([]);

  // 打開 編輯循環賽 Modal 時的 defaltVaue
  const [editCycleGroupDefaultValue, setEditCycleGroupDefaultValue] = useState(
    {}
  );

  // 存取淘汰賽需要更新隊伍的比賽(game) id 和 gamesGroup Name Order
  const [updateGameInfo, setUpdateGameInfo] = useState([]);
  // 存取淘汰賽需要更新隊伍的比賽(game) 雙方隊伍
  const [updateGameTeams, setUpdateGameTeams] = useState([]);

  // 點選名次後才顯示 名次
  const [isShowOrder, setIsShowOrder] = useState(false);
  // 名次的資料 名次
  const [groupOrder, setGroupOrder] = useState([]);

  // 紀錄將要打開 GameIdDrawer 的 gameId
  const [gameId4Drawer, setGameId4Drawer] = useState("");

  // 資料異動畫面需要更新
  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // 要清除的 gamesGroup_id
  const [clearGamesGroupId, setClearGamesGroupId] = useState("");

  // 淘汰賽 輪空 checkbox state
  const [isTeam1Bye, setIsTeam1Bye] = useState(false);
  // 淘汰賽 輪空 checkbox state
  const [isTeam2Bye, setIsTeam2Bye] = useState(false);

  const [points, setPoints] = useRecoilState(eventPoint);
  const [gameNumber, setGameNumber] = useRecoilState(eventGame);

  // 編輯名次
  const [open, setOpen] = useState(false);
  const [rankData, setRankData] = useState(false);

  // Helper function 用來建立Bye或清空
  const createDefaultTeamValue = (index, type = "") => ({
    index,
    team_id: "",
    previous_index: type,
  });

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
    if (ws && dbGamesPageIndex == -1) {
      //連線成功在 console 中打印訊息
      console.log("success connect!");
      //設定監聽
      initWebSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws, dbGamesPageIndex, dbGames]);

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("gameUpdated", (data) => {
      const _wsMatchData = data.datas;
      // console.log("data", data);
      // console.log("ws", _wsMatchData);
      console.log(`比賽排成更新請重新整理`);
      // console.log("dbGames", dbGames);

      const a = dbGames.map((game) => {
        if (game._id == _wsMatchData._id) {
          return _wsMatchData;
        }
        return game;
      });
      setDbGames([...a]);
      console.log("dbGames", a);
    });

    return () => {
      ws.off("gameUpdated");
    };
  };

  // socket end

  useEffect(() => {
    updateTeamsList.sort((a, b) => {
      if (a.index < b.index) return -1;
      if (a.index > b.index) return 1;

      return 0;
    });
    // console.log("updateTeamsList", updateTeamsList);
  }, [updateTeamsList]);

  // 取消瀏覽器右鍵預設功能
  useEffect(() => {
    document.oncontextmenu = () => false;
  }, []);

  // 取得 cookies 中的 event_id
  useEffect(() => {
    const { event_id } = getCookies();
    // console.log("event_id", event_id);
    setEventId(event_id);
  }, []);

  // 取得賽事開通狀態
  useEffect(() => {
    async function getEventEnable() {
      try {
        const dbEvent = await getNodeApi(`/api/events/${eventId}`);
        const event = dbEvent.data.data;
        setIsEventEnabled(event.is_enable);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (eventId) getEventEnable();
  }, [eventId]);

  // 透過 event_id 找到所有 schedule
  useEffect(() => {
    async function findSchedules() {
      try {
        const dbSchedules = await getNodeApi(
          `/api/schedules/findall/${eventId}`
        );
        const schedules = dbSchedules.data.data;
        // console.log("schedules", schedules);
        setScheduleList([...schedules]);
        // 預設第一組 schedule 為目前選擇的 id
        setNowScheduleName(schedules[0].name);
        setNowScheduleId(schedules[0]._id.toString());
      } catch (err) {
        console.log("err", err);
      }
    }

    if (eventId) findSchedules();
  }, [eventId]);

  // 透過 schedule_id 透過 event_id 找到所有 typesGroup tags
  useEffect(() => {
    async function findTypesGroup() {
      try {
        const dbTypesGroups = await getNodeApi(
          `/api/typesGroup/bySchedule/${nowScheduleId}`
        );
        const tags = dbTypesGroups.data.data;
        // console.log("tags", tags);
        setTypesTags([...tags]);
        // 預設第一組 tag 為目前選擇的 id
        setNowTagId(tags[0]._id.toString());
        console.log("nowTagId", tags[0]._id.toString());
        setDbGamesPageIndex(0);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (nowScheduleId) findTypesGroup();
  }, [nowScheduleId]);

  // 透過 typesGroup_id 找到並儲存 games
  useEffect(() => {
    async function getDbGames() {
      try {
        if (dbGamesPageIndex != -1) {
          const dbGames = await postNodeApi(`/api/games/byTypesGroup`, {
            typesGroup_id: nowTagId,
            find_index: dbGamesPageIndex,
          });

          setDbGames((prevGames) => [...prevGames, ...dbGames.data.data]);

          setDbGamesPageIndex(dbGames.data.next_index);
        }
      } catch (err) {
        console.log("err", err);
      }
    }
    if (nowTagId) getDbGames();

    // console.log("get games", dbGamesPageIndex, nowTagId);
  }, [nowTagId, dbGamesPageIndex, isNeedUpdate]);

  // 當 dbGames 改變時，資料重新整理，並 grouping games
  useEffect(() => {
    // basic games 對應的 players map
    // 循環賽的對應表，包含 0 的起始位（不是選手）[0,p1,p2,p3...]
    const playersMap = {
      3: [0, 1, 2, 3],
      6: [0, 1, 2, 3, 4],
      10: [0, 1, 2, 3, 4, 5],
      15: [0, 1, 2, 3, 4, 5, 6],
      28: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      45: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    };

    const processSection = (sectionArr) => ({
      name: sectionName,
      id: sectionId,
      datas: sectionArr,
      image_path: imagePath,
      isDouble,
      isCycle,
      playerCount,
      order,
    });

    let sectionArr = [];
    let sectionName = "";
    let sectionId = "";
    let imagePath = "";
    let isDouble;
    let isCycle;
    let playerCount;
    let order = "";

    console.log("dbG2", dbGames);

    const datas = dbGames.reduce((acc, curr, idx) => {
      const { gamesGroup_id } = curr;
      const _id = gamesGroup_id._id;
      const name = gamesGroup_id.name;
      const image_path = gamesGroup_id.group_type[0].image_path;
      const groupIsDouble = gamesGroup_id.group_type[0].isDouble;
      const groupIsCycle = gamesGroup_id.group_type[0].isCycle;
      const basic_games_count = gamesGroup_id.group_type[0].basic_games_count;
      const groupOrder = gamesGroup_id?.order;

      if (!sectionArr.length) {
        sectionArr.push(curr);
        sectionName = name;
        sectionId = _id;
        imagePath = image_path;
        isDouble = groupIsDouble;
        isCycle = groupIsCycle;
        playerCount = playersMap[basic_games_count] || [];
        order = groupOrder;
      } else if (sectionArr[sectionArr.length - 1].gamesGroup_id._id === _id) {
        sectionArr.push(curr);
      } else {
        acc.push(processSection(sectionArr));
        sectionArr = [];
        sectionName = name;
        sectionId = _id;
        imagePath = image_path;
        isDouble = groupIsDouble;
        isCycle = groupIsCycle;
        playerCount = playersMap[basic_games_count] || [];
        order = groupOrder;
        sectionArr.push(curr);
      }

      if (idx === dbGames.length - 1) {
        acc.push(processSection(sectionArr));
      }

      return acc;
    }, []);

    // datas.reverse();
    datas.sort((a, b) => {
      // 如果兩者相等，進一步比較長度
      if (a.order.length < b.order.length) {
        console.log("2", a.order, b.order, a.order < b.order);
        return -1;
      }
      if (a.order.length > b.order.length) {
        return 1;
      }
      if (a.order < b.order) {
        console.log("1", a.order, b.order, a.order.length < b.order.length);

        return -1;
      }
      if (a.order > b.order) {
        return 1;
      }
      return 0;
    });
    setGroupedGames([...datas]);
    console.log("datassssss", datas);
  }, [dbGames]);

  // 更新 循環賽 隊伍：透過傳入 schedule_id，找到所有的 teams
  useEffect(() => {
    async function httpFindAllScheduleTeam() {
      try {
        // const dbTypesGroups = await getNodeApi(
        //   `/api/teams/bySchedule/${nowScheduleId}`
        // );
        const dbTypesGroups = await getNodeApi(
          `/api/teams/withPlayerName/bySchedule/${nowScheduleId}`
        );
        const teams = dbTypesGroups.data.data;
        // console.log("teamsssss", teams);
        // 存放拿來抽籤的隊伍
        const teamsReduceByLottery = teams.reduce((acc, curr) => {
          // 直接從 curr 提取 name, id, round 屬性
          const _isDoNotNeedLotteryTeam = doNotNeedlotteryTeamsList.some(
            (team) => team.id === curr._id
          );
          if (!_isDoNotNeedLotteryTeam)
            acc.push({ name: curr.name, id: curr._id, round: "" });

          return acc;
        }, []);
        // console.log("LotteryLotteryLotteryLottery", teamsReduceByLottery);
        setLotteryTeamsList([...teamsReduceByLottery]);

        const teamsReduceByInput = teams.reduce((acc, curr) => {
          const teamNamefilter = curr.name.indexOf(!inputTeam ? "" : inputTeam);
          if (teamNamefilter != -1) acc.push(curr);

          return acc;
        }, []);
        if (teamsReduceByInput.length !== 0) {
          setTeamsList([...teamsReduceByInput]);
        } else {
          setTeamsList([...teams]);
        }

        // setTypesTags([...tags]);
        // 預設第一組 tag 為目前選擇的 id
        // setNowTagId(tags[0]._id.toString());
      } catch (err) {
        console.log("err", err);
      }
    }

    if (nowScheduleId) httpFindAllScheduleTeam();
  }, [nowScheduleId, inputTeam, doNotNeedlotteryTeamsList]);

  // 右鍵點擊淘汰賽卡片打開更新選手 Modal
  useEffect(() => {
    console.log("updateGameInfo", updateGameInfo);
    if (updateGameInfo.length != 0) {
      setIsTeam1Bye(updateGameInfo[5] === "Bye");
      setIsTeam2Bye(updateGameInfo[6] === "Bye");
      onUpdateKnockoutTeamModalOpen();
    }
  }, [updateGameInfo]);

  useEffect(() => {
    async function findAllGamesGroupRank() {
      const promises = groupedGames.map((group) => {
        return getNodeApi(`/api/ranks/byGamesGroup/${group.id}`);
      });
      // 板橋國小賽事限定
      const _doNotNeedTeam = [
        { id: "65670eed3641efec42e1a274" },
        { id: "65670eee3641efec42e1a7a6" },
        { id: "65670eed3641efec42e1a2fI" },
        { id: "65670eed3641efec42e1a1d6" },
        { id: "65670eef3641efec42e1a9d8" },
        { id: "65670eed3641efec42e1a2b6" },
        { id: "65670eeb3641efec42e19a62" },
      ];
      try {
        Promise.all(promises)
          .then((res) => {
            const orderArr = res.map((group) => {
              const data = group.data.data;
              // console.log("datassss2", data);
              data.forEach((game) => {
                const _teamId = game.team_id._id;
                const _teamName = game.team_id.name;
                const _teamRound = game.game_round;
                const isExistedTeam = _doNotNeedTeam.some(
                  (team) => team.id === _teamId
                );
                if (!isExistedTeam)
                  _doNotNeedTeam.push({
                    id: _teamId,
                    name: _teamName,
                    round: _teamRound,
                  });
              });
              return data.map((game) => {
                return {
                  _id: game._id.toString(),
                  game_round: game.game_round,
                  rank: game.rank,
                  team_id: { ...game.team_id },
                  credit: game.credit,
                  total_win_point: game.total_win_point,
                  total_lose_point: game.total_lose_point,
                  total_win_score: game.total_win_score,
                  total_lose_score: game.total_lose_score,
                };
              });
            });
            setDoNotNeedLotteryTeamsList([..._doNotNeedTeam]);
            // console.log("_doNotNeedTeam", _doNotNeedTeam);
            setGroupOrder([...orderArr]);
            console.log("orderArr", orderArr);
          })
          .catch((error) => {
            console.log("error", error);
          });
      } catch (err) {
        console.log("err", err);
      }
    }
    if (groupOrder.length >= 0) findAllGamesGroupRank();
  }, [groupedGames, isNeedUpdate]);

  // 開始抽籤
  const triggerLottery = () => {
    if (lotteryRef.current) {
      lotteryRef.current.spin();
    }
  };

  // 儲存抽籤
  const saveLottery = async () => {
    if (lotteryRef.current) {
      let selectedTeams = lotteryRef.current.selectedTeams;
      console.log("selectedTeams;;;", selectedTeams);
      console.log("lotteryGamesGroupId", lotteryGamesGroupId);

      try {
        if (lotteryIsCycle) {
          selectedTeams.map((selectedTeam, index) => {
            selectedTeam.team_id = selectedTeam._id;
            selectedTeam.index = index + 1;
            selectedTeam.previous_index = "";
          });

          const updateGames = await postNodeApi(
            `/api/games/byGamesGroup/${lotteryGamesGroupId}`,
            selectedTeams
          );
          const games = updateGames.data.data;
          // console.log("games", games);

          // 等於重置向 DB 要 Games 的條件state
          // setDbGamesPageIndex(0);
          // setDbGames([]);
          // setUpdateTeamsList([]);
          // setTeamsCount([]);
          // setUpdateGamesGroup([]);
          // setInputTeam(null);
          // setInputTeamIdx(0);
          // setLotterySpun(false);
          setLotteryTeamsListSaved(true);
        } else {
          const datas = groupedGames.find(
            (group) => group.id === lotteryGamesGroupId
          )?.datas;
          let i = 0;
          if (datas) {
            datas.map(async (data) => {
              if (i < selectedTeams.length - 1) {
                const updateGameInfo = [];
                console.log(data);
                updateGameInfo[0] = data._id;
                updateGameInfo[1] = data.gamesGroup_id.name;
                updateGameInfo[2] = data.gamesGroup_id.order;
                updateGameInfo[3] = selectedTeams[i];
                i++;
                updateGameInfo[4] = selectedTeams[i];
                i++;
                updateGameInfo[5] = "";
                updateGameInfo[6] = "";

                const _updateGamePlayerData = {
                  team_A_id: updateGameInfo[3] ? updateGameInfo[3]._id : "",
                  team_B_id: updateGameInfo[4] ? updateGameInfo[4]._id : "",
                  team_A_previous_index: updateGameInfo[5]
                    ? updateGameInfo[5]
                    : "",
                  team_B_previous_index: updateGameInfo[6]
                    ? updateGameInfo[6]
                    : "",
                };

                const updateGame = await patchNodeApi(
                  `/api/games/updateGamePlayer/${updateGameInfo[0]}`,
                  _updateGamePlayerData
                );
                console.log(_updateGamePlayerData);
              }
            });

            setLotteryTeamsListSaved(true);
          }
        }
      } catch (err) {
        console.log("err", err);
      }
    }
  };

  const handleLotteryModelClose = () => {
    setDbGamesPageIndex(0);
    setDbGames([]);
    setUpdateTeamsList([]);
    setTeamsCount([]);
    setUpdateGamesGroup([]);
    setInputTeam(null);
    setInputTeamIdx(0);
    onLotteryOrderModalClose();
  };

  function onLotteryStart(order) {
    // 暫存的抽籤數量
    const prevTeamList = [...lotteriedTeamsList];
    // 判斷每一輪目前暫存數量
    let count = prevTeamList.filter((item) => item.round === order).length;
    // 尋找已經填入的種子選手
    const eachRoundExistedTeam = doNotNeedlotteryTeamsList.filter(
      (team) => team.id !== "646348b61d20426d69215271" && team.round === order
    );
    const eachRoundExistedTeamCount = doNotNeedlotteryTeamsList.filter(
      (team) => team.id !== "646348b61d20426d69215271" && team.round === order
    ).length;
    console.log(
      "eachRoundExistedTeamCount",
      lotteryBasicNumber - eachRoundExistedTeamCount,
      eachRoundExistedTeam
    );

    // 假設我們將 "round 1" 賦值給選中的隊伍
    const lotteryResult = handleDrawCurrentRound(lotteryTeamsList, order);

    console.log(
      "lotteryResultlotteryResultlotteryResultlotteryResult",
      lotteryResult
    );

    if (count <= lotteryBasicNumber - eachRoundExistedTeamCount) {
      eachRoundExistedTeam.forEach((team) => {
        prevTeamList.push(team);
      });
    }

    if (count < lotteryBasicNumber - eachRoundExistedTeamCount) {
      lotteryResult.forEach((result) => {
        prevTeamList.push(result);
      });
    }
    console.log("prevTeamListprevTeamListprevTeamList", prevTeamList);
    setLotteriedTeamsList([...prevTeamList]);

    function handleDrawCurrentRound(teams, round) {
      // 首先過濾掉那些 已經存在於抽籤暫存的隊伍
      const teamsWithExistedTeam = teams.filter(
        (team) => !lotteriedTeamsList.some((exist) => exist.id == team.id)
      );
      // 隨機打亂陣列
      const shuffled = shuffleArray([...teamsWithExistedTeam]);
      console.log(
        "shuffled",
        shuffled,
        lotteryBasicNumber - eachRoundExistedTeamCount
      );

      // 取前三個元素（如果存在）
      const selectedTeams = shuffled.slice(
        0,
        lotteryBasicNumber - eachRoundExistedTeamCount
      );
      console.log("selectedTeams", selectedTeams);

      function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
      }

      // 為選中的隊伍設置 round 值
      return selectedTeams.map((team) => ({ ...team, round }));
    }
  }
  // teamsModal 抽籤後 儲存時的 func
  async function onHandleLotteryTeamsListSubmit() {
    console.log("lo;;;", lotteryGamesGroupId);
    console.log("lotteriedTeamsList", lotteriedTeamsList);

    const _willUpdateDatas = lotteriedTeamsList.reduce((acc, curr, index) => {
      if (curr.round == lotteryRound) {
        const _team = {
          index: acc.length + 1,
          name: curr.name,
          team_id: curr.id,
        };
        acc.push(_team);
      }
      return acc;
    }, []);
    console.log("_willUpdateDatas", _willUpdateDatas);

    try {
      const updateGames = await postNodeApi(
        `/api/games/byGamesGroup/${lotteryGamesGroupId}`,
        _willUpdateDatas
      );
      const games = updateGames.data.data;
      console.log("games", games);
      setLotteriedTeamsList([]);
      setIsNeedUpdate(!isNeedUpdate);
      onLotteryOrderModalClose();
    } catch (err) {
      console.log("err", err);
    }
  }

  // 透過 typeGroup_id POST new games api 產生比賽s
  async function onHandleNewGame() {
    if (isEventEnabled) {
      toast({
        title: "無法產生新比賽",
        description: "賽事已在進行中，不得建立比賽",
        position: "top-right",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      const games = await postNodeApi("/api/games", {
        typesGroup_id: nowTagId,
        schedule_id: nowScheduleId,
      });
      const datas = games.data.data;
      // console.log("games", datas);
      // console.log("nowTagId", nowTagId);
      setDbGamesPageIndex(0);
      setIsNeedUpdate(!isNeedUpdate);

      const getDeposit = async () => {
        const res = await postNodeApi("/api/games/calcEventMaxFee", {
          event_id: eventId,
        });
        const data = res.data.data;
        setGameNumber(data.length);
        setPoints(data.estimatePrice);
      };

      getDeposit();
    } catch (err) {
      console.log("err", err);
    }
  }

  // teamsModal 變更隊伍時的 func

  // 循環賽處理編輯隊伍
  function onHandleCycleTeamsList(value, type) {
    console.log("upL", updateGameInfo);
    console.log("value", value);
    console.log("type", type);

    let list = updateTeamsList.length > 0 ? updateTeamsList : [];

    console.log("list", list);

    const teamIndex = list.findIndex((i) => i.index === value.index);
    console.log("teamIndex", teamIndex);

    if (teamIndex !== -1) {
      list[teamIndex].team_id = value.team_id;
      list[teamIndex].previous_index = value.previous_index;
      console.log("1", list);
    } else {
      console.log("2", list);
      list.push(value);
    }

    setUpdateTeamsList([...list]);
  }
  // 淘汰賽賽處理編輯隊伍
  function onHandleKOTeamsList(value, type) {
    console.log("upL", updateGameInfo);
    console.log("value", value);
    console.log("type", type);

    let list =
      updateTeamsList.length > 0
        ? updateTeamsList.map((team, tIdx) => {
            return { ...team, index: tIdx };
          })
        : [];

    console.log("updateTeamsList", updateTeamsList);

    const teamIndex = list.findIndex((i) => i.index === value.index);
    console.log("teamIndex", teamIndex);

    if (teamIndex !== -1) {
      list[teamIndex].team_id = value.team_id;
      list[teamIndex].name = value.name;
      list[teamIndex].previous_index = value.previous_index;
      console.log("1", list);
    } else {
      console.log("2", list);
      list.push(value);
    }

    setUpdateTeamsList([...list]);
  }

  // Helper function to get team_id based on conditions
  function getTeamId(teamInfo) {
    const lastFiveChars = teamInfo._id.slice(-5);
    return lastFiveChars !== "15271"
      ? teamInfo._id
      : updateTeamsList.length > 0
      ? updateTeamsList[0].team_id._id
      : teamInfo._id;
  }

  // Helper function to get previous_index based on conditions
  function getPreviousIndex(gameInfoIndex, teamList) {
    return gameInfoIndex || (teamList ? teamList.previous_index : "");
  }

  // teamsModal 循環賽 儲存時的 func
  async function onHandleTeamsListSubmit() {
    console.log("updateTeamsList;;;", updateTeamsList);
    console.log(updateGamesGroup[0]);
    try {
      const updateGames = await postNodeApi(
        `/api/games/byGamesGroup/${updateGamesGroup[0]}`,
        updateTeamsList
      );
      const games = updateGames.data.data;
      // console.log("games", games);

      // 等於重置向 DB 要 Games 的條件state
      setDbGamesPageIndex(0);
      setDbGames([]);
      setUpdateTeamsList([]);
      setTeamsCount([]);
      setUpdateGamesGroup([]);
      setInputTeam(null);
      setInputTeamIdx(0);
      onUpdateTeamModalClose();
      // setScheduleList([...schedules]);
      // 預設第一組 schedule 為目前選擇的 id
      // setNowScheduleId(schedules[0]._id.toString());
    } catch (err) {
      console.log("err", err);
    }
  }

  // teamsModal 淘汰賽 KD for KnockOut 儲存時的 func
  async function onHandleKOTeamsListSubmit() {
    let _updateGamePlayerData = {
      team_A_id: updateGameInfo[3] ? updateGameInfo[3]._id : "",
      team_B_id: updateGameInfo[4] ? updateGameInfo[4]._id : "",
      team_A_previous_index: updateGameInfo[5] ? updateGameInfo[5] : "",
      team_B_previous_index: updateGameInfo[6] ? updateGameInfo[6] : "",
    };
    console.log("updateTeamsList", updateTeamsList);

    if (updateTeamsList.length == 0) {
      _updateGamePlayerData = {
        team_A_id: "",
        team_B_id: "",
        team_A_previous_index: "",
        team_B_previous_index: "",
      };
    }

    await Promise.all(
      updateTeamsList.map(async (updateData) => {
        // console.log("updateData", updateData);
        switch (updateData.index) {
          case 0:
            _updateGamePlayerData.team_A_id = updateData.team_id;
            _updateGamePlayerData.team_A_previous_index =
              updateData.previous_index;
            break;
          case 1:
            _updateGamePlayerData.team_B_id = updateData.team_id;
            _updateGamePlayerData.team_B_previous_index =
              updateData.previous_index;
            break;

          default:
            break;
        }
      })
    );
    // console.log("updateGamePlayerData", updateGamePlayerData);
    try {
      // console.log("updateGameInfo", updateGameInfo);

      const updateGame = await patchNodeApi(
        `/api/games/updateGamePlayer/${updateGameInfo[0]}`,
        _updateGamePlayerData
      );
      console.log(_updateGamePlayerData);
      const updatedGame = updateGame.data.data;
      console.log("updatedGame", updatedGame);
      // 直接更新 dbGames state
      setDbGames((prevGames) =>
        prevGames.map((game) =>
          game._id === updatedGame._id ? updatedGame : game
        )
      );

      setUpdateTeamsList([]);
      setTeamsCount([]);
      setUpdateGamesGroup([]);
      setInputTeam(null);
      setInputTeamIdx(0);
      onUpdateKnockoutTeamModalClose();
    } catch (err) {
      console.log("err", err);
    }
  }

  // teamsModal 取消時的 func
  function onHandleTeamsListCancel() {
    setUpdateTeamsList([]);
    setTeamsCount([]);
    setUpdateGamesGroup([]);
    setInputTeam(null);
    setInputTeamIdx(0);
    onUpdateTeamModalClose();
  }

  // teamsModal KO 淘汰賽 取消時的 func
  function onHandleKOTeamsListCancel() {
    setUpdateTeamsList([]);
    setTeamsCount([]);
    setUpdateGameInfo([]);
    setInputTeam(null);
    setInputTeamIdx(0);
    setIsTeam1Bye(false);
    setIsTeam2Bye(false);
    onUpdateKnockoutTeamModalClose();
  }

  // 清除循環賽隊伍，確認時觸發事件
  async function onHandleClearGamesTeamSubmit() {
    console.log("gamesGroupId", clearGamesGroupId);
    try {
      const results = await patchNodeApi(
        `/api/games/clearTeamsByGamesGroupId/${clearGamesGroupId}`,
        null
      );

      if (results.status === 200) {
        toast({
          title: "更新成功",
          description: "已重設比賽隊伍",
          position: "top-right",
          status: "success",
          duration: 3000,
          isClosable: true,
        });

        // 清除更新 gamesGroup_id
        setClearGamesGroupId("");
        // 關閉 Modal
        onClearGamesTeamModalClose();
        // 重新整理
        setDbGamesPageIndex(0);
        setDbGames([]);
        setIsNeedUpdate(!isNeedUpdate);
      } else {
        console.log("err", err);
      }
      // 成功時隱藏 Modal

      // 等於重置向 DB 要 Games 的條件state
      // setDbGamesPageIndex(0);
      // setDbGames([]);
      // setUpdateTeamsList([]);
      // setTeamsCount([]);
      // setUpdateGamesGroup([]);
      // setInputTeam(null);
      // setInputTeamIdx(0);
      // onUpdateTeamModalClose();
      // setScheduleList([...schedules]);
      // 預設第一組 schedule 為目前選擇的 id
      // setNowScheduleId(schedules[0]._id.toString());
    } catch (err) {
      console.log("err", err);
    }
  }

  // 新增賽程：關閉 Modal，同時清除兩個 input state
  function handleUploadPlayerModal() {
    setDbGamesPageIndex(0);
    setDbGames([]);

    setUpdateTeamsList([]);
    setTeamsCount([]);
    setUpdateGamesGroup([]);
    setInputTeam(null);
    setInputTeamIdx(0);
    onUpdateKnockoutTeamModalClose();
  }

  // 變更 循環賽名次 function
  async function onHandleCycleOrderChange() {
    try {
      const updateAllRank = await patchNodeApi(
        `/api/ranks/updateAllRank`,
        willUpdateCycleOrder
      );
      const ranks = updateAllRank.data.data;
      // console.log("ranks", ranks);
      setIsNeedUpdate(!isNeedUpdate);
      setWillUpdateCycleOrder([]);
      onUpdateCycleOrderModalClose();
    } catch (err) {
      console.log("err", err);
    }
  }

  // function component 循環賽 每一列
  const Column = ({
    // 第幾行
    colIndex,
    // 有幾位選手 [0,1,2,3...]
    players,
    // games 資料
    datas,
    // gamesGroup name：單三角循環賽
    groupName,
    // gamesGroup id
    groupId,
    // gamesGroup order
    order,
    // 是否為雙循環
    isDouble,
  }) => {
    // Table 表頭 filter 找到隊伍名稱
    // 輸入第幾行
    // console.log("datas", datas);

    const TableHeadFilter = ({ col1 }) => {
      // 預設的隊伍名稱，沒有資料就顯示 選擇選手
      let name = "選擇隊伍";
      let id = "";

      // 若有 teamA or teamB
      const foundTeam = datas.find((data) => {
        if (data.team_A_temp_index == col1) {
          return data.team_A_id?._id !== "646348b61d20426d69215271";
        } else if (data.team_B_temp_index == col1) {
          return data.team_B_id?._id !== "646348b61d20426d69215271";
        }
      });
      const foundPrevious = datas.find((data) => {
        if (data.team_A_temp_index == col1) {
          return data.team_A_previous_index != "";
        } else if (data.team_B_temp_index == col1) {
          return data.team_B_previous_index != "";
        }
      });

      if (foundTeam) {
        name =
          (foundTeam.team_A_temp_index == col1
            ? foundTeam.team_A_id?.name
            : foundTeam.team_B_id?.name) || "選擇隊伍";
        id =
          (foundTeam.team_A_temp_index == col1
            ? foundTeam.team_A_id?._id.toString()
            : foundTeam.team_B_id?._id.toString()) || "選擇隊伍";
      } else if (foundPrevious) {
        name =
          (foundPrevious.team_A_temp_index == col1
            ? foundPrevious.team_A_previous_index
            : foundPrevious.team_B_previous_index) || "選擇隊伍";
      }

      return <div className="flex">{name}</div>;
    };

    // Table box filter 找到隊伍v.s.
    const TableBodyFilter = ({ col1, col2 }) => {
      let status = "準備中";
      let aScore = 0;
      let aName = "";
      let bScore = 0;
      let bName = "";
      let gameId = "";
      // console.log("datas", datas);
      const id = datas.find((data) => {
        if (data.team_A_temp_index == col1 && data.team_B_temp_index == col2) {
          // console.log("col1", col1, data);
          status =
            data.game_status == "preparing"
              ? "準備中"
              : data.game_status == "finished"
              ? "已結束"
              : "進行中";
          aScore = data.team_A_score;
          aName = data.team_A_id?.name;
          bScore = data.team_B_score;
          bName = data.team_B_id?.name;
          gameId = data._id.toString();
        }
      });
      return (
        <div
          className={`flex flex-col ${
            status == "準備中" || status == "已結束"
              ? "text-content_bg_200"
              : "text-text_color_500"
          } w-full font-[700] justify-center items-center cursor-pointer`}
          // 點擊展開 編輯比賽 Drawer
          onClick={() => {
            // console.log("id", gameId);
            setGameId4Drawer(gameId);
            onFullGameInFoDrawerOpen();
          }}
        >
          <p>{status}</p>
          <div className="flex w-full justify-between items-center gap-2">
            {/* <p className="w-1/4 text-xs">{aName}</p> */}
            <div className="text-xs">
              <TruncateText text={aName} maxWidth={`4rem`} />
            </div>
            <p>{aScore + `：` + bScore}</p>
            <div className="text-xs">
              <TruncateText text={bName} maxWidth={`4rem`} />
            </div>
          </div>
        </div>
      );
    };

    // 行，製造機
    function makingBox(j) {
      // 目前的 Column:列
      let nowCol = j;
      // 生成單 Column:列
      const gamesReduce = players.reduce((acc, curr, idx) => {
        acc.push([nowCol, idx]);
        return acc;
      }, []);
      return gamesReduce;
    }

    // 行，實例
    const columns = makingBox(colIndex);

    // 查詢 gamesGroup（循環賽）中所有比賽，並且 index 隊伍順序
    async function getGameTeamIndex() {
      try {
        const gameTeamIndex = await getNodeApi(
          `/api/games/byGamesGroup/cycleTeamIndex/${groupId}`
        );
        console.log("gameTeamIndex", gameTeamIndex.data.data);
        setEditCycleGroupDefaultValue({ ...gameTeamIndex.data.data });
      } catch (err) {
        console.log("err", err);
      }
    }

    return (
      <div key={colIndex} className="flex flex-col">
        {columns.map((col, cIdx) => (
          <div
            key={cIdx}
            className={`relative flex w-[12rem] h-[5rem] border-[2px] ${
              col[1] != 0 ? "border-t-0" : ""
            } ${
              col[0] == players.length - 1 ? "" : "border-r-0"
            } border-content_bg_200 justify-center items-center`}
          >
            {col[0] == col[1] ? (
              <>
                <div className="absolute left-[-0.55rem] top-[50%] w-[12.9rem] h-[2px] bg-content_bg_200 rotate-[21.89deg]" />
              </>
            ) : col[0] == 0 ? (
              <div className="flex w-[100%] h-[100%] font-[700] bg-content_bg_100 justify-center items-center">
                <TableHeadFilter col1={col[1]} />
              </div>
            ) : col[1] == 0 ? (
              <div className="flex w-[100%] h-[100%] bg-content_bg_100 justify-center items-center">
                <Button
                  backgroundColor="#F7F7F7"
                  onClick={() => {
                    console.log("id", groupId);
                    setTeamsCount([...players]);
                    setUpdateGamesGroup([groupId, groupName, order]);
                    onUpdateTeamModalOpen();
                    getGameTeamIndex();
                  }}
                >
                  <TableHeadFilter col1={col[0]} />
                </Button>
              </div>
            ) : isDouble ? (
              <div className="flex">
                <TableBodyFilter col1={col[0]} col2={col[1]} />
              </div>
            ) : col[0] < col[1] ? (
              <div className="flex">
                <TableBodyFilter col1={col[0]} col2={col[1]} />
              </div>
            ) : (
              <div className="flex w-[100%] h-[100%] bg-content_bg_100 justify-center items-center" />
            )}
          </div>
        ))}
      </div>
    );
  };

  // 計算容器的自適應寬度
  // 更新元素寬度的函數
  const updateWidth = () => {
    if (pageRef.current !== null) {
      const pageWidth = pageRef.current.clientWidth;
      if (pageWidth) {
        // 當螢幕大小超過 640時為大螢幕
        // gameBox上限大小為536
        let gameBoxWidth = 536; // 640 扣除側邊攔64 扣除padding各20
        setRoundBoxPaddingX(20);

        if (pageWidth + 64 < 640) {
          // 小螢幕依照螢幕最大寬度變動
          gameBoxWidth = pageWidth - 40; // 頁面寬度扣掉頁面兩邊的padding 20
          setRoundBoxPaddingX(10);
        }
        setGamBoxWidth(gameBoxWidth); //
        setRoundBoxWidth((2 / 3) * gameBoxWidth); // gameBox = 1.5個比賽卡片
      }
    }
  };

  // 手機自適應寬度計算
  useEffect(() => {
    // 組件加載後初始化寬度
    updateWidth();
    // 設置resize事件監聽器，螢幕大小變動時更新寬度
    window.addEventListener("resize", updateWidth);

    // 清理事件監聽器，防止內存泄漏
    return () => {
      window.removeEventListener("resize", updateWidth);
    };
  }, [groupedGames]);

  const pageRef = useRef(null); // 創建 ref 來引用 DOM 元素 (頁面大小的參照物)
  const lotteryRef = useRef();

  return (
    <>
      {dbGamesPageIndex != -1 ? (
        <LoadingSymbol />
      ) : (
        <div className="flex flex-col w-[100%] h-[100%] bg-primary_content_bg_100">
          <GameIdDrawer
            gameId={gameId4Drawer}
            isGameIdDrawerOpen={isFullGameInFoDrawerOpen}
            onGameIdDrawerOpen={onFullGameInFoDrawerOpen}
            onGameIdDrawerClose={onFullGameInFoDrawerClose}
            isEditEnable={isEventEnabled}
          />
          <div
            id="mainContainer"
            className={`flex flex-col w-[100%] h-[100%] justify-start items-center overflow-y-auto pb-8`}
          >
            {/*循環賽選手設定*/}
            <Modal
              isOpen={isUpdateTeamModalOpen}
              onClose={onUpdateTeamModalClose}
            >
              <ModalOverlay />
              <ModalContent backgroundColor="#F7F7F7">
                <ModalHeader>
                  <div className="flex gap-2">
                    <p>{updateGamesGroup[1] + "#" + updateGamesGroup[2]}</p>
                    <p>隊伍</p>
                  </div>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                  <div className="flex flex-col w-full text-text_color_300 gap-4">
                    {teamsCount.map((i, idx) =>
                      idx > 0 ? (
                        <div key={idx} className="relative flex flex-col gap-2">
                          <p>隊伍 {idx}</p>
                          {/* {console.log("ppppdoe", updateGamesGroup)} */}
                          <PlayerSelect
                            datas={[...teamsList]}
                            onChange={onHandleCycleTeamsList}
                            index={idx}
                            defaultValue={
                              editCycleGroupDefaultValue[idx]
                                ? editCycleGroupDefaultValue[idx].name
                                : ""
                            }
                          />
                        </div>
                      ) : null
                    )}
                  </div>
                </ModalBody>
                <ModalFooter className="gap-4">
                  <Button
                    backgroundColor="white"
                    className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
                    onClick={() => {
                      onHandleTeamsListCancel();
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
                      onHandleTeamsListSubmit();
                    }}
                  >
                    <CheckIcon className="w-6 h-6" />
                    <p>儲存</p>
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
            {/*淘汰賽選手設定*/}
            <Modal
              isOpen={isUpdateKnockoutTeamModalOpen}
              onClose={onHandleKOTeamsListCancel}
            >
              <ModalContent backgroundColor="#F7F7F7">
                <ModalHeader>
                  <div className="flex gap-2">
                    <p>{updateGameInfo[1] + "#" + updateGameInfo[2]}</p>
                    <p>選手</p>
                  </div>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                  <div className="flex flex-col w-[100%] text-text_color_300 gap-4">
                    <div className="flex">
                      <p className="flex">
                        若選手為循環賽或它組晉級，請輸入組別代號加名次例如：A-1
                        即為 A 組循環賽第一名
                      </p>
                    </div>
                    <div className="flex flex-col bg-content_bg_0 rounded-[5px] px-4 py-5 gap-2">
                      <div className="flex justify-between">
                        <span>隊伍 1</span>{" "}
                        <Checkbox
                          isChecked={isTeam1Bye}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setIsTeam1Bye(checked);
                            if (checked) {
                              onHandleKOTeamsList(
                                createDefaultTeamValue(0, "Bye"),
                                "KO"
                              );
                            } else {
                              // 取消勾選會清除 "輪空" 狀態，讓使用者重新選擇隊伍
                              // 原本有選擇隊伍就把它還原
                              if (updateGameInfo && updateGameInfo[3]) {
                                onHandleKOTeamsList(
                                  {
                                    index: 0,
                                    team_id: updateGameInfo[3]?._id,
                                    name: updateGameInfo[3]?.name,
                                    previous_index: "",
                                  },
                                  "KO"
                                );
                              } else {
                                // 沒有就清空
                                onHandleKOTeamsList(
                                  createDefaultTeamValue(0),
                                  "KO"
                                );
                              }
                            }
                          }}
                        >
                          輪空
                        </Checkbox>
                      </div>
                      {/* {console.log("updateGameInfo", updateGameInfo)} */}
                      <PlayerSelect
                        key={isTeam1Bye}
                        datas={[...teamsList]}
                        onChange={onHandleKOTeamsList}
                        type="KO"
                        index={0}
                        defaultValue={
                          isTeam1Bye
                            ? "Bye"
                            : updateGameInfo && updateGameInfo[3]
                            ? updateGameInfo[3].name
                            : ""
                        }
                      />
                    </div>
                    <div className="flex flex-col bg-content_bg_0 rounded-[5px] px-4 py-5 gap-2">
                      <div className="flex justify-between">
                        <p>隊伍 2</p>
                        <Checkbox
                          isChecked={isTeam2Bye}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setIsTeam2Bye(checked);
                            if (checked) {
                              onHandleKOTeamsList(
                                createDefaultTeamValue(1, "Bye"),
                                "KO"
                              );
                            } else {
                              // 取消勾選會清除 "輪空" 狀態，讓使用者重新選擇隊伍
                              // 原本有選擇隊伍就把它還原
                              if (updateGameInfo && updateGameInfo[4]) {
                                onHandleKOTeamsList(
                                  {
                                    index: 1,
                                    team_id: updateGameInfo[4]?._id,
                                    name: updateGameInfo[4]?.name,
                                    previous_index: "",
                                  },
                                  "KO"
                                );
                              } else {
                                // 沒有就清空
                                onHandleKOTeamsList(
                                  createDefaultTeamValue(1),
                                  "KO"
                                );
                              }
                            }
                          }}
                        >
                          輪空
                        </Checkbox>
                      </div>
                      <PlayerSelect
                        key={isTeam2Bye}
                        datas={[...teamsList]}
                        onChange={onHandleKOTeamsList}
                        type="KO"
                        index={1}
                        defaultValue={
                          isTeam2Bye
                            ? "Bye"
                            : updateGameInfo[4]
                            ? updateGameInfo[4].name
                            : ""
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
                      onHandleKOTeamsListCancel();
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
                      onHandleKOTeamsListSubmit();
                    }}
                  >
                    <CheckIcon className="w-6 h-6" />
                    <p>儲存</p>
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
            {/*循環賽更新選手名次*/}
            <Modal
              isOpen={isUpdateCycleOrderModalOpen}
              onClose={onUpdateCycleOrderModalClose}
            >
              <ModalOverlay />
              <ModalContent backgroundColor="#F7F7F7">
                <ModalHeader>
                  <div className="flex gap-2">
                    <p>
                      {originCycleOrder.length > 0
                        ? "#" + originCycleOrder[0].game_round + " "
                        : null}
                    </p>
                    <p>名次</p>
                  </div>
                  <div className="flex text-sm text-text_color_300 mt-2">
                    <p>排定循環賽名次，名次代號將影響晉級代入結果。</p>
                  </div>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                  <div className="flex flex-col w-full text-text_color_300 gap-4">
                    {/* <Order datas={originCycleOrder} /> */}
                    <RankTable datas={originCycleOrder} />
                  </div>
                </ModalBody>
                <ModalFooter className="gap-4">
                  <Button
                    backgroundColor="white"
                    className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
                    onClick={() => {
                      onHandleTeamsListCancel();
                    }}
                  >
                    <XMarkIcon className="w-6 h-6" />
                    <p>取消</p>
                  </Button>
                  <Button
                    backgroundColor="#23B4CB"
                    className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                    onClick={() => {
                      const isValidChange =
                        willUpdateCycleOrder.length == originCycleOrder.length;
                      // console.log("isValidChange", isValidChange);
                      if (isValidChange) {
                        onHandleCycleOrderChange();
                      } else {
                        toast({
                          title: "變更名次錯誤",
                          description: "請輸入完整排名",
                          status: "error",
                          duration: 3000,
                          isClosable: true,
                          position: "top-right",
                        });
                      }
                    }}
                  >
                    <CheckIcon className="w-6 h-6" />
                    <p>儲存</p>
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
            {/* 清除隊伍確認視窗 */}
            <Modal
              isOpen={isClearGamesTeamModalOpen}
              onClose={onClearGamesTeamModalClose}
            >
              <ModalOverlay />
              <ModalContent backgroundColor="#F7F7F7">
                <ModalHeader>
                  <div className="flex gap-2">
                    <p>重設隊伍</p>
                  </div>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                  <div className="flex flex-col w-full text-text_color_300 gap-4">
                    <span>
                      是否確定重設隊伍，當前比賽組合下的所有比賽隊伍都會被清空
                    </span>
                    <div className="flex flex-col gap-2">
                      {/* <Input
                        placeholder="場地1"
                        defaultValue={editPlaceName}
                        onBlur={(e) => setEditPlaceName(e.target.value)}
                      /> */}
                    </div>
                  </div>
                </ModalBody>
                <ModalFooter className="gap-4">
                  <Button
                    backgroundColor="white"
                    className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
                    onClick={() => {
                      setClearGamesGroupId("");
                      onClearGamesTeamModalClose();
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
                      onHandleClearGamesTeamSubmit();
                    }}
                  >
                    <CheckIcon className="w-6 h-6" />
                    <p>確認</p>
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
            {/*隊伍抽籤*/}
            <Modal
              isOpen={isLotteryOrderModalOpen}
              onClose={handleLotteryModelClose} //onLotteryOrderModalClose
            >
              <ModalOverlay />
              <ModalContent minWidth="fit-content" backgroundColor="#F7F7F7">
                <ModalHeader>
                  <div className="flex gap-2">
                    <p>隊伍抽籤：#{lotteryRound}</p>
                  </div>
                </ModalHeader>
                {lotteryTeamsListSaved && <ModalCloseButton />}
                <ModalBody>
                  <Lottery
                    ref={lotteryRef}
                    count={lotteryBasicNumber}
                    gamesGroup_id={lotteryGamesGroupId}
                    schedule_id={nowScheduleId}
                    dataSaved={lotteryTeamsListSaved}
                  />
                  {/* 
                  舊抽籤畫面
                  <div className="flex flex-col w-[100%] text-text_color_300 gap-4">
                    <p>本賽程隊伍（點選抽籤按鈕抽取本輪隊伍）</p>
                    <div className="flex flex-wrap gap-1">
                      {lotteryTeamsList.map((team, tIdx) => {
                        const teamsWithEmptyRound = !lotteriedTeamsList.some(
                          (exist) => exist.id == team.id
                        );
                        if (teamsWithEmptyRound)
                          return (
                            <div
                              key={tIdx}
                              className="w-max border-[1px] border-blue-100 p-1"
                            >
                              {team.name}
                            </div>
                          );
                      })}
                    </div>
                    <p>本輪隊伍</p>
                    <div className="flex flex-wrap gap-1">
                      {lotteriedTeamsList.map((team, tIdx) => {
                        if (team.round == lotteryRound)
                          return (
                            <div
                              key={tIdx}
                              className="w-max border-[1px] border-blue-100 p-1"
                            >
                              {team.name}
                            </div>
                          );
                      })}
                    </div>
                  </div> */}
                </ModalBody>
                <ModalFooter className="gap-4">
                  <Button
                    backgroundColor="white"
                    className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
                    disabled={lotteryTeamsListSaved}
                    onClick={
                      triggerLottery
                      // onLotteryStart(`${lotteryRound}`);
                    }
                  >
                    <CursorArrowRippleIcon className="w-6 h-6" />
                    <p>抽籤</p>
                  </Button>
                  <Button
                    backgroundColor="#23B4CB"
                    className="h-[2.5rem] bg-primary_500 text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                    onClick={() => {
                      lotteryTeamsListSaved
                        ? handleLotteryModelClose()
                        : saveLottery();
                      // onHandleLotteryTeamsListSubmit();
                    }}
                  >
                    {lotteryTeamsListSaved ? (
                      <>
                        <XCircleIcon className="w-6 h-6" />
                        <p>關閉視窗</p>
                      </>
                    ) : (
                      <>
                        <CheckIcon className="w-6 h-6" />
                        <p>儲存隊伍</p>
                      </>
                    )}
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
            <div
              id="option"
              className="flex w-full h-[4.5rem] px-4 py-[1.5rem] justify-start items-center gap-2"
            >
              {/* 賽程選擇 */}
              <div className="flex w-[25%] font-[700] justify-start items-center gap-2">
                <p className="min-w-[3.25rem]">{`賽程：`}</p>
                <AutoInputSelect
                  datas={[...scheduleList].map((schedule) => {
                    return {
                      _id: schedule._id,
                      name: schedule.name,
                      type: "schedule_id",
                    };
                  })}
                  placeholder="請選擇賽程"
                  isSelect
                  defaultValue={nowScheduleName}
                  onChange={(type, value) => {
                    console.log("valueeee", value);
                    if (value && value.team_id != nowScheduleId) {
                      setDbGames([]);
                      setNowScheduleId(value.team_id);
                      setNowScheduleName(value.name);
                      setIsShowOrder(false);
                      setGroupOrder([]);
                    }
                  }}
                />
              </div>
              {/* 賽制組合選擇 */}
              <div className="flex w-[75%] justify-start items-center gap-3">
                <p className="min-w-max font-[700]">{`賽制組合：`}</p>
                <div className="flex gap-3 overflow-auto scrollbar-hide">
                  {typesTags.map((i, idx) => (
                    <div
                      key={idx}
                      className={`flex min-w-[7rem] h-[2.2rem] rounded-[5px]  ${
                        nowTagId == i._id ? "bg-primary_500" : "bg-content_bg_0"
                      } ${
                        nowTagId == i._id
                          ? "text-content_bg_0"
                          : "text-primary_500"
                      } font-[700] text-[13px] justify-center items-center px-2 py-4 cursor-pointer`}
                      onClick={() => {
                        setNowTagId(i._id.toString());
                        setDbGamesPageIndex(0);
                        setDbGames([]);
                        setIsShowOrder(false);
                        setGroupOrder([]);
                      }}
                    >
                      <p>{i.name}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex w-[50%] justify-end">
                <UploadPage
                  typesGroupIndex={nowTagId}
                  onUpdateData={handleUploadPlayerModal}
                />
              </div>
            </div>
            {/* 比賽資料區域 */}
            {!dbGames.length ? (
              <div className="flex flex-col w-[100%] h-[100%] text-text_color_300 justify-center items-center gap-2">
                <Image
                  alt="no_datas"
                  src={`${process.env.NEXT_PUBLIC_BASE_PATH}/no_datas_icon.svg`}
                  width={88}
                  height={86}
                  priority
                />
                <p className="font-[700] text-text_color_100">沒有資料哦!</p>
                <div
                  className="flex min-w-[7rem] h-[2.2rem] rounded-[5px] bg-primary_500 text-content_bg_0 font-[700] text-[13px] justify-center items-center px-2 py-4 cursor-pointer"
                  onClick={() => {
                    // TODO：new games api
                    onHandleNewGame();
                  }}
                >
                  <p>產生比賽</p>
                </div>
              </div>
            ) : (
              <div
                ref={pageRef}
                className="flex flex-wrap items-start w-full h-full bg-white px-4 gap-4 overflow-auto"
              >
                {groupedGames.map((i, idx) => (
                  <>
                    {i.isCycle ? (
                      <div key={idx} className="w-full flex flex-col py-2">
                        <div className="flex">
                          <div className="flex w-[70%] justify-start items-center">
                            <Image
                              alt="icon"
                              src={`${process.env.NEXT_PUBLIC_BASE_PATH}${i.image_path}`}
                              width={24}
                              height={24}
                            />
                            <p className="font-[700] tracking-wider">
                              {i.name + "#" + i.order}
                            </p>
                            <div className="flex mx-5 w-[1px] h-[80%] bg-text_color_100"></div>
                            <Button
                              className="font-[700] gap-2"
                              onClick={() => {
                                setLotteryIsCycle(i.isCycle);
                                setLotteryBasicNumber(i.playerCount.length - 1);
                                setLotteryGamesGroupId(i.id);
                                onLotteryOrderModalOpen();
                                setLotteryRound(i.order);
                                setLotteryTeamsListSaved(false);
                              }}
                            >
                              抽籤
                            </Button>
                            <Button
                              variant="ghost"
                              onClick={() => {
                                setClearGamesGroupId(i.id);
                                onClearGamesTeamModalOpen();
                              }}
                            >
                              重設
                            </Button>
                          </div>
                          <div className="flex w-[30%] justify-end items-center gap-1">
                            <div className="flex w-[1px] h-[80%] bg-text_color_100"></div>
                            <Button
                              variant="ghost"
                              className="font-[700] gap-2"
                              onClick={() => {
                                setOpen(true);
                                setRankData(groupOrder[idx]);
                                console.log("排名", groupOrder[idx]);
                              }}
                            >
                              <p className="font-[700]">編輯名次</p>
                            </Button>
                          </div>
                        </div>
                        <div className="flex gap-8 pt-8">
                          <div
                            className={`flex w-[100%] bg-white overflow-auto scrollbar scrollbar-thumb-text_color_100 scrollbar-track-gray-100`}
                          >
                            {i.playerCount.map((j, jIdx) => {
                              return (
                                <Column
                                  key={jIdx}
                                  colIndex={j}
                                  players={i.playerCount}
                                  datas={i.datas}
                                  groupName={i.name}
                                  groupId={i.id}
                                  order={i.order}
                                  isDouble={i.isDouble}
                                />
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col py-2">
                        <div>
                          <Button
                            className="font-[700] gap-2"
                            onClick={() => {
                              setLotteryIsCycle(i.isCycle);
                              setLotteryBasicNumber(
                                i.datas[0].gamesGroup_id.group_type[0]
                                  .basic_games_count
                              );
                              setLotteryGamesGroupId(i.id);
                              onLotteryOrderModalOpen();
                              setLotteryRound(i.order);
                              setLotteryTeamsListSaved(false);
                            }}
                          >
                            抽籤
                          </Button>
                          <Button
                            variant="ghost"
                            onClick={() => {
                              setClearGamesGroupId(i.id);
                              onClearGamesTeamModalOpen();
                            }}
                          >
                            重設
                          </Button>
                        </div>
                        <RoundsGameCard
                          data={i}
                          gameBoxWidth={gameBoxWidth}
                          roundBoxWidth={roundBoxWidth}
                          roundBoxPaddingX={roundBoxPaddingX}
                          handleGameDetail={handleGameDrawerFromRound}
                          handleUpdateTeamsAndGame={
                            handleUpdateTeamsAndGameFromRound
                          }
                        />
                      </div>
                    )}
                  </>
                ))}
                <DDDrawer
                  open={open}
                  handleClose={() => setOpen(false)}
                  datas={rankData}
                  isNeedUpdate={() => setIsNeedUpdate(!isNeedUpdate)}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default page;
