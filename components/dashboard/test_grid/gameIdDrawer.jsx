"use client";
import React, { forwardRef, useRef, useEffect, useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useToast,
  useDisclosure,
  Drawer,
  DrawerBody,
  DrawerOverlay,
  DrawerContent,
  FormControl,
  FormLabel,
  Input,
  Select,
  Textarea,
  Button,
} from "@chakra-ui/react";
import { XMarkIcon, PencilIcon, CheckIcon } from "@heroicons/react/24/outline";
import { FlagIcon, ArrowRightIcon } from "@heroicons/react/24/solid";

import { getNodeApi } from "@/lib/adminApi";
import GameEditModal from "./gameEditModal.jsx";
import PointEditModal from "./pointEditModal.jsx";
import MatchEditModal from "./matchEditModal.jsx";

function GameIdDrawer({
  gameId,
  isGameIdDrawerOpen,
  onGameIdDrawerOpen,
  onGameIdDrawerClose,
  isEditEnable,
}) {
  // 全局修改中央 Modal
  const {
    isOpen: isGamesEditModalOpen,
    onOpen: onGamesEditModalOpen,
    onClose: onGamesEditModalClose,
  } = useDisclosure();

  // Point 修改中央 Modal
  const {
    isOpen: isPointsEditModalOpen,
    onOpen: onPointsEditModalOpen,
    onClose: onPointsEditModalClose,
  } = useDisclosure();

  // Match 修改中央 Modal
  const {
    isOpen: isMatchesEditModalOpen,
    onOpen: onMatchesEditModalOpen,
    onClose: onMatchesEditModalClose,
  } = useDisclosure();

  const leftDivRef = useRef(null);

  // game 資料
  const [dbGameData, setDbGameData] = useState(null);
  // 比賽名稱
  const [gameName, setGameName] = useState("");
  // 隊伍Ａ
  const [gameTeamAName, setGameTeamAName] = useState("");
  // 隊伍Ｂ
  const [gameTeamBName, setGameTeamBName] = useState("");
  // 隊伍Ａ分數
  const [gameTeamAScore, setGameTeamAScore] = useState(0);
  // 隊伍Ｂ分數
  const [gameTeamBScore, setGameTeamBScore] = useState(0);
  // Winner
  const [gameWinnerBlock, setGameWinnerBlock] = useState({
    0: null,
    1: null,
  });
  // 比賽時間
  const [gameGameTime, setGameGameTime] = useState("");
  // 比賽場地
  const [gameGamePlace, setGameGamePlace] = useState("");
  // 比賽 MEMO
  const [gameGameMemo, setGameGameMemo] = useState("");

  // 點資料
  const [dbPointsData, setDbPointsData] = useState(null);
  // 有幾點 points
  const [pointsCount, setPointsCount] = useState(0);
  // 現在點擊的 PointId
  const [nowPointId, setNowPointId] = useState(null);

  const [nowPointData, setNowPointData] = useState({});

  // 局資料
  const [dbMatchesData, setDbMatchesData] = useState(null);
  // 要編輯的 match modal id
  const [onEditedMatchId, setOnEditedMatchId] = useState(null);
  // 要編輯的 match index
  const [onEditedMatchIndex, setOnEditedMatchIndex] = useState(null);

  // 跑馬燈
  const [isStartMarquee, setIsStartMarquee] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  //fake
  const [fakeSocket, setFakeSocket] = useState(false);
  const [fakeSocketValue, setFakeSocketValue] = useState("");

  // open and update new datas
  const [openAndUpdate, setOpenAndUpdate] = useState(false);
  const [updateNumber, setUpdateNumber] = useState(0);

  const toast = useToast();

  // 找到比賽資料
  useEffect(() => {
    async function findGameInfosById(id) {
      // console.log("game");
      try {
        const dbGame = await getNodeApi(`/api/games/${id}`);
        const gameInfos = dbGame.data.data;
        console.log("gameInfos", gameInfos);
        setDbGameData({ ...gameInfos });
      } catch (err) {
        console.log("err", err);
      }
    }
    // 找到賽點資料
    async function findPointsById(id) {
      // console.log("point");

      try {
        const dbPointsArr = await getNodeApi(
          `/api/points/byGame/4NewGameIdDrawer/${id}`
        );
        const pointsArr = dbPointsArr.data.data;
        // console.log("pointsArr", pointsArr);
        setDbPointsData([...pointsArr]);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (gameId) {
      findGameInfosById(gameId);
      findPointsById(gameId);
    }
    // console.log("gameId", gameId);
  }, [gameId, openAndUpdate, updateNumber]);

  // 定時更新 game point match
  useEffect(() => {
    setTimeout(() => {
      // console.log("update");
      if (isGameIdDrawerOpen) setUpdateNumber(updateNumber + 1);
    }, 5000);
  }, [updateNumber, isGameIdDrawerOpen]);

  // 設定比賽資料
  useEffect(() => {
    // console.log("dbGameData111", dbGameData);
    if (dbGameData) {
      // 組裝 gameName
      const scheduleName = dbGameData.schedule_id.name;
      const typesGroupName = dbGameData.typesGroup_id.name;
      const gameRound = dbGameData.game_round;
      const _gameName = scheduleName + "-" + typesGroupName + "-" + gameRound;
      // 隊伍Ａ
      const _teamAName = dbGameData.team_A_id.name;
      const _teamAId = dbGameData.team_A_id._id;
      // 隊伍Ｂ
      const _teamBName = dbGameData.team_B_id.name;
      const _teamBId = dbGameData.team_B_id._id;
      // 隊伍Ａ分數
      const _teamAScore = dbGameData.team_A_score;
      // 隊伍Ｂ分數
      const _teamBScore = dbGameData.team_B_score;

      // winner
      const _winnerId = dbGameData.winner ? dbGameData.winner : "";
      let _winnerBlockData = {
        0: _winnerId == _teamAId ? "WIN" : "",
        1: _winnerId == _teamBId ? "WIN" : "",
      };

      // 比賽時間
      const _gameTime =
        dbGameData.game_date +
        " " +
        (dbGameData.time_id ? dbGameData.time_id.time_name : "尚未輸入時間");
      // 比賽場地
      const _gamePlace = dbGameData.place_id && dbGameData.place_id.place_name;
      // 比賽 MEMO
      const _gameMemo = dbGameData.memo;

      setGameWinnerBlock({ ..._winnerBlockData });

      // 設定 gameName
      setGameName(_gameName);
      // 設定 teamAName
      setGameTeamAName(_teamAName);
      // 設定 teamBName
      setGameTeamBName(_teamBName);
      // 設定 teamAScore
      setGameTeamAScore(_teamAScore);
      // 設定 teamBScore
      setGameTeamBScore(_teamBScore);
      // 設定 gameTime
      setGameGameTime(_gameTime);
      // 設定 teamAScore
      setGameGamePlace(_gamePlace);
      // 設定 teamBScore
      setGameGameMemo(_gameMemo);
    }
  }, [dbGameData]);

  // 設定 幾點(points) 資料
  useEffect(() => {
    if (dbPointsData) {
      // console.log("dbPointsData", dbPointsData);
      // 有 幾點 how much points?
      const _pointsCount = dbPointsData.length;

      // 設定有 幾點 how much points?
      setPointsCount(_pointsCount);

      // 預設顯示第一點的 matches
      if (!nowPointId) setNowPointId(dbPointsData[0]._id.toString());
    }
  }, [dbPointsData]);

  // 找到 局 資料
  useEffect(() => {
    // console.log("match");
    // console.log("nowPointId", nowPointId);
    async function findMatchesById(id) {
      try {
        // const dbMatches = await getNodeApi(`/api/matches/byPoint/${id}`);
        // const matches = dbMatches.data.data;
        // console.log("matches", matches);
        // setDbMatchesData([...matches]);

        const _currentPointData = dbPointsData.find(
          (item) => item._id == nowPointId
        );

        setNowPointData(_currentPointData);
        // console.log("matchesData", matchesData);
        setDbMatchesData(_currentPointData.match_datas);
        // console.log("dbMatchesData", dbMatchesData);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (nowPointId) findMatchesById(nowPointId);
  }, [nowPointId, openAndUpdate, updateNumber]);

  // 假裝的 socket
  // useEffect(() => {
  //   const a = fakeSocketValue;
  //   // const a = "651e4fef8ff1ce0eaea69ea4";

  //   if (dbMatchesData) {
  //     const b = dbMatchesData.map((match) => {
  //       if (match._id == a) {
  //         match.team_A_score = 99;
  //       }
  //       return match;
  //     });
  //     // console.log("b", b);
  //     setDbMatchesData([...b]);
  //   }
  // }, [fakeSocket]);

  // 右側顯示 matches
  const onHandleMatchBlockOpen = (id) => {
    setNowPointId(id.toString());
    setIsExpanded(true);
  };

  const onHandleMatchBlockClose = () => {
    setNowPointId("");
    setIsExpanded(false);
  };

  // 處理 players array to string
  const onHandlePlayersArrayToString = (players) => {
    const playersReducer = players?.reduce((acc, curr, index) => {
      if (index != players.length - 1) {
        const nowPlayerName = curr.name + ",";
        acc += nowPlayerName;
      } else {
        const nowPlayerName = curr.name;
        acc += nowPlayerName;
      }

      return acc;
    }, "");

    // console.log("playersReducer", playersReducer, players.length);
    return !players?.length ? "尚未提交出賽名單" : playersReducer;
  };

  // 處理 point status 中文化
  const onHandlePointStatusTranslation = (status) => {
    const translationMap = {
      preparing: "準備中",
      starting: "進行中",
      finished: "已結束",
    };

    return translationMap[status];
  };

  // 打開 全局修改 Modal 同時關閉 比賽編輯 Drawer
  const handleGameModalOpen = () => {
    if (isEditEnable) {
      onGamesEditModalOpen();
      onGameIdDrawerClose();
    } else {
      toast({
        title: "提示",
        description: `請先開通賽事，完成點數繳納後方可使用編輯功能`,
        position: "top-right",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // 打開 Point Modal 同時關閉 比賽編輯 Drawer
  const handlePointModalOpen = (id) => {
    if (isEditEnable) {
      setNowPointId(id);
      onPointsEditModalOpen();
      onGameIdDrawerClose();
    } else {
      toast({
        title: "提示",
        description: `請先開通賽事，完成點數繳納後方可使用編輯功能`,
        position: "top-right",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // 打開 Match Modal 同時關閉 比賽編輯 Drawer
  const handleMatchModalOpen = (id, currentIndex) => {
    if (isEditEnable) {
      onMatchesEditModalOpen();
      onGameIdDrawerClose();
      setOnEditedMatchId(id);
      setOnEditedMatchIndex(currentIndex);
    } else {
      toast({
        title: "提示",
        description: `請先開通賽事，完成點數繳納後方可使用編輯功能`,
        position: "top-right",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  // 關閉 全局修改 Modal 同時打開 比賽編輯 Drawer
  const handleGameModalClose = () => {
    onGamesEditModalClose();
    onGameIdDrawerOpen(gameId);
    setOpenAndUpdate(!openAndUpdate);
  };
  // 關閉 全局修改 Modal 同時打開 比賽編輯 Drawer
  const handlePointModalClose = () => {
    onPointsEditModalClose();
    onGameIdDrawerOpen(gameId);
    setOpenAndUpdate(!openAndUpdate);
  };
  // 關閉 全局修改 Modal 同時打開 比賽編輯 Drawer
  const handleMatchModalClose = () => {
    onMatchesEditModalClose();
    onGameIdDrawerOpen(gameId);
    setOpenAndUpdate(!openAndUpdate);
  };

  // 關閉 GameDrawer
  const handleGameDrawerClose = () => {
    onGameIdDrawerClose();
    onHandleMatchBlockClose();
  };

  // 更新賽點
  const handlePointUpdate = (point) => {
    const index = dbPointsData.findIndex((item) => item._id === point._id);

    if (index !== -1) {
      const newPointDatas = [...dbPointsData];
      newPointDatas[index].match_datas = point.match_datas;
      newPointDatas[index].is_team_A_abstain = point.is_team_A_abstain;
      newPointDatas[index].is_team_B_abstain = point.is_team_B_abstain;
      newPointDatas[index].team_A_score = point.team_A_score;
      newPointDatas[index].team_B_score = point.team_B_score;
      newPointDatas[index].status = point.status;
      newPointDatas[index].winner = point.winner;
      newPointDatas[index].loser = point.loser;
      setDbPointsData(newPointDatas);
    }
  };

  // 單點 point card
  const PointCard = ({
    id,
    cardType,
    count,
    playerAName,
    playerBName,
    teamAScore,
    teamBScore,
    gameTime,
    gameStatus,
    gamePlace,
    pointNumber,
    gameNumber,
  }) => {
    const [isClicked, setIsClicked] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const cardRef = useRef(null);

    const handleContextMenu = (e) => {
      e.preventDefault(); // 防止顯示瀏覽器的右鍵菜單
      setIsClicked(true);
      const left = leftDivRef.current.getBoundingClientRect();

      const rect = cardRef.current.getBoundingClientRect();
      // 過半換邊
      const half = (window.innerWidth - rect.left) / 2;
      const x =
        rect.right - e.clientX >= half
          ? rect.right - e.clientX - 175
          : rect.right - e.clientX - 1;
      const y = rect.top + 10 * (count + 1);

      setMousePosition({ x: x, y: y });
    };

    const handleMouseLeave = () => {
      setIsClicked(false);
    };

    return (
      <>
        <div
          ref={cardRef}
          className="group flex flex-col w-full hover:bg-primary_content_bg_100 border-b-[1px] border-content_bg_200 cursor-pointer"
          style={{
            backgroundColor:
              id == nowPointId ? "rgb(234, 242, 246)" : "rgb(247,247,247)",
          }}
          onClick={() => {
            if (cardType == "point") onHandleMatchBlockOpen(id);
          }}
          onContextMenu={handleContextMenu}
          onMouseEnter={() => setNowPointId(id)}
          onMouseLeave={handleMouseLeave}
        >
          {/* 比賽編號加上第幾點 */}
          <div className="w-full px-4 py-2 group-hover:bg-primary_content_bg_100">
            <span>
              {gameNumber}-{pointNumber}
            </span>
          </div>
          {/* 在悬停时显示的新div */}
          {isClicked && (
            <div
              className="absolute flex flex-col w-[11rem] h-max text-white bg-text_color_500 rounded-t rounded-b"
              style={{
                right: mousePosition.x,
                top: mousePosition.y,
              }}
              // style={{ left: 0, top: 0 }}
            >
              <span
                className="hover:bg-primary_500 rounded-t rounded-b p-2"
                onClick={() => handlePointModalOpen(id)}
              >
                編輯賽點
              </span>
              <span className="hover:bg-primary_500 rounded-t rounded-b p-2">
                下載計分表
              </span>
            </div>
          )}
          {/*  */}
          <div className="flex flex-col w-full h-max text-base font-bold group-hover:bg-primary_content_bg_100 px-4 py-2 gap-1">
            <div className="flex border-b-[1px] border-content_bg_200 border-dotted justify-between items-center">
              <div className="flex w-[40%] justify-start">
                <span>{playerAName}</span>
              </div>
              <div className="flex w-[20%] max-w-[20%] justify-center overflow-hidden">
                <span className="whitespace-nowrap overflow-hidden overflow-ellipsis">
                  {teamAScore} : {teamBScore}
                </span>
              </div>
              <div className="flex w-[40%] justify-end">
                <span>{playerBName}</span>
              </div>
            </div>
            <div className="flex w-full h-max text-xs font-normal justify-between items-center">
              <div className="flex w-[40%] justify-start">
                <span>{gameTime}</span>
              </div>
              <div
                className={`flex w-max h-max ${
                  gameStatus == "已結束"
                    ? "bg-text_color_300 text-white"
                    : gameStatus == "進行中"
                    ? "bg-success_color_300 text-white"
                    : "bg-primary_200 text-white"
                } rounded justify-center p-1`}
              >
                <span>{gameStatus}</span>
              </div>
              <div className="flex w-[40%] justify-end">
                <span>{gamePlace}</span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };
  // 單點 point card
  const MatchCard = ({
    id,
    count,
    playerAName,
    playerBName,
    teamAScore,
    teamBScore,
    gameTime,
    gameStatus,
    gamePlace,
    gameNumber,
  }) => {
    const [isClicked, setIsClicked] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const mCardRef = useRef(null);

    const handleContextMenu = (e) => {
      e.preventDefault(); // 防止顯示瀏覽器的右鍵菜單
      setIsClicked(true);
      const left = leftDivRef.current.getBoundingClientRect();

      const rect = mCardRef.current.getBoundingClientRect();
      const half = (window.innerWidth - rect.left) / 4;
      const x =
        e.clientX - rect.left >= half
          ? e.clientX - rect.left - 175
          : e.clientX - rect.left;
      const y = e.clientY - rect.top + 80 * (count + 1);

      // console.log(
      //   "Card's top-left corner coordinates (x, y):",

      //   rect.left,
      //   rect.top,
      //   e.clientX,
      //   e.clientY,
      //   window.innerWidth
      // );

      setMousePosition({ x: x, y: y });
    };

    const handleMouseLeave = () => {
      setIsClicked(false);
    };

    return (
      <>
        <div
          ref={mCardRef}
          className="group flex flex-col w-full bg-white hover:bg-primary_content_bg_100 border-b-[1px] border-content_bg_200 cursor-pointer"
          onContextMenu={handleContextMenu}
          onMouseLeave={handleMouseLeave}
          onClick={() => {
            setFakeSocket(!fakeSocket);
            setFakeSocketValue("651e4fef8ff1ce0eaea69ea3");
          }}
        >
          {/* 比賽編號加上第幾點 */}
          <div className="w-full px-4 py-2 group-hover:bg-primary_content_bg_100">
            <span>{gameNumber}</span>
          </div>
          {/* 在悬停时显示的新div */}
          {isClicked && (
            <div
              className="absolute flex flex-col w-[11rem] h-max text-white bg-text_color_500 rounded-t rounded-b"
              style={{
                left: mousePosition.x,
                top: mousePosition.y,
              }}
              // style={{ left: 0, top: 0 }}
            >
              <span
                className="hover:bg-primary_500 rounded-t rounded-b p-2"
                onClick={() => handleMatchModalOpen(id, count)}
              >
                編輯賽局
              </span>
            </div>
          )}
          {/*  */}
          <div className="flex flex-col w-full h-max text-base font-bold bg-content_bg_100 group-hover:bg-primary_content_bg_100 px-4 py-2 gap-1">
            <div className="flex border-b-[1px] border-content_bg_200 border-dotted justify-between items-center">
              <div className="flex w-[40%] justify-start">
                <span className="whitespace-normal break-all">
                  {playerAName}
                </span>
              </div>
              <div className="flex w-[20%] max-w-[20%] justify-center overflow-hidden">
                <span className="whitespace-nowrap overflow-hidden overflow-ellipsis">
                  {teamAScore} : {teamBScore}
                </span>
              </div>
              <div className="flex w-[40%] justify-end">
                <span className="whitespace-normal break-all">
                  {playerBName}
                </span>
              </div>
            </div>
            {/* 加入進行中 row 標註 */}
            <div className="flex w-full h-max text-xs font-normal justify-between items-center">
              <div className="flex w-[40%] justify-start">
                <span>{gameTime}</span>
              </div>
              <div
                className={`flex w-max h-max ${
                  gameStatus == "已結束"
                    ? "bg-text_color_300 text-white"
                    : gameStatus == "進行中"
                    ? "bg-success_color_300 text-white"
                    : "bg-primary_200 text-white"
                } rounded justify-center p-1`}
              >
                <span>{gameStatus}</span>
              </div>
              <div className="flex w-[40%] justify-end">
                <span>{gamePlace}</span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <>
      <GameEditModal
        isModalOpen={isGamesEditModalOpen}
        onModalClose={handleGameModalClose}
        id={gameId}
      />
      <PointEditModal
        isModalOpen={isPointsEditModalOpen}
        onModalClose={handlePointModalClose}
        id={nowPointId}
      />
      <MatchEditModal
        isModalOpen={isMatchesEditModalOpen}
        onModalClose={handleMatchModalClose}
        id={onEditedMatchId}
        currentIndex={onEditedMatchIndex}
        handleModalUpdate={handlePointUpdate}
      />
      <Drawer
        // 從父元素傳入 onClose Function
        onClose={handleGameDrawerClose}
        isOpen={isGameIdDrawerOpen}
        size={isExpanded ? "xl" : "sm"}
      >
        <DrawerOverlay />
        <DrawerContent>
          <DrawerBody padding="0px">
            <div className="flex w-[100%] h-[100%] bg-content_bg_100 overflow-auto">
              {/* left matches */}
              <div
                ref={leftDivRef}
                className={`flex flex-col ${
                  isExpanded ? "w-[50%]" : "w-0"
                } h-[100%]`}
              >
                {/* matches 區塊 */}
                <div className="flex flex-col w-full h-max text-text_color_800 text-base">
                  {/* 局數 */}
                  <div className="flex w-full h-max bg-primary_content_bg_100 justify-between items-center px-4 py-2">
                    <span>
                      賽局數（{dbMatchesData ? dbMatchesData.length : 0}）
                    </span>
                    <ArrowRightIcon
                      className="w-4 h-4 hover:text-primary_content_bg_400 cursor-pointer"
                      onClick={onHandleMatchBlockClose}
                    />
                  </div>
                  {/* 分辨是哪一隊伍 */}
                  <div className="flex w-full h-max text-base font-bold border-y-[1px] border-primary_content_bg_400 justify-between px-4 py-2">
                    <div className="flex w-[40%] justify-start">
                      <span>{gameTeamAName}</span>
                    </div>
                    <div className="flex w-[20%] justify-center">
                      <span>VS</span>
                    </div>
                    <div className="flex w-[40%] justify-end">
                      <span>{gameTeamBName}</span>
                    </div>
                  </div>
                  {/* 放局數的地方 */}
                  <div
                    className={`flex flex-col w-full h-max transition-all duration-1500 overflow-auto`}
                  >
                    {dbMatchesData &&
                      dbMatchesData.map((match, mIdx) => (
                        <MatchCard
                          key={mIdx}
                          id={nowPointId} // point id
                          count={mIdx}
                          cardType="match"
                          gameNumber={
                            dbGameData?.game_number + "-" + (mIdx + 1)
                          }
                          playerAName={onHandlePlayersArrayToString(
                            nowPointData?.team_A_players
                          )}
                          playerBName={onHandlePlayersArrayToString(
                            nowPointData?.team_B_players
                          )}
                          teamAScore={match.team_A_score}
                          teamBScore={match.team_B_score}
                          gameTime={
                            nowPointData?.time_id
                              ? nowPointData?.time_id.time_name
                              : "尚未輸入時間"
                          }
                          gameStatus={onHandlePointStatusTranslation(
                            match.winner !== ""
                              ? "finished"
                              : nowPointData?.currentMatchIndex === mIdx
                              ? "starting"
                              : "preparing"
                          )}
                          gamePlace={
                            nowPointData?.place_id
                              ? nowPointData?.place_id.place_name
                              : "尚未輸入場地"
                          }
                        />
                      ))}
                  </div>
                </div>
              </div>
              {/* Right */}
              <div
                className={`flex flex-col ${
                  isExpanded ? "w-1/2" : "w-full"
                } h-[100%] bg-content_bg_100 shadow-matchCardDrawer`}
                // onClick={handleRightDivClick}
              >
                {/* 標題加上 X */}
                <div className="flex w-full h-max bg-primary_500 text-white font-bold justify-between items-center p-2">
                  <span>比賽卡片1</span>
                  <XMarkIcon
                    className="w-4 h-4 hover:text-primary_content_bg_400 cursor-pointer"
                    onClick={onGameIdDrawerClose}
                  />
                </div>
                {/* 比賽名稱 */}
                <div className="flex w-full h-max bg-primary_200 text-primary_500 text-lg font-bold justify-start items-center p-4 gap-4">
                  {/* <div className="flex w-12 h-12 text-white rounded justify-center items-center p-2">
                  <FlagIcon className="w-8 h-8" />
                </div> */}
                  {/* 可能過長預備的跑馬燈區塊 */}
                  <div className="marquee-container">
                    <span className={`${isStartMarquee ? "marquee-text" : ""}`}>
                      {gameName}
                    </span>
                  </div>
                </div>
                {/* 勝負方、隊伍名稱、隊伍分數 */}
                <div className="flex w-full h-[10rem] bg-white text-primary_500 text-xl font-bold justify-start items-center">
                  {/* 勝負方 */}
                  <div className="flex flex-col w-[15%] h-full bg-content_bg_0">
                    <div className="flex flex-col w-full h-1/2 border-b-[1px] border-l-[1px] border-content_bg_200 justify-center items-center p-2">
                      {gameWinnerBlock[0]}
                    </div>
                    <div className="flex flex-col w-full h-1/2 border-b-[1px] border-l-[1px] border-content_bg_200 justify-center items-center p-2">
                      {gameWinnerBlock[1]}
                    </div>
                  </div>
                  {/* 隊伍名稱 */}
                  <div className="w-[65%] h-full bg-content_bg_0">
                    <div className="flex flex-col w-full h-1/2 border-b-[1px] border-l-[1px] border-content_bg_200 justify-center items-start p-2">
                      {gameTeamAName}
                    </div>
                    <div className="flex flex-col w-full h-1/2 border-b-[1px] border-l-[1px] border-content_bg_200 justify-center items-start p-2">
                      {gameTeamBName}
                    </div>
                  </div>
                  {/* 隊伍分數 */}
                  <div className="w-[20%] h-full bg-content_bg_0">
                    <div className="flex flex-col w-full h-1/2 border-b-[1px] border-l-[1px] border-content_bg_200 justify-center items-center p-2">
                      {gameTeamAScore}
                    </div>
                    <div className="flex flex-col w-full h-1/2 border-b-[1px] border-l-[1px] border-content_bg_200 justify-center items-center p-2">
                      {gameTeamBScore}
                    </div>
                  </div>
                </div>
                {/* 其餘比賽資訊 */}
                <div className="flex flex-col w-full h-max bg-content_bg_100 text-primary_500 text-base font-bold justify-start items-center">
                  {/* 比賽狀態 */}
                  <div className="flex w-full h-max bg-content_bg_100 justify-start items-center px-4 pt-4 gap-2">
                    <div className="flex w-max h-[2rem] rounded-[33px] bg-green-100 justify-center items-center p-2">
                      局數制
                    </div>
                    <div className="flex w-max h-[2rem] rounded-[33px] bg-green-100 justify-center items-center p-2">
                      比賽耗時
                    </div>
                  </div>
                  {/* 比賽時間、場地、備註 */}
                  <div className="flex flex-col w-full h-max text-text_color_300 font-normal px-4 pt-2 pb-4">
                    {/* 時間 */}
                    <div className="flex w-full h-8 items-center">比賽時間</div>
                    <div className="flex w-full h-8 text-text_color_500 border-b-[1px] border-content_bg_200 items-center px-4 py-1">
                      {gameGameTime}
                    </div>
                    {/* 場地 */}
                    <div className="flex w-full h-8 items-center">比賽場地</div>
                    <div className="flex w-full h-8 text-text_color_500 border-b-[1px] border-content_bg_200 items-center px-4 py-1">
                      {gameGamePlace}
                    </div>
                    {/* 備註 */}
                    <div className="flex w-full h-8 items-center">備註</div>
                    <div className="flex w-full h-max text-text_color_500 border-b-[1px] border-content_bg_200 items-start px-4 py-1 gap-2">
                      <div className="w-max min-h-[2rem]">{gameGameMemo}</div>
                    </div>
                    <div className="flex w-full h-max text-primary_500 items-center pt-4">
                      <div
                        className="flex w-full h-10 bg-white hover:bg-primary_content_bg_100 border-[1px] border-primary_200 hover:border-white rounded justify-center items-center p-2 gap-2 cursor-pointer"
                        onClick={handleGameModalOpen}
                      >
                        <PencilIcon className="w-4 h-4" />
                        <span>全局修改</span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Points 區塊 */}
                <div className="flex flex-col w-full h-max text-text_color_800 text-base">
                  {/* 局數 */}
                  <div className="flex w-full h-max bg-primary_content_bg_100 px-4 py-2">
                    賽點數（{pointsCount ? pointsCount : 0}）
                  </div>
                  {/* 分辨是哪一隊伍 */}
                  <div className="flex w-full h-max text-base font-bold border-y-[1px] border-primary_content_bg_400 justify-between px-4 py-2">
                    <div className="flex w-[40%] justify-start">
                      <span>{gameTeamAName}</span>
                    </div>
                    <div className="flex w-[20%] justify-center">
                      <span>VS</span>
                    </div>
                    <div className="flex w-[40%] justify-end">
                      <span>{gameTeamBName}</span>
                    </div>
                  </div>
                  {/* 放局數的地方 */}
                  <div
                    className={`flex flex-col w-full h-max transition-all duration-1500 overflow-auto`}
                  >
                    {dbPointsData &&
                      dbPointsData.map((point, pIdx) => (
                        <PointCard
                          key={pIdx}
                          id={point._id}
                          cardType="point"
                          playerAName={onHandlePlayersArrayToString(
                            point.team_A_players
                          )}
                          playerBName={onHandlePlayersArrayToString(
                            point.team_B_players
                          )}
                          teamAScore={point.team_A_score}
                          teamBScore={point.team_B_score}
                          gameNumber={dbGameData?.game_number}
                          pointNumber={point.point_number}
                          gameTime={
                            point.time_id
                              ? point.time_id.time_name
                              : "尚未輸入時間"
                          }
                          gameStatus={onHandlePointStatusTranslation(
                            point.game_status
                          )}
                          gamePlace={
                            point.place_id
                              ? point.place_id.place_name
                              : "尚未輸入場地"
                          }
                          // ref={(ref) => handleCardRef(ref, point._id)} // 將 ref 傳遞到 yourCallbackFunction
                        />
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export default GameIdDrawer;
