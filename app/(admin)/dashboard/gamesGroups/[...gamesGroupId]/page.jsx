"use client";
import React, { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation.js";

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
  Lorem,
  useToast,
  useDisclosure,
  Select,
} from "@chakra-ui/react";

import { CloudArrowUpIcon } from "@heroicons/react/24/outline";

import { PencilIcon, TrashIcon } from "@heroicons/react/24/solid";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

function page() {
  const pathName = usePathname();
  const router = useRouter();
  const toast = useToast();

  const firstRef = useRef(null);
  const secondRef = useRef(null);
  const thirdRef = useRef(null);
  const selectRef = useRef(null);
  const optionRef = useRef(null);

  // 從 path 抓下來的 gamesGroupId
  const [gamesGroupId, setGamesGroupId] = useState("");
  // 第一區
  const [inputGamesGroupName, setInputGamesGroupName] = useState("");
  const [inputGamesGroupPromotionMode, setInputGamesGroupPromotionMode] =
    useState(-1);
  // 晉級模式選單
  const [onSelectOpen, setOnSelectOpen] = useState(false);

  // 第二區
  // 每場局數
  const [perGameCounts, setPerGameCounts] = useState(0);
  // 每局點數
  const [perGamePoints, setPerGamePoints] = useState([]);

  // 第三區
  // 判斷 game_rule 循環 or 淘汰
  const [dbGameRule, setDbGameRule] = useState(-1);
  // 循環賽勝方積分
  const [_2_win_point, set_2_win_point] = useState(0);
  // 循環賽敗方積分
  const [_2_lose_point, set_2_lose_point] = useState(0);
  // 循環賽棄權積分
  const [_2_abstain_point, set_2_abstain_point] = useState(0);
  // 循環賽平局積分
  const [_2_draw_point, set_2_draw_point] = useState(0);
  // 淘汰賽第一輪隊伍數量，他會被儲存至 groupType 中
  const [groupType, setGroupType] = useState([]);
  // 用來改變 select 的 第一輪隊伍數量
  const [teamsCount, setTeamsCount] = useState(2);
  // 用來存取得名的數量，因為第三名可能會有兩組：格式為 [{rank:1, teams:[]}]
  const [promotionRank, setPromotionRank] = useState(3);

  // 判斷三個區域是否可以編輯
  const [isFirstSectionEdit, setIsFirstSectionEdit] = useState(false);
  const [isSecondSectionEdit, setIsSecondSectionEdit] = useState(false);
  const [isThirdSectionEdit, setIsThirdSectionEdit] = useState(false);

  // 判斷是否更新資料
  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // 從 url pathName 找到 id
  useEffect(() => {
    const pathArr = pathName.split("/");
    setGamesGroupId(pathArr[pathArr.length - 1]);
    // async function
  }, [pathName]);

  // 用 id 找資料啦
  useEffect(() => {
    async function findGamesGroup() {
      try {
        const gamesGroupDatas = await getNodeApi(
          `/api/gamesGroup/${gamesGroupId}`
        );
        const {
          name,
          promotion_mode,
          promotion_rank,
          games_count,
          point_rule,
          group_type,
          _1_win_rule,
          _2_win_point,
          _2_lose_point,
          _2_abstain_point,
          _2_draw_point,
        } = gamesGroupDatas.data.data;

        console.log("prom", promotion_rank, gamesGroupDatas.data.data);

        // 名稱
        setInputGamesGroupName(name);
        // 比賽規則循環1or淘汰2
        const { isCycle } = group_type[0];
        // console.log("_2_win_point", _2_win_point);
        setDbGameRule(isCycle);
        // 晉級模式
        setInputGamesGroupPromotionMode(promotion_mode);
        // 每場局數
        setPerGameCounts(games_count);
        // 每場點數
        setPerGamePoints(point_rule.split(""));
        // 循環賽積分群組
        set_2_win_point(_2_win_point);
        set_2_lose_point(_2_lose_point);
        set_2_abstain_point(_2_abstain_point);
        set_2_draw_point(_2_draw_point);

        // 淘汰賽，groupType，用來存取第一輪隊伍數量
        setGroupType([...group_type]);
        // 晉級排名
        setPromotionRank(promotion_rank === 0 ? 3 : promotionRank);
        console.log(
          "gamesG",
          gamesGroupDatas.data.data,
          name,
          promotion_mode == 1,
          games_count,
          point_rule
        );
      } catch (err) {
        console.log("err", err);
      }
    }
    if (gamesGroupId) findGamesGroup();
  }, [gamesGroupId, isNeedUpdate]);

  // 淘汰賽特有的 隊伍數量
  useEffect(() => {
    const teams = groupType[0] ? groupType[0].basic_games_count : 2;
    setTeamsCount(teams);
    console.log("teams", teams);
  }, [groupType]);

  // 點擊第一區塊外圍彈出 toast
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isFirstSectionEdit &&
        firstRef.current &&
        !firstRef.current.contains(event.target)
      ) {
        toast({
          title: "更新比賽組合",
          description: "您已更新比賽組合，請先儲存比賽組合設定",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isFirstSectionEdit]);

  // 點擊第二區塊外圍彈出 toast
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isSecondSectionEdit &&
        secondRef.current &&
        !secondRef.current.contains(event.target)
      ) {
        toast({
          title: "更新賽制規則",
          description: "您已更新賽制規則，請先儲存賽制規則設定",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isSecondSectionEdit]);

  // 點擊第三區塊外圍彈出 toast
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isThirdSectionEdit &&
        thirdRef.current &&
        !thirdRef.current.contains(event.target)
      ) {
        toast({
          title: "更新賽制規則",
          description: "您已更新賽制規則，請先儲存賽制規則設定",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isThirdSectionEdit]);

  // TODO:點擊第三區塊外圍彈出 toast

  // 競賽類型點及外圍收起選單
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target) &&
        !optionRef.current.contains(event.target)
      ) {
        setOnSelectOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // 按下儲存更新 gamesGroup
  async function onSettingSubmit() {
    try {
      const updatedGamesGroup = await patchNodeApi(
        `/api/gamesGroup/${gamesGroupId}`,
        {
          name: inputGamesGroupName,
          promotion_mode: inputGamesGroupPromotionMode,
        }
      );
      console.log("ok", inputGamesGroupPromotionMode);
      setIsFirstSectionEdit(false);
      setIsNeedUpdate(!isNeedUpdate);
      toast({
        title: "更新比賽組合",
        description: "更新成功",
        position: "top-right",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      console.log("err", err);

      toast({
        title: "更新比賽組合",
        description: "網路問題，請聯絡管理員。",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  // 每場局數會直接更新 useState setPerGameCounts
  // 每局點數更新的處理，例如input每局點數4，就會再 perGamePonits 中新增 [S,S,S,S]
  function onPointChange(value) {
    const pointArr = [];
    for (let i = 1; i <= value; i++) {
      pointArr.push("S");
    }
    console.log("pointArr", pointArr);
    setPerGamePoints([...pointArr]);
  }

  // point select change時將單、雙轉換成 S、D 存入 perGamePoints 陣列中
  function onPointRuleSelect(value, index) {
    const oriArr = [...perGamePoints];
    oriArr[index] = value;
    console.log("oriArr", oriArr);
    setPerGamePoints([...oriArr]);
  }

  // 處理賽點規則的更新
  async function onTypingSubmit() {
    if (perGameCounts && perGamePoints.length) {
      const pointRule = perGamePoints.reduce((acc, curr) => (acc += curr), "");
      try {
        const updatedGamesGroup = await patchNodeApi(
          `/api/gamesGroup/${gamesGroupId}`,
          {
            games_count: perGameCounts,
            point_rule: pointRule,
          }
        );
        console.log("ok", pointRule);
        setIsSecondSectionEdit(false);
        setIsNeedUpdate(!isNeedUpdate);
        toast({
          title: "更新比賽組合",
          description: "更新成功",
          position: "top-right",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } catch (err) {
        toast({
          title: "更新比賽組合",
          description: "網路問題，請聯絡管理員。",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    } else {
      setIsSecondSectionEdit(false);
      if (!perGameCounts && !perGamePoints.length) {
        onPointChange(1);
        setPerGameCounts(1);
      } else {
        perGameCounts ? onPointChange(1) : setPerGameCounts(1);
      }
      toast({
        title: "更新比賽組合",
        description: "每場局數和每局點數都必須大於1，已更改預設值。",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  // 處理循環賽積分設定
  async function onPointSubmit(section) {
    // section = 1 循環賽 = 2 淘汰賽
    // 判斷是局數至還是積分制
    let updateObj = {};
    if (teamsCount < 2) {
      toast({
        title: "請選擇隊伍數量",
        description: "請選擇隊伍數量",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      throw new Error("請選擇隊伍數量");
    }
    switch (inputGamesGroupPromotionMode) {
      // 局數制
      case 1:
        // console.log("updateObj2", updateObj);

        updateObj =
          section > 1
            ? {
                group_type: [
                  { ...groupType[0], basic_games_count: teamsCount },
                ],
                promotion_rank: promotionRank,
              }
            : {};
      // 積分制
      case 2:
        // console.log("updateObj1", updateObj);

        updateObj =
          section > 1
            ? //淘汰賽
              {
                group_type: [
                  {
                    ...groupType[0],
                    basic_games_count: teamsCount < 2 ? 2 : teamsCount,
                  },
                ],
                promotion_rank: promotionRank,
                _2_win_point,
                _2_lose_point,
                _2_abstain_point,
                _2_draw_point,
              }
            : //循環賽
              {
                _2_win_point,
                _2_lose_point,
                _2_abstain_point,
                _2_draw_point,
              };
    }
    try {
      const updatedGamesGroup = await patchNodeApi(
        `/api/gamesGroup/${gamesGroupId}`,
        updateObj
      );
      console.log("ok", updatedGamesGroup, teamsCount);
      setIsThirdSectionEdit(false);
      setIsNeedUpdate(!isNeedUpdate);
      toast({
        title: "更新比賽組合",
        description: "更新成功",
        position: "top-right",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      console.log("err", err);
      toast({
        title: "更新比賽組合",
        description: "更新失敗。",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  // 處理名次數量
  function onRankCountChange(value) {
    // 根據是 3、4 創建 {rank:1, team:[]}

    setPromotionRank(value);
  }

  // 刪除比賽組合
  async function onDeleteGamesGroup() {
    try {
      const dbGamesGroup = await deleteNodeApi(
        `/api/gamesGroup/${gamesGroupId}`
      );
      console.log("ok", dbGamesGroup, dbGamesGroup);

      router.back();
      // toast({
      //   title: "刪除比賽組合",
      //   description: "刪除成功",
      //   position: "top-right",
      //   status: "success",
      //   duration: 3000,
      //   isClosable: true,
      // });
    } catch (err) {
      console.log("err", err);
      toast({
        title: "刪除比賽組合",
        description: "刪除失敗。",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  return (
    <div className="relative flex flex-col w-full h-full bg-primary_content_bg_100">
      <div
        className="absolute top-0 left-0 w-max h-max bg-primary_500 border-[1px] border-primary_200 rounded text-white font-bold p-2 mt-2 ml-2 cursor-pointer"
        onClick={() => router.back()}
      >
        回上一頁
      </div>
      <div
        id="mainContainer"
        className={`flex flex-col w-full h-full max-h-full justify-start items-center overflow-y-auto py-8 gap-8`}
      >
        <div
          ref={firstRef}
          id="firstContainer"
          className="flex flex-col w-[45%] bg-primary_content_bg_100 gap-5"
        >
          <div id="比賽組合儲存與編輯按鈕" className="flex w-full">
            <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
              <h2>比賽組合設定</h2>
            </div>
            <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center gap-2">
              <div
                className="flex items-center gap-2 cursor-pointer select-none"
                onClick={onDeleteGamesGroup}
              >
                <TrashIcon className="w-3 h-3 text-warn_color_500" />
                <p>刪除</p>
              </div>
              {isFirstSectionEdit ? (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    // onInfoSubmit();
                    onSettingSubmit();
                  }}
                >
                  <CloudArrowUpIcon className="w-5 h-5 text-primary_500" />
                  <p>儲存</p>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    isSecondSectionEdit || isThirdSectionEdit
                      ? setIsFirstSectionEdit(false)
                      : setIsFirstSectionEdit(true);
                  }}
                >
                  <PencilIcon className="w-3 h-3 text-primary_500" />
                  <p>編輯</p>
                </div>
              )}
            </div>
          </div>
          <div
            id="比賽組合內容"
            className="flex flex-col w-[100%] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
          >
            <div
              id="bar"
              className="relative w-[100%] h-[1.5rem] bg-text_color_300"
            >
              <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-subcolor_500" />
            </div>
            <div
              id="比賽組合更新區塊"
              className="flex flex-col w-[100%] text-text_color_300 font-[400] px-8 py-5 gap-2"
            >
              <p>名稱</p>
              {/* <div> */}
              <Input
                type="text"
                placeholder="單三角循環賽"
                value={inputGamesGroupName}
                disabled={!isFirstSectionEdit ? true : false}
                className="disabled:border-content_bg_200"
                onChange={(e) => {
                  setInputGamesGroupName(e.target.value);
                }}
              />
              {/* </div> */}
              <p>晉級模式</p>
              <Select
                disabled={!isFirstSectionEdit ? true : false}
                value={inputGamesGroupPromotionMode}
                onChange={(e) => {
                  setInputGamesGroupPromotionMode(e.target.value);
                }}
              >
                <option value={-1} disabled>
                  尚未選擇
                </option>
                <option value={1}>局數制</option>
                <option value={2}>積分制</option>
              </Select>
              <p className="flex text-text_color_100 text-[14px]">
                每一場比賽的勝利晉級判斷方式；三戰兩勝、五戰三勝等為局數制；總分相加高者獲勝為積分制。
              </p>
            </div>
          </div>
        </div>
        <div
          ref={secondRef}
          id="secondContainer"
          className="flex flex-col w-[45%] bg-primary_content_bg_100 gap-5 select-none"
        >
          <div id="賽點規則儲存與編輯按鈕" className="flex w-[100%]">
            <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
              <h2>賽點規則</h2>
            </div>
            <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center">
              {isSecondSectionEdit ? (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    onTypingSubmit();
                  }}
                >
                  <CloudArrowUpIcon className="w-5 h-5 text-primary_500" />
                  <p>儲存</p>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    isFirstSectionEdit || isThirdSectionEdit
                      ? setIsSecondSectionEdit(false)
                      : setIsSecondSectionEdit(true);
                  }}
                >
                  <PencilIcon className="w-3 h-3 text-primary_500" />
                  <p>編輯</p>
                </div>
              )}
            </div>
          </div>
          <div
            id="賽點規則內容"
            className="flex flex-col w-[100%] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
          >
            <div
              id="bar"
              className="relative w-[100%] h-[1.5rem] bg-text_color_300"
            >
              <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-subcolor_500" />
            </div>
            <div
              id="賽點規則更新區塊"
              className="flex flex-col w-[100%] text-text_color_300 font-[400] px-8 py-5 gap-2"
            >
              <div className="flex w-[100%] gap-2">
                <div className="flex flex-col w-[50%] gap-2">
                  <p>每場點數</p>
                  <Input
                    type="text"
                    placeholder="最低要求： 1"
                    value={perGamePoints.length ? perGamePoints.length : ""}
                    disabled={!isSecondSectionEdit ? true : false}
                    borderColor={"#AEB6BF"}
                    className="disabled:text-text_color_800 disabled:border-content_bg_200"
                    onChange={(e) => {
                      const point = e.target.value ? e.target.value : 0;
                      onPointChange(point);
                    }}
                  />
                </div>
                <div className="flex flex-col w-[50%] gap-2">
                  <p>每點局數</p>
                  <Input
                    type="number"
                    placeholder="最低要求： 1 局"
                    value={perGameCounts ? perGameCounts : ""}
                    disabled={!isSecondSectionEdit ? true : false}
                    borderColor={"#AEB6BF"}
                    className="disabled:text-text_color_800 disabled:border-content_bg_200"
                    onChange={(e) => {
                      const counts = e.target.value ? e.target.value : 0;
                      setPerGameCounts(counts);
                      console.log(e.target.value);
                    }}
                  />
                </div>
              </div>
              <div
                className={`flex flex-col w-[100%] min-h-0 bg-content_bg_100 rounded-[5px] px-4 ${
                  perGamePoints.length ? "py-8" : "py-0"
                } gap-4`}
              >
                {perGamePoints.map((i, idx) => (
                  <div key={idx} className="flex flex-col w-[100%] gap-2">
                    <p>第 {idx + 1} 點</p>
                    <Select
                      borderColor={"#AEB6BF"}
                      backgroundColor={"white"}
                      defaultValue={i}
                      disabled={!isSecondSectionEdit ? true : false}
                      _disabled={{
                        backgroundColor: "white",
                        borderColor: "#F1F1F1",
                      }}
                      onChange={(e) => {
                        onPointRuleSelect(e.target.value, idx);
                      }}
                    >
                      <option value="S">單打</option>
                      <option value="D">雙打</option>
                      <option value="T">3P</option>
                    </Select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {dbGameRule ? (
          <div
            ref={thirdRef}
            id="thirdContainer"
            className="flex flex-col w-[45%] bg-primary_content_bg_100 gap-5"
          >
            <div id="循環賽區域儲存與編輯按鈕" className="flex w-[100%]">
              <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
                <h2>循環賽積分設定</h2>
              </div>
              <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center">
                {isThirdSectionEdit ? (
                  <div
                    className="flex items-center gap-2 cursor-pointer select-none"
                    onClick={() => {
                      console.log(
                        "point",
                        _2_win_point,
                        _2_lose_point,
                        _2_abstain_point
                      );
                      onPointSubmit(1);
                    }}
                  >
                    <CloudArrowUpIcon className="w-5 h-5 text-primary_500" />
                    <p>儲存</p>
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-2 cursor-pointer select-none"
                    onClick={() => {
                      isSecondSectionEdit || isFirstSectionEdit
                        ? setIsThirdSectionEdit(false)
                        : setIsThirdSectionEdit(true);
                    }}
                  >
                    <PencilIcon className="w-3 h-3 text-primary_500" />
                    <p>編輯</p>
                  </div>
                )}
              </div>
            </div>
            <div
              id="循環賽積分內容"
              className="flex flex-col w-[100%] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
            >
              <div
                id="bar"
                className="relative w-[100%] h-[1.5rem] bg-text_color_300"
              >
                <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-subcolor_500" />
              </div>
              <div
                id="循環賽積分更新區塊"
                className="flex flex-col w-[100%] text-text_color_300 font-[400] px-8 py-5 gap-2"
              >
                <div className="flex flex-col gap-8 pt-2 pb-4">
                  <h1 className="text-2xl text-text_color_800 font-[700]">
                    循環賽
                  </h1>
                  {/* TODO: 判斷是否為積分制 inputGamesGroupPromotionMode */}
                  <p className="text-text_color_500">
                    {inputGamesGroupPromotionMode > 1
                      ? `積分相同時，系統將以「積分${">"}勝局數${">"}
                      總得分」依序判斷勝負，但整場賽事結束後，主辦方可重新調整名次。`
                      : `當比賽以局數制進行，優先過半者勝出。換言之，
                      優先贏得一半以上的局數的一方將獲得比賽的勝利。`}
                  </p>
                </div>
                {/* TODO: 判斷是否為積分制，不是就沒東西 (20230607更新，只要是循環賽，都須設定勝負積分) */}
                {/* {inputGamesGroupPromotionMode > 1 ? ( */}
                <div className="flex flex-col gap-2">
                  <p>勝方積分</p>
                  <Input
                    type="number"
                    placeholder="請輸入至少1分"
                    value={_2_win_point}
                    disabled={!isThirdSectionEdit ? true : false}
                    borderColor={"#AEB6BF"}
                    className="disabled:text-text_color_800 disabled:border-content_bg_200"
                    onChange={(e) => {
                      const point =
                        e.target.value < 0 // 禁止輸入負數
                          ? 0
                          : parseInt(e.target.value, 10);

                      set_2_win_point(point);
                    }}
                    onBlur={(e) => {
                      const point =
                        e.target.value == "" ? 0 : parseInt(e.target.value, 10);

                      set_2_win_point(point);
                    }}
                  />
                  <p className="flex text-text_color_100 text-[14px]">
                    每勝一局獲得的積分
                  </p>
                  <p>敗方積分</p>
                  <Input
                    type="number"
                    placeholder="請輸入至少1分"
                    value={_2_lose_point}
                    disabled={!isThirdSectionEdit ? true : false}
                    borderColor={"#AEB6BF"}
                    className="disabled:text-text_color_800 disabled:border-content_bg_200"
                    onChange={(e) => {
                      const point =
                        e.target.value < 0 // 禁止輸入負數
                          ? 0
                          : parseInt(e.target.value, 10);

                      set_2_lose_point(point);
                    }}
                    onBlur={(e) => {
                      const point =
                        e.target.value == "" ? 0 : parseInt(e.target.value, 10);

                      set_2_lose_point(point);
                    }}
                  />
                  <p className="flex text-text_color_100 text-[14px]">
                    每輸一局獲得的積分
                  </p>
                  <p>棄權積分</p>
                  <Input
                    type="number"
                    placeholder="0"
                    value={_2_abstain_point}
                    disabled={!isThirdSectionEdit ? true : false}
                    borderColor={"#AEB6BF"}
                    className="disabled:text-text_color_800 disabled:border-content_bg_200"
                    onChange={(e) => {
                      const point =
                        e.target.value < 0 // 禁止輸入負數
                          ? 0
                          : parseInt(e.target.value, 10);

                      set_2_abstain_point(point);
                    }}
                    onBlur={(e) => {
                      const point =
                        e.target.value == "" ? 0 : parseInt(e.target.value, 10);

                      set_2_abstain_point(point);
                    }}
                  />
                  <p className="flex text-text_color_100 text-[14px]">
                    棄權時獲得的積分
                  </p>
                  <p>平局積分</p>
                  <Input
                    type="number"
                    placeholder="0"
                    value={_2_draw_point}
                    disabled={!isThirdSectionEdit ? true : false}
                    borderColor={"#AEB6BF"}
                    className="disabled:text-text_color_800 disabled:border-content_bg_200"
                    onChange={(e) => {
                      const point =
                        e.target.value < 0 // 禁止輸入負數
                          ? 0
                          : parseInt(e.target.value, 10);

                      set_2_draw_point(point);
                    }}
                    onBlur={(e) => {
                      const point =
                        e.target.value == "" ? 0 : parseInt(e.target.value, 10);

                      set_2_draw_point(point);
                    }}
                  />
                  <p className="flex text-text_color_100 text-[14px]">
                    平局時獲得的積分
                  </p>
                </div>
                {/* ) : null} */}
              </div>
            </div>
          </div>
        ) : (
          <div
            ref={thirdRef}
            id="thirdContainer"
            className="flex flex-col w-[45%] bg-primary_content_bg_100 gap-5"
          >
            <div id="淘汰賽區域儲存與編輯按鈕" className="flex w-[100%]">
              <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
                <h2>淘汰賽輪次設定</h2>
              </div>
              <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center">
                {isThirdSectionEdit ? (
                  <div
                    className="flex items-center gap-2 cursor-pointer select-none"
                    onClick={() => {
                      onPointSubmit(2);
                    }}
                  >
                    <CloudArrowUpIcon className="w-5 h-5 text-primary_500" />
                    <p>儲存</p>
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-2 cursor-pointer select-none"
                    onClick={() => {
                      isSecondSectionEdit || isFirstSectionEdit
                        ? setIsThirdSectionEdit(false)
                        : setIsThirdSectionEdit(true);
                    }}
                  >
                    <PencilIcon className="w-3 h-3 text-primary_500" />
                    <p>編輯</p>
                  </div>
                )}
              </div>
            </div>
            <div
              id="淘汰賽內容"
              className="flex flex-col w-[100%] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
            >
              <div
                id="bar"
                className="relative w-[100%] h-[1.5rem] bg-text_color_300"
              >
                <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-subcolor_500" />
              </div>
              <div
                id="淘汰賽更新區塊"
                className="flex flex-col w-[100%] text-text_color_300 font-[400] px-8 py-5 gap-2"
              >
                <div className="flex flex-col gap-8 pt-2 pb-4">
                  <h1 className="text-2xl text-text_color_800 font-[700]">
                    淘汰賽
                  </h1>
                </div>
                <p>隊伍數量</p>
                <Select
                  borderColor={"#AEB6BF"}
                  backgroundColor={"white"}
                  value={teamsCount}
                  disabled={!isThirdSectionEdit ? true : false}
                  _disabled={{
                    backgroundColor: "white",
                    borderColor: "#F1F1F1",
                  }}
                  defaultValue={2}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    setTeamsCount(value);
                  }}
                >
                  <option value={-1}>{"請選擇"}</option>
                  <option value={2}>{"0~2"}</option>
                  <option value={4}>{"3~4"}</option>
                  <option value={8}>{"5~8"}</option>
                  <option value={16}>{"9~16"}</option>
                  <option value={32}>{"17~32"}</option>
                  <option value={64}>{"33~64"}</option>
                  <option value={128}>{"65~128"}</option>
                  <option value={256}>{"129~256"}</option>
                  <option value={512}>{"257~512"}</option>
                </Select>
                <p>名次數量</p>
                <Select
                  borderColor={"#AEB6BF"}
                  backgroundColor={"white"}
                  value={promotionRank}
                  disabled={!isThirdSectionEdit ? true : false}
                  _disabled={{
                    backgroundColor: "white",
                    borderColor: "#F1F1F1",
                  }}
                  onChange={(e) => {
                    const value = parseInt(e.target.value);
                    onRankCountChange(value);
                  }}
                >
                  <option value={-1} disabled>
                    {"請選擇"}
                  </option>
                  <option value={3}>{"取至第三名"}</option>
                  <option value={4}>{"取至第四名"}</option>
                </Select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default page;
