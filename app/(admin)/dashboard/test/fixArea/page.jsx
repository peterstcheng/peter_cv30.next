"use client";
// ----------- React 原生 -----------
import React, { useState, useEffect, useCallback } from "react";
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
import GameIdDrawer from "@/components/dashboard/gameManage/gameIdDrawer.jsx";
import RankTable from "@/components/mui/RankTable.jsx";
// 資料搜尋中的 旋轉圈圈
import LoadingSymbol from "@/components/dashboard/thereIsNoDatas/loadingSymbol.jsx";
import AutoInputSelect4ScheAndTypeG from "@/components/mui/AutoInputSelect4ScheAndTypeG.jsx";
import { Schedule } from "@icon-park/react";
// ----------- 自製 -----------

// 比賽管理頁面
function page() {
  // 取得 cookie 中的 enent_id
  const { event_id } = getCookies();

  // 賽程 -> 透過 event_id 找到的 schdules(賽程)，並且格式化成 autoInputSelect 可以用的 格式
  const [scheduleList, setScheduleList] = useState([]);
  // 賽程 -> 當前選擇的 schedule_id
  const [nowScheduleId, setNowScheduleId] = useState("");
  // 賽程 -> 當前選擇的 schedule_id name 顯示在 auto input defaultValue
  const [nowScheduleName, setNowScheduleName] = useState("");

  // 賽制組合 -> 透過 nowScheduleId 找到的 typesGroup(賽制組合) tags
  const [typesTags, setTypesTags] = useState([]);
  // 賽制組合 -> 當前選擇的 tag_id
  const [nowTagId, setNowTagId] = useState("");
  // 賽制組合 -> 當前選擇的 tag_name 顯示在 auto input defaultValue
  const [nowTagName, setNowTagName] = useState("");

  // 比賽（game）-> 存取當前尚未群組化的 games
  const [dbGames, setDbGames] = useState([]);
  // 比賽（game）-> DB games 分頁 find_index
  const [dbGamesPageIndex, setDbGamesPageIndex] = useState(0);
  // 比賽（game）-> 存取當前群組化的 games
  const [groupedGames, setGroupedGames] = useState([]);

  // 賽程 -> 透過 enent_id 找到所有賽程
  useEffect(() => {
    async function findSchedules() {
      try {
        // 查詢資料
        const dbSchedules = await getNodeApi(
          `/api/schedules/findall/${event_id}`
        );
        const schedules = dbSchedules.data.data;
        // console.log("格式化前的 schedule", schedules);
        // 格式化成 AutoInputSelect 可以用的 格式
        const _schedule4AutoOptions = schedules.map((schedule) => {
          return {
            _id: schedule._id,
            name: schedule.name,
            type: "schedule_id",
          };
        });
        // console.log("格式化後的 schedule", _schedule4AutoOptions);

        // 紀錄 schedule state 給 auto 當 option 資料 arr
        setScheduleList([..._schedule4AutoOptions]);
        // 預設第一組 schedule 為目前選擇的 id
        setNowScheduleId(schedules[0]._id.toString());
        // 預設第一組 schedule 為目前選擇的 name，給 auto 當 default
        setNowScheduleName(schedules[0].name);
      } catch (err) {
        console.log("err", err);
        alert("賽程資料資料查詢錯誤");
      }
    }

    if (event_id) findSchedules();
  }, [event_id]);

  // 賽制組合 ->  透過 scheduleId 透過 event_id 找到所有 typesGroup tags
  useEffect(() => {
    async function findTypesGroup() {
      try {
        const dbTypesGroups = await getNodeApi(
          `/api/typesGroup/bySchedule/${nowScheduleId}`
        );
        const tags = dbTypesGroups.data.data;
        console.log("tags", tags);
        // 格式化成 AutoInputSelect 可以用的 格式
        const _tag4AutoOptions = tags.map((tag) => {
          return {
            _id: tag._id,
            name: tag.name,
            type: "tag_id",
          };
        });
        setTypesTags([..._tag4AutoOptions]);
        // 預設第一組 tag 為目前選擇的 id
        const firstTagId = tags[0]._id.toString();
        const firstTagName = tags[0].name;
        setNowTagId(firstTagId);
        setNowTagName(firstTagName);

        // 還需要修正
        // setDbGamesPageIndex(0);
      } catch (err) {
        console.log("err", err);
        alert("賽制組合資料資料查詢錯誤");
      }
    }

    if (nowScheduleId) findTypesGroup();
  }, [nowScheduleId]);

  // 比賽（game）->  透過 typesGroup_id 找到並儲存 games
  useEffect(() => {
    // console.log("change tags");
    async function getDbGames() {
      try {
        // 當查詢 dbGames 的 分頁index 不等於 -1 及還沒查到最後一頁就繼續查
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
        alert("比賽資料資料查詢錯誤");
      }
    }
    if (nowTagId) getDbGames();
  }, [nowTagId, dbGamesPageIndex]);

  // 比賽（game）->   當 dbGames 改變時，資料重新整理，並 grouping games
  useEffect(() => {
    // basic games 對應的 players map
    // 循環賽的對應表，包含 0 的起始位（不是選手）[0,p1,p2,p3...]
    const playersMap = {
      3: [0, 1, 2, 3],
      6: [0, 1, 2, 3, 4],
      10: [0, 1, 2, 3, 4, 5],
      15: [0, 1, 2, 3, 4, 5, 6],
    };

    // 格式化處理資料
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

    // 初始資料
    let sectionArr = [];
    let sectionName = "";
    let sectionId = "";
    let imagePath = "";
    let isDouble;
    let isCycle;
    let playerCount;
    let order = "";

    // console.log("dbG2", dbGames);

    if (dbGamesPageIndex == -1) {
      const datas = dbGames.reduce((acc, curr, idx) => {
        // game 的 gamesGroup_id
        const { gamesGroup_id } = curr;
        // 從 gamesGroup_id 取出 資料
        const { _id, name, group_type, order: groupOrder } = gamesGroup_id;
        // group_type 是組只有一個資料的陣列，從中取出資料
        const {
          image_path,
          isDouble: groupIsDouble,
          isCycle: groupIsCycle,
          basic_games_count,
        } = group_type[0];

        if (!sectionArr.length) {
          // 只有第一個資料會進來
          sectionArr.push(curr);
          sectionName = name;
          sectionId = _id;
          imagePath = image_path;
          isDouble = groupIsDouble;
          isCycle = groupIsCycle;
          playerCount = playersMap[basic_games_count] || [];
          order = groupOrder;
          // console.log("1");
        } else if (
          sectionArr[sectionArr.length - 1].gamesGroup_id._id === _id
        ) {
          // 處理相同 gamesGroup_id._id 的資料
          sectionArr.push(curr);
          // console.log("2");
        } else {
          // 處理不同 gamesGroup_id._id 的資料
          // step1 -> 格式化處理好的資料
          acc.push(processSection(sectionArr));
          // step2 -> 初始劃下一筆資料
          sectionArr = [];
          sectionName = name;
          sectionId = _id;
          imagePath = image_path;
          isDouble = groupIsDouble;
          isCycle = groupIsCycle;
          playerCount = playersMap[basic_games_count] || [];
          order = groupOrder;
          // step3 -> 重複處理資料
          sectionArr.push(curr);
          // console.log("3");
        }

        // 當是最後一組資料時，格式化最後一組處理好的資料
        if (idx === dbGames.length - 1) {
          acc.push(processSection(sectionArr));
        }

        return acc;
      }, []);

      // console.log("datassssss", datas);
      // datas.reverse();

      // 處理排序
      datas.sort((a, b) => {
        // 如果第一個字相同，進一步比較長度，如Ａ、ＡＡ、ＡＢ 之比較
        if (a.order.length < b.order.length) {
          // console.log("2", a.order, b.order, a.order < b.order);
          return -1;
        }
        if (a.order.length > b.order.length) {
          return 1;
        }

        // 如果第一個字不同，直接比較
        if (a.order < b.order) {
          // console.log("1", a.order, b.order, a.order.length < b.order.length);

          return -1;
        }
        if (a.order > b.order) {
          return 1;
        }

        // default return
        return 0;
      });
      setGroupedGames([...datas]);
    }
  }, [dbGamesPageIndex]);

  // 比賽（game）->   當 db games 查詢結束，顯示結果
  useEffect(() => {
    if (dbGamesPageIndex == -1) console.log("處理好的資料", groupedGames);
  }, [dbGamesPageIndex, groupedGames]);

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
    const TableHeadFilter = ({ col1 }) => {
      // 預設的選手名稱，沒有資料就顯示 選擇選手
      let name = "選擇選手";
      let id = "";
      const foundData = datas.find((data) => {
        if (data.team_A_temp_index == col1) {
          return (
            data.team_A_id && data.team_A_id._id !== "646348b61d20426d69215271"
          );
        } else if (data.team_B_temp_index == col1) {
          return (
            data.team_B_id && data.team_B_id._id !== "646348b61d20426d69215271"
          );
        }
      });

      // ? foundData.team_A_previous_index
      //team_A_previous_index

      if (foundData) {
        if (foundData.team_A_temp_index == col1) {
          if (!foundData.team_A_id?.name && team_A_previous_index) {
            name = team_A_previous_index;
          } else {
            name = foundData.team_A_id?.name;
          }
        } else {
          if (!foundData.team_A_id?.name && team_A_previous_index) {
            name = team_B_previous_index;
          } else {
            name = foundData.team_B_id?.name;
          }
        }
        id =
          (foundData.team_A_temp_index == col1
            ? foundData.team_A_id?._id.toString()
            : foundData.team_B_id?._id.toString()) || "選擇選手";
      }
      // console.log("id", a);
      return <div className="flex">{name}</div>;
    };

    // Table box filter 找到隊伍v.s.
    const TableBodyFilter = ({ col1, col2 }) => {
      let status = "準備中";
      let aScore = 0;
      let bScore = 0;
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
          bScore = data.team_B_score;
          gameId = data._id.toString();
        }
      });
      // console.log("id", a);
      return (
        <div
          className={`flex flex-col ${
            status == "準備中" || status == "已結束"
              ? "text-content_bg_200"
              : "text-text_color_500"
          } font-[700] justify-center items-center cursor-pointer`}
          // 點擊展開 編輯比賽 Drawer
          onClick={() => {
            // console.log("id", gameId);
            // setGameId4Drawer(gameId);
            // onFullGameInFoDrawerOpen();
          }}
        >
          <p>{status}</p>
          <p>{aScore + `：` + bScore}</p>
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
                    // console.log("id", groupId);
                    setTeamsCount([...players]);
                    setUpdateGamesGroup([groupId, groupName, order]);
                    onUpdateTeamModalOpen();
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
  return (
    <>
      {dbGamesPageIndex != -1 ? (
        <LoadingSymbol />
      ) : (
        //最外層容器
        <div className="flex flex-col w-full h-full bg-primary_content_bg_100">
          {/* 主要資料容器 */}
          <div
            className={`flex flex-col w-full h-full justify-start items-center overflow-y-auto`}
          >
            {/* 賽程、賽制組合 選擇區塊 */}
            <div
              id="option"
              className="flex w-full h-[4.5rem] justify-start items-center px-4 py-[1.5rem] gap-2"
            >
              {/* 賽程選擇 */}
              <div className="flex w-max font-[700] justify-start items-center gap-2">
                <span className="min-w-max">{`賽程：`}</span>
                <div className="w-[20rem]">
                  <AutoInputSelect4ScheAndTypeG
                    datas={[...scheduleList]}
                    placeholder="請選擇賽程"
                    defaultValue={nowScheduleName}
                    onChange={(type, value) => {
                      // console.log("outtype", type);
                      // console.log("outvalue", value);
                      // onChange 後有值，且與當前選擇的 schedule_id 不同
                      if (value && value._id != nowScheduleId) {
                        console.log("changed");
                        setNowTagId("");
                        setNowTagName("");
                        setDbGamesPageIndex(0);
                        setDbGames([]);
                        setGroupedGames([]);
                        setNowScheduleId(value._id);
                        setNowScheduleName(value.name);

                        // 還需要更新
                        // setIsShowOrder(false);
                        // setGroupOrder([]);
                      }
                    }}
                  />
                </div>
              </div>
              {/* 賽制組合選擇 */}
              <div className="flex w-max font-[700] justify-start items-center gap-2">
                <span className="min-w-max">{`賽制組合：`}</span>
                <div className="w-[20rem]">
                  <AutoInputSelect4ScheAndTypeG
                    datas={[...typesTags]}
                    placeholder="請選擇賽程"
                    defaultValue={nowTagName}
                    onChange={(type, value) => {
                      // console.log("outtype", type);
                      // console.log("outvalue", value);
                      // onChange 後有值，且與當前選擇的 schedule_id 不同
                      if (value && value._id != nowScheduleId) {
                        console.log("type changed");
                        setDbGamesPageIndex(0);
                        setDbGames([]);
                        setGroupedGames([]);
                        setNowTagId(value._id);
                        setNowTagName(value.name);

                        // 還需要修正
                        // setDbGames([]);
                        // setIsShowOrder(false);
                        // setGroupOrder([]);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
            {/* 比賽資料區域 */}
            {!dbGames.length ? (
              // 沒有比賽資料
              <div className="flex flex-col w-full h-full text-text_color_300 justify-center items-center gap-2">
                <Image
                  alt="no_datas"
                  src="/no_datas_icon.svg"
                  width={88}
                  height={86}
                  priority
                />
                <p className="font-[700] text-text_color_100">沒有資料哦!</p>
                <div
                  className="flex min-w-[7rem] h-[2.2rem] rounded-[5px] bg-primary_500 text-content_bg_0 font-[700] text-[13px] justify-center items-center px-2 py-4 cursor-pointer"
                  onClick={() => {
                    onHandleNewGame();
                  }}
                >
                  <p>產生比賽</p>
                </div>
              </div>
            ) : (
              // 有比賽資料
              <div className="flex flex-col w-full h-full bg-white px-4 gap-4 overflow-auto">
                {groupedGames.map((game, gIdx) => (
                  <div key={gIdx} className="flex flex-col py-2">
                    <div className="flex">
                      <div className="flex w-[70%] justify-start items-center">
                        <Image
                          alt="icon"
                          src={game.image_path}
                          width={24}
                          height={24}
                        />
                        <p className="font-[700] tracking-wider">
                          {game.name + "#" + game.order}
                        </p>
                      </div>
                      <div className="flex w-[30%] justify-end items-center gap-1">
                        <div className="flex w-[1px] h-[80%] bg-text_color_100"></div>
                      </div>
                    </div>
                    <div className="flex gap-8 pt-8">
                      <div className={`flex w-full bg-white overflow-auto`}>
                        {game.isCycle ? (
                          game.playerCount.map((player, pIdx) => {
                            return <div key={pIdx}>123</div>;
                          })
                        ) : (
                          <div key={gIdx}>456</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default page;
