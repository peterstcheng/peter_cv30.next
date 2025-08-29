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
import { Home, Scoreboard } from "@icon-park/react";

import { getNodeApi, postNodeApi, patchNodeApi } from "@/lib/adminApi";
import StatusButton from "@/components/dashboard/overview/game/statusButton.js";
import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";

function GameEditModal({ isModalOpen, onModalClose, id }) {
  // 存取初始化 game 資料
  const [dbGameDatas, setDbGameDatas] = useState(null);
  // default game 資料
  const [defaultGameDatas, setDefaultGameDatas] = useState(null);
  // 要更新的 game 資料
  const [onEdittedGameDatas, setOnEdittedGameDatas] = useState(null);

  // 隊伍資料：存取這個 Game 的 所屬賽程中 所有的 Team
  const [dbTeamList, setDbTeamList] = useState([]);
  // 隊伍資料：winner 候選
  const [winnerPool, setWinnerPool] = useState([]);
  // 隊伍資料：棄權 候選
  const [abstainPool, setAbstainPool] = useState([]);

  // 我想轉移到 atoms 做
  // 時間序列： 因為最後的時間序列會整理成獨立的DB所以可以直接找
  const [dbTimeList, setDbTimeList] = useState([]);
  // 場地序列： 因為最後的場地序列會整理成獨立的DB所以可以直接找
  const [dbPlaceList, setDbPlaceList] = useState([]);

  // 更新畫面
  const [isNeedUpdate, setIsNeedUpdate] = useState(true);

  // game 資料：初始化
  useEffect(() => {
    async function findDbGameDatasById(id) {
      setOnEdittedGameDatas(null);
      const dbGameDatas = await getNodeApi(`/api/games/${id}`);
      setDbGameDatas(dbGameDatas.data.data);
      // console.log("dbGameDatas", dbGameDatas.data.data);
    }

    if (id) findDbGameDatasById(id);
  }, [id, isNeedUpdate]);

  // Game 資料：處理單獨的資料初始化
  useEffect(() => {
    if (dbGameDatas) {
      // 比賽所屬 event_id
      const event_id = dbGameDatas.event_id;
      // 比賽狀態
      const game_status = dbGameDatas.game_status;
      // 比賽編號
      const game_number = dbGameDatas.game_number;
      // 比賽日期
      const game_date = dbGameDatas.game_date;
      // 比賽時間
      const time_id = dbGameDatas.time_id ? dbGameDatas.time_id : "";
      // 比賽場地
      const place_id = dbGameDatas.place_id ? dbGameDatas.place_id : "";
      // A score
      const team_A_id = dbGameDatas.team_A_id;
      // B score
      const team_B_id = dbGameDatas.team_B_id;
      // A score
      const team_A_score = dbGameDatas.team_A_score;
      // B score
      const team_B_score = dbGameDatas.team_B_score;
      // abstain
      const team_A_is_abstain = dbGameDatas.team_A_is_abstain
        ? dbGameDatas.team_A_id.name
        : null;
      // abstain
      const team_B_is_abstain = dbGameDatas.team_A_is_abstain
        ? dbGameDatas.team_B_id.name
        : null;
      // winner
      // 2024-07-31 加入雙方平局判斷
      const winner = dbGameDatas.winner
        ? dbGameDatas.winner == team_A_id._id
          ? { ...team_A_id }
          : dbGameDatas.winner == team_B_id._id
          ? { ...team_B_id }
          : dbGameDatas.winner == "000000000000000000000000"
          ? { name: "雙方平局" }
          : { name: "" }
        : { name: "" };
      // memo
      const memo = dbGameDatas.memo;

      setDefaultGameDatas({
        event_id,
        game_status,
        game_number,
        game_date,
        time_id,
        place_id,
        team_A_id,
        team_B_id,
        team_A_score,
        team_B_score,
        winner,
        winnerPool,
        team_A_is_abstain,
        team_B_is_abstain,
        memo,
      });
      console.log("oo");
    }
  }, [dbGameDatas]);

  // 隊伍資料：處理要顯示的隊伍選單
  useEffect(() => {
    if (dbGameDatas) {
      // 查詢此賽程中所有隊伍
      async function findDbAllTeamsByScheduleId(id) {
        const dbAllTeams = await getNodeApi(`/api/teams/bySchedule/${id}`);
        // console.log("dbAllTeams", dbAllTeams);
        setDbTeamList([...dbAllTeams.data.data]);
      }
      // Game 中的 賽程id
      const _scheduleId = dbGameDatas.schedule_id._id;

      findDbAllTeamsByScheduleId(_scheduleId);
    }
  }, [dbGameDatas]);

  // 隊伍資料：處理 winner abstain 候選
  // 2024-07-31 加入雙方平局選項
  useEffect(() => {
    if (dbGameDatas) {
      const _winnerPool = [
        { _id: dbGameDatas.team_A_id._id, name: dbGameDatas.team_A_id.name },
        { _id: dbGameDatas.team_B_id._id, name: dbGameDatas.team_B_id.name },
        { _id: "000000000000000000000000", name: "雙方平局" },
      ];
      const _abstainPool = [
        { _id: "A", name: dbGameDatas.team_A_id.name },
        { _id: "B", name: dbGameDatas.team_B_id.name },
      ];
      // console.log("_winnerPool", _winnerPool);
      setWinnerPool([..._winnerPool]);
      setAbstainPool([..._abstainPool, { _id: "AB", name: "雙棄" }]);
    }
  }, [dbGameDatas]);

  // onEdittedMatchDatas
  // useEffect(() => {
  //   console.log("onEdittedMatchDatas", defaultGameDatas);
  // }, [defaultGameDatas]);

  // 時間序列：初始化
  useEffect(() => {
    async function findTime() {
      try {
        // 從 place 中 找出 場地陣列
        const dbTimes = await postNodeApi(
          `/api/times/findTimesByEventAndDate`,
          { event_id: dbGameDatas.event_id, time_date: dbGameDatas.game_date }
        );
        const times = dbTimes.data.data;
        const timeList = times.map((time, tIdx) => {
          return {
            _id: time._id,
            name: time.time_name,
            type: "time_id",
          };
        });
        setDbTimeList([...timeList]);

        // console.log("timeList", timeList);
        // console.log("timeIdArr", timeIdArr);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (dbGameDatas) findTime();
  }, [dbGameDatas]);

  // 場地序列：初始化
  useEffect(() => {
    async function findPlace() {
      try {
        // 從 place 中 找出 場地陣列
        const dbPlaces = await getNodeApi(
          `/api/place/findPlacesByEvent/${dbGameDatas.event_id}`
        );
        const places = dbPlaces.data.data;
        //
        const placeNameArr = places.map((place, pIdx) => {
          const _returnData = {
            _id: place._id,
            name: place.place_name,
            type: "place_id",
          };
          return _returnData;
        });
        // console.log("placeNameArr", placeNameArr);
        setDbPlaceList([...placeNameArr]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (dbGameDatas) findPlace();
  }, [dbGameDatas]);

  // 更新比賽資料
  useEffect(() => {
    async function updateGameData() {
      console.log("success", {
        ...onEdittedGameDatas,
      });
    }
    updateGameData();
  }, [onEdittedGameDatas]);

  // 送出變更資料
  const onSubmit = async () => {
    // const { game_status } = defaultGameDatas;

    console.log("前期", {
      ...onEdittedGameDatas,
      // game_status,
    });
    const gameDatas = await patchNodeApi(
      `/api/games/updateGameNew/${id.toString()}`,
      {
        ...onEdittedGameDatas,
        // game_status,
      }
    );
    // setIsNeedUpdate(!isNeedUpdate);
    console.log("成功", {
      ...gameDatas,
    });
    onModalClose();
  };
  // 取消變更資料
  const onCancel = () => {
    setOnEdittedGameDatas(null);
    setIsNeedUpdate(!isNeedUpdate);
    onModalClose();
  };

  // 編輯 Game 資料
  const handleEditGameDatas = async (type, value) => {
    // console.log("type", type);
    console.log("value", value);
    console.log("default", defaultGameDatas, onEdittedGameDatas);

    const score = parseInt(value);
    const isInValidScore = !(score < 0) && !(score > 100);

    // 帶入有問題，需要判斷 onEdittedGameDatas 中有無 選擇
    // let _onEdittedGameDatas = {
    //   ...onEdittedGameDatas,
    //   game_status: defaultGameDatas.game_status,
    //   time_id: defaultGameDatas.time_id ? defaultGameDatas.time_id._id : "",
    //   place_id: defaultGameDatas.place_id ? defaultGameDatas.place_id._id : "",
    // };
    // 修正
    let _onEdittedGameDatas = {
      ...onEdittedGameDatas,
      game_status: defaultGameDatas.game_status,
      time_id: !onEdittedGameDatas
        ? defaultGameDatas.time_id._id
        : !onEdittedGameDatas.time_id
        ? defaultGameDatas.time_id._id
        : onEdittedGameDatas.time_id,
      place_id: !onEdittedGameDatas
        ? defaultGameDatas.place_id._id
        : !onEdittedGameDatas.place_id
        ? defaultGameDatas.place_id._id
        : onEdittedGameDatas.place_id,
    };

    switch (type) {
      case "game_status":
        _onEdittedGameDatas[`game_status`] = value;
        break;
      case "game_number":
        _onEdittedGameDatas[`game_number`] = value;
        break;
      case "time_id":
        _onEdittedGameDatas[`time_id`] = value.team_id;
        break;
      case "place_id":
        _onEdittedGameDatas[`place_id`] = value.team_id;
        break;
      case "team_A_id":
        _onEdittedGameDatas[`team_A_id`] = value.team_id;
        break;
      case "team_B_id":
        _onEdittedGameDatas[`team_B_id`] = value.team_id;
        break;
      case "team_A_score":
        if (isInValidScore)
          _onEdittedGameDatas[`team_A_score`] = parseInt(value);
        break;
      case "team_B_score":
        if (isInValidScore)
          _onEdittedGameDatas[`team_B_score`] = parseInt(value);
        break;
      case "winner":
        _onEdittedGameDatas[`winner`] = value ? value.team_id : "";
        // 設定loser
        // 雙方平局 或 沒有晉級方
        if (
          _onEdittedGameDatas["winner"] === "000000000000000000000000" ||
          !value
        ) {
          _onEdittedGameDatas[`loser`] = "";
        } else {
          // A贏，B為loser
          if (_onEdittedGameDatas.winner == defaultGameDatas.team_A_id._id) {
            _onEdittedGameDatas[`loser`] = defaultGameDatas.team_B_id._id;
            console.log("a win");
          } else {
            // B贏，A為loser
            console.log("b win");
            _onEdittedGameDatas[`loser`] = defaultGameDatas.team_A_id._id;
          }
        }

        break;
      case "team_is_abstain":
        // 當沒有值時，表示雙方都未棄權
        if (!value) {
          _onEdittedGameDatas[`team_A_is_abstain`] = false;
          _onEdittedGameDatas[`team_B_is_abstain`] = false;
        } else {
          // 有選擇棄權方時 將棄權方設為true
          // A隊棄權
          if (value.team_id == "A") {
            _onEdittedGameDatas[`team_A_is_abstain`] = true;
            // B隊棄權
          } else if (value.team_id == "B") {
            _onEdittedGameDatas[`team_B_is_abstain`] = true;
            // 雙棄
          } else if (value.team_id == "AB") {
            _onEdittedGameDatas[`team_A_is_abstain`] = true;
            _onEdittedGameDatas[`team_B_is_abstain`] = true;
          }
        }
        break;
      case "memo":
        _onEdittedGameDatas[`memo`] = value;
        break;
      default:
        console.log("type222", type);
        break;
      // 如果`type`不符合任何已知的情況，您可能希望在這裡處理錯誤或者執行默認操作。
    }
    // setDefaultGameDatas({ ..._onEdittedGameDatas });
    setOnEdittedGameDatas({ ..._onEdittedGameDatas });
    setDefaultGameDatas({
      ...defaultGameDatas,
      game_status: _onEdittedGameDatas.game_status,
    });

    console.log("_onEdittedGameDatas", _onEdittedGameDatas);
  };

  return (
    <Modal isOpen={isModalOpen} onClose={onCancel} scrollBehavior={"inside"}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>全局編輯</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl>
            {/* container，用內容稱出可以 overflow 的高度 */}
            <div className="flex flex-col w-full h-full max-h-full overflow-y-auto gap-2 pb-2">
              {/* 比賽狀態編輯 */}
              <div className="flex w-full h-max gap-2 items-center">
                <StatusButton
                  gameStatus={defaultGameDatas && defaultGameDatas.game_status}
                  currentStatus="preparing"
                  text="準備中"
                  onClick={() =>
                    handleEditGameDatas("game_status", "preparing")
                  }
                />
                <StatusButton
                  gameStatus={defaultGameDatas && defaultGameDatas.game_status}
                  currentStatus="starting"
                  text="進行中"
                  onClick={() => handleEditGameDatas("game_status", "starting")}
                />
                <StatusButton
                  gameStatus={defaultGameDatas && defaultGameDatas.game_status}
                  currentStatus="finished"
                  text="已結束"
                  onClick={() => handleEditGameDatas("game_status", "finished")}
                />
              </div>
              {/* 比賽編號 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽編號</span>
                </FormLabel>
                <Input
                  type="text"
                  placeholder="20"
                  defaultValue={
                    defaultGameDatas && defaultGameDatas.game_number
                  }
                  onChange={(e) => {
                    const _value = e.target.value;
                    handleEditGameDatas("game_number", _value);
                  }}
                />
              </div>
              {/* 比賽日期 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽日期</span>
                </FormLabel>
                <Input
                  type="text"
                  disabled
                  placeholder="ex. 水哥集團"
                  defaultValue={defaultGameDatas && defaultGameDatas.game_date}
                  // onChange={(e) => {
                  //   const _value = e.target.value;
                  //   handleEditMatchDatas("game_date",_value);
                  // }}
                />
              </div>
              {/* 比賽時間 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽時間</span>
                </FormLabel>
                <AutoInputSelect
                  datas={[...dbTimeList]}
                  placeholder="請選擇比賽時間序列，不可清空"
                  isSelect
                  defaultValue={
                    defaultGameDatas &&
                    defaultGameDatas.time_id &&
                    defaultGameDatas.time_id.time_name
                  }
                  onChange={handleEditGameDatas}
                />
              </div>
              {/* 比賽場地 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽場地</span>
                </FormLabel>
                <AutoInputSelect
                  datas={[...dbPlaceList]}
                  placeholder="請選擇場地序列，不可清空"
                  isSelect
                  defaultValue={
                    defaultGameDatas &&
                    defaultGameDatas.place_id &&
                    defaultGameDatas.place_id.place_name
                  }
                  onChange={handleEditGameDatas}
                />
              </div>
              {/* 隊伍Ａ */}
              <div className="flex gap-2">
                <div className="relative flex flex-col w-[17rem]">
                  <FormLabel color="#657280">
                    <span>隊伍A</span>
                  </FormLabel>
                  <AutoInputSelect
                    datas={dbTeamList.map((team, tIdx) => {
                      return {
                        _id: team._id,
                        name: team.name,
                        type: "team_A_id",
                      };
                    })}
                    placeholder="請選擇隊伍"
                    defaultValue={
                      defaultGameDatas && defaultGameDatas.team_A_id.name
                    }
                    isSelect
                    onChange={handleEditGameDatas}
                  />
                </div>
                <div className="flex flex-col w-[8rem]">
                  <FormLabel color="#657280">分數</FormLabel>
                  <Input
                    type="number"
                    placeholder="1"
                    defaultValue={
                      defaultGameDatas && defaultGameDatas.team_A_score
                    }
                    onBlur={(e) => {
                      handleEditGameDatas("team_A_score", e.target.value);
                    }}
                    // onChange={(e) => {
                    //   handleEditMatchDatas("team_A_score", e.target.value);
                    // }}
                  />
                </div>
              </div>
              {/* 隊伍B */}
              <div className="flex gap-2">
                <div className="flex flex-col w-[17rem]">
                  <FormLabel color="#657280">
                    <span>隊伍B</span>
                  </FormLabel>
                  <AutoInputSelect
                    datas={dbTeamList.map((team, tIdx) => {
                      return {
                        _id: team._id,
                        name: team.name,
                        type: "team_B_id",
                      };
                    })}
                    placeholder="請選擇隊伍"
                    defaultValue={
                      defaultGameDatas && defaultGameDatas.team_B_id.name
                    }
                    isSelect
                    onChange={handleEditGameDatas}
                  />
                </div>
                <div className="flex flex-col w-[8rem]">
                  <FormLabel color="#657280">分數</FormLabel>
                  <Input
                    type="number"
                    placeholder={0}
                    defaultValue={
                      defaultGameDatas && defaultGameDatas.team_B_score
                    }
                    onBlur={(e) => {
                      handleEditGameDatas("team_B_score", e.target.value);
                    }}
                    // onChange={(e) => {
                    //   handleEditMatchDatas("team_B_score", e.target.value);
                    // }}
                  />
                </div>
              </div>
              {/* 晉級方 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">晉級方</FormLabel>
                <AutoInputSelect
                  datas={winnerPool.map((team, tIdx) => {
                    return {
                      _id: team._id,
                      name: team.name,
                      type: "winner",
                    };
                  })}
                  placeholder="請選擇隊伍"
                  defaultValue={
                    defaultGameDatas && defaultGameDatas.winner.name
                  }
                  isSelect
                  block="winner"
                  onChange={handleEditGameDatas}
                />
              </div>
              {/* 棄權方 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">棄權方</FormLabel>
                <AutoInputSelect
                  datas={abstainPool.map((team, tIdx) => {
                    return {
                      _id: team._id,
                      name: team.name,
                      type: "team_is_abstain",
                    };
                  })}
                  placeholder="請選擇隊伍"
                  defaultValue={
                    defaultGameDatas &&
                    (defaultGameDatas.team_A_is_abstain &&
                    !defaultGameDatas.team_B_is_abstain
                      ? defaultGameDatas.team_A_id.name
                      : defaultGameDatas.team_B_is_abstain &&
                        !defaultGameDatas.team_A_is_abstain
                      ? defaultGameDatas.team_B_id.name
                      : defaultGameDatas.team_B_is_abstain &&
                        defaultGameDatas.team_A_is_abstain
                      ? "雙棄"
                      : "")
                  }
                  isSelect
                  block="team_is_abstain"
                  onChange={handleEditGameDatas}
                />
              </div>
              {/* 備註 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">備註</FormLabel>
                <Textarea
                  defaultValue={defaultGameDatas && defaultGameDatas.memo}
                  onBlur={(e) => {
                    handleEditGameDatas("memo", e.target.value);
                  }}
                  // onChange={(e) => {
                  //   handleEditGame("memo", e.target.value);
                  // }}
                />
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
            onClick={onCancel}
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
            onClick={onSubmit}
          >
            <CheckIcon className="w-4 h-4" />
            <p>儲存</p>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default GameEditModal;
