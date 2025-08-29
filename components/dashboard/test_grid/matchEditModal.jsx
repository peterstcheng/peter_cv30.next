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
import { cyan } from "@mui/material/colors";

function MatchEditModal({
  isModalOpen,
  onModalClose,
  id,
  currentIndex,
  handleModalUpdate,
}) {
  // 存取初始化 point 資料
  const [dbPointData, setDbPointData] = useState(null);
  // 要更新的 match 資料
  const [onEditedMatchDatas, setOnEditedMatchDatas] = useState(null);
  // 2024.11.22 新增
  // 要更新的 point 資料
  const [onEditedPointDatas, setOnEditedPointDatas] = useState(null);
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
    async function findDbPointDatasById(id) {
      setOnEditedMatchDatas(null);
      setOnEditedPointDatas(null);
      // const dbMatchDatas = await getNodeApi(`/api/matches/${id}`);
      const _dbPointData = await getNodeApi(`/api/points/${id}`);
      setDbPointData({ ..._dbPointData.data.data });
      // console.log("_dbPointDatasss", _dbPointData.data.data);
    }

    if (id) findDbPointDatasById(id);
  }, [id, isNeedUpdate, isModalOpen]);

  // 隊伍資料：處理 winner abstain 候選
  useEffect(() => {
    if (dbPointData) {
      const _winnerPool = [
        dbPointData.team_A_id,
        dbPointData.team_B_id,
        { _id: "000000000000000000000000", name: "雙方平局" },
      ];
      // console.log("_winnerPool", _winnerPool);
      setWinnerPool([..._winnerPool]);
      setAbstainPool([
        ..._winnerPool.slice(0, -1),
        { _id: "AB", name: "雙棄" },
      ]);
    }
  }, [dbPointData]);

  // 時間序列：初始化
  useEffect(() => {
    async function findTime() {
      try {
        // 從 place 中 找出 場地陣列
        const dbTimes = await postNodeApi(
          `/api/times/findTimesByEventAndDate`,
          { event_id: dbPointData.event_id, time_date: dbPointData.game_date }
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
    if (dbPointData) findTime();
  }, [dbPointData]);
  // 場地序列：初始化
  useEffect(() => {
    async function findPlace() {
      try {
        // 從 place 中 找出 場地陣列
        const dbPlaces = await getNodeApi(
          `/api/place/findPlacesByEvent/${dbPointData.event_id}`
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
    if (dbPointData) findPlace();
  }, [dbPointData]);

  // 更新比賽資料
  useEffect(() => {
    async function updateGameData() {
      console.log("success", {
        ...onEditedMatchDatas,
      });
    }
    updateGameData();
  }, [onEditedMatchDatas]);
  // 送出變更資料
  const onSubmit = async () => {
    console.log("前期", {
      ...onEditedPointDatas,
    });
    // await patchNodeApi(`/api/matches/update/${id}`, {
    //   ...onEditedMatchDatas,
    // });
    // 刷新 point
    const res = await patchNodeApi(`/api/points/updatePointMatch/${id}`, {
      ...onEditedPointDatas,
    });
    setOnEditedMatchDatas(null);
    setOnEditedPointDatas(null);
    handleModalUpdate(res.data.data);
    setIsNeedUpdate(!isNeedUpdate);
    console.log("成功", {
      ...res.data.data,
    });
    onModalClose();
  };
  // 取消變更資料
  const onCancel = () => {
    setOnEditedMatchDatas(null);
    setOnEditedPointDatas(null);
    setIsNeedUpdate(!isNeedUpdate);
    onModalClose();
  };

  // 編輯 Point 資料
  const handleEditMatchDatas = async (type, value) => {
    // console.log("type", type);
    // console.log("value", value);
    // console.log("default", defaultGameDatas);

    const score = parseInt(value);
    const isInValidScore = !(score < 0);

    const { game_status, game_date, match_datas, team_A_id, team_B_id } =
      dbPointData;
    let _onEdittedMatchDatas = {
      ...onEditedMatchDatas,
      game_status,
      game_date,
    };

    var _willPointMatchDatas = onEditedPointDatas
      ? { ...onEditedPointDatas }
      : { match_datas };
    console.log("_willPointMatchDatas", _willPointMatchDatas);

    switch (type) {
      case "team_A_score":
        if (isInValidScore) {
          _onEdittedMatchDatas[`team_A_score`] = parseInt(value);
          _willPointMatchDatas[`match_datas`][currentIndex][`team_A_score`] =
            parseInt(value);
        }
        break;
      case "team_B_score":
        if (isInValidScore) {
          _onEdittedMatchDatas[`team_B_score`] = parseInt(value);
          _willPointMatchDatas[`match_datas`][currentIndex][`team_B_score`] =
            parseInt(value);
        }
        break;
      case "winner":
        if (value) {
          // 當有選項被選中時 (有勝方或平局)
          _onEdittedMatchDatas[`winner`] = value;
          _willPointMatchDatas[`match_datas`][currentIndex][`winner`] =
            value.team_id;

          if (value.team_id !== "000000000000000000000000") {
            // 不是平局: 將loser設為另一方
            _willPointMatchDatas[`match_datas`][currentIndex][`loser`] =
              value.team_id === team_A_id._id ? team_B_id._id : team_A_id._id;
          } else {
            // 平局: 將loser設為空
            _willPointMatchDatas[`match_datas`][currentIndex][`loser`] = "";
          }
        } else {
          // 清空選項時
          _onEdittedMatchDatas[`winner`] = { name: "" }; // 畫面上的已選項清空
          _willPointMatchDatas[`match_datas`][currentIndex][`winner`] = ""; // 要傳到DB的內容清空
          _willPointMatchDatas[`match_datas`][currentIndex][`loser`] = "";
        }
        break;
      case "team_is_abstain":
        // 當沒有值時，表示雙方都未棄權
        if (!value) {
          _willPointMatchDatas[`team_A_is_abstain`] = false;
          _willPointMatchDatas[`team_B_is_abstain`] = false;
        } else {
          // 棄權後將point改為已結束
          _willPointMatchDatas.game_status = "finished";
          // 有選擇棄權方時 將棄權方設為true
          // A隊棄權
          if (value.team_id == team_A_id._id) {
            _willPointMatchDatas[`team_A_is_abstain`] = true;
            _willPointMatchDatas[`team_B_is_abstain`] = false;
            // B隊棄權
          } else if (value.team_id == team_B_id._id) {
            _willPointMatchDatas[`team_B_is_abstain`] = true;
            _willPointMatchDatas[`team_A_is_abstain`] = false;
            // 雙棄
          } else if (value.team_id == "AB") {
            _willPointMatchDatas[`team_A_is_abstain`] = true;
            _willPointMatchDatas[`team_B_is_abstain`] = true;
          }
        }
        break;
      // case "memo":
      //   _onEdittedMatchDatas[`memo`] = value;
      //   break;
      default:
        break;
      // 如果`type`不符合任何已知的情況，您可能希望在這裡處理錯誤或者執行默認操作。
    }
    // setDefaultGameDatas({ ..._onEdittedGameDatas });
    setOnEditedMatchDatas({ ..._onEdittedMatchDatas });
    setOnEditedPointDatas({ ..._willPointMatchDatas });

    console.log("_willPointMatchDatas", _willPointMatchDatas);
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
              {/* 比賽編號 */}
              <div className="flex flex-col">
                <FormLabel color="#657280">
                  <span>比賽編號</span>
                </FormLabel>
                <Input
                  type="text"
                  disabled
                  placeholder="20"
                  value={
                    dbPointData
                      ? `${dbPointData.point_number}-${currentIndex + 1}`
                      : ""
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
                  readOnly
                  placeholder="ex. 水哥集團"
                  value={dbPointData && dbPointData.game_date}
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
                  value={dbPointData && dbPointData.time_id?.time_name}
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
                  value={dbPointData && dbPointData.place_id?.place_name}
                />
              </div>
              {/* 隊伍Ａ */}
              <div className="flex gap-2">
                <div className="relative flex flex-col w-[17rem]">
                  <FormLabel color="#657280">
                    <span>
                      {(dbPointData && dbPointData.team_A_id.name) ||
                        "尚無隊伍"}
                    </span>
                  </FormLabel>
                  <AutoInputSelect
                    _disabled={true}
                    datas={[]}
                    placeholder="請選擇選手"
                    defaultValue={
                      dbPointData &&
                      dbPointData.team_A_players
                        .map((player) => player.name)
                        .join(", ")
                    }
                    isSelect
                  />
                </div>
                <div className="flex flex-col w-[8rem]">
                  <FormLabel color="#657280">分數</FormLabel>
                  <Input
                    type="number"
                    placeholder="1"
                    defaultValue={
                      dbPointData?.match_datas?.[currentIndex]?.team_A_score ??
                      dbPointData?.match_datas?.[currentIndex]?.team_A_score ??
                      ""
                    }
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
                      {(dbPointData && dbPointData.team_B_id.name) ||
                        "尚無隊伍"}
                    </span>
                  </FormLabel>
                  <AutoInputSelect
                    datas={[]}
                    _disabled={true}
                    placeholder="請選擇選手"
                    defaultValue={
                      dbPointData &&
                      dbPointData.team_B_players
                        .map((player) => player.name)
                        .join(", ")
                    }
                    isSelect
                  />
                </div>
                <div className="flex flex-col w-[8rem]">
                  <FormLabel color="#657280">分數</FormLabel>
                  <Input
                    type="number"
                    placeholder={0}
                    value={
                      onEditedPointDatas?.match_datas?.[currentIndex]
                        ?.team_B_score ??
                      dbPointData?.match_datas?.[currentIndex]?.team_B_score ??
                      ""
                    }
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
                    winnerPool.find(
                      (team) =>
                        team._id ===
                        (dbPointData?.match_datas?.[currentIndex]?.winner ??
                          dbPointData?.match_datas?.[currentIndex]?.winner)
                    )?.name || ""
                  }
                  isSelect
                  onChange={handleEditMatchDatas}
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
                    dbPointData &&
                    (dbPointData.team_A_is_abstain &&
                    dbPointData.team_B_is_abstain
                      ? "雙棄"
                      : dbPointData.team_A_is_abstain
                      ? dbPointData.team_A_id.name
                      : dbPointData.team_B_is_abstain
                      ? dbPointData.team_B_id.name
                      : "")
                  }
                  isSelect
                  onChange={handleEditMatchDatas}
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

export default MatchEditModal;
