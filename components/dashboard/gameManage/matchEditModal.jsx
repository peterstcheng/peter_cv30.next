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

function MatchEditModal({ isModalOpen, onModalClose, id }) {
  // 存取初始化 match 資料
  const [dbMatchDatas, setDbMatchDatas] = useState(null);
  // default point 資料
  const [defaultMatchDatas, setDefaultMatchDatas] = useState(null);
  // 要更新的 match 資料
  const [onEdittedMatchDatas, setOnEdittedMatchDatas] = useState(null);
  // 隊伍資料：存取這個 Game 的 所屬賽程中 所有的 Team
  const [dbTeamList, setDbTeamList] = useState([]);
  // 隊伍資料：winner 候選
  const [winnerPool, setWinnerPool] = useState([]);
  // 隊伍資料：棄權 候選
  const [abstainPool, setAbstainPool] = useState([]);
  // 時間序列： 因為最後的時間序列會整理成獨立的DB所以可以直接找
  const [dbTimeList, setDbTimeList] = useState([]);
  // 場地序列： 因為最後的場地序列會整理成獨立的DB所以可以直接找
  const [dbPlaceList, setDbPlaceList] = useState([]);

  // 更新畫面
  const [isNeedUpdate, setIsNeedUpdate] = useState(true);

  // Match 資料：初始化
  useEffect(() => {
    async function findDbMatchDatasById(id) {
      const dbMatchDatas = await getNodeApi(`/api/matches/${id}`);
      setDbMatchDatas({ ...dbMatchDatas.data.data });
      console.log("matchDatassss", dbMatchDatas.data.data);
    }

    if (id) findDbMatchDatasById(id);
  }, [id, isNeedUpdate, isModalOpen]);

  // Match 資料：處理單獨的資料初始化
  useEffect(() => {
    if (dbMatchDatas) {
      // 賽程 id
      const schedule_id = dbMatchDatas.schedule_id._id;
      // 比賽狀態
      const game_status = dbMatchDatas.game_status;
      // 比賽編號
      const game_number =
        dbMatchDatas.game_id.game_number + "-" + dbMatchDatas.game_number;
      // 比賽日期
      const game_date = dbMatchDatas.point_id.game_date;
      // 比賽時間
      const time_id = dbMatchDatas.point_id.time_id;
      // 比賽場地
      const place_id = dbMatchDatas.point_id.place_id;
      // A team
      const team_A_id = dbMatchDatas.point_id.team_A_id;
      // A team
      const team_A_players = dbMatchDatas.point_id.team_A_players.reduce(
        (acc, curr, index) => {
          const _player = curr.name;
          const playerNumber = dbMatchDatas.point_id.team_A_players.length;

          if (index == playerNumber - 1) {
            acc += _player;
          } else {
            acc += _player + ", ";
          }
          return acc;
        },
        ""
      );
      // B team
      const team_B_id = dbMatchDatas.point_id.team_B_id;
      // B team
      const team_B_players = dbMatchDatas.point_id.team_B_players.reduce(
        (acc, curr, index) => {
          const _player = curr.name;
          const playerNumber = dbMatchDatas.point_id.team_B_players.length;

          if (index == playerNumber - 1) {
            acc += _player;
          } else {
            acc += _player + ", ";
          }
          return acc;
        },
        ""
      );
      // A score
      const team_A_score = dbMatchDatas.team_A_score;
      // B score
      const team_B_score = dbMatchDatas.team_B_score;
      // abstain
      const team_A_is_abstain = dbMatchDatas.team_A_is_abstain
        ? team_A_id.name
        : null;
      // abstain
      const team_B_is_abstain = dbMatchDatas.team_A_is_abstain
        ? team_B_id.name
        : null;
      // winner
      const winner = dbMatchDatas.winner
        ? dbMatchDatas.winner == team_A_id._id
          ? { ...team_A_id }
          : dbMatchDatas.winner == team_B_id._id
          ? { ...team_B_id }
          : dbMatchDatas.winner == "000000000000000000000000"
          ? { name: "雙方平局" }
          : { name: "" }
        : { name: "" };

      setDefaultMatchDatas({
        schedule_id,
        game_status,
        game_number,
        game_date,
        time_id,
        place_id,
        team_A_id,
        team_A_players,
        team_B_id,
        team_B_players,
        team_A_score,
        team_B_score,
        team_A_is_abstain,
        team_B_is_abstain,
        winner,
      });
    }
  }, [dbMatchDatas]);

  // onEdittedMatchDatas
  useEffect(() => {
    // console.log("onEdittedMatchDatas", onEdittedMatchDatas);
  }, [onEdittedMatchDatas]);

  // 隊伍資料：處理要顯示的隊伍選單
  useEffect(() => {
    if (defaultMatchDatas) {
      // 查詢此賽程中所有隊伍
      async function findDbAllTeamsByScheduleId(id) {
        const dbAllTeams = await getNodeApi(`/api/teams/bySchedule/${id}`);
        // console.log("dbAllTeams", dbAllTeams);
        setDbTeamList([...dbAllTeams.data.data]);
      }
      // Game 中的 賽程id
      const _scheduleId = defaultMatchDatas.schedule_id;

      findDbAllTeamsByScheduleId(_scheduleId);
    }
  }, [defaultMatchDatas]);
  // 隊伍資料：處理 winner abstain 候選
  useEffect(() => {
    if (dbMatchDatas) {
      const _winnerPool = [
        dbMatchDatas.point_id.team_A_id,
        dbMatchDatas.point_id.team_B_id,
        { _id: "000000000000000000000000", name: "雙方平局" },
      ];
      // console.log("_winnerPool", _winnerPool);
      setWinnerPool([..._winnerPool]);
      setAbstainPool([..._winnerPool, { _id: 0, name: "雙棄" }]);
    }
  }, [dbMatchDatas]);

  // 時間序列：初始化
  useEffect(() => {
    async function findTime() {
      try {
        // 從 place 中 找出 場地陣列
        const dbTimes = await postNodeApi(
          `/api/times/findTimesByEventAndDate`,
          { event_id: dbMatchDatas.event_id, time_date: dbMatchDatas.game_date }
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
    if (dbMatchDatas) findTime();
  }, [dbMatchDatas]);
  // 場地序列：初始化
  useEffect(() => {
    async function findPlace() {
      try {
        // 從 place 中 找出 場地陣列
        const dbPlaces = await getNodeApi(
          `/api/place/findPlacesByEvent/${dbMatchDatas.event_id}`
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
    if (dbMatchDatas) findPlace();
  }, [dbMatchDatas]);

  // 更新比賽資料
  useEffect(() => {
    async function updateGameData() {
      console.log("success", {
        ...onEdittedMatchDatas,
      });
    }
    updateGameData();
  }, [onEdittedMatchDatas]);
  // 送出變更資料
  const onSubmit = async () => {
    console.log("前期", {
      ...onEdittedMatchDatas,
    });
    await patchNodeApi(`/api/matches/update/${id}`, {
      ...onEdittedMatchDatas,
    });
    setIsNeedUpdate(!isNeedUpdate);
    console.log("成功", {
      ...onEdittedMatchDatas,
    });
    onModalClose();
  };
  // 取消變更資料
  const onCancel = () => {
    setOnEdittedMatchDatas(null);
    setIsNeedUpdate(!isNeedUpdate);
    onModalClose();
  };

  // 編輯 Point 資料
  const handleEditMatchDatas = async (type, value) => {
    // console.log("type", type);
    // console.log("value", value);
    // console.log("default", defaultGameDatas);

    const score = parseInt(value);
    const isInValidScore = !(score < 0) && !(score > 100);

    const { game_status, game_date } = defaultMatchDatas;
    let _onEdittedMatchDatas = {
      ...onEdittedMatchDatas,
      game_status,
      game_date,
    };

    switch (type) {
      case "game_status":
        _onEdittedMatchDatas[`game_status`] = value;
        break;
      case "game_number":
        _onEdittedMatchDatas[`game_number`] = value;
        break;
      case "time_id":
        _onEdittedMatchDatas[`time_id`] = value.team_id;
        break;
      case "place_id":
        _onEdittedMatchDatas[`place_id`] = value.team_id;
        break;
      case "team_A_id":
        _onEdittedMatchDatas[`team_A_id`] = value.team_id;
        break;
      case "team_B_id":
        _onEdittedMatchDatas[`team_B_id`] = value.team_id;
        break;
      case "team_A_score":
        if (isInValidScore)
          _onEdittedMatchDatas[`team_A_score`] = parseInt(value);
        break;
      case "team_B_score":
        if (isInValidScore)
          _onEdittedMatchDatas[`team_B_score`] = parseInt(value);
        break;
      case "winner":
        _onEdittedMatchDatas[`winner`] = value.team_id;
        break;
      case "memo":
        _onEdittedMatchDatas[`memo`] = value;
        break;
      default:
        console.log("type222", type);
        break;
      // 如果`type`不符合任何已知的情況，您可能希望在這裡處理錯誤或者執行默認操作。
    }
    // setDefaultGameDatas({ ..._onEdittedGameDatas });
    setOnEdittedMatchDatas({ ..._onEdittedMatchDatas });
    setDefaultMatchDatas({
      ...defaultMatchDatas,
      ..._onEdittedMatchDatas,
      // game_status: _onEdittedMatchDatas.game_status,
    });

    console.log("_onEdittedMatchDatas", _onEdittedMatchDatas);
  };

  return (
    <Modal isOpen={isModalOpen} onClose={onCancel} scrollBehavior={"inside"}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>局編輯</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl>
            {/* container，用內容稱出可以 overflow 的高度 */}
            <div className="flex flex-col w-full h-full max-h-full overflow-y-auto gap-2 pb-2">
              {/* 比賽狀態編輯 */}
              <div className="flex w-full h-max gap-2 items-center">
                <StatusButton
                  gameStatus={
                    defaultMatchDatas && defaultMatchDatas.game_status
                  }
                  currentStatus="preparing"
                  text="準備中"
                  onClick={() =>
                    handleEditMatchDatas("game_status", "preparing")
                  }
                />
                <StatusButton
                  gameStatus={
                    defaultMatchDatas && defaultMatchDatas.game_status
                  }
                  currentStatus="starting"
                  text="進行中"
                  onClick={() =>
                    handleEditMatchDatas("game_status", "starting")
                  }
                />
                <StatusButton
                  gameStatus={
                    defaultMatchDatas && defaultMatchDatas.game_status
                  }
                  currentStatus="finished"
                  text="已結束"
                  onClick={() =>
                    handleEditMatchDatas("game_status", "finished")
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
                  readOnly
                  placeholder="20"
                  defaultValue={
                    defaultMatchDatas && defaultMatchDatas.game_number
                  }
                  value={defaultMatchDatas && defaultMatchDatas.game_number}
                  onChange={(e) => {
                    const _value = e.target.value;
                    handleEditMatchDatas("game_number", _value);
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
                  readOnly
                  placeholder="ex. 水哥集團"
                  defaultValue={
                    defaultMatchDatas && defaultMatchDatas.game_date
                  }
                  value={defaultMatchDatas && defaultMatchDatas.game_date}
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
                <Input
                  disabled
                  readOnly
                  placeholder="尚未選擇時間"
                  defaultValue={
                    defaultMatchDatas && defaultMatchDatas.time_id?.time_name
                  }
                  value={
                    defaultMatchDatas && defaultMatchDatas.time_id?.time_name
                  }
                />
              </div>
              {/* 比賽場地 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽場地</span>
                </FormLabel>
                <Input
                  disabled
                  readOnly
                  placeholder="尚未選擇場地"
                  defaultValue={
                    defaultMatchDatas && defaultMatchDatas.place_id?.place_name
                  }
                  value={
                    defaultMatchDatas && defaultMatchDatas.place_id?.place_name
                  }
                />
              </div>
              {/* 隊伍Ａ */}
              <div className="flex gap-2">
                <div className="relative flex flex-col w-[17rem]">
                  <FormLabel color="#657280">
                    <span>
                      {defaultMatchDatas && defaultMatchDatas.team_A_id.name}
                    </span>
                  </FormLabel>
                  <AutoInputSelect
                    disabled
                    datas={[]}
                    placeholder="請選擇選手"
                    defaultValue={
                      defaultMatchDatas && defaultMatchDatas.team_A_players
                    }
                    isSelect
                    onChange={handleEditMatchDatas}
                  />
                </div>
                <div className="flex flex-col w-[8rem]">
                  <FormLabel color="#657280">分數</FormLabel>
                  <Input
                    type="number"
                    placeholder="1"
                    defaultValue={
                      defaultMatchDatas && defaultMatchDatas.team_A_score
                    }
                    value={defaultMatchDatas && defaultMatchDatas.team_A_score}
                    onBlur={(e) => {
                      handleEditMatchDatas("team_A_score", e.target.value);
                    }}
                    onChange={(e) => {
                      handleEditMatchDatas("team_A_score", e.target.value);
                    }}
                  />
                </div>
              </div>
              {/* 隊伍B */}
              <div className="flex gap-2">
                <div className="flex flex-col w-[17rem]">
                  <FormLabel color="#657280">
                    <span>
                      {defaultMatchDatas && defaultMatchDatas.team_B_id.name}
                    </span>
                  </FormLabel>
                  <AutoInputSelect
                    datas={[]}
                    placeholder="請選擇選手"
                    defaultValue={
                      defaultMatchDatas && defaultMatchDatas.team_B_players
                    }
                    isSelect
                    onChange={handleEditMatchDatas}
                  />
                </div>
                <div className="flex flex-col w-[8rem]">
                  <FormLabel color="#657280">分數</FormLabel>
                  <Input
                    type="number"
                    placeholder={0}
                    defaultValue={
                      defaultMatchDatas && defaultMatchDatas.team_B_score
                    }
                    value={defaultMatchDatas && defaultMatchDatas.team_B_score}
                    onBlur={(e) => {
                      handleEditMatchDatas("team_B_score", e.target.value);
                    }}
                    onChange={(e) => {
                      handleEditMatchDatas("team_B_score", e.target.value);
                    }}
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
                    defaultMatchDatas && defaultMatchDatas.winner.name
                  }
                  isSelect
                  onChange={handleEditMatchDatas}
                />
              </div>
              {/* 棄權方 */}
              {/* <div className="flex flex-col">
                <FormLabel color="#657280">棄權方</FormLabel>
                <AutoInputSelect
                  datas={abstainPool.map((team, tIdx) => {
                    return {
                      _id: team._id,
                      name: team.name,
                      type: "winner",
                    };
                  })}
                  placeholder="請選擇隊伍"
                  defaultValue={
                    defaultGameDatas &&
                    (defaultGameDatas.team_A_is_abstain
                      ? defaultGameDatas.team_A_id.name
                      : defaultGameDatas.team_B_is_abstain
                      ? defaultGameDatas.team_B_id.name
                      : "")
                  }
                  isSelect
                />
              </div> */}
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

export default MatchEditModal;
