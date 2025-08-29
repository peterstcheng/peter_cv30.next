"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image.js";
import { usePathname, useRouter } from "next/navigation.js";
import webSocket from "socket.io-client";

import { useRecoilState, useRecoilValue } from "recoil";
import { userSelecterState } from "@/atoms/userSelecter.js";
import { defaultSocket } from "@/atoms/socket.js";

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

function ShowHome({ params }) {
  const router = useRouter();
  const pathName = usePathname();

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

  const { isOpen, onOpen, onClose } = useDisclosure();

  const [schedulesList, setSchedulesList] = useState([]);
  const [selectScheduleId, setSelectScheduleId] = useState("");

  // 透過 event_id 找到的 typesGroup tags
  const [typesTags, setTypesTags] = useState([]);
  // 選擇的 tag_id
  const [nowTagId, setNowTagId] = useState("");

  // 存取當前尚未群組化的 games
  const [dbGames, setDbGames] = useState([]);
  // 存取當前群組化的 games
  const [groupedGames, setGroupedGames] = useState([]);

  // 全部的 schedule matches
  const [groupedMatchesByScheduleId, setGroupedMatchesByScheduleId] = useState(
    []
  );
  // 輸入將要被查詢的 選手名字
  const [inputName, setInputName] = useState("");
  // 存取被名字群組化的 matches
  const [groupedMatchesByInputName, setGroupedMatchesByInputName] = useState(
    []
  );

  // 點選名次後才顯示 名次
  const [isShowOrder, setIsShowOrder] = useState(false);
  // 個個名次的資料 名次
  const [groupOrder, setGroupOrder] = useState([]);

  const [scheduleOrder, setScheduleOrder] = useState([]);

  // 點選卡片Box 設定 game_id
  const [selectedGameId, setSelectedGameId] = useState("");
  // grouped by pointId 的 matches 資料
  const [groupedMatcheList, setGroupedMatcheList] = useState([]);

  // 取得正在進行中的比賽（場地分配）
  const [startingMatchAtEachPlace, setStartingMatchAtEachPlace] = useState([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);

  // 資料異動畫面需要更新
  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // web socket 區域
  const [ws, setWs] = useState(null);
  const [wsMatchResDatas, setWsMatchResDatas] = useState({});
  const [wsGameResDatas, setWsGameResDatas] = useState({});
  const [wsRes, setWsRes] = useState("I am water.");
  // socket url
  const socketUrl = useRecoilValue(defaultSocket);

  // socket start
  const connectWebSocket = () => {
    // 連線 websocket
    setWs(webSocket(`${socketUrl}`));
  };

  useEffect(() => {
    connectWebSocket();
  }, []);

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
    ws.on("dataUpdated_match", (data) => {
      const _wsMatchData = data.datas;
      // console.log("data", data);
      // console.log("ws", _wsMatchData);
      setWsMatchResDatas(_wsMatchData);
      // setWsRes(data.message);
      // setWsMatchResDatas(data.datas);
      // 这里处理 WebSockets 数据的函数
      // handleWebSocketData(_wsMatchData, "match");
    });
    ws.on("dataUpdated_mixGameAndPointData", (data) => {
      // console.log("data", data);
      const _wsGameData = data.datas.gameData;
      const _wsPointData = data.datas.pointData;

      setWsGameResDatas(_wsGameData);
      // 这里处理 WebSockets 数据的函数
      // handleWebSocketData(_wsGameData, "game");
      // handleWebSocketData(_wsPointData, "point");
    });

    return () => {
      ws.off("dataUpdated_match");

      ws.off("dataUpdated_mixGameAndPointData");
    };
  };

  // socket end

  // 更新外層的 game status
  useEffect(() => {
    if (wsGameResDatas._id) {
      // 先把要更新的初始資料傳入
      const _oldGameDatas = groupedGames;
      // console.log("old", _oldGameDatas);
      // console.log("wsG", wsGameResDatas);
      // console.log("wsRes", wsRes);
      // 確認從 socket 拿到的 即將更新的資料的 targetId:gameId
      const _targetGameId = wsGameResDatas._id;
      const _targetRoundId = wsGameResDatas.gamesGroup_id;

      const updatedGame = _oldGameDatas.map((game) => {
        if (game.id == _targetRoundId) {
          console.log("round == order");
          const innerDatas = game.datas.map((data) => {
            if (data._id == _targetGameId) {
              console.log("id == id");

              return {
                ...data,
                game_status: wsGameResDatas.game_status,
                team_A_score: wsGameResDatas.team_A_score,
                team_B_score: wsGameResDatas.team_B_score,
              };
            } else {
              return data;
            }
          });
          return {
            ...game,
            datas: [...innerDatas],
          };
        } else {
          return game;
        }
      });
      console.log("updatedGame", updatedGame);
      setGroupedGames([...updatedGame]);
    }
  }, [wsGameResDatas]);

  // 從 URL 中設定 scheduleId
  useEffect(() => {
    setSelectScheduleId(params.eventId[1]);
  }, [params]);

  // 透過 schedule_id 找到所有 typesGroup tags
  useEffect(() => {
    async function findTypesGroup() {
      try {
        const dbTypesGroups = await getNodeApi(
          `/api/typesGroup/bySchedule/withoutLogin/${selectScheduleId}`
        );
        const tags = dbTypesGroups.data.data;
        setTypesTags([...tags]);
        // 預設第一組 tag 為目前選擇的 id
        if (tags.length >= 1) {
          setNowTagId(tags[0]._id.toString());
        } else {
          setNowTagId("-1");
        }
      } catch (err) {
        console.log("err", err);
      }
    }

    async function findScheduleData() {
      try {
        const dbschedule = await getNodeApi(
          `/api/schedules/findone/${selectScheduleId}`
        );
        const schedule = dbschedule.data.data;
        setScheduleOrder([...schedule.rank]);
        // console.log("schedule", schedule);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (selectScheduleId) {
      findTypesGroup();
      findScheduleData();
    }
  }, [selectScheduleId, wsRes]);

  // 透過 schedule_id 找到所有 matches
  useEffect(() => {
    async function findAllScheduleMatch() {
      try {
        let datas = [];
        let nextIndex = 0;

        while (nextIndex != -1) {
          const games = await postNodeApi(`/api/matches/bySchedule`, {
            schedule_id: selectScheduleId,
            find_index: nextIndex,
          });
          // console.log(nextIndex, games.data.data);
          datas = [...datas, ...games.data.data];
          nextIndex = games.data.next_index;
        }

        // datas.reverse();
        setGroupedMatchesByScheduleId([...datas]);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (selectScheduleId) {
      findAllScheduleMatch();
    }
  }, [selectScheduleId]);

  // note1
  // 輸入需要查詢的選手名字時重新比對matches
  useEffect(() => {
    const matchesReducer = groupedMatchesByScheduleId.reduce((acc, curr) => {
      const correctName = isSameName(curr);
      if (correctName) {
        const correctMatchData = {
          match_status: curr.game_status,
          team_A_score: curr.team_A_score,
          team_B_score: curr.team_B_score,
          team_A_players: curr.point_id.team_A_players[0]
            ? curr.point_id.team_A_players[0].name
            : "尚未指派選手",
          team_B_players: curr.point_id.team_B_players[0]
            ? curr.point_id.team_B_players[0].name
            : "尚未指派選手",
          matchName: curr.schedule_id.name,
          matchRound: "0",
          matchTime: curr.point_id.game_time,
          matchPlace: "場地" + " " + curr.point_id.game_place,
        };
        acc.push({ ...correctMatchData });
      }

      return acc;
    }, []);

    // console.log("matchesReducermatchesReducer", matchesReducer);
    setGroupedMatchesByInputName([...matchesReducer]);

    function isSameName(match) {
      if (
        match.point_id.team_A_players[0] &&
        match.point_id.team_B_players[0]
      ) {
        if (
          match.point_id.team_A_players[0].name.includes(inputName) ||
          match.point_id.team_B_players[0].name.includes(inputName)
        ) {
          return true;
        }
      }
    }
  }, [wsRef, groupedMatchesByScheduleId, inputName]);

  // 透過 typesGroup_id 找到並儲存 games
  useEffect(() => {
    async function getDbGames() {
      console.log("typesGroup_id 找到並儲存 games");
      try {
        let datas = [];
        let nextIndex = 0;

        while (nextIndex != -1) {
          const games = await postNodeApi(`/api/games/byTypesGroup`, {
            typesGroup_id: nowTagId,
            find_index: nextIndex,
          });
          datas = [...datas, ...games.data.data];
          nextIndex = games.data.next_index;
        }
        setDbGames([...datas]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (nowTagId) getDbGames();
  }, [nowTagId, wsRes, isNeedUpdate]);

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
    // console.log("setGroupedGames", datas);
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
        // console.log("matchesGroupReducer", matchesGroupReducer);
        setGroupedMatcheList([...matchesGroupReducer]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (selectedGameId) findAllGameMatches();
  }, [selectedGameId, wsGameResDatas, wsMatchResDatas]);

  // note3
  // 場地搜尋
  useEffect(() => {
    async function findAllStartingEventMatch() {
      try {
        const dbStartingEventMatch = await getNodeApi(
          `/api/matches/byStartingEvent/${params.eventId[0]}`
        );
        const startingEventMatch = dbStartingEventMatch.data.data;
        const sortedMatch = startingEventMatch.sort((a, b) => {
          const numberA = parseInt(a.point_id.game_place);
          const numberB = parseInt(b.point_id.game_place);
          if (numberA < numberB) return -1;
          if (numberA > numberB) return 1;
          return 0;
        });
        // console.log("sortedMatch", sortedMatch);
        if (sortedMatch.length > 0) {
          let _initStartingMatchAtEachPlace = [...startingMatchAtEachPlace];
          sortedMatch.forEach((match, mIdx) => {
            const targetPlace = Number(match.point_id.game_place);
            _initStartingMatchAtEachPlace[targetPlace - 1] = match;
          });
          setStartingMatchAtEachPlace([..._initStartingMatchAtEachPlace]);
        }
      } catch (err) {
        console.log("err", err);
      }
    }
    findAllStartingEventMatch();
  }, []);

  useEffect(() => {
    if (wsMatchResDatas._id) {
      let _initStartingMatchAtEachPlace = [...startingMatchAtEachPlace];
      const targetPlace = Number(wsMatchResDatas.point_id.game_place);
      _initStartingMatchAtEachPlace[targetPlace - 1] = wsMatchResDatas;
      setStartingMatchAtEachPlace([..._initStartingMatchAtEachPlace]);
    }
  }, [wsMatchResDatas]);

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
                    <p className="">{game.game_time}</p>
                  </div>
                  <div className="flex w-[20%] text-text_color_300 items-center gap-1">
                    <MapIcon className="w-4 h-4" />
                    <p className="">場地{game.game_place}</p>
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

  const BaseType = () => {
    return (
      <div className="flex flex-col w-[100%] h-[100%]">
        <div className="flex w-[100%] h-[2.5rem] max-w-[100%] bg-primary_content_bg_100 border-b-[1px] border-content_bg_200 pt-[1rem] overflow-x-auto justify-center items-center"></div>
        <div className="flex flex-col w-[100%] h-max max-w-[100%] border-b-[1px] border-content_bg_200 overflow-x-auto justify-center items-center p-4">
          <p className="w-full text-sm text-content_bg_200 font-bold border-b-2">
            名次
          </p>
          {scheduleOrder.length != 0 ? (
            scheduleOrder.map((rank, rIdx) => (
              <div
                key={rIdx}
                className="flex w-full h-max text-base font-bold border-b-2 py-2 gap-10"
              >
                <p>{rank.rank}</p>
                <p>{rank.team_name}</p>
              </div>
            ))
          ) : (
            <div className="flex w-full text-base font-bold border-b-2 py-2 gap-10">
              <p>尚無名次</p>
            </div>
          )}
        </div>
        <div className="flex w-[100%] h-[5rem] max-w-[100%] bg-primary_content_bg_100 z-0 overflow-x-auto justify-center items-center">
          <div className="flex w-max h-[100%] justify-center items-center gap-2">
            {typesTags.map((t, tIdx) => (
              <div
                key={tIdx}
                className={`flex w-max h-[2.2rem] rounded-[5px] ${
                  t._id == nowTagId
                    ? "bg-primary_500 text-content_bg_0"
                    : "bg-content_bg_0 text-primary_500"
                } justify-center items-center px-4 py-2`}
                onClick={() => {
                  setNowTagId(t._id);
                }}
              >
                {t.name}
              </div>
            ))}
          </div>
        </div>
        {!dbGames.length ? (
          <div className="flex flex-col w-[100%] h-max text-text_color_300 justify-center items-center gap-2 pt-2">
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
          <div className="flex flex-col w-[100%] h-max bg-white gap-4 justify-center items-center">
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
                    className={`flex w-[100%] ${
                      isShowOrder ? "max-w-[75%]" : "max-w-[100%]"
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
    );
  };

  const PlaceType = () => {
    return (
      <div className="flex flex-col w-[100%] h-[100%]">
        {startingMatchAtEachPlace.map((startingGame, sgIdx) => (
          <div
            key={sgIdx}
            className="flex flex-col w-[100%] h-max max-w-[100%] bg-primary_content_bg_100 border-b-[1px] border-content_bg_200 pt-[2rem] px-4 overflow-x-auto justify-center items-center"
            onClick={() => {
              console.log("startingGame", startingGame);
              setSelectedGameId(startingGame.game_id._id);
              onOpen();
            }}
          >
            <div className="flex flex-col w-[100%] h-max border-[2px] rounded-[5px]">
              <div className="flex w-full h-[3rem]">
                <div
                  className={`flex w-[30%] font-[700] ${
                    startingGame && startingGame.game_status == "starting"
                      ? "bg-success_color_300"
                      : startingGame && startingGame.game_status == "preparing"
                      ? "bg-primary_200"
                      : "bg-content_bg_100"
                  } justify-center items-center rounded-tl-[5px]`}
                >
                  {startingGame && startingGame.team_A_score}
                </div>
                <div className="flex w-[70%] border-b-[1px] bg-content_bg_0 justify-start items-center px-2 gap-4">
                  <div>
                    {startingGame && startingGame.point_id
                      ? startingGame.point_id.team_A_id.name
                      : ""}
                  </div>
                  <div className="flex gap-4">
                    {startingGame && startingGame.point_id.team_A_players[0]
                      ? startingGame &&
                        startingGame.game_status != "preparing" &&
                        startingGame.point_id.team_A_players.map(
                          (player, pIdx) => <div key={pIdx}>{player.name}</div>
                        )
                      : "尚未指派"}
                  </div>
                </div>
              </div>
              <div className="flex w-full h-[3rem]">
                <div
                  className={`flex w-[30%] font-[700] ${
                    startingGame && startingGame.game_status == "starting"
                      ? "bg-success_color_300"
                      : startingGame && startingGame.game_status == "preparing"
                      ? "bg-primary_200"
                      : "bg-content_bg_100"
                  } justify-center items-center rounded-bl-[5px]`}
                >
                  {startingGame && startingGame.team_B_score}
                </div>
                <div className="flex w-[70%] border-b-[1px] bg-content_bg_0 justify-start items-center px-2 gap-4">
                  <div>
                    {startingGame && startingGame.point_id
                      ? startingGame.point_id.team_B_id.name
                      : ""}
                  </div>
                  <div className="flex gap-4">
                    {startingGame && startingGame.point_id.team_B_players[0]
                      ? startingGame &&
                        startingGame.game_status != "preparing" &&
                        startingGame.point_id.team_B_players.map(
                          (player, pIdx) => <div key={pIdx}>{player.name}</div>
                        )
                      : "尚未指派"}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex w-[100%]">
              <div className="w-[60%] text-sm text-text_color_300 mt-2 mb-2">
                {startingGame && startingGame.schedule_id.name
                  ? startingGame.schedule_id.name
                  : "尚無比賽"}
              </div>
              <div className="flex w-[20%] text-text_color_300 items-center gap-1">
                <ClockIcon className="w-4 h-4" />
                <p className="">
                  {startingGame && startingGame.point_id.game_time
                    ? startingGame && startingGame.point_id.game_time
                    : "00:00"}
                </p>
              </div>
              <div className="flex w-[20%] text-text_color_300 items-center gap-1">
                <MapIcon className="w-4 h-4" />
                <p className="">{"場地" + `${sgIdx + 1}`}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {userSelecter == 1 ? (
        <BaseType />
      ) : userSelecter == 2 ? (
        <PlaceType />
      ) : userSelecter == 3 ? (
        <div className="flex flex-col w-[100%] h-[100%]">
          <div className="flex w-[100%] h-[6rem] max-w-[100%] bg-primary_content_bg_100 border-b-[1px] border-content_bg_200 pt-[1rem] overflow-x-auto justify-center items-center">
            <div className="flex w-[80%] h-[2rem]">
              <Input
                border={"1px"}
                borderColor={"rgb(219 219 219"}
                backgroundColor={"#FFFFFF"}
                className="w-[100%] h-[100%] rounded-[5px] px-3"
                placeholder="請輸入選手姓名"
                onChange={(e) => {
                  setInputName(e.target.value);
                }}
              />
            </div>
          </div>
          {groupedMatchesByInputName.map((match, mIdx) => (
            <div
              key={mIdx}
              className="flex flex-col w-[100%] h-max max-w-[100%] bg-primary_content_bg_100 border-b-[1px] border-content_bg_200 pt-[2rem] px-4 overflow-x-auto justify-center items-center"
            >
              <div className="flex flex-col w-[100%] h-max border-[2px] rounded-[5px]">
                <div className="flex w-full h-[3rem]">
                  <div
                    className={`flex w-[30%] font-[700] ${
                      match.match_status == "starting"
                        ? "bg-success_color_300"
                        : match.match_status == "preparing"
                        ? "bg-primary_200"
                        : "bg-content_bg_100"
                    } justify-center items-center rounded-tl-[5px]`}
                  >
                    {match.team_A_score}
                  </div>
                  <div className="flex w-[70%] border-b-[1px] bg-content_bg_0 justify-start items-center px-2">
                    {match.team_A_players}
                  </div>
                </div>
                <div className="flex w-full h-[3rem]">
                  <div
                    className={`flex w-[30%] font-[700] ${
                      match.match_status == "starting"
                        ? "bg-success_color_300"
                        : match.match_status == "preparing"
                        ? "bg-primary_200"
                        : "bg-content_bg_100"
                    } justify-center items-center rounded-bl-[5px]`}
                  >
                    {match.team_B_score}
                  </div>
                  <div className="flex w-[70%] border-t-[1px] bg-content_bg_0 justify-start items-center px-2">
                    {match.team_B_players}
                  </div>
                </div>
              </div>
              <div className="flex w-[100%]">
                <div className="w-[60%] text-sm text-text_color_300 mt-2 mb-2">
                  {match.matchName}
                </div>
                <div className="flex w-[20%] text-text_color_300 items-center gap-1">
                  <ClockIcon className="w-4 h-4" />
                  <p className="">{match.matchTime}</p>
                </div>
                <div className="flex w-[20%] text-text_color_300 items-center gap-1">
                  <MapIcon className="w-4 h-4" />
                  <p className="">{match.matchPlace}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : userSelecter == 4 ? (
        <div>4</div>
      ) : (
        <BaseType />
      )}
      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalBody>
            <div className="flex flex-col w-[100%] h-max gap-2">
              <div className="flex w-[100%] h-max justify-end">
                <XMarkIcon
                  className="w-5 h-5 cursor-pointer"
                  onClick={() => {
                    onClose();
                  }}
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
                                    {match.point_id &&
                                    match.game_status != "preparing"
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
                                    {match.point_id &&
                                    match.game_status != "preparing"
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
                                  <p>{match.point_id.game_time}</p>
                                  <p>
                                    {"場地" + " " + match.point_id.game_place}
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

export default ShowHome;
