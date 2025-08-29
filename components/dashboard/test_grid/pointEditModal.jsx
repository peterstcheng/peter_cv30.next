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
import AutoInputSelectMultiple from "@/components/mui/AutoInputSelectMultiple.jsx";

function PointEditModal({ isModalOpen, onModalClose, id }) {
  // 存取初始化 point 資料
  const [dbPointDatas, setDbPointDatas] = useState(null);
  // default point 資料
  const [defaultPointDatas, setDefaultPointDatas] = useState(null);
  // 要更新的 point 資料
  const [onEdittedGameDatas, setOnEdittedGameDatas] = useState(null);

  // 隊伍資料：存取這個 Game 的 所屬賽程中 所有的 Team
  const [dbTeamList, setDbTeamList] = useState([]);
  // 存取這個 Game 的 所屬賽程中 所有的 Team 中的 players
  const [dbPlayerAList, setDbPlayerAList] = useState([]);
  const [dbPlayerBList, setDbPlayerBList] = useState([]);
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

  // 局數選單
  const [dbMatchList, setDbMatchList] = useState([]);

  // point 資料：初始化
  useEffect(() => {
    console.log("search");
    async function findDbGameDatasById(id) {
      setOnEdittedGameDatas(null);
      const dbPointDatas = await getNodeApi(`/api/points/${id}`);
      setDbPointDatas(dbPointDatas.data.data);
      // console.log("dbPointDatas", dbPointDatas.data.data);
    }

    if (id) findDbGameDatasById(id);
  }, [id, isNeedUpdate]);

  // Point 資料：處理單獨的資料初始化
  useEffect(() => {
    if (dbPointDatas) {
      // 賽程 id
      const schedule_id = dbPointDatas.schedule_id._id;
      // 比賽狀態
      const game_status = dbPointDatas.game_status;
      // 比賽編號
      const game_number = dbPointDatas.game_number;
      const point_number = dbPointDatas.point_number;
      // 比賽日期
      const game_date = dbPointDatas.game_date;
      // 比賽時間
      const time_id = dbPointDatas.time_id;
      // 比賽場地
      const place_id = dbPointDatas.place_id;
      // A team
      const team_A_id = dbPointDatas.team_A_id;
      // A team

      const team_A_players = dbPointDatas.team_A_players;
      // B team
      const team_B_id = dbPointDatas.team_B_id;
      // B team
      const team_B_players = dbPointDatas.team_B_players;
      // A score
      const team_A_score = dbPointDatas.team_A_score;
      // B score
      const team_B_score = dbPointDatas.team_B_score;
      // abstain
      const team_A_is_abstain = dbPointDatas.team_A_is_abstain
        ? dbPointDatas.team_A_id.name
        : null;
      // abstain
      const team_B_is_abstain = dbPointDatas.team_B_is_abstain
        ? dbPointDatas.team_B_id.name
        : null;
      // winner
      const winner = dbPointDatas.winner
        ? dbPointDatas.winner == team_A_id._id
          ? { ...team_A_id }
          : dbPointDatas.winner == team_B_id._id
          ? { ...team_B_id }
          : dbPointDatas.winner == "000000000000000000000000"
          ? { name: "雙方平局" }
          : { name: "" }
        : { name: "" };
      // memo
      const memo = dbPointDatas.memo;
      // game_count
      const game_count = dbPointDatas.gamesGroup_id.games_count;
      // currentMatchIndex
      const currentMatchIndex = dbPointDatas.currentMatchIndex;

      // 局數選單
      const matchRoundList = [{ _id: -1, name: "未開始", type: "match_index" }];
      for (let i = 0; i < game_count; i++) {
        matchRoundList.push({
          _id: i,
          name: `第${i + 1}局`,
          type: "match_index",
        });
      }

      setDbMatchList(matchRoundList);

      setDefaultPointDatas({
        schedule_id,
        game_status,
        game_number,
        point_number,
        game_date,
        time_id,
        place_id,
        team_A_id,
        team_A_players,
        team_B_id,
        team_B_players,
        team_A_score,
        team_B_score,
        winner,
        winnerPool,
        team_A_is_abstain,
        team_B_is_abstain,
        memo,
        currentMatchIndex,
        matchRoundIndex: matchRoundList,
      });
    }
  }, [dbPointDatas]);

  useEffect(() => {
    console.log("defaultPointDatas", defaultPointDatas);
  }, [defaultPointDatas]);

  // 隊伍資料：處理要顯示的隊伍選單
  useEffect(() => {
    if (defaultPointDatas) {
      // 查詢此賽程中所有隊伍
      async function findDbAllTeamsByScheduleId(id) {
        const dbAllTeams = await getNodeApi(`/api/teams/bySchedule/${id}`);
        // console.log("dbAllTeams", dbAllTeams);
        setDbTeamList([...dbAllTeams.data.data]);
      }
      // Game 中的 賽程id
      const _scheduleId = defaultPointDatas.schedule_id;

      findDbAllTeamsByScheduleId(_scheduleId);
    }
  }, [defaultPointDatas]);

  // 隊伍資料：處理 winner abstain 候選
  useEffect(() => {
    if (dbPointDatas) {
      const _winnerPool = [dbPointDatas.team_A_id, dbPointDatas.team_B_id];
      // console.log("_winnerPool", _winnerPool);
      setWinnerPool([
        ..._winnerPool,
        { _id: "000000000000000000000000", name: "雙方平局" },
      ]);
      setAbstainPool([..._winnerPool, { _id: 0, name: "雙棄" }]);
    }
  }, [dbPointDatas]);

  // 查詢 defaultPointDatas 中的 teamA、B 選手
  useEffect(() => {
    if (defaultPointDatas) {
      // 查詢此賽程中所有隊伍
      async function findTeamAPlayersByTeamId(id) {
        const dbAllPlayers = await getNodeApi(`/api/players/byTeam/${id}`);
        const players = dbAllPlayers.data.data;
        const defaultPlayerData = players.map((player) => {
          return {
            id: player._id,
            name: player.name,
          };
        });
        console.log("defaultPlayerData", defaultPlayerData);
        setDbPlayerAList([...defaultPlayerData]);
      }
      async function findTeamBPlayersByTeamId(id) {
        const dbAllPlayers = await getNodeApi(`/api/players/byTeam/${id}`);
        const players = dbAllPlayers.data.data;
        const defaultPlayerData = players.map((player) => {
          return {
            title: player.name,
            id: player._id,
            name: player.name,
          };
        });
        console.log("defaultPlayerData", defaultPlayerData);
        setDbPlayerBList([...defaultPlayerData]);
      }
      // Game 中的 賽程id
      const _teamAId = defaultPointDatas.team_A_id._id;
      const _teamBId = defaultPointDatas.team_B_id._id;

      findTeamAPlayersByTeamId(_teamAId);
      findTeamBPlayersByTeamId(_teamBId);
    }
  }, [defaultPointDatas]);

  // 時間序列：初始化
  useEffect(() => {
    async function findTime() {
      try {
        // 從 place 中 找出 場地陣列
        const dbTimes = await postNodeApi(
          `/api/times/findTimesByEventAndDate`,
          { event_id: dbPointDatas.event_id, time_date: dbPointDatas.game_date }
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
      } catch (err) {
        console.log("err", err);
      }
    }
    if (dbPointDatas) findTime();
  }, [dbPointDatas]);

  // 場地序列：初始化
  useEffect(() => {
    async function findPlace() {
      try {
        // 從 place 中 找出 場地陣列
        const dbPlaces = await getNodeApi(
          `/api/place/findPlacesByEvent/${dbPointDatas.event_id}`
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
    if (dbPointDatas) findPlace();
  }, [dbPointDatas]);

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
    console.log("前期", {
      ...onEdittedGameDatas,
    });
    await patchNodeApi(`/api/points/updatePointMatch/${id}`, {
      ...onEdittedGameDatas,
    });
    setIsNeedUpdate(!isNeedUpdate);
    console.log("成功", {
      ...onEdittedGameDatas,
    });
    onModalClose();
  };
  // 取消變更資料
  const onCancel = () => {
    setOnEdittedGameDatas(null);
    setIsNeedUpdate(!isNeedUpdate);
    onModalClose();
  };

  // 編輯 Point 資料
  const handleEditPointDatas = async (type, value) => {
    // console.log("type", type);
    // console.log("value", value);
    // console.log("default", defaultGameDatas);

    const score = parseInt(value);
    const isInValidScore = !(score < 0) && !(score > 100);

    const { game_status } = defaultPointDatas;
    let _onEdittedGameDatas = {
      ...onEdittedGameDatas,
      game_status,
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
      case "team_A_players":
        _onEdittedGameDatas[`team_A_players`] = value;
        break;
      case "team_B_id":
        _onEdittedGameDatas[`team_B_id`] = value.team_id;
        break;
      case "team_B_players":
        _onEdittedGameDatas[`team_B_players`] = value;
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
        break;
      case "team_is_abstain":
        // 當沒有值時，表示雙方都未棄權
        if (!value) {
          _onEdittedGameDatas[`team_A_is_abstain`] = false;
          _onEdittedGameDatas[`team_B_is_abstain`] = false;
        } else {
          const team_A_id = defaultPointDatas["team_A_id"];
          const team_B_id = defaultPointDatas["team_B_id"];
          // 棄權後將point改為已結束
          _onEdittedGameDatas.game_status = "finished";
          // 有選擇棄權方時 將棄權方設為true
          // A隊棄權
          if (value.team_id == team_A_id._id) {
            _onEdittedGameDatas[`team_A_is_abstain`] = true;
            _onEdittedGameDatas[`team_B_is_abstain`] = false;
            // B隊棄權
          } else if (value.team_id == team_B_id._id) {
            _onEdittedGameDatas[`team_B_is_abstain`] = true;
            _onEdittedGameDatas[`team_A_is_abstain`] = false;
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
      case "match_index":
        _onEdittedGameDatas[`currentMatchIndex`] = value.team_id;
      default:
        console.log("type222", type);
        break;
      // 如果`type`不符合任何已知的情況，您可能希望在這裡處理錯誤或者執行默認操作。
    }
    // setDefaultGameDatas({ ..._onEdittedGameDatas });
    setOnEdittedGameDatas({ ..._onEdittedGameDatas });
    setDefaultPointDatas({
      ...defaultPointDatas,
      game_status: _onEdittedGameDatas.game_status,
    });

    console.log("_onEdittedGameDatas", _onEdittedGameDatas);
  };

  return (
    <Modal isOpen={isModalOpen} onClose={onCancel} scrollBehavior={"inside"}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>點編輯</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl>
            {/* container，用內容稱出可以 overflow 的高度 */}
            <div className="flex flex-col w-full h-full max-h-full overflow-y-auto gap-2 pb-2">
              {/* 比賽狀態編輯 */}
              <div className="flex w-full h-max gap-2 items-center">
                <StatusButton
                  gameStatus={
                    defaultPointDatas && defaultPointDatas.game_status
                  }
                  currentStatus="preparing"
                  text="準備中"
                  onClick={() =>
                    handleEditPointDatas("game_status", "preparing")
                  }
                />
                <StatusButton
                  gameStatus={
                    defaultPointDatas && defaultPointDatas.game_status
                  }
                  currentStatus="starting"
                  text="進行中"
                  onClick={() =>
                    handleEditPointDatas("game_status", "starting")
                  }
                />
                <StatusButton
                  gameStatus={
                    defaultPointDatas && defaultPointDatas.game_status
                  }
                  currentStatus="finished"
                  text="已結束"
                  onClick={() =>
                    handleEditPointDatas("game_status", "finished")
                  }
                />
              </div>
              {/* 比賽編號 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽編號</span>
                </FormLabel>
                <Input
                  type="text"
                  disabled
                  placeholder="20"
                  defaultValue={
                    defaultPointDatas &&
                    `${defaultPointDatas.game_number}-${defaultPointDatas.point_number}`
                  }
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
                  defaultValue={
                    defaultPointDatas && defaultPointDatas.game_date
                  }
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
                    defaultPointDatas &&
                    defaultPointDatas.time_id &&
                    defaultPointDatas.time_id.time_name
                  }
                  onChange={handleEditPointDatas}
                />
              </div>
              {/* 比賽場地 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽場地</span>
                </FormLabel>
                <AutoInputSelect
                  datas={[...dbPlaceList]}
                  placeholder="請選擇比賽場地序列，不可清空"
                  isSelect
                  defaultValue={
                    defaultPointDatas &&
                    defaultPointDatas.place_id &&
                    defaultPointDatas.place_id.place_name
                  }
                  onChange={handleEditPointDatas}
                />
              </div>
              {/* 當前局數 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>當前局數</span>
                </FormLabel>
                <AutoInputSelect
                  datas={[...dbMatchList]}
                  placeholder="請選擇當前進行中局數"
                  isSelect
                  // block={"match_index"}
                  defaultValue={
                    defaultPointDatas &&
                    defaultPointDatas.currentMatchIndex !== undefined &&
                    dbMatchList.find(
                      (item) => item._id === defaultPointDatas.currentMatchIndex
                    )?.name
                  }
                  onChange={handleEditPointDatas}
                />
              </div>
              {/* 隊伍Ａ */}
              <div className="flex gap-2">
                <div className="relative flex flex-col w-full gap-2">
                  <div className="flex w-full justify-between">
                    <FormLabel color="#657280">
                      <span>
                        {defaultPointDatas && defaultPointDatas.team_A_id.name}
                      </span>
                    </FormLabel>
                    <div className="flex w-max">
                      <FormLabel color="#657280" className="w-max">
                        分數
                      </FormLabel>
                      <Input
                        className="w-[3.5rem] h-[2.5rem]"
                        width={"3.5rem"}
                        type="number"
                        placeholder="1"
                        defaultValue={
                          defaultPointDatas && defaultPointDatas.team_A_score
                        }
                        onBlur={(e) => {
                          handleEditPointDatas("team_A_score", e.target.value);
                        }}
                      />
                    </div>
                  </div>
                  <AutoInputSelectMultiple
                    datas={[...dbPlayerAList]}
                    defaultValue={
                      defaultPointDatas ? defaultPointDatas.team_A_players : []
                    }
                    block="team_A_players"
                    onChange={handleEditPointDatas}
                  />

                  {/* <AutoInputSelect
                    disabled
                    datas={[]}
                    placeholder="請選擇隊伍"
                    defaultValue={
                      defaultPointDatas && defaultPointDatas.team_A_players
                    }
                    isSelect
                    onChange={handleEditPointDatas}
                  /> */}
                </div>
              </div>
              {/* 隊伍B */}
              <div className="flex gap-2">
                <div className="flex flex-col w-full gap-2">
                  <div className="flex w-full justify-between">
                    <FormLabel color="#657280">
                      <span>
                        {defaultPointDatas && defaultPointDatas.team_B_id.name}
                      </span>
                    </FormLabel>
                    <div className="flex w-max">
                      <FormLabel color="#657280" className="w-max">
                        分數
                      </FormLabel>
                      <Input
                        className="w-[3.5rem] h-[2.5rem]"
                        width={"3.5rem"}
                        type="number"
                        placeholder="1"
                        defaultValue={
                          defaultPointDatas && defaultPointDatas.team_B_score
                        }
                        onBlur={(e) => {
                          handleEditPointDatas("team_B_score", e.target.value);
                        }}
                      />
                    </div>
                  </div>
                  <AutoInputSelectMultiple
                    datas={[...dbPlayerBList]}
                    defaultValue={
                      defaultPointDatas ? defaultPointDatas.team_B_players : []
                    }
                    block="team_B_players"
                    onChange={handleEditPointDatas}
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
                    defaultPointDatas && defaultPointDatas.winner.name
                  }
                  isSelect
                  block="winner"
                  onChange={handleEditPointDatas}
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
                    defaultPointDatas &&
                    (defaultPointDatas.team_A_is_abstain &&
                    defaultPointDatas.team_B_is_abstain
                      ? "雙棄"
                      : defaultPointDatas.team_A_is_abstain
                      ? defaultPointDatas.team_A_id.name
                      : defaultPointDatas.team_B_is_abstain
                      ? defaultPointDatas.team_B_id.name
                      : "")
                  }
                  onChange={handleEditPointDatas}
                  isSelect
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

export default PointEditModal;
