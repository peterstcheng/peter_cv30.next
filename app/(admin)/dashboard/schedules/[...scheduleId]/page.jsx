"use client";
import React, { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation.js";
import Image from "next/image.js";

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

import {
  RectangleGroupIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckCircleIcon,
  CheckIcon,
  XMarkIcon,
  ChevronDownIcon,
  CloudArrowUpIcon,
  PlusCircleIcon,
  XCircleIcon,
  ExclamationCircleIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";
import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";

import { PencilIcon, TrashIcon } from "@heroicons/react/24/solid";

function SchedulePage() {
  const pathName = usePathname();
  const router = useRouter();

  // 第一區
  const {
    isOpen: isFirstOpen,
    onOpen: onFirstOpen,
    onClose: onFirstClose,
  } = useDisclosure();
  // 第二區
  const {
    isOpen: isSecondOpen,
    onOpen: onSecondOpen,
    onClose: onSecondClose,
  } = useDisclosure();
  // 刪除typesGroup
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();

  const {
    isOpen: isScheduleDeleteOpen,
    onOpen: onScheduleDeleteOpen,
    onClose: onScheduleDeleteClose,
  } = useDisclosure();

  const toast = useToast();

  // 操作 document 來判斷點擊區域是否在框框內
  const infoRef = useRef(null);
  const gameRuleRef = useRef(null);
  const appRef = useRef(null);
  const selectRef = useRef(null);
  const optionRef = useRef(null);

  const ranksRef = useRef(null);

  // 從 pathName 抓取賽程 id
  const [scheduleId, setScheduleId] = useState("");
  // 從 schedule 資料抓取賽事 id
  const [eventId, setEventId] = useState("");
  // 建立 typesGroup 後取得 id
  const [typesGroupId, setTypesGroupId] = useState("");
  // 更新後重新抓取資料
  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // 判斷三個區域是否可以編輯
  const [isScheduleInfoEdit, setIsScheduleInfoEdit] = useState(false);
  const [isGameRuleEdit, setIsGameRuleEdit] = useState(false);
  const [isAppSettingEdit, setIsAppSettingEdit] = useState(false);
  const [isTypesGroupEdit, setIsTypesGroupEdit] = useState(false);
  const [isRanksSectionEdit, setIsRanksSectionEdit] = useState(false);

  // Ranks 設定的數量
  const [numOfRanks, setNumOfRanks] = useState([]);

  // 查詢此賽程所有的隊伍
  const [allTeamOfSchedule, setAllTeamOfSchedule] = useState([]);

  // 暫存可能上傳的排名
  const [editRanksChanged, setEditRanksChanged] = useState({
    rank: -1,
    team_name: "",
  });
  const [editRanks, setEditRanks] = useState([]);

  // 賽程資訊
  const [inputGroup, setInputGroup] = useState("男子組");
  const [inputName, setInputName] = useState("");
  const [inputPerTeamMax, setInputPerTeamMax] = useState("");
  // 賽程分組欄位比較後開啟選單
  const [dbGroupList, setDbGroupList] = useState([]);
  const [isGroupInList, setIsGroupInList] = useState(false);
  const [groupOption, setGroupOption] = useState([]);

  // 競賽類型
  const [onSelectOpen, setOnSelectOpen] = useState(false);
  const [selectValue, setSelectValue] = useState("");

  // app設定
  const [autoWinScore, setAutoWinScore] = useState(21);
  const [prevAutoWinScore, setPrevAutoWinScore] = useState(21);
  const [changeSideScore, setChangeSideScore] = useState(11);
  const [prevChangeSideScore, setPrevChangeSideScore] = useState(11);
  const [deuceLimit, setDeuceLimit] = useState(-1);
  const [prevDeuceLimit, setPrevDeuceLimit] = useState(0);

  // db賽制組合
  // 五種 groupTypes
  const [groupTypeList, setGroupTypeList] = useState([]);
  // 透過 schedule_id 查到所有屬於它的 typesGroups 做成標籤
  const [typeTags, setTypeTags] = useState([]);
  // 被選中的 tag
  const [bePickedTagId, setBePickedTagId] = useState("");
  // 透過 schedule_id 查到所有屬於它的 所有 gamesGroup
  const [dbAllGamesGroup, setDbAllGamesGroup] = useState([]);
  // 透過 typesGroup_id 查到所有屬於它的 gamesGroups 做成單個區塊按鈕
  const [gamesGroupBlocks, setGamesGroupBlocks] = useState([]);

  // 新建賽制組合，schedule 中存放的最後一筆 gamesGroup 代號或數量
  const [dbGamesGroupOrder, setDbGamesGroupOrder] = useState(0);
  // 新建賽制組合 Name
  const [newTypeGroupName, setNewTypeGroupName] = useState("賽制組合1");
  // 新建賽制組合（狀態用於useEffect）
  const [newTypeGroup, setNewTypeGroup] = useState(false);
  // 新建賽制組合 List
  const [newTypeGroupList, setNewTypeGroupList] = useState([]);
  // 新建賽制組合 triangle count & double
  const [newTriangleCount, setNewTriangleCount] = useState({
    id: "",
    basic_games_count: 0,
    count: 0,
    isCycle: true,
    isDouble: null,
  });
  // 新建賽制組合 quadrangle count & double
  const [newQuadangleCount, setNewQuadangleCount] = useState({
    id: "",
    basic_games_count: 0,
    count: 0,
    isCycle: true,
    isDouble: null,
  });
  // 新建賽制組合 pantagon count & double
  const [newPantagonCount, setNewPantagonCount] = useState({
    id: "",
    basic_games_count: 0,
    count: 0,
    isCycle: true,
    isDouble: null,
  });
  // 新建賽制組合 hexagon count & double
  const [newHexagonCount, setNewHexagonCount] = useState({
    id: "",
    basic_games_count: 0,
    count: 0,
    isCycle: true,
    isDouble: null,
  });
  // 新建淘汰賽組合 knockout count & double
  const [newKnockoutCount, setNewKnockoutCount] = useState({
    id: "",
    basic_games_count: 0,
    count: 0,
    isCycle: false,
    isDouble: null,
  });

  // 設定 scheduleId
  useEffect(() => {
    const pathArr = pathName.split("/");
    setScheduleId(pathArr[pathArr.length - 1]);
  }, []);

  // 透過 scheduleId 查找資料
  useEffect(() => {
    async function findOneSchedule() {
      try {
        const dbData = await getNodeApi(`/api/schedules/findone/${scheduleId}`);
        const data = dbData.data.data;
        console.log("data", data);
        setEventId(data.event_id);
        setInputGroup(data.group);
        setInputName(data.name);
        setInputPerTeamMax(data.max_team_players_count);
        setEditRanks([...data.rank]);
        setNumOfRanks(data.rank.length);
        setAutoWinScore(data.auto_win_score);
        setChangeSideScore(data.change_side_score);
        setDeuceLimit(data.deuce_limit);
        const game_rule =
          data.game_rule == -1
            ? "請選擇"
            : data.game_rule == 1
            ? "個人賽"
            : "團體賽";
        setSelectValue(game_rule);
        setDbGamesGroupOrder(data.last_order_of_games_group);
      } catch (err) {
        console.log("err", err);
        const code = err.response.status;
      }
    }

    // 找全部隊伍
    async function findAllScheduleTeam() {
      try {
        const dbData = await getNodeApi(`/api/teams/bySchedule/${scheduleId}`);
        const data = dbData.data.data;
        console.log("teams", data);
        setAllTeamOfSchedule([...data]);
      } catch (err) {
        console.log("err", err);
        const code = err.response.status;
      }
    }
    if (scheduleId) {
      findOneSchedule();
      findAllScheduleTeam();
    }
  }, [scheduleId, isNeedUpdate]);

  // 透過 schedule 中的 event_id 找到所有已經存在的group
  useEffect(() => {
    async function findAllGroupByEventId() {
      try {
        // 一支能傳送 event_id 中所有 schedule 的 group 的 api
        const dbSchedules = await getNodeApi(
          `/api/schedules/findall/${eventId}`
        );
        const data = dbSchedules.data.data;
        // console.log("data", data);
        const groupsInSchedule = data.reduce((acc, curr) => {
          if (!acc.includes(curr.group)) acc.push(curr.group);
          return acc;
        }, []);
        // console.log("groupsInSchedule", groupsInSchedule);
        setDbGroupList([...groupsInSchedule]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (eventId) findAllGroupByEventId();
  }, [eventId]);

  // 點擊第一區塊外圍彈出 toast
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isScheduleInfoEdit &&
        infoRef.current &&
        !infoRef.current.contains(event.target)
      ) {
        toast({
          title: "更新賽程",
          description: "您已更新賽程，請先儲存賽程資訊設定",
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
  }, [isScheduleInfoEdit]);

  // 點擊第二區塊外圍彈出 toast
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isGameRuleEdit &&
        gameRuleRef.current &&
        !gameRuleRef.current.contains(event.target)
      ) {
        toast({
          title: "更新競賽類型",
          description: "您已更新競賽類型，請先儲存競賽類型設定",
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
  }, [isGameRuleEdit]);

  // 點擊app設定區外圍彈出 toast
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isAppSettingEdit &&
        appRef.current &&
        !appRef.current.contains(event.target)
      ) {
        toast({
          title: "更新賽程",
          description: "您已更新賽程，請先儲存APP設定",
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
  }, [isAppSettingEdit]);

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

  // 點擊排名區塊外圍彈出 toast
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isRanksSectionEdit &&
        ranksRef.current &&
        !ranksRef.current.contains(event.target)
      ) {
        toast({
          title: "更新名次設定",
          description: "您已更新名次設定，請先儲存名次設定",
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
  }, [isRanksSectionEdit]);

  // 輸入分組 input 時處理需要彈出的選項
  useEffect(() => {
    let groupArr = [];
    if (!inputGroup) setIsGroupInList(false);
    dbGroupList.forEach((i) => {
      const index = i.indexOf(inputGroup);
      if (index !== -1 && inputGroup && isScheduleInfoEdit) {
        groupArr.push(i);
        setIsGroupInList(true);
      }
    });
    // console.log("groupArr", groupArr);
    setGroupOption([...groupArr]);
  }, [inputGroup]);

  // 查詢所有種類比賽組合
  useEffect(() => {
    async function findAllGroup() {
      try {
        const groupList = await getNodeApi("/api/groupTypes/");
        const datas = groupList.data.data;
        datas.sort((a, b) => {
          if (a.basic_games_count < b.basic_games_count) return -1;
          if (a.basic_games_count > b.basic_games_count) return 1;
        });
        const koData = datas.splice(0, 1);
        datas.push(koData[0]);
        console.log("groupList", datas);

        setGroupTypeList([...datas]);
      } catch (err) {
        console.log("err", err);
        toast({
          title: "比賽組合",
          description: "查詢失敗，請檢查網路。",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    }
    findAllGroup();
  }, []);

  // 透過 schedule_id 查到所有屬於它的 typesGroups 做成標籤
  useEffect(() => {
    async function findAllScheduleTypesGroup() {
      try {
        const typesGroup = await getNodeApi(
          `/api/typesGroup/bySchedule/${scheduleId}`
        );
        // console.log("typesGroup", typesGroup);
        const tags = typesGroup.data.data;
        setTypeTags([...tags]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (scheduleId) findAllScheduleTypesGroup();
  }, [scheduleId, isNeedUpdate]);

  // 初始化被選中的 tag，第一組
  useEffect(() => {
    if (typeTags.length) {
      const initPickedId = typeTags[0]._id.toString();
      setBePickedTagId(initPickedId);
    }
  }, [typeTags]);

  // 透過 schedule_id 找到所有 gamesGroups
  useEffect(() => {
    async function findAllScheduleGamesGroup() {
      try {
        const gamesGroups = await getNodeApi(
          `/api/gamesGroup/bySchedule/${scheduleId}`
        );
        const datas = gamesGroups.data.data;
        setDbAllGamesGroup(datas);
        // console.log("scheduleId", scheduleId, datas);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (scheduleId) findAllScheduleGamesGroup();
  }, [scheduleId, isNeedUpdate]);

  // 透過 typeGroup_id 查詢所有屬於它的 gamesGroups
  useEffect(() => {
    const reduceGamesGroup = dbAllGamesGroup.reduce((acc, curr) => {
      if (curr.typesGroup_id === bePickedTagId) acc.push(curr);
      return acc;
    }, []);
    // async function findAllTypesGroupGames
    // console.log("db", dbAllGamesGroup);
    // console.log("re", reduceGamesGroup);
    setGamesGroupBlocks([...reduceGamesGroup]);
  }, [bePickedTagId, dbAllGamesGroup]);

  // 建立比賽組合（沒有gamesGroup）
  useEffect(() => {
    async function newTypesGroup() {
      try {
        const datas = await postNodeApi("/api/typesGroup", {
          event_id: eventId,
          schedule_id: scheduleId,
          name: newTypeGroupName,
        });
        console.log("datas", datas);
        setNewTypeGroup(false);
        setTypesGroupId(datas.data.data._id.toString());
        onSecondOpen();
      } catch (err) {
        toast({
          title: "比賽組合",
          description: "新增失敗，請檢查網路。",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    }
    if (newTypeGroup) newTypesGroup();
  }, [newTypeGroup, isNeedUpdate]);

  // 更新暫存的賽程排名
  useEffect(() => {
    let arr = [...editRanks];
    if (editRanksChanged.index != -1) {
      const index = arr.findIndex(
        (rank) => rank.index == editRanksChanged.index
      );
      index != -1
        ? (arr[index] = editRanksChanged)
        : arr.push(editRanksChanged);
      console.log("arrrr", arr);
      arr.sort((a, b) => {
        return a.index - b.index;
      });
      setEditRanks([...arr]);
    }
  }, [editRanksChanged]);

  // 上傳暫存的賽程排名
  async function onRanksSubmit() {
    console.log("editRanks", editRanks);

    try {
      if (editRanks.length > 0) {
        const updateSchedule = await patchNodeApi(
          `/api/schedules/${scheduleId}`,
          { rank: editRanks }
        );
        console.log("updateSchedule", updateSchedule);
      }
    } catch (err) {
      console.log("err", err);
    }
    setIsRanksSectionEdit(false);
  }

  // 賽程資訊 submit function
  async function onInfoSubmit() {
    let updateDatas = {};

    if (inputGroup) {
      Object.assign(updateDatas, {
        group: inputGroup,
      });
    }
    if (inputName) {
      Object.assign(updateDatas, {
        name: inputName,
      });
    }
    if (inputPerTeamMax) {
      Object.assign(updateDatas, {
        max_team_players_count: inputPerTeamMax,
      });
    }
    try {
      const updateSchedule = await patchNodeApi(
        `/api/schedules/${scheduleId}`,
        updateDatas
      );
      // console.log("updateSchedule", updateSchedule);
    } catch (err) {
      console.log("err", err);
    }
    setIsScheduleInfoEdit(false);
  }

  // 競賽類型 submit function
  async function onTypeSubmit() {
    // console.log("type", selectValue);
    let updateDatas = {};

    if (selectValue) {
      Object.assign(updateDatas, {
        game_rule:
          selectValue == "個人賽" ? 1 : selectValue == "團體賽" ? 2 : -1,
      });
    }
    try {
      const updateSchedule = await patchNodeApi(
        `/api/schedules/${scheduleId}`,
        updateDatas
      );
      // console.log("updateSchedule", updateSchedule);
    } catch (err) {
      console.log("err", err);
    }
    setIsGameRuleEdit(false);
  }

  // app設定 submit function
  async function onAppSettingSubmit() {
    let updateDatas = {};

    if (autoWinScore) {
      Object.assign(updateDatas, {
        auto_win_score: autoWinScore,
      });
    }
    if (changeSideScore) {
      Object.assign(updateDatas, {
        change_side_score: changeSideScore,
      });
    }
    if (deuceLimit) {
      Object.assign(updateDatas, {
        deuce_limit: deuceLimit,
      });
    }
    try {
      const updateSchedule = await patchNodeApi(
        `/api/schedules/${scheduleId}`,
        updateDatas
      );
      // console.log("updateSchedule", updateSchedule);
    } catch (err) {
      console.log("err", err);
    }
    setIsAppSettingEdit(false);
  }

  // 控制各種比賽組合新增數量
  function onGamesGroupCountChange(type, value) {
    // console.log("type", type);
    const gamesGroupType = type.name;
    const number = new Number(value);

    let fixedObj = {};
    switch (gamesGroupType) {
      case "三角循環":
        fixedObj = newTriangleCount;
        fixedObj.count = number;
        fixedObj.id = type._id.toString();
        fixedObj.basic_games_count = type.basic_games_count;
        fixedObj.image_path = type.image_path;
        fixedObj.isCycle = type.isCycle;

        console.log("fixedObj", fixedObj);
        setNewTriangleCount(fixedObj);
        break;
      case "四角循環":
        fixedObj = newQuadangleCount;
        fixedObj.count = number;
        fixedObj.id = type._id.toString();
        fixedObj.basic_games_count = type.basic_games_count;
        fixedObj.image_path = type.image_path;
        fixedObj.isCycle = type.isCycle;

        setNewQuadangleCount(fixedObj);
        break;
      case "五角循環":
        fixedObj = newPantagonCount;
        fixedObj.count = number;
        fixedObj.id = type._id.toString();
        fixedObj.basic_games_count = type.basic_games_count;
        fixedObj.image_path = type.image_path;
        fixedObj.isCycle = type.isCycle;

        setNewPantagonCount(fixedObj);
        break;
      case "六角循環":
        fixedObj = newHexagonCount;
        fixedObj.count = number;
        fixedObj.id = type._id.toString();
        fixedObj.basic_games_count = type.basic_games_count;
        fixedObj.image_path = type.image_path;
        fixedObj.isCycle = type.isCycle;

        setNewHexagonCount(fixedObj);
        break;
      case "淘汰賽":
        fixedObj = newKnockoutCount;
        fixedObj.count = number;
        fixedObj.id = type._id.toString();
        fixedObj.basic_games_count = type.basic_games_count;
        fixedObj.image_path = type.image_path;
        fixedObj.isCycle = type.isCycle;

        setNewKnockoutCount(fixedObj);
        break;
    }
    // console.log("gamesGroupType", gamesGroupType, fixedObj);
  }

  // 控制各種比賽組合是否為雙循環or雙淘汰
  function onGamesGroupDoubleChange(type, value) {
    const gamesGroupType = type;
    const isDouble = value == "雙循環" ? true : false;

    let fixedObj = {};

    switch (gamesGroupType) {
      case "三角循環":
        fixedObj = newTriangleCount;
        fixedObj.isDouble = isDouble;
        setNewTriangleCount(fixedObj);
        break;
      case "四角循環":
        fixedObj = newQuadangleCount;
        fixedObj.isDouble = isDouble;

        setNewQuadangleCount(fixedObj);
        break;
      case "五角循環":
        fixedObj = newPantagonCount;
        fixedObj.isDouble = isDouble;

        setNewPantagonCount(fixedObj);
        break;
      case "六角循環":
        fixedObj = newHexagonCount;
        fixedObj.isDouble = isDouble;

        setNewHexagonCount(fixedObj);
        break;
      case "淘汰賽":
        fixedObj = newKnockoutCount;
        fixedObj.isDouble = isDouble;

        setNewKnockoutCount(fixedObj);
        break;
    }
    // console.log("gamesGroupType2", gamesGroupType, isDouble);
  }

  // 控制建立比賽組合下一頁：建立 typesGroup
  function onGamesGroupNext() {
    const alphabetMap = {
      1: "A",
      2: "B",
      3: "C",
      4: "D",
      5: "E",
      6: "F",
      7: "G",
      8: "H",
      9: "I",
      10: "J",
      11: "K",
      12: "L",
      13: "M",
      14: "N",
      15: "O",
      16: "P",
      17: "Q",
      18: "R",
      19: "S",
      20: "T",
      21: "U",
      22: "V",
      23: "W",
      24: "X",
      25: "Y",
      0: "Z",
    };

    const sumOfCounts =
      newHexagonCount.count +
      newPantagonCount.count +
      newQuadangleCount.count +
      newTriangleCount.count +
      newKnockoutCount.count;

    // console.log("sumOfCounts", sumOfCounts);
    if (!sumOfCounts) {
      toast({
        title: "比賽組合",
        description: "比賽數量總和不可以為0。",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    } else {
      let orderNumber = dbGamesGroupOrder;
      let newList = [];

      // 這裡是 6cycle
      for (let hexagon = 1; hexagon <= newHexagonCount.count; hexagon++) {
        const newOrderNumber = (orderNumber += 1); // 新的最後數量
        const quotient = parseInt(newOrderNumber / 26); // 商數，決定是第一階還是第二階
        const remainder = newOrderNumber % 26; // 餘數，決定是哪個字母
        const order =
          quotient >= 1 && remainder != 0
            ? alphabetMap[quotient] + alphabetMap[remainder]
            : quotient == 1 && remainder == 0
            ? alphabetMap[remainder]
            : quotient > 1 && remainder == 0
            ? alphabetMap[quotient - 1] + alphabetMap[remainder]
            : alphabetMap[remainder];

        const newHexagon = {
          order: order,
          name: `${newHexagonCount.isDouble ? "雙" : "單"}六角循環賽`,
          image_path: newHexagonCount.image_path,
          group_type: {
            id: newHexagonCount.id,
            basic_games_count: newHexagonCount.basic_games_count,
            isDouble: newHexagonCount.isDouble,
            image_path: newHexagonCount.image_path,
            isCycle: newHexagonCount.isCycle,
          },
          promotion_rank: 6,
        };
        newList.push(newHexagon);
      }
      // 這裡是 5cycle
      for (let pantagon = 1; pantagon <= newPantagonCount.count; pantagon++) {
        const newOrderNumber = (orderNumber += 1); // 新的最後數量
        const quotient = parseInt(newOrderNumber / 26); // 商數，決定是第一階還是第二階
        const remainder = newOrderNumber % 26; // 餘數，決定是哪個字母
        const order =
          quotient >= 1 && remainder != 0
            ? alphabetMap[quotient] + alphabetMap[remainder]
            : quotient == 1 && remainder == 0
            ? alphabetMap[remainder]
            : quotient > 1 && remainder == 0
            ? alphabetMap[quotient - 1] + alphabetMap[remainder]
            : alphabetMap[remainder];

        const newPantagon = {
          order: order,
          name: `${newPantagonCount.isDouble ? "雙" : "單"}五角循環賽`,
          image_path: newPantagonCount.image_path,
          group_type: {
            id: newPantagonCount.id,
            basic_games_count: newPantagonCount.basic_games_count,
            isDouble: newPantagonCount.isDouble,
            image_path: newPantagonCount.image_path,
            isCycle: newHexagonCount.isCycle,
          },
          promotion_rank: 5,
        };
        newList.push(newPantagon);
      }
      // 這裡是 4cycle
      for (
        let quadangle = 1;
        quadangle <= newQuadangleCount.count;
        quadangle++
      ) {
        const newOrderNumber = (orderNumber += 1); // 新的最後數量
        const quotient = parseInt(newOrderNumber / 26); // 商數，決定是第一階還是第二階
        const remainder = newOrderNumber % 26; // 餘數，決定是哪個字母
        const order =
          quotient >= 1 && remainder != 0
            ? alphabetMap[quotient] + alphabetMap[remainder]
            : quotient == 1 && remainder == 0
            ? alphabetMap[remainder]
            : quotient > 1 && remainder == 0
            ? alphabetMap[quotient - 1] + alphabetMap[remainder]
            : alphabetMap[remainder];

        const newQuadangle = {
          order: order,
          name: `${newQuadangleCount.isDouble ? "雙" : "單"}四角循環賽`,
          image_path: newQuadangleCount.image_path,
          group_type: {
            id: newQuadangleCount.id,
            basic_games_count: newQuadangleCount.basic_games_count,
            isDouble: newQuadangleCount.isDouble,
            image_path: newQuadangleCount.image_path,
            isCycle: newHexagonCount.isCycle,
          },
          promotion_rank: 4,
        };
        newList.push(newQuadangle);
      }
      // 這裡是 3cycle
      for (let triangle = 1; triangle <= newTriangleCount.count; triangle++) {
        const newOrderNumber = (orderNumber += 1); // 新的最後數量
        const quotient = parseInt(newOrderNumber / 26); // 商數，決定是第一階還是第二階
        const remainder = newOrderNumber % 26; // 餘數，決定是哪個字母
        const order =
          quotient >= 1 && remainder != 0
            ? alphabetMap[quotient] + alphabetMap[remainder]
            : quotient == 1 && remainder == 0
            ? alphabetMap[remainder]
            : quotient > 1 && remainder == 0
            ? alphabetMap[quotient - 1] + alphabetMap[remainder]
            : alphabetMap[remainder];

        const newTriangle = {
          order: order,
          name: `${newTriangleCount.isDouble ? "雙" : "單"}三角循環賽`,
          image_path: newTriangleCount.image_path,
          group_type: {
            id: newTriangleCount.id,
            basic_games_count: newTriangleCount.basic_games_count,
            isDouble: newTriangleCount.isDouble,
            image_path: newTriangleCount.image_path,
            isCycle: newHexagonCount.isCycle,
          },
          promotion_rank: 3,
        };
        newList.push(newTriangle);
      }
      // 這裡是 淘汰賽
      for (let knockout = 1; knockout <= newKnockoutCount.count; knockout++) {
        const newOrderNumber = (orderNumber += 1); // 新的最後數量
        const quotient = parseInt(newOrderNumber / 26); // 商數，決定是第一階還是第二階
        const remainder = newOrderNumber % 26; // 餘數，決定是哪個字母
        const order =
          quotient >= 1 && remainder != 0
            ? alphabetMap[quotient] + alphabetMap[remainder]
            : quotient == 1 && remainder == 0
            ? alphabetMap[remainder]
            : quotient > 1 && remainder == 0
            ? alphabetMap[quotient - 1] + alphabetMap[remainder]
            : alphabetMap[remainder];

        const newKnockout = {
          order: order,
          name: `${newKnockoutCount.isDouble ? "雙" : "單"}淘汰賽`,
          image_path: newKnockoutCount.image_path,
          group_type: {
            id: newKnockoutCount.id,
            basic_games_count: newKnockoutCount.basic_games_count,
            isDouble: newKnockoutCount.isDouble,
            image_path: newKnockoutCount.image_path,
            isCycle: newKnockoutCount.isCycle,
          },
        };
        newList.push(newKnockout);
      }

      console.log("newList", newList);
      setNewTypeGroupList([...newList]);
      setNewTypeGroup(true);
    }

    // 最後一筆 gamesGroup order state(dbGamesGroupOrder)
  }

  // 控制建立比賽組合上一頁：刪除剛剛建立的 typesGroup
  async function onGamesGroupPrevious() {
    try {
      const a = await deleteNodeApi(`/api/typesGroup/${typesGroupId}`);
      onSecondClose();
    } catch (err) {
      console.log("err", err);
    }
  }

  // 建立 gamesGroups
  async function onGamesGroupCreate() {
    const reqDatas = {
      event_id: eventId,
      schedule_id: scheduleId,
      typesGroup_id: typesGroupId,
      last_order_of_games_group: newTypeGroupList.length + dbGamesGroupOrder,
      datas: [...newTypeGroupList],
    };
    console.log("reqDatas", reqDatas);

    try {
      const gamesGroups = await postNodeApi("/api/gamesGroup", reqDatas);
      console.log("gamesGroups", gamesGroups);
      onFirstClose();
      onSecondClose();
      setIsNeedUpdate(!isNeedUpdate);
      toast({
        title: "更新比賽組合",
        description: "您已更新比賽組合。",
        position: "top-right",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (err) {
      console.log("err", err);
    }
  }

  // 刪除 typeGroup
  async function onDeleteTypeGroup(id) {
    try {
      await deleteNodeApi(`/api/typesGroup/${id}`);
      toast({
        title: "刪除賽制組合",
        description: "您已刪除賽制組合。",
        position: "top-right",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setIsNeedUpdate(!isNeedUpdate);
      onDeleteClose();
    } catch (err) {
      console.log("err", err);
    }
  }

  // 刪除 schedulr
  async function onDeleteSchedule(id) {
    try {
      await deleteNodeApi(`/api/schedules/${id}`);
      toast({
        title: "刪除賽程",
        description: "您已刪除賽程。",
        position: "top-right",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      // setIsNeedUpdate(!isNeedUpdate);
      router.back();
    } catch (err) {
      console.log("err", err);
    }
  }

  // 編輯競賽類型
  function onEditType(type, value) {
    console.log("type", type);
    console.log("value", value);
    const _value = value.name;
    setSelectValue(_value);
  }

  return (
    <div className="flex flex-col w-[100%] h-[100%] bg-primary_content_bg_100 overflow-auto">
      <div
        id="mainContainer"
        className={`flex flex-col w-[100%] h-[100%] max-h-[100%] justify-start items-center overflow-y-auto py-8 gap-8`}
      >
        <div
          ref={infoRef}
          id="賽程資訊container"
          className="flex flex-col w-[45%] bg-primary_content_bg_100 gap-5"
        >
          {/* <p>賽程id:{scheduleId}</p> */}
          <div id="賽程資訊與編輯" className="flex w-[100%]">
            <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
              <h2>賽程資訊</h2>
            </div>
            <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center gap-4">
              <div
                className="flex items-center gap-2 cursor-pointer select-none"
                onClick={onScheduleDeleteOpen}
              >
                <TrashIcon className="w-3 h-3 text-warn_color_500" />
                <p>刪除</p>
              </div>
              {isScheduleInfoEdit ? (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    onInfoSubmit();
                  }}
                >
                  <CloudArrowUpIcon className="w-5 h-5 text-primary_500" />
                  <p>儲存</p>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    isGameRuleEdit ||
                    isTypesGroupEdit ||
                    isAppSettingEdit ||
                    isRanksSectionEdit
                      ? setIsScheduleInfoEdit(false)
                      : setIsScheduleInfoEdit(true);
                  }}
                >
                  <PencilIcon className="w-3 h-3 text-primary_500" />
                  <p>編輯</p>
                </div>
              )}

              <Modal
                isOpen={isScheduleDeleteOpen}
                onClose={onScheduleDeleteClose}
              >
                <ModalOverlay />
                <ModalContent>
                  <ModalHeader>刪除賽程</ModalHeader>
                  <ModalCloseButton />
                  <ModalBody>
                    <p className="text-text_color_500">
                      刪除賽程將會一併刪除歸類於此賽程中的所有比賽!
                    </p>
                  </ModalBody>

                  <ModalFooter>
                    <Button
                      backgroundColor="#FFFFFF"
                      border="1px"
                      borderColor="#23B4CB"
                      color="#23B4CB"
                      className="w-[7.5rem] h-[2.5rem] gap-2"
                      mr={3}
                      onClick={onScheduleDeleteClose}
                    >
                      取消
                    </Button>
                    <Button
                      backgroundColor="#23B4CB"
                      color="white"
                      className="w-[7.5rem] h-[2.5rem] gap-2"
                      _hover={{
                        backgroundColor: "#C7EFF1",
                        border: "1px",
                        borderColor: "#23B4CB",
                        color: "#23B4CB",
                      }}
                      onClick={() => {
                        onDeleteSchedule(scheduleId);
                      }}
                    >
                      確定刪除
                    </Button>
                  </ModalFooter>
                </ModalContent>
              </Modal>
            </div>
          </div>
          <div
            id="賽程資訊編輯內容"
            className="flex flex-col w-[100%] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
          >
            <div
              id="bar"
              className="relative w-[100%] h-[1.5rem] bg-text_color_300"
            >
              <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-subcolor_500" />
            </div>
            <div
              id="內容"
              className="flex flex-col w-[100%] text-text_color_300 font-[400] px-8 py-5 gap-2"
            >
              <p>分組</p>
              <div className="relative">
                <MagnifyingGlassIcon className="absolute top-[50%] right-[3%] translate-x-[-3%] translate-y-[-50%] w-5 h-5 text-primary_500" />
                <Input
                  type="text"
                  placeholder="例如：男子組"
                  disabled={!isScheduleInfoEdit ? true : false}
                  value={inputGroup}
                  className="border-text_color_100 disabled:text-text_color_800 disabled:border-content_bg_200"
                  onChange={(e) => {
                    setInputGroup(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setIsGroupInList(false);
                    // console.log("e", e.key);
                    // console.log("ee", inputGroup, inputName, inputPerTeamMax);
                  }}
                />
                <div
                  className={`absolute top-[3rem] left-0 flex flex-col w-[100%] ${
                    !isGroupInList
                      ? "h-0 border-0"
                      : "h-[9.5rem] border-[1px] border-content_bg_200"
                  } bg-content_bg_100 rounded-[5px] duration-150 ease-linear gap-1 overflow-auto z-10`}
                >
                  <Button
                    className="w-[100%] bg-content_bg_0 px-4 py-2 cursor-pointer"
                    onClick={() => {
                      setIsGroupInList(false);
                    }}
                  >
                    收起選單
                  </Button>
                  {groupOption.map((i, idx) => {
                    return (
                      <Button
                        key={idx}
                        className="flex w-[100%] h-[2rem] bg-content_bg_100 justify-start items-center px-4 hover:bg-primary_200"
                        onClick={() => {
                          setInputGroup(i);
                          setIsGroupInList(false);
                        }}
                      >
                        {i}
                      </Button>
                    );
                  })}
                </div>
              </div>
              <p>賽程名稱</p>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="例如：18歲男子組單打"
                  disabled={!isScheduleInfoEdit ? true : false}
                  value={inputName}
                  className="border-text_color_100 disabled:text-text_color_800 disabled:border-content_bg_200"
                  onChange={(e) => {
                    setInputName(e.target.value);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <div
          ref={gameRuleRef}
          id="競賽類型container"
          className="flex flex-col w-[45%] bg-primary_content_bg_100 gap-5 select-none"
        >
          <div id="競賽類型與編輯" className="flex w-[100%]">
            <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
              <h2>競賽類型</h2>
            </div>
            <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center gap-2">
              {isGameRuleEdit ? (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    onTypeSubmit();
                  }}
                >
                  <CloudArrowUpIcon className="w-5 h-5 text-primary_500" />
                  <p>儲存</p>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    isScheduleInfoEdit ||
                    isTypesGroupEdit ||
                    isAppSettingEdit ||
                    isRanksSectionEdit
                      ? setIsGameRuleEdit(false)
                      : setIsGameRuleEdit(true);
                  }}
                >
                  <PencilIcon className="w-3 h-3 text-primary_500" />
                  <p>編輯</p>
                </div>
              )}
            </div>
          </div>
          <div
            id="競賽類型編輯內容"
            className="flex flex-col w-[100%] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
          >
            <div
              id="bar"
              className="relative w-[100%] h-[1.5rem] bg-text_color_300"
            >
              <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-subcolor_500" />
            </div>
            <div
              id="內容"
              className="flex flex-col w-[100%] text-text_color_300 font-[400] px-8 py-5 gap-2"
            >
              <p>競賽類型</p>
              {/* <div className={`relative w-[100%] h-[2.5rem]`}>
                <div
                  ref={selectRef}
                  className={`flex w-[100%] h-[100%] border-[1px] rounded-[5px]  items-center pl-4 ${
                    !isSecondSectionEdit
                      ? "border-[#F1F1F1] cursor-not-allowed"
                      : "border-text_color_100 cursor-pointer"
                  } `}
                  onClick={() => {
                    !isSecondSectionEdit
                      ? setOnSelectOpen(false)
                      : setOnSelectOpen(true);
                  }}
                >
                  <p
                    className={`${
                      !isSecondSectionEdit ? "text-text_color_300" : ""
                    }`}
                  >
                    {selectValue}
                  </p>
                  <ChevronDownIcon className="absolute top-[50%] right-[3%] translate-x-[-3%] translate-y-[-50%] w-5 h-5 text-primary_500" />
                </div>
                <div
                  ref={optionRef}
                  className={`absolute top-[3rem] left-0 flex flex-col w-[100%] ${
                    !onSelectOpen
                      ? "h-0 border-0"
                      : "h-[4rem] border-[1px] border-content_bg_200"
                  } bg-content_bg_100 rounded-[5px] duration-150 ease-linear gap-1 overflow-auto`}
                >
                  <Button
                    className="flex w-[100%] h-[2rem] bg-content_bg_100 justify-start items-center px-4 hover:bg-primary_200"
                    onClick={() => {
                      setSelectValue("團體賽");
                      setOnSelectOpen(false);
                    }}
                  >
                    團體賽
                  </Button>
                  <Button
                    className="flex w-[100%] h-[2rem] bg-content_bg_100 justify-start items-center px-4 hover:bg-primary_200"
                    onClick={() => {
                      setSelectValue("個人賽");
                      setOnSelectOpen(false);
                    }}
                  >
                    個人賽
                  </Button>
                </div>
              </div> */}
              <AutoInputSelect
                _disabled={!isGameRuleEdit}
                datas={[
                  { _id: "0", name: "個人賽" },
                  { _id: "1", name: "團體賽" },
                ].map((team, tIdx) => {
                  return {
                    _id: team._id,
                    name: team.name,
                    type: "競賽類型",
                  };
                })}
                placeholder="請選擇隊伍"
                defaultValue={selectValue}
                isSelect
                onChange={onEditType}
              />
            </div>
          </div>
        </div>
        <div
          ref={appRef}
          id="APP設定container"
          className="flex flex-col w-[45%] bg-primary_content_bg_100 gap-5"
        >
          {/* <p>賽程id:{scheduleId}</p> */}
          <div id="APP設定" className="flex w-[100%]">
            <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
              <h2>康凡計分助手APP設定</h2>
            </div>
            <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center gap-4">
              {isAppSettingEdit ? (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    onAppSettingSubmit();
                  }}
                >
                  <CloudArrowUpIcon className="w-5 h-5 text-primary_500" />
                  <p>儲存</p>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2 cursor-pointer select-none"
                  onClick={() => {
                    isScheduleInfoEdit ||
                    isGameRuleEdit ||
                    isTypesGroupEdit ||
                    isRanksSectionEdit
                      ? setIsAppSettingEdit(false)
                      : setIsAppSettingEdit(true);
                  }}
                >
                  <PencilIcon className="w-3 h-3 text-primary_500" />
                  <p>編輯</p>
                </div>
              )}
            </div>
          </div>
          <div
            id="APP設定編輯內容"
            className="flex flex-col w-[100%] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
          >
            <div
              id="bar"
              className="relative w-[100%] h-[1.5rem] bg-text_color_300"
            >
              <div className="absolute top-0 left-0 w-[100%] h-[100%] bg-subcolor_500" />
            </div>

            <div
              id="內容"
              className="flex flex-col w-[100%] text-text_color_300 font-[400] px-8 py-5 gap-2"
            >
              {/* 自動結束比分 */}
              <div className="flex justify-between items-center">
                <p>自動結束比分</p>
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    id="disableAutoWinScore"
                    className="cursor-pointer disabled:cursor-not-allowed"
                    disabled={!isAppSettingEdit}
                    checked={autoWinScore === -1}
                    onChange={(e) => {
                      if (e.target.checked) {
                        // 勾選「不啟用」
                        if (autoWinScore !== -1) {
                          setPrevAutoWinScore(autoWinScore);
                        }
                        setAutoWinScore(-1);
                        // 連動不啟用 Deuce 上限
                        if (deuceLimit !== -1) {
                          setPrevDeuceLimit(deuceLimit);
                        }
                        setDeuceLimit(-1);
                      } else {
                        // 取消勾選
                        setAutoWinScore(prevAutoWinScore);
                      }
                    }}
                  />
                  <label
                    htmlFor="disableAutoWinScore"
                    className="cursor-pointer select-none"
                  >
                    不啟用
                  </label>
                </div>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="自動結束比賽的目標分數"
                  disabled={!isAppSettingEdit || autoWinScore === -1}
                  value={autoWinScore === -1 ? "" : autoWinScore}
                  className="border-text_color_100 disabled:text-text_color_800 disabled:border-content_bg_200"
                  onChange={(e) => {
                    const numericValue =
                      e.target.value === "" ? "" : Number(e.target.value);
                    setAutoWinScore(numericValue);
                    setPrevAutoWinScore(numericValue);
                  }}
                />
              </div>

              {/* 自動換邊比分 */}
              <div className="flex justify-between items-center mt-2">
                <p>自動換邊比分</p>
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    id="disableChangeSideScore"
                    className="cursor-pointer disabled:cursor-not-allowed"
                    disabled={!isAppSettingEdit}
                    checked={changeSideScore === -1}
                    onChange={(e) => {
                      if (e.target.checked) {
                        if (changeSideScore !== -1) {
                          setPrevChangeSideScore(changeSideScore);
                        }
                        setChangeSideScore(-1);
                      } else {
                        setChangeSideScore(prevChangeSideScore);
                      }
                    }}
                  />
                  <label
                    htmlFor="disableChangeSideScore"
                    className="cursor-pointer select-none"
                  >
                    不啟用
                  </label>
                </div>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="達到此分數時自動換邊"
                  disabled={!isAppSettingEdit || changeSideScore === -1}
                  value={changeSideScore === -1 ? "" : changeSideScore}
                  className="border-text_color_100 disabled:text-text_color_800 disabled:border-content_bg_200"
                  onChange={(e) => {
                    const numericValue =
                      e.target.value === "" ? "" : Number(e.target.value);
                    setChangeSideScore(numericValue);
                    setPrevChangeSideScore(numericValue);
                  }}
                />
              </div>

              {/* Deuce上限分數 */}
              <div className="flex justify-between items-center mt-2">
                <p>Deuce上限分數</p>
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    id="disableDeuceLimit"
                    className="cursor-pointer disabled:cursor-not-allowed"
                    disabled={!isAppSettingEdit || autoWinScore === -1}
                    checked={deuceLimit === -1}
                    onChange={(e) => {
                      if (e.target.checked) {
                        if (deuceLimit !== -1) {
                          setPrevDeuceLimit(deuceLimit);
                        }
                        setDeuceLimit(-1);
                      } else {
                        setDeuceLimit(prevDeuceLimit);
                      }
                    }}
                  />
                  <label
                    htmlFor="disableDeuceLimit"
                    className="cursor-pointer select-none"
                  >
                    不啟用
                  </label>
                </div>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="輸入Deuce階段的上限分數"
                  disabled={
                    !isAppSettingEdit ||
                    deuceLimit === -1 ||
                    autoWinScore === -1
                  }
                  value={deuceLimit === -1 ? "" : deuceLimit}
                  className="border-text_color_100 disabled:text-text_color_800 disabled:border-content_bg_200"
                  onChange={(e) => {
                    const numericValue =
                      e.target.value === "" ? "" : Number(e.target.value);
                    setDeuceLimit(numericValue);
                    setPrevDeuceLimit(numericValue);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        <div
          id="賽制組合container"
          className="flex flex-col w-[45%] h-[40rem] min-h-[40rem] bg-primary_content_bg_100 gap-5 select-none overflow-auto"
        >
          <div id="賽制組合與新增" className="flex w-[100%]">
            <div className="flex w-[50%] h-[2rem] text-xl text-primary_900 font-[700] justify-start items-center">
              <h2>賽制組合</h2>
            </div>
            <div className="flex w-[50%] h-[2rem] font-[700] justify-end items-center gap-2">
              <div
                className="flex items-center gap-2 cursor-pointer select-none"
                onClick={() => {
                  onFirstOpen();
                }}
              >
                <PlusIcon className="w-5 h-5 text-primary_500" />
                <p>新增</p>
              </div>
              <Modal isOpen={isFirstOpen} onClose={onFirstClose} size={"4xl"}>
                <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(10px)" />
                <ModalContent backgroundColor="#F7F7F7">
                  <ModalHeader className="text-3xl font-[700] px-8 pt-10">
                    <h1>新建比賽組合</h1>
                  </ModalHeader>
                  <ModalCloseButton />
                  <ModalBody className="flex flex-col px-8 gap-4">
                    <div className="flex text-text_color_500 py-2">
                      <p>每個比賽可能包含多個循環賽小組或淘汰賽小組。</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex text-text_color_300 text-[14px]">
                        <h3>賽制組合名稱</h3>
                        <h3 className="text-warn_color_500">*</h3>
                      </div>
                      <Input
                        defaultValue={newTypeGroupName}
                        className="border-[1px] border-content_bg_200 bg-content_bg_0"
                        onChange={(e) => {
                          setNewTypeGroupName(e.target.value);
                        }}
                      />
                      <p className="flex text-text_color_300 text-[14px]">
                        例如：初選循環賽、晉級淘汰賽等。
                      </p>
                    </div>
                    <div className="flex justify-center items-center gap-4">
                      {groupTypeList.map((i, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col w-[20%] h-[19rem] bg-content_bg_0 rounded-[5px] py-4 gap-4 items-center"
                        >
                          <div className="flex flex-col w-[9rem] h-[7.5rem] border-[1.5px] rounded-[5px] border-content_bg_200 justify-center items-center">
                            <Image
                              alt="type"
                              src={`${process.env.NEXT_PUBLIC_BASE_PATH}${i.image_path}`}
                              width={24}
                              height={25}
                              className="w-[48px] h-[50px]"
                            />
                            <h3>{i.name}</h3>
                          </div>
                          <div className="flex flex-col w-[9rem] gap-2 select-none">
                            <h3>數量</h3>
                            <Input
                              type="number"
                              className="border-[1.5px] border-content_bg_200"
                              defaultValue={
                                idx == 0
                                  ? newTriangleCount.count
                                  : idx == 1
                                  ? newQuadangleCount.count
                                  : idx == 2
                                  ? newPantagonCount.count
                                  : idx == 3
                                  ? newHexagonCount.count
                                  : newKnockoutCount.count
                              }
                              placeholder="0"
                              onChange={(e) => {
                                onGamesGroupCountChange(i, e.target.value);
                              }}
                            />
                          </div>
                          <div className="flex flex-col w-[9rem] text-primary_500 gap-2">
                            <Select
                              className="border-[1.5px] border-content_bg_200"
                              onChange={(e) => {
                                onGamesGroupDoubleChange(
                                  i.name,
                                  e.target.value
                                );
                              }}
                            >
                              <option defaultValue>
                                {idx !== 4 ? "單循環" : "單淘汰"}
                              </option>
                              {/* <option>{idx !== 4 ? "單循環" : "單淘汰"}</option> */}
                              {/* <option>{idx !== 4 ? "雙循環" : "雙淘汰"}</option> */}
                            </Select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ModalBody>

                  <ModalFooter>
                    <Button
                      border="1px"
                      borderColor="#23B4CB"
                      backgroundColor="white"
                      color="#23B4CB"
                      className="w-[7.5rem] h-[2.5rem] gap-2"
                      mr={3}
                      onClick={() => {
                        onFirstClose();
                      }}
                    >
                      <XMarkIcon className="w-5 h-5" />
                      <p>取消</p>
                    </Button>
                    <Button
                      backgroundColor="#23B4CB"
                      color="white"
                      className="w-[7.5rem] h-[2.5rem] gap-2"
                      _hover={{
                        backgroundColor: "#C7EFF1",
                        border: "1px",
                        borderColor: "#23B4CB",
                        color: "#23B4CB",
                      }}
                      onClick={() => {
                        onGamesGroupNext();
                        onFirstClose();
                      }}
                    >
                      <CheckIcon className="flex w-5 h-5" />
                      <p>下一步</p>
                    </Button>
                  </ModalFooter>
                </ModalContent>
              </Modal>
              <Modal
                isOpen={isSecondOpen}
                onClose={onGamesGroupPrevious}
                size={"4xl"}
                scrollBehavior="inside"
              >
                <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(10px)" />
                <ModalContent backgroundColor="#F7F7F7">
                  <ModalHeader className="text-3xl font-[700] px-8 pt-10">
                    <h1>新建比賽組合</h1>
                  </ModalHeader>
                  <ModalCloseButton />
                  <ModalBody>
                    <div className="flex flex-col px-8 gap-4">
                      <div className="text-text_color_500 py-2">
                        <p>排定賽程代號，代號將用於系統識別比賽晉級流程。</p>
                      </div>
                      <div className="flex flex-col">
                        {newTypeGroupList.map((i, idx) => (
                          <div
                            key={idx}
                            className="flex w-[100%] bg-content_bg_100 gap-2"
                          >
                            <div className="flex w-[15%] h-[6.25rem] bg-content_bg_100 text-5xl text-text_color_300 font-[700] justify-center items-center">
                              {i.order}
                            </div>
                            <div className="flex w-[100%] h-[6.25rem] rounded-[5px] bg-content_bg_0 justify-center items-center px-8 py-4 gap-4">
                              <Image
                                alt="type"
                                src={`${process.env.NEXT_PUBLIC_BASE_PATH}${i.image_path}`}
                                width={57}
                                height={57}
                              />
                              <div className="flex flex-col w-[100%] h-[100%] gap-2">
                                <h3 className="text-text_color_300">
                                  比賽名稱
                                </h3>
                                <Input
                                  className="w-[100%] h-[2.5rem] border-[1px] border-content_bg_200"
                                  defaultValue={i.name}
                                  onChange={(e) => {
                                    const fixedList = [...newTypeGroupList];
                                    fixedList[idx].name = e.target.value;
                                    setNewTypeGroupList([...fixedList]);
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </ModalBody>
                  <ModalFooter>
                    <Button
                      backgroundColor="white"
                      border="1px"
                      borderColor="#23B4CB"
                      color="#23B4CB"
                      className="w-[7.5rem] h-[2.5rem] gap-2"
                      mr={3}
                      onClick={() => {
                        onGamesGroupPrevious();
                        onFirstOpen();
                      }}
                    >
                      <XMarkIcon className="w-5 h-5" />
                      <p>上一步</p>
                    </Button>
                    <Button
                      backgroundColor="#23B4CB"
                      color="white"
                      className="w-[7.5rem] h-[2.5rem] gap-2"
                      _hover={{
                        backgroundColor: "#C7EFF1",
                        border: "1px",
                        borderColor: "#23B4CB",
                        color: "#23B4CB",
                      }}
                      onClick={() => {
                        onGamesGroupCreate();
                      }}
                    >
                      <CheckIcon className="w-5 h-5" />
                      <p>建立</p>
                    </Button>
                  </ModalFooter>
                </ModalContent>
              </Modal>
            </div>
          </div>

          <div
            id="datas"
            className="flex flex-wrap justify-start items-start py-4 gap-2"
          >
            <Modal isOpen={isDeleteOpen} onClose={onDeleteClose}>
              <ModalOverlay />
              <ModalContent>
                <ModalHeader>刪除賽制組合</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                  <p className="text-text_color_500">
                    刪除賽制組合將會一併刪除歸類於此組合中的所有比賽!
                  </p>
                </ModalBody>

                <ModalFooter>
                  <Button
                    backgroundColor="#FFFFFF"
                    border="1px"
                    borderColor="#23B4CB"
                    color="#23B4CB"
                    className="w-[7.5rem] h-[2.5rem] gap-2"
                    mr={3}
                    onClick={onDeleteClose}
                  >
                    取消
                  </Button>
                  <Button
                    backgroundColor="#23B4CB"
                    color="white"
                    className="w-[7.5rem] h-[2.5rem] gap-2"
                    _hover={{
                      backgroundColor: "#C7EFF1",
                      border: "1px",
                      borderColor: "#23B4CB",
                      color: "#23B4CB",
                    }}
                    onClick={() => {
                      onDeleteTypeGroup(bePickedTagId);
                    }}
                  >
                    確定刪除
                  </Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
            {typeTags.length != 0 ? (
              <>
                <div className="flex w-[100%] max-w-[100%] scrollbar-none gap-2">
                  {typeTags.map((i, idx) => (
                    <div
                      key={idx}
                      className={`flex w-[25%] ${
                        bePickedTagId == i._id.toString()
                          ? "bg-primary_500 text-content_bg_0"
                          : "bg-content_bg_0 text-primary_500"
                      } rounded-[5px]`}
                      onClick={() => {
                        setBePickedTagId(i._id.toString());
                      }}
                    >
                      <button
                        className={`block truncate w-[80%] border-r-[1px] h-[2.5rem]`}
                      >
                        {i.name}
                      </button>
                      <button
                        className="flex w-[20%] rounded-[5px] hover:bg-primary_900 justify-center items-center"
                        onClick={() => {
                          onDeleteOpen();
                        }}
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div id="its_a_nodatas_svg" className="flex">
                <svg
                  width="716"
                  height="122"
                  viewBox="0 0 716 122"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g clipPath="url(#clip0_637_41408)">
                    <path
                      d="M358 59C346.954 59 338 50.046 338 39C338 27.954 346.954 19 358 19C369.046 19 378 27.954 378 39C378 50.046 369.046 59 358 59ZM356 45V49H360V45H356ZM356 29V41H360V29H356Z"
                      fill="#A1CCDB"
                    />
                  </g>
                  <path
                    d="M279.933 84.872V91.112H281.411V84.872H279.933ZM273.462 86.024C274.461 87.2144 275.536 88.8656 275.997 89.9408L277.322 89.288C276.822 88.2128 275.766 86.6384 274.73 85.4864L273.462 86.024ZM286.576 85.352C285.962 86.6192 284.829 88.3856 283.946 89.4608L285.136 89.9408C286.038 88.904 287.133 87.272 287.997 85.8704L286.576 85.352ZM277.187 93.7616V100.501H278.512V93.7616H277.187ZM277.974 93.7616V95.0096H282.909V98.024H277.974V99.2528H284.253V93.7616H277.974ZM273.443 90.4976V102.536H274.864V91.8608H287.498V90.4976H273.443ZM286.653 90.4976V100.731C286.653 101 286.557 101.096 286.25 101.115C285.904 101.115 284.829 101.134 283.638 101.096C283.85 101.48 284.061 102.094 284.118 102.498C285.635 102.498 286.672 102.478 287.267 102.248C287.901 102.018 288.054 101.557 288.054 100.731V90.4976H286.653ZM294.371 92.7632V94.2032H311.286V92.7632H294.371ZM295.754 88.0208V89.4608H309.962V88.0208H295.754ZM302.013 84.8912V102.536H303.51V84.8912H302.013ZM301.629 93.4928C299.978 96.2192 296.79 98.9648 293.834 100.251C294.179 100.558 294.64 101.115 294.89 101.48C297.866 99.9632 301.053 97.0832 302.877 94.0304L301.629 93.4928ZM303.894 93.4928L302.704 94.0112C304.547 97.0448 307.734 99.9824 310.691 101.48C310.941 101.096 311.402 100.539 311.747 100.251C308.79 98.9648 305.565 96.2 303.894 93.4928ZM321.597 89.096V90.248H333.424V89.096H321.597ZM322.557 94.376V95.4704H332.541V94.376H322.557ZM321.731 97.0064V98.1584H333.251V97.0064H321.731ZM326.435 84.8912V100.059H327.798V84.8912H326.435ZM322.845 86.5232V87.6752H330.794V91.7456H322.71V92.8976H332.099V86.5232H322.845ZM316.49 86.0816V87.368H320.886V86.0816H316.49ZM317.891 91.5728L317.718 92.84H320.829V91.5728H317.891ZM320.349 91.5728V91.8416C319.85 96.6992 318.352 99.8864 315.971 101.576C316.298 101.768 316.816 102.267 317.046 102.536C319.446 100.693 321.098 97.1984 321.693 91.7456L320.867 91.5344L320.618 91.5728H320.349ZM317.853 94.4144L316.758 94.8176C318.563 100.904 322.269 102.075 327.798 102.075H333.194C333.27 101.691 333.52 101.058 333.75 100.75C332.752 100.77 328.605 100.77 327.837 100.77C322.941 100.77 319.389 99.7904 317.853 94.4144ZM317.123 93.4544C317.123 93.1664 318.16 92.7248 318.16 92.7248V92.7056C319.35 91.1312 320.637 88.8464 321.75 86.4656L320.829 85.8512L320.291 86.1008V86.1968C319.504 88.3088 318.16 90.5552 317.757 91.1312C317.373 91.7456 316.893 92.2064 316.547 92.2832C316.739 92.5904 317.027 93.1664 317.123 93.4544ZM339.203 88.5008V89.9408H354.755V88.5008H339.203ZM338.378 100.29V101.73H355.523V100.29H338.378ZM341.872 91.3232C342.602 93.8768 343.408 97.256 343.696 99.4448L345.213 99.08C344.886 96.8528 344.08 93.5696 343.293 90.9776L341.872 91.3232ZM350.627 90.9968C349.955 93.9152 348.707 98.1392 347.613 100.597L349.034 100.904C350.09 98.4656 351.376 94.4336 352.24 91.2656L350.627 90.9968ZM345.578 85.1408C345.942 86.1392 346.346 87.4448 346.499 88.2896L347.978 87.848C347.786 87.0032 347.363 85.7552 346.96 84.776L345.578 85.1408ZM360.784 86.1008V89.0384H362.109V87.2528H375.971V89.0384H377.354V86.1008H360.784ZM365.488 87.5984V92.552H366.832V87.5984H365.488ZM371.267 87.5984V92.552H372.611V87.5984H371.267ZM362.512 88.4624V89.3648H375.53V88.4624H362.512ZM362.819 90.2096V91.0928H375.299V90.2096H362.819ZM360.573 91.9376V93.0128H377.546V91.9376H360.573ZM365.718 92.2064C364.528 93.608 362.186 94.8944 360.093 95.5088C360.381 95.7392 360.784 96.2384 360.976 96.5648C363.107 95.8352 365.488 94.2992 366.794 92.6672L365.718 92.2064ZM372.554 92.1488L371.498 92.5712C372.707 94.184 374.954 95.6816 377.085 96.3536C377.277 96.008 377.68 95.5088 377.987 95.2592C375.894 94.7216 373.667 93.512 372.554 92.1488ZM365.008 96.5264H373.014V97.4288H365.008V96.5264ZM365.008 98.2544H373.014V99.176H365.008V98.2544ZM365.008 94.8176H373.014V95.72H365.008V94.8176ZM363.664 93.9728V100.002H374.416V93.9728H363.664ZM370.326 100.635C372.496 101.23 374.627 101.941 375.933 102.459L377.123 101.595C375.664 101.096 373.36 100.386 371.248 99.8288L370.326 100.635ZM366.429 99.7904C365.219 100.482 362.666 101.211 360.611 101.557C360.88 101.826 361.264 102.267 361.456 102.517C363.51 102.152 366.064 101.384 367.619 100.539L366.429 99.7904ZM368.003 85.1216C368.33 85.6784 368.675 86.4272 368.829 86.9264L370.288 86.4848C370.134 86.0048 369.77 85.256 369.405 84.7376L368.003 85.1216ZM394.499 86.6384V97.2752H395.843V86.6384H394.499ZM397.917 85.0832V100.558C397.917 100.885 397.821 100.962 397.514 100.981C397.168 100.981 396.093 100.981 394.96 100.942C395.152 101.403 395.363 102.056 395.44 102.478C396.861 102.478 397.917 102.44 398.493 102.19C399.088 101.922 399.318 101.499 399.318 100.539V85.0832H397.917ZM387.069 84.9488V102.536H388.432V84.9488H387.069ZM391.101 94.2608V99.5216C391.101 99.7136 391.043 99.7712 390.851 99.7712C390.621 99.7904 390.006 99.7904 389.181 99.7712C389.373 100.136 389.546 100.654 389.584 101.019C390.659 101.038 391.389 101.019 391.85 100.789C392.33 100.558 392.426 100.194 392.426 99.5408V94.2608H391.101ZM383.248 94.2608V100.962H384.554V95.5664H391.638V94.2608H383.248ZM382.365 90.9968V92.3216H393.117V90.9968H382.365ZM384.227 87.656L383.958 88.9808H392.349V87.656H384.227ZM384.246 85.3328C383.843 87.1952 383.171 89.1152 382.307 90.4208C382.653 90.536 383.286 90.7856 383.574 90.9392C384.381 89.6336 385.13 87.5984 385.59 85.6016L384.246 85.3328ZM411.299 100.827V102.152H421.994V100.827H411.299ZM413.949 90.7472V92.072H419.824V90.7472H413.949ZM413.949 95.7584V97.0448H419.824V95.7584H413.949ZM413.008 85.8512V101.499H414.333V87.176H419.325V101.499H420.707V85.8512H413.008ZM409.533 92.456C410.051 93.7808 410.57 95.4896 410.762 96.5456L411.971 96.1424C411.76 95.1248 411.184 93.416 410.666 92.1296L409.533 92.456ZM407.574 97.3904C407.786 98.7152 407.997 100.443 408.054 101.576L409.264 101.346C409.206 100.194 408.976 98.504 408.726 97.1792L407.574 97.3904ZM405.27 97.2368C405.078 98.792 404.81 100.52 404.349 101.691C404.656 101.787 405.251 101.979 405.539 102.133C405.942 100.923 406.307 99.1184 406.499 97.448L405.27 97.2368ZM404.79 92.072C404.79 91.784 405.693 91.3424 405.693 91.3424V91.304C407.037 89.768 408.4 87.5408 409.475 85.3712L408.17 84.8144C407.306 86.9264 405.885 89.1344 405.462 89.7104C405.021 90.2864 404.675 90.6896 404.349 90.7664C404.502 91.1312 404.714 91.784 404.79 92.072ZM404.79 92.072C405.117 91.9184 405.654 91.8032 408.899 91.4384C408.918 91.1504 408.957 90.632 409.014 90.2864L405.443 90.5744L404.771 91.016L404.79 92.072ZM404.925 96.392C404.925 96.104 405.846 95.6816 405.846 95.6816V95.6432C407.786 93.7808 409.744 91.1696 411.338 88.5392L410.09 87.8096C408.726 90.4016 406.614 93.0896 405.942 93.7808C405.328 94.472 404.867 94.952 404.464 95.048C404.618 95.4128 404.848 96.104 404.925 96.392ZM404.925 96.392C405.309 96.1808 405.962 96.0464 410.858 95.3168C410.838 95.048 410.877 94.5296 410.915 94.1648L405.578 94.856L404.886 95.336L404.925 96.392ZM409.706 97.0256C410.07 98.0816 410.512 99.464 410.646 100.366L411.818 99.9824C411.626 99.0992 411.203 97.7168 410.8 96.68L409.706 97.0256ZM430.442 91.1504V92.4944H440.138V91.1504H430.442ZM430.096 100.078V101.442H440.387V100.078H430.096ZM429.443 94.7984V102.498H430.883V96.104H439.85V102.44H441.366V94.7984H429.443ZM435.587 84.8336C433.629 87.8096 430.096 90.3632 426.429 91.8032C426.832 92.1488 427.235 92.6864 427.485 93.0704C431.19 91.4384 434.723 88.6736 436.854 85.4672L435.587 84.8336ZM435.875 85.9472L434.646 86.5808C437.2 89.4992 439.984 91.3232 443.267 92.8976C443.478 92.456 443.901 91.9184 444.266 91.592C441.04 90.2288 438.218 88.5392 435.875 85.9472Z"
                    fill="#A1CCDB"
                  />
                  <defs>
                    <clipPath id="clip0_637_41408">
                      <rect
                        width="48"
                        height="48"
                        fill="white"
                        transform="translate(334 15)"
                      />
                    </clipPath>
                  </defs>
                </svg>
              </div>
            )}
          </div>
          <div className="flex flex-col mt-[-1rem] gap-2 pb-4">
            {gamesGroupBlocks.map((i, idx) => (
              <div
                key={idx}
                className="flex w-[100%] h-[4.5rem] text-[1.25rem] font-[400] bg-content_bg_0 justify-start items-center gap-4 p-4"
              >
                <div className="flex w-[50%] justify-start items-center gap-2">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH}${i.group_type[0].image_path}`}
                    alt="sports"
                    width={25}
                    height={24}
                    className="w-[25px] h-[24px]"
                  />
                  <p>{i.name + "#" + i.order}</p>
                </div>
                <div className="flex w-[50%] text-base font-[500] justify-end items-center">
                  {i.is_complete ? (
                    <Button
                      className="flex w-[7rem] h-[2.5rem] border-[1px] border-primary_200 rounded-[5px] bg-content_bg_0 text-primary_500 justify-center items-center gap-2"
                      onClick={() => {
                        if (
                          !isScheduleInfoEdit &&
                          !isGameRuleEdit &&
                          !isTypesGroupEdit
                        ) {
                          router.push(
                            `/dashboard/gamesGroups/${i._id.toString()}`
                          );
                        }
                      }}
                    >
                      <CheckCircleIcon className="w-5 h-5 " />
                      <p>已完成</p>
                    </Button>
                  ) : (
                    <Button
                      className="flex w-[7rem] h-[2.5rem] border-[1px] border-warn_color_500 rounded-[5px] bg-content_bg_0 text-warn_color_500 justify-center items-center gap-2"
                      onClick={() => {
                        if (
                          !isScheduleInfoEdit &&
                          !isGameRuleEdit &&
                          !isTypesGroupEdit
                        ) {
                          router.push(
                            `/dashboard/gamesGroups/${i._id.toString()}`
                          );
                        }
                      }}
                    >
                      <ExclamationCircleIcon className="w-5 h-5" />
                      <p>未完成</p>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SchedulePage;
