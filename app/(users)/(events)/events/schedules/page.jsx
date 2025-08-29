"use client";
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useContext,
} from "react";
import Image from "next/image.js";

import TypeGroupBlock from "@/components/user/search/schedules/TypeGroupBlock.jsx";
import AutoInputSelect4SearchBySchedule from "@/components/mui/AutoInputSelect4SearchBySchedule.jsx";

import RankTable from "@/components/user/search/ranks/RankTable.jsx";
import RankBlock from "@/components/user/search/ranks/RankBlock.jsx";

import { useRouter, useSearchParams } from "next/navigation.js";

// socket 相關
import { useRecoilState, useRecoilValue } from "recoil";
import webSocket from "socket.io-client";
import { defaultSocket } from "@/atoms/socket.js";

import { getNodeApi, postNodeApi } from "@/lib/frontApi";
import { setCookie, getCookie } from "cookies-next";
import { Round } from "@icon-park/react";
import RoundsGameCard from "@/components/dashboard/test_games/RoundsGameCard";
import PointMatchDatasModal from "@/components/mui/PointMatchDatasModal";
import { LayoutContext } from "../layout.js";

function page() {
  // 取得外層 layout 的 eventName 設定方法
  const { setEventName } = useContext(LayoutContext);

  // 取得 eventId
  let event_id = "";

  // 先從網址列取得 eventId
  const searchParams = useSearchParams();
  const tempEventId = searchParams.get("eventId");

  // 查詢 event 資料方法
  async function getEventData() {
    const dbEvent = await getNodeApi(`/api/events/${event_id}`);
    const event = dbEvent.data.data;
    setCookie("userEventName", event.name);
    setEventName(event.name);
  }

  // 檢查網址列有無eventId
  if (!tempEventId) {
    // 若網址列沒有 eventId，則代表是從其他頁面跳轉過來的，直接從 cookie 取得 eventId
    event_id = getCookie("userEventId");
  } else {
    // 若網址列有 eventId，則代表是直接輸入連結過來的，將 eventId 存入 cookie，並查詢 eventName 資料
    event_id = tempEventId;
    setCookie("userEventId", event_id);
    getEventData();
  }
  console.log("event_id", event_id);

  // schedule datas
  const [scheduleDatas, setScheduleDatas] = useState([]);
  // selected schedule
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  // typeGroup datas
  const [typeGroupDatas, setTypeGroupDatas] = useState([]);
  // selected typeGroup
  const [selectedTypeGroup, setSelectedTypeGroup] = useState(null);

  // games
  const [gameDatas, setGameDatas] = useState([]);
  const [dbGames, setDbGames] = useState([]);
  // DB games 分頁 find_index
  const [dbGamesPageIndex, setDbGamesPageIndex] = useState(0);
  const [groupedGames, setGroupedGames] = useState([]);

  // 淘汰賽盒子寬度相關
  const pageRef = useRef(null); // 創建 ref 來引用 DOM 元素 (頁面大小的參照物)
  const [gameBoxWidth, setGamBoxWidth] = useState(0); // game盒子的內容寬度(gamebox扣掉padding)
  const [roundBoxWidth, setRoundBoxWidth] = useState(0); // round盒子的內容寬度
  const [roundBoxPaddingX, setRoundBoxPaddingX] = useState(0); // round盒子的左右邊距

  const [filteredGamesList, setFilteredGamesList] = useState([]);

  const [gameDetailModalopen, setGameDetailModalOpen] = useState(false);
  const [currentGame, setCurrentGame] = useState([]);

  const gameDatasRef = useRef(null);
  const dbGamesRef = useRef(null);

  // // web socket 區域

  // const [ws, setWs] = useState(null);
  // // socket url
  // const socketUrl = useRecoilValue(defaultSocket);

  // // socket start
  // const connectWebSocket = useCallback(() => {
  //   if (!ws) {
  //     setWs(new webSocket(`${socketUrl}`));
  //   }
  // }, [ws]);

  // useEffect(() => {
  //   connectWebSocket();
  //   return () => {
  //     if (ws) {
  //       ws.close();
  //     }
  //   };
  // }, [connectWebSocket, ws]);

  // useEffect(() => {
  //   if (ws) {
  //     //連線成功在 console 中打印訊息
  //     console.log("success connect!");
  //     //設定監聽
  //     initWebSocket();
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [ws]);

  // // WebSocket 初始化與事件監聽
  // const initWebSocket = () => {
  //   if (ws) {
  //     // 確保只註冊一次監聽器
  //     ws.on("gameUpdated", (data) => {
  //       const _wsGameData = data.datas._doc || data.datas;
  //       console.log("接收到的比賽資料", _wsGameData);

  //       const gamesToUpdate = JSON.parse(JSON.stringify(dbGamesRef.current));
  //       const a = gamesToUpdate.map((game) => {
  //         if (game._id == _wsGameData._id) {
  //           return _wsGameData;
  //         }
  //         return game;
  //       });
  //       setDbGames([...a]);
  //     });

  //     ws.on("gameStatuScoreUpdated", (data) => {
  //       const _wsGameData = data.datas._doc || data.datas;
  //       console.log("接收到的比賽資料", _wsGameData);

  //       // 循環賽更新gameDatas
  //       if (_wsGameData.gamesGroup_id.group_type[0].isCycle) {
  //         const gameDatasToUpdate = JSON.parse(
  //           JSON.stringify(gameDatasRef.current)
  //         );

  //         // 遍歷 gameDatasToUpdate
  //         const updatedGameDatas = gameDatasToUpdate.map((gamesGroup) => {
  //           // 先用 gamesGroup id 找到對應的賽程
  //           if (gamesGroup.gamesGroup_id === _wsGameData.gamesGroup_id._id) {
  //             // 遍歷並找到對應的輪次
  //             gamesGroup.datas = gamesGroup.datas.map((round) => {
  //               // 遍歷該輪次中的所有比賽
  //               round.games.forEach((game) => {
  //                 // 當找到對應的比賽時更新分數和狀態
  //                 if (game.game_id === _wsGameData._id) {
  //                   game.game_status = _wsGameData.game_status;
  //                   game.team_A_score = _wsGameData.team_A_score;
  //                   game.team_B_score = _wsGameData.team_B_score;

  //                   // 更新後跳出該比賽的遍歷
  //                   return; // 停止遍歷其他比賽
  //                 }
  //               });
  //               return round; // 返回更新後的回合資料
  //             });
  //           }
  //           return gamesGroup; // 返回更新後的賽程資料
  //         });

  //         // 更新 gameDatas
  //         setGameDatas(updatedGameDatas);
  //       } else {
  //         const gamesToUpdate = JSON.parse(JSON.stringify(dbGamesRef.current));

  //         const updatedGameDatas = gamesToUpdate.map((game) => {
  //           if (game._id === _wsGameData._id) {
  //             game.game_status = _wsGameData.game_status;
  //             game.team_A_score = _wsGameData.team_A_score;
  //             game.team_B_score = _wsGameData.team_B_score;
  //             return game;
  //           }
  //           return game;
  //         });
  //         setDbGames(updatedGameDatas);
  //       }
  //     });

  //     return () => {
  //       ws.off("gamesUpdated");
  //       ws.off("gameStatuScoreUpdated");
  //     };
  //   }
  // };

  // // 在 WebSocket 連接成功後再初始化事件
  // useEffect(() => {
  //   if (ws) {
  //     console.log("success connect");
  //     initWebSocket();
  //   }
  // }, [ws]);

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

  useEffect(() => {
    dbGamesRef.current = dbGames;
  }, [dbGames]);

  useEffect(() => {
    gameDatasRef.current = gameDatas;
  }, [gameDatas]);

  useEffect(() => {
    // use getNodeApi to get data
    async function httpFindAllSchedule() {
      try {
        const schedules = await getNodeApi(
          `/api/schedules/findAll/${event_id}`
        );
        const datas = schedules.data.data.reverse();
        datas.sort((a, b) => a.name.localeCompare(b.name));
        // console.log("datas", datas);

        const formatSchedules = datas
          .filter((data) => data.is_gamesGroup_complete !== false)
          .map((data, idx) => ({
            _id: data._id,
            name: data.name,
            type: "schedule",
          }));
        // console.log("formatSchedules", formatSchedules);
        setScheduleDatas([...formatSchedules]);
        setSelectedSchedule(formatSchedules[0]);
      } catch (err) {
        console.log(err);
        // toast({
        //   title: "獲取賽程失敗",
        //   description: "請稍後重新嘗試",
        //   position: "top-right",
        //   status: "warning",
        //   duration: 3000,
        //   isClosable: true,
        // });
      }
    }
    httpFindAllSchedule();
  }, [event_id]);

  useEffect(() => {
    // use getNodeApi to get data
    async function httpFindAllTypeGroup() {
      try {
        const typeGroups = await getNodeApi(
          `/api/typesGroup/bySchedule/${selectedSchedule._id}`
        );
        const datas = typeGroups.data.data;
        // datas.sort((a, b) => a.name.localeCompare(b.name));
        // console.log("datas", datas);

        const formatTypeGroups = datas.map((data, idx) => ({
          _id: data._id,
          name: data.name,
          type: "typeGroup",
        }));
        // console.log("formatTypeGroups", formatTypeGroups);
        setTypeGroupDatas([...formatTypeGroups]);
        setSelectedTypeGroup(formatTypeGroups[0]);
      } catch (err) {
        console.log(err);
        // toast({
        //   title: "獲取賽程失敗",
        //   description: "請稍後重新嘗試",
        //   position: "top-right",
        //   status: "warning",
        //   duration: 3000,
        //   isClosable: true,
        // });
      }
    }
    if (selectedSchedule) {
      httpFindAllTypeGroup();
    }
  }, [selectedSchedule]);

  useEffect(() => {
    let isCancelled = false;

    async function fetchAllGames() {
      try {
        let index = 0;
        let allGames = [];

        while (index !== -1 && !isCancelled) {
          const res = await postNodeApi("/api/games/byTypesGroup", {
            typesGroup_id: selectedTypeGroup._id,
            find_index: index,
          });

          const fetchedGames = res.data.data;
          allGames = allGames.concat(fetchedGames);

          index = res.data.next_index;
        }

        if (!isCancelled) {
          setDbGames(allGames);
          setDbGamesPageIndex(index); // 可以設為 -1 表示抓完了
        }
      } catch (err) {
        console.log("err", err);
      }
    }

    if (selectedTypeGroup) {
      fetchAllGames(); // 初次載入

      const interval = setInterval(() => {
        fetchAllGames(); // 每 60 秒重抓
      }, 60000);

      return () => {
        isCancelled = true;
        clearInterval(interval);
      };
    }
  }, [selectedTypeGroup, dbGamesPageIndex]);

  // 當 dbGames 改變時，資料重新整理，並 grouping games
  useEffect(() => {
    // basic games 對應的 players map
    // 循環賽的對應表，包含 0 的起始位（不是選手）[0,p1,p2,p3...]
    const playersMap = {
      3: [0, 1, 2, 3],
      6: [0, 1, 2, 3, 4],
      10: [0, 1, 2, 3, 4, 5],
      15: [0, 1, 2, 3, 4, 5, 6],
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

  // 使用 getNodeApi(`/api/games/byTypesGroupForShow/${selectedTypeGroup._id}`);
  useEffect(() => {
    // use getNodeApi to get data
    async function httpFindAllTypeGroup() {
      try {
        const typeGroups = await getNodeApi(
          `/api/games/byTypesGroupForShow/${selectedTypeGroup._id}`
        );
        const datas = typeGroups.data.data;
        // datas.sort((a, b) => a.name.localeCompare(b.name));
        // console.log("datas", datas);
        setGameDatas([...datas]);
      } catch (err) {
        console.log(err);
        // toast({
        //   title: "獲取賽程失敗",
        //   description: "請稍後重新嘗試",
        //   position: "top-right",
        //   status: "warning",
        //   duration: 3000,
        //   isClosable: true,
        // });
      }
    }
    if (selectedSchedule) {
      httpFindAllTypeGroup();
    }
  }, [selectedTypeGroup]);

  // 監控 groupedGames 或 gameDatas 的變化
  useEffect(() => {
    // 在 useEffect 中重新計算 filteredGamesList，並覆蓋舊的狀態
    const newFilteredGamesList = gameDatas.map((g) => {
      const filteredGames = groupedGames.find(
        (game) => game.id === g.gamesGroup_id
      );
      return { ...g, filteredGames };
    });

    // 設置過濾後的結果，這會替換掉舊的狀態
    setFilteredGamesList(newFilteredGamesList);
  }, [groupedGames, gameDatas]); // 依賴 groupedGames 和 gameDatas

  // handle select schedule
  const handleSelectSchedule = (type, newValue) => {
    // console.log("selectedSchedule", newValue);
    newValue.name = newValue.label;
    setSelectedSchedule(newValue);
  };

  // handle select typeGroup
  const handleSelectTypeGroup = (type, newValue) => {
    // console.log("selectedTypeGroup", newValue);
    newValue.name = newValue.label;
    setSelectedTypeGroup(newValue);
  };

  // handle GameId Modal Close
  const handleGameIdModalClose = () => {
    setGameDetailModalOpen(false);
  };

  // handle game detail modal
  const handleGameDetailModal = (gameId, game) => {
    setCurrentGame(game ? game : null);
    setGameDetailModalOpen(true);
  };

  return (
    <div
      ref={pageRef}
      className="flex flex-col w-full h-max max-h-full overflow-auto px-4 py-2 gap-8"
    >
      <PointMatchDatasModal
        isModalOpen={gameDetailModalopen}
        onClose={handleGameIdModalClose}
        game={currentGame}
      />
      <div className="flex flex-col w-full my-2 gap-4">
        <AutoInputSelect4SearchBySchedule
          optiondatas={[...scheduleDatas]}
          placeholder="請選擇賽程"
          defaultValue={selectedSchedule ? selectedSchedule.name : ""}
          handleChange={handleSelectSchedule}
        />
        <AutoInputSelect4SearchBySchedule
          optiondatas={[...typeGroupDatas]}
          placeholder="請選擇組別"
          defaultValue={selectedTypeGroup ? selectedTypeGroup.name : ""}
          handleChange={handleSelectTypeGroup}
        />
      </div>
      {filteredGamesList.length !== 0 ? (
        filteredGamesList.map((g, gId) => {
          return (
            <div key={gId} className="flex flex-col w-full h-max">
              <div
                name={g.name}
                className="flex w-full gap-2 mb-4 items-center"
              >
                {g.group_type_image ? (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH}${g.group_type_image}`}
                    alt="ko"
                    width={32}
                    height={32}
                    className="w-8 h-8"
                  />
                ) : null}
                <p className="text-xl font-bold">{g.name}</p>
              </div>
              <div className="flex flex-col w-full h-max gap-4">
                {/* 排名表 */}
                <RankBlock gamesGroup_id={g.gamesGroup_id} />
                {/* 循環賽 */}
                {g.datas.map(
                  (d, dId) =>
                    d.roundValue === 0 && (
                      <TypeGroupBlock
                        key={dId}
                        roundName={
                          d.roundValue
                            ? `第 ${dId + 1} 輪 ： ${d.roundValue * 2} 進 ${
                                d.roundValue
                              } `
                            : "循環賽"
                        }
                        games={[...d.games]}
                      />
                    )
                )}
                {/* 淘汰賽 */}
                {g.filteredGames && !g.filteredGames.isCycle && (
                  <RoundsGameCard
                    data={g.filteredGames}
                    gameBoxWidth={gameBoxWidth}
                    roundBoxWidth={roundBoxWidth}
                    roundBoxPaddingX={roundBoxPaddingX}
                    gameDatas={g}
                    handleGameDetail={handleGameDetailModal}
                    boxIsToggled={gId === 0 ? false : true}
                  />
                )}
              </div>
            </div>
          );
        })
      ) : (
        <div className="flex w-full h-full justify-center items-center">
          <p>尚無賽程資料</p>
        </div>
      )}
    </div>
  );
}

export default page;
