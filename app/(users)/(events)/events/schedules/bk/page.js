"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image.js";
import { usePathname, useRouter } from "next/navigation.js";
import webSocket from "socket.io-client";

import { useRecoilState, useRecoilValue } from "recoil";
import { userSelecterState } from "@/atoms/userSelecter.js";
import { defaultSocket } from "@/atoms/socket.js";
import { getCookie } from "cookies-next";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/frontApi";

import {
  Grid,
  GridItem,
  Toast,
  Button,
  ButtonGroup,
  Box,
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
} from "@chakra-ui/react";
import { ListBulletIcon, Cog6ToothIcon } from "@heroicons/react/24/solid";
import { ClockIcon, MapIcon, XMarkIcon } from "@heroicons/react/24/outline";

import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";

function Schedules({ params }) {
  const router = useRouter();
  const pathname = usePathname();

  const userEventId = getCookie("userEventId");

  // 查詢選單列表
  // const searchItemList = ["查詢賽程", "依選手查詢", "依場地查詢"];
  const searchItemList = ["查詢賽程"];

  const [userSelecter, setuserSelecter] = useRecoilState(userSelecterState);

  const wsRef = useRef(0);
  const numberMap = {
    1: "一",
    2: "二",
    3: "三",
    4: "四",
    5: "五",
    6: "六",
    7: "七",
    8: "八",
    9: "九",
    10: "十",
  };

  // const eventId = params.eventId ? params.eventId : "";
  // 詳細比賽資訊
  const { isOpen, onOpen, onClose } = useDisclosure();

  // 查詢的賽事id
  const [eventId, setEventId] = useState("");
  const [eventName, setEventName] = useState("");

  // 賽事下的所有 賽程 schedules
  const [dbSchedules, setDbSchedules] = useState(null);
  // 目前選擇的 賽程
  const [nowScheduleId, setNowScheduleId] = useState("");
  // 目前選擇的 賽程名稱
  const [nowScheduleName, setNowScheduleName] = useState("");
  // 目前選擇的查詢選項 index
  const [nowSearchItemIndex, setNowSearchItemIndex] = useState(0);

  // 賽程下的所有 賽制組合 TypesGroup
  const [dbTypesGroups, setDbTypesGroups] = useState([]);
  // 目前選擇的 賽制組合
  const [nowTypesGroupId, setNowTypesGroupId] = useState("");
  const [nowTypesGroupIndex, setNowTypesGroupIndex] = useState(0);

  // 存取當前尚未群組化的 games
  const [dbGames, setDbGames] = useState([]);
  const [nextGamesIndex, setNextGamesIndex] = useState(0);
  // 存取當前群組化的 games
  const [groupedGames, setGroupedGames] = useState([]);

  // 點選名次後才顯示 名次
  const [isShowOrder, setIsShowOrder] = useState(false);
  // 個個名次的資料 名次
  const [groupOrder, setGroupOrder] = useState([]);

  const [scheduleOrder, setScheduleOrder] = useState([]);

  // 點選卡片Box 設定 game_id
  const [selectedGameId, setSelectedGameId] = useState("");
  // grouped by pointId 的 matches 資料
  const [groupedMatcheList, setGroupedMatcheList] = useState([]);
  const [updateNumber, setUpdateNumber] = useState(0);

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
    if (ws && nextGamesIndex == -1) {
      //連線成功在 console 中打印訊息
      console.log("success connect!");
      //設定監聽
      initWebSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws, dbGames, nextGamesIndex]);

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("gameUpdated", (data) => {
      const _wsMatchData = data.datas;
      // console.log("data", data);
      console.log("ws", _wsMatchData);
      console.log(`比賽排成更新請重新整理`);

      const gameId = _wsMatchData._id;
      const placeIndex = _wsMatchData.place_id.place_index;
      const timeIndex = _wsMatchData.time_id.time_index;

      // 處理更新
      let wsUpdateGames = dbGames.map((game) => {
        if (game._id == gameId) {
          return _wsMatchData;
        }
        return game;
      });

      setDbGames([...wsUpdateGames]);
    });

    return () => {
      ws.off("gameUpdated");
    };
  };

  // 從 URL 中取得 pathname ok
  useEffect(() => {
    setEventId(userEventId);
  }, [pathname]);

  // 取得賽事資訊
  useEffect(() => {
    async function findEvent() {
      try {
        const _dbEvent = await getNodeApi(`/api/events/${eventId}`);
        const _event = _dbEvent.data.data;
        // console.log("_schedules", _schedules);
        const eventName = _event.name;
        setEventName(eventName);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (eventId) findEvent();
  }, [eventId]);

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
        setNowScheduleName(scheduleList[0].name);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (eventId) findSchedules();
  }, [eventId]);

  // 透過 schedule_id 找到所有 typesGroup tags
  useEffect(() => {
    async function findTypesGroup() {
      try {
        const dbTypesGroups = await getNodeApi(
          `/api/typesGroup/bySchedule/withoutLogin/${nowScheduleId}`
        );
        const _typesGroups = dbTypesGroups.data.data;
        console.log("tags", _typesGroups);
        const typesGroupList = _typesGroups.map((typesGroup) => {
          return {
            _id: typesGroup._id,
            name: typesGroup.name,
            type: "typesGroup",
          };
        });

        setDbTypesGroups([...typesGroupList]);
        // 預設第一組 tag 為目前選擇的 id
        if (_typesGroups.length >= 1) {
          setNowTypesGroupId(_typesGroups[0]._id.toString());
          setNowTypesGroupIndex(0);
        } else {
          setNowTypesGroupId("-1");
        }
      } catch (err) {
        console.log("err", err);
      }
    }

    async function findScheduleData() {
      try {
        const dbschedule = await getNodeApi(
          `/api/schedules/findone/${nowScheduleId}`
        );
        const schedule = dbschedule.data.data;
        setScheduleOrder([...schedule.rank]);
        // console.log("schedule", schedule);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (nowScheduleId) {
      findTypesGroup();
      findScheduleData();
    }
  }, [nowScheduleId]);

  // 透過 typesGroup_id 找到並儲存 games
  useEffect(() => {
    async function getDbGames() {
      console.log("typesGroup_id 找到並儲存 games");
      try {
        const games = await postNodeApi(`/api/games/byTypesGroup`, {
          typesGroup_id: nowTypesGroupId,
          find_index: nextGamesIndex,
        });

        const datas = [...games.data.data];
        console.log("datas", datas);
        console.log("games.data.next_index", games.data.next_index);

        setDbGames((prevGame) => [...prevGame, ...datas]);
        setNextGamesIndex(games.data.next_index);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (nowTypesGroupId && nextGamesIndex != -1) getDbGames();
  }, [nowTypesGroupId, nextGamesIndex]);

  //當 dbGames 改變時，資料重新整理，並 grouping games
  useEffect(() => {
    // basic games 對應的 players map
    const playersMap = {
      3: [0, 1, 2, 3],
      6: [0, 1, 2, 3, 4],
      10: [0, 1, 2, 3, 4, 5],
      15: [0, 1, 2, 3, 4, 5, 6],
    };
    // 把所有資料用 gamesGroup 分類
    let sectionArr = [];
    let sectionName = "";
    let sectionId = "";
    let imagePath = "";
    let isDouble;
    let isCycle;
    let playerCount;
    let order = "";
    const datas = dbGames.reduce((acc, curr, idx) => {
      if (!sectionArr.length) {
        // 存第一筆資料
        sectionArr.push(curr);
        sectionName = curr.gamesGroup_id.name;
        sectionId = curr.gamesGroup_id._id;
        imagePath = curr.gamesGroup_id.group_type[0].image_path;
        isDouble = curr.gamesGroup_id.group_type[0].isDouble;
        isCycle = curr.gamesGroup_id.group_type[0].isCycle;
        playerCount = playersMap[
          curr.gamesGroup_id.group_type[0].basic_games_count
        ]
          ? playersMap[curr.gamesGroup_id.group_type[0].basic_games_count]
          : [];
        order = curr.gamesGroup_id.order;
      } else if (
        sectionArr[sectionArr.length - 1].gamesGroup_id._id ===
        curr.gamesGroup_id._id
      ) {
        // 不是第一筆資料時，檢查 暫存datas陣列中最後一筆資料 與 目前資料 是否有相同的 GGP id
        sectionArr.push(curr);
      } else {
        // 當 GGP id 不同
        // 先把 暫存datas陣列 存入 acc
        acc.push({
          name: sectionName,
          id: sectionId,
          datas: sectionArr,
          image_path: imagePath,
          isDouble: isDouble,
          isCycle: isCycle,
          playerCount: playerCount,
          order: order,
        });
        // 清空 暫存datas陣列
        sectionArr = [];
        // 清空 暫存datas名稱。設置為下一組
        sectionName = curr.gamesGroup_id.name;
        sectionId = curr.gamesGroup_id._id;
        // 清空 暫存datas圖片位置。設置為下一組
        imagePath = curr.gamesGroup_id.group_type[0].image_path;
        isDouble = curr.gamesGroup_id.group_type[0].isDouble;
        isCycle = curr.gamesGroup_id.group_type[0].isCycle;
        // 清空 暫存datas隊伍數量位置。設置為下一組
        playerCount =
          playersMap[curr.gamesGroup_id.group_type[0].basic_games_count];
        // 清空 暫存datas順序。設置為下一組
        order = curr.gamesGroup_id.order;

        sectionArr.push(curr);
      }

      // 最後一筆因為無法比對出不同的 GGP id 所以直接存入 acc
      if (idx === dbGames.length - 1)
        acc.push({
          name: sectionName,
          id: sectionId,
          datas: sectionArr,
          image_path: imagePath,
          isDouble: isDouble,
          isCycle: isCycle,
          playerCount: playerCount,
          order: order,
        });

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
    // console.log("setGroupedGames", datas);

    setGroupedGames([...datas]);
  }, [dbGames]);

  useEffect(() => {
    async function findAllGamesGroupRank() {
      console.log("update");
      const promises = groupedGames.map((group) => {
        return getNodeApi(`/api/ranks/byGamesGroup/${group.id}`);
      });
      try {
        Promise.all(promises)
          .then((res) => {
            const orderArr = res.map((group) => {
              const data = group.data.data;
              // console.log("datassss", data);
              return data.map((game) => {
                return {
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
            // console.log("a", orderArr);
            setGroupOrder([...orderArr]);
          })
          .catch((error) => {
            console.log("error", error);
          });
      } catch (err) {
        console.log("err", err);
      }
    }
    // if (groupOrder.length == 0) findAllGamesGroupRank();
    findAllGamesGroupRank();
  }, [groupedGames]);

  // note2
  // 點擊單一卡片設定 game_id 找到所有 matches
  useEffect(() => {
    async function findAllGameMatches() {
      console.log("點擊單一卡片設定 game_id 找到所有 matches");
      try {
        const allGameMatches = await getNodeApi(
          `/api/matches/byGame/${selectedGameId}`
        );
        const data = allGameMatches.data.data;
        // console.log("allGameMatches", data);
        data.reverse();
        const matchesGroupReducer = data.reduce((acc, curr) => {
          const indexOfCurrPointId = acc.findIndex((point) => {
            return point.id == curr.point_id._id;
          });
          // console.log("indexOfCurrPointId", indexOfCurrPointId);
          if (indexOfCurrPointId == -1) {
            acc.push({ id: curr.point_id._id, datas: [curr] });
          } else {
            acc[indexOfCurrPointId].datas = [
              ...acc[indexOfCurrPointId].datas,
              curr,
            ];
          }

          return acc;
        }, []);
        console.log("matchesGroupReducer", matchesGroupReducer);
        setTimeout(() => {
          console.log("up");
          setUpdateNumber(updateNumber + 1);
        }, 10000);
        setGroupedMatcheList([...matchesGroupReducer]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (selectedGameId) findAllGameMatches();
  }, [selectedGameId, updateNumber]);

  // function component 循環賽 每一列
  const Column = ({
    colIndex,
    players,
    datas,
    groupName,
    groupId,
    order,
    isDouble,
  }) => {
    // Table 表頭 filter 找到隊伍名稱
    const TableHeadFilter = ({ col1 }) => {
      let name = "隊伍未定";
      let id = "";
      datas.find((data) => {
        if (data.team_A_temp_index == col1) {
          // console.log("col1", col1, data);
          name =
            data.team_A_id && data.team_A_id._id !== "646348b61d20426d69215271"
              ? data.team_A_id?.name
              : "隊伍未定";
          id =
            data.team_A_id && data.team_A_id._id !== "646348b61d20426d69215271"
              ? data.team_A_id?._id.toString()
              : "隊伍未定";
        } else if (data.team_B_temp_index == col1) {
          name =
            data.team_B_id && data.team_B_id._id !== "646348b61d20426d69215271"
              ? data.team_B_id?.name
              : "隊伍未定";
          id =
            data.team_B_id && data.team_B_id._id !== "646348b61d20426d69215271"
              ? data.team_B_id?._id.toString()
              : "隊伍未定";
        }
      });
      // console.log("id", a);
      const nameSplit = name.split("");
      let line1 = "";
      let line2 = "";

      if (nameSplit.length <= 4) {
        line1 =
          (nameSplit[0] ? nameSplit[0] : "") +
          (nameSplit[1] ? nameSplit[1] : "");
        line2 =
          (nameSplit[2] ? nameSplit[2] : "") +
          (nameSplit[3] ? nameSplit[3] : "");
      }
      if (nameSplit.length > 4) {
        line1 =
          (nameSplit[0] ? nameSplit[0] : "") +
          (nameSplit[1] ? nameSplit[1] : "") +
          (nameSplit[2] ? nameSplit[2] : "");
        line2 =
          (nameSplit[3] ? nameSplit[3] : "") +
          (nameSplit[4] ? nameSplit[4] : "") +
          (nameSplit[5] ? nameSplit[5] : "");
      }
      return (
        <div className="flex flex-col justify-center items-center">
          <p>{line1}</p>
          <p>{line2}</p>
        </div>
      );
    };

    // Table box filter 找到隊伍v.s.
    const TableBodyFilter = ({ col1, col2 }) => {
      let status = "準備中";
      let aScore = 0;
      let bScore = 0;
      let gameData = {};
      // console.log("col1", col1);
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
          bScore = data.team_B_score;
          gameData = { ...data };
        }
        // console.log("gameData ", gameData);
      });
      return (
        <div
          className={`flex flex-col ${
            status == "準備中" || status == "已結束"
              ? "text-content_bg_200"
              : "text-text_color_500"
          } font-[700] justify-center items-center`}
          onClick={() => {
            setSelectedGameId(gameData._id);
            onOpen();
          }}
        >
          <p className="text-xs">{status}</p>
          <p className="text-xs mt-1">{aScore + `:` + bScore}</p>
        </div>
      );
    };

    // 列，製造機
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

    // 列，實例
    const columns = makingBox(colIndex);

    return (
      <div key={colIndex} className="flex flex-col">
        {columns.map((col, cIdx) => (
          <div
            key={cIdx}
            className={`relative flex w-[3.4rem] min-h-[3.75rem] border-[2px]  ${
              col[1] != 0 ? "border-t-0" : ""
            } ${
              col[0] == players.length - 1 ? "" : "border-r-0"
            } border-content_bg_200 justify-center items-center`}
          >
            {col[0] == col[1] ? (
              <>
                <div className="absolute left-[-0.55rem] top-[50%] w-[4.4rem] h-[2px] bg-content_bg_200 rotate-[45.89deg]" />
              </>
            ) : col[0] == 0 ? (
              <div className="flex w-[100%] h-[100%] font-[400] bg-content_bg_100 justify-center items-center break-all">
                <TableHeadFilter col1={col[1]} />
              </div>
            ) : col[1] == 0 ? (
              <div className="flex w-[100%] h-[100%] bg-content_bg_100 justify-center items-center break-all">
                <TableHeadFilter col1={col[0]} />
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

  // function component 淘汰賽 每一張卡片
  const Card2 = ({ games }) => {
    // console.log("gamedkdsvnbj", games);
    let groups = [];
    // 將比賽透過 round_game 分組
    const groupedGamesList = games.reduce((acc, curr, index) => {
      // console.log("now1", curr);
      if (groups.length == 0) {
        // console.log("now2", curr);

        groups.push(curr);
      } else {
        // console.log("now3", curr);

        const length = groups.length;
        const lastRoundArr = groups[length - 1].game_round.split("_");
        const currRoundArr = curr.game_round.split("_");
        if (lastRoundArr[0] == currRoundArr[0]) {
          // console.log("now4", curr);

          groups.push(curr);
          // 存入 acc 前，先透過 game_round 中第二組數字（game_number）排序
          if (index == games.length - 1) {
            // console.log("now5", curr);
            groups.sort((a, b) => {
              const roundASplit = a.game_round.split("_");
              const roundBSplit = b.game_round.split("_");
              const roundANum = Number(roundASplit[1]);
              const roundBNum = Number(roundBSplit[1]);
              if (roundANum < roundBNum) return -1;
              if (roundANum > roundBNum) return 1;

              return 0;
            });
            acc.push(groups);
            groups = [];
          }
        } else {
          // 存入 acc 前，先透過 game_round 中第二組數字（game_number）排序
          // console.log("now6", curr, index);

          groups.sort((a, b) => {
            const roundASplit = a.game_round.split("_");
            const roundBSplit = b.game_round.split("_");
            const roundANum = Number(roundASplit[1]);
            const roundBNum = Number(roundBSplit[1]);
            if (roundANum < roundBNum) return -1;
            if (roundANum > roundBNum) return 1;

            return 0;
          });
          acc.push(groups);

          groups = [];
          groups.push(curr);
          if (index == games.length - 1) {
            // console.log("now5", curr);
            groups.sort((a, b) => {
              const roundASplit = a.game_round.split("_");
              const roundBSplit = b.game_round.split("_");
              const roundANum = Number(roundASplit[1]);
              const roundBNum = Number(roundBSplit[1]);
              if (roundANum < roundBNum) return -1;
              if (roundANum > roundBNum) return 1;

              return 0;
            });
            acc.push(groups);
            groups = [];
          }
        }
      }
      return acc;
    }, []);
    // console.log("groupedGamesList", groupedGamesList);
    groupedGamesList.sort((a, b) => {
      const roundASplit = a[0].game_round.split("_");
      const roundBSplit = b[0].game_round.split("_");
      const roundANum = Number(roundASplit[0]);
      const roundBNum = Number(roundBSplit[0]);
      // console.log("roundA", roundANum, roundANum > roundBNum);
      if (roundANum > roundBNum) return -1;
      if (roundANum < roundBNum) return 1;

      return 0;
    });
    // console.log("groupedGamesList222", groupedGamesList);

    return (
      <div className="flex flex-col w-full h-max gap-4">
        {groupedGamesList.map((group, gIdx) => (
          <div
            key={gIdx}
            className="flex flex-col w-[100%] border-b-2 gap-2 select-none p-4 pt-0"
          >
            <div className="flex w-[100%]">第{numberMap[gIdx + 1]}輪</div>
            {group.map((game, gameIdx) => (
              <div key={gameIdx}>
                <div
                  className="flex flex-col w-[100%] h-max border-[2px] rounded-[5px]"
                  onClick={() => {
                    // console.log("ppp", game);
                    setSelectedGameId(game._id);
                    onOpen();
                  }}
                >
                  <div className="flex w-full h-[3rem]">
                    <div
                      className={`flex w-[30%] ${
                        game.game_status == "starting"
                          ? "bg-success_color_300"
                          : game.game_status == "preparing"
                          ? "bg-primary_200"
                          : "bg-content_bg_100"
                      } justify-center items-center`}
                    >
                      {game.team_A_score}
                    </div>
                    <div className="flex w-[70%] border-b-[1px] bg-content_bg_0 justify-start items-center px-2">
                      {game.team_A_id ? game.team_A_id.name : "尚未指派"}
                    </div>
                  </div>
                  <div className="flex w-full h-[3rem]">
                    <div
                      className={`flex w-[30%] ${
                        game.game_status == "starting"
                          ? "bg-success_color_300"
                          : game.game_status == "preparing"
                          ? "bg-primary_200"
                          : "bg-content_bg_100"
                      } justify-center items-center`}
                    >
                      {game.team_B_score}
                    </div>
                    <div className="flex w-[70%] border-t-[1px] bg-content_bg_0 justify-start items-center px-2">
                      {game.team_B_id ? game.team_B_id.name : "尚未指派"}
                    </div>
                  </div>
                </div>
                <div className="flex w-[100%]">
                  <div className="w-[60%]">{"(" + game.game_round + ")"}</div>
                  <div className="flex w-[20%] text-text_color_300 items-center gap-1">
                    <ClockIcon className="w-4 h-4" />
                    <p className="">{game.time_id && game.time_id.time_name}</p>
                  </div>
                  <div className="flex w-[20%] text-text_color_300 items-center gap-1">
                    <MapIcon className="w-4 h-4" />
                    <p className="">
                      {game.place_id && game.place_id.place_name}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };

  // 排名
  const Order = ({ index, isCycle, datas }) => {
    const ranks = datas ? [...datas] : [];
    // console.log(`輪次${index}`, ranks);
    return (
      <div
        className={`flex ${
          true ? "w-[100%]" : "w-0 max-w-0 overflow-hidden"
        } h-max justify-center items-center`}
      >
        {isCycle && ranks.length ? (
          <div className="flex flex-col gap-2">
            <div className="flex">
              <div className="w-[3rem]"></div>
              <div className="w-[6rem]"></div>
              <div className="flex w-[3rem] justify-center items-center">
                積分
              </div>
              <div className="flex w-[3rem] justify-center items-center">
                勝局
              </div>
              <div className="flex w-[3rem] justify-center items-center">
                負局
              </div>
              <div className="flex w-[3rem] justify-center items-center">
                總勝分
              </div>
              <div className="flex w-[3rem] justify-center items-center">
                總負分
              </div>
              {/* <div className="flex w-[5rem] justify-center items-center">
                  總得分
                </div> */}
            </div>
            {groupOrder.length > 0
              ? ranks.map((rank, rankIdx) =>
                  rankIdx >= 0 ? (
                    <div key={rankIdx} className="flex">
                      <div className="w-[3rem]">
                        <p className="flex w-max text-xs rounded-[5px] bg-primary_content_bg_100 justify-center items-center p-1">
                          {rank.game_round + " - " + rank.rank.toString()}
                        </p>
                      </div>
                      <div className="flex w-[6rem] text-xs border-t-[1px] justify-start items-center">
                        {rank.team_id.name}
                      </div>
                      <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                        {rank.credit}
                      </div>
                      <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                        {rank.total_win_point}
                      </div>
                      <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                        {rank.total_lose_point}
                      </div>
                      <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                        {rank.total_win_score}
                      </div>
                      <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                        {rank.total_lose_score}
                      </div>
                      {/* <div className="flex w-[5rem] border-t-[1px] justify-center items-center">
                          {rank.team_id.total_win_score}
                        </div> */}
                    </div>
                  ) : (
                    <div key={rankIdx}></div>
                  )
                )
              : null}
          </div>
        ) : (
          ""
        )}
      </div>
    );
  };

  // 處理選擇的 scheduleId
  const handleSelectScheduleId = (type, value) => {
    console.log("type:", type, "value", value);
    const _id = value.team_id;
    const name = value.name;
    setNowScheduleId(_id);
    setNowScheduleName(name);
    setNowTypesGroupId("");
    setDbGames([]);
    setNextGamesIndex(0);
  };

  // 處理 match Card Close
  const handleMatchCardClose = () => {
    setSelectedGameId("");
    onClose();
  };

  return (
    <>
      <div className="flex flex-col w-full h-full overflow-auto">
        {/* 查詢選單 */}
        {/* 賽程選單 */}
        <div className="flex flex-col w-full h-max p-4 bg-primary_content_bg_100 gap-4 lg:px-[15rem]">
          <div className={`w-full lg:w-1/4`}>
            <AutoInputSelect
              datas={dbSchedules ? [...dbSchedules] : []}
              isSelect
              defaultValue={nowScheduleName}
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
                    onClick={() => {
                      setNowTypesGroupId(typesGroup._id);
                      setNowTypesGroupIndex(tIdx);

                      if (nowTypesGroupIndex != tIdx) {
                        setDbGames([]);
                        setNextGamesIndex(0);
                      }
                    }}
                  >
                    {typesGroup.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
        {!dbGames.length ? (
          <div className="flex flex-col w-full h-max text-text_color_300 justify-center items-center gap-2 pt-2">
            <Image
              alt="no_datas"
              src="/no_datas_icon.svg"
              width={88}
              height={86}
              priority
            />
            <p className="font-[700] text-text_color_100">沒有資料哦!</p>
          </div>
        ) : (
          <div className="flex flex-col w-full h-max bg-white gap-4 justify-center items-center">
            {groupedGames.map((i, idx) => (
              <div key={idx} className="flex flex-col w-full py-2">
                <div className="flex">
                  <div className="flex w-[100%] justify-center items-center">
                    <Image
                      alt="icon"
                      src={i.image_path}
                      width={24}
                      height={24}
                    />
                    <p className="font-[700] tracking-wider">
                      {i.name + "#" + i.order}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-8 pt-8">
                  <div
                    className={`flex w-full ${
                      isShowOrder ? "max-w-[75%]" : "max-w-full"
                    } overflow-auto scrollbar scrollbar-thumb-text_color_100 scrollbar-track-gray-100 justify-center`}
                  >
                    {i.isCycle ? (
                      i.playerCount.map((j, jIdx) => {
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
                      })
                    ) : (
                      <Card2 games={i.datas} />
                    )}
                  </div>
                  <Order
                    players={i.playerCount}
                    datas={groupOrder.length > 0 ? groupOrder[idx] : []}
                    isCycle={i.isCycle}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Modal isOpen={isOpen} onClose={handleMatchCardClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalBody>
            <div className="flex flex-col w-[100%] h-max gap-2">
              <div className="flex w-[100%] h-max justify-end">
                <XMarkIcon
                  className="w-5 h-5 cursor-pointer"
                  onClick={handleMatchCardClose}
                />
              </div>
              <div className="flex flex-col w-[100%] h-max items-start"></div>
              <div className="flex w-[100%] h-max justify-start">
                <div className="flex flex-col w-[100%] gap-2">
                  <div className="flex flex-col w-[100%] h-max font-bold  text-lg border-b-[1px] border-dotted py-2 gap-2">
                    {/* <p>GAME NUMBER-ROUND</p> */}
                    <p>
                      {groupedMatcheList.length > 0
                        ? groupedMatcheList[0].datas[0].schedule_id.name +
                          " " +
                          groupedMatcheList[0].datas[0].game_id.game_round +
                          " " +
                          groupedMatcheList[0].datas[0].typesGroup_id.name
                        : "賽程"}
                    </p>
                    <p>
                      {groupedMatcheList.length > 0
                        ? groupedMatcheList[0].datas[0].point_id.team_A_id
                            .name +
                          " vs " +
                          groupedMatcheList[0].datas[0].point_id.team_B_id.name
                        : "隊伍"}
                    </p>
                    {console.log("groupedMatcheList", groupedMatcheList)}
                  </div>
                  <div className="flex flex-col w-[100%] h-max text-lg border-b-[1px] border-dotted py-2 gap-2">
                    <p className="font-bold border-text_color_100">比賽時間</p>
                    <div className="w-[100%] border-b-[1px] border-text_color_100 py-1">
                      {groupedMatcheList.length > 0
                        ? groupedMatcheList[0].datas[0].point_id.game_date +
                          " " +
                          groupedMatcheList[0].datas[0].point_id.game_time
                        : ""}
                    </div>
                    <p className="font-bold border-text_color_100">
                      晉級/獲勝方
                    </p>
                    <div className="w-[100%] border-b-[1px] border-text_color_100 py-1">
                      {groupedMatcheList.length > 0
                        ? groupedMatcheList[0].datas[0].game_id.team_A_id ===
                          groupedMatcheList[0].datas[0].game_id.winner
                          ? groupedMatcheList[0].datas[0].point_id.team_A_id
                              .name
                          : groupedMatcheList[0].datas[0].game_id.team_B_id ===
                            groupedMatcheList[0].datas[0].game_id.winner
                          ? groupedMatcheList[0].datas[0].point_id.team_B_id
                              .name
                          : ""
                        : ""}
                    </div>
                    <p className="font-bold border-text_color_100">棄權方</p>
                    <div className="w-[100%] border-b-[1px] border-text_color_100 py-1">
                      {groupedMatcheList.length > 0
                        ? groupedMatcheList[0].datas[0].game_id
                            .team_A_is_abstain
                          ? groupedMatcheList[0].datas[0].point_id.team_A_id
                              .name
                          : groupedMatcheList[0].datas[0].game_id
                              .team_B_is_abstain
                          ? groupedMatcheList[0].datas[0].point_id.team_B_id
                              .name
                          : groupedMatcheList[0].datas[0].game_id
                              .team_A_is_abstain &&
                            groupedMatcheList[0].datas[0].game_id
                              .team_B_is_abstain
                          ? groupedMatcheList[0].datas[0].point_id.team_A_id
                              .name +
                            " " +
                            groupedMatcheList[0].datas[0].point_id.team_B_id
                              .name
                          : ""
                        : ""}
                    </div>
                  </div>
                  {groupedMatcheList.map((point, pIdx) => (
                    <div key={pIdx} className="flex flex-col w-[100%]">
                      <p>{"第" + numberMap[pIdx + 1] + "點"}</p>
                      <div className="flex flex-col w-[100%] gap-2 mt-1">
                        {point.datas
                          ? point.datas.map((match, mIdx) => (
                              <div
                                key={mIdx}
                                className="flex flex-col w-[100%]"
                              >
                                <div className="flex w-[100%] h-[2rem] border-[1px] border-b-[0px] border-content_bg_200 justify-start items-center">
                                  <div
                                    className={`flex w-[30%] h-[100%] ${
                                      match.game_status == "preparing"
                                        ? "bg-primary_200"
                                        : match.game_status == "starting"
                                        ? "bg-success_color_300"
                                        : "bg-content_bg_200"
                                    } justify-center items-center`}
                                  >
                                    {match.team_A_score}
                                  </div>
                                  <div
                                    className={`flex w-[70%] h-[100%] border-b-[1px] border-content_bg_200 justify-start items-center px-2 gap-2`}
                                  >
                                    {/* {console.log("matchmatch", match)} */}
                                    {match.point_id
                                      ? match.point_id.team_A_id.name
                                      : ""}
                                    {/* {match.point_id &&
                                    match.game_status != "preparing"
                                      ? match.point_id.team_A_players.map(
                                          (player, pIdx) => (
                                            <p key={pIdx}>{player.name}</p>
                                          )
                                        )
                                      : ""} */}
                                    {match.point_id
                                      ? match.point_id.team_A_players.map(
                                          (player, pIdx) => (
                                            <p key={pIdx}>{player.name}</p>
                                          )
                                        )
                                      : ""}
                                  </div>
                                </div>
                                <div className="flex w-[100%] h-[2rem] border-[1px] border-t-[0px] border-content_bg_200 justify-start items-center">
                                  <div
                                    className={`flex w-[30%] h-[100%] ${
                                      match.game_status == "preparing"
                                        ? "bg-primary_200"
                                        : match.game_status == "starting"
                                        ? "bg-success_color_300"
                                        : "bg-content_bg_200"
                                    } justify-center items-center`}
                                  >
                                    {match.team_B_score}
                                  </div>
                                  <div
                                    className={`flex w-[70%] h-[100%] justify-start items-center px-2 gap-2`}
                                  >
                                    {match.point_id
                                      ? match.point_id.team_B_id.name
                                      : ""}
                                    {/* {match.point_id &&
                                    match.game_status != "preparing"
                                      ? match.point_id.team_B_players.map(
                                          (player, pIdx) => (
                                            <p key={pIdx}>{player.name}</p>
                                          )
                                        )
                                      : ""} */}
                                    {match.point_id
                                      ? match.point_id.team_B_players.map(
                                          (player, pIdx) => (
                                            <p key={pIdx}>{player.name}</p>
                                          )
                                        )
                                      : ""}
                                  </div>
                                </div>
                                <div className="flex w-[100%] h-max mt-[0.5rem] gap-2 justify-end">
                                  <p>{match.point_id.game_date}</p>
                                  <p>
                                    {match.point_id.time_id &&
                                      match.point_id.time_id.time_name}
                                  </p>
                                  <p>
                                    {match.point_id.place_id &&
                                      match.point_id.place_id.place_name}
                                  </p>
                                </div>
                              </div>
                            ))
                          : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}

export default Schedules;
