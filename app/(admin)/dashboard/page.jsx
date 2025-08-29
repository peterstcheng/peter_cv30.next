"use client";
// ----------- React 原生 -----------
import React, { useEffect, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Image from "next/image.js";

// ----------- React 原生 -----------

// ----------- 第三方 -----------
import { setCookie, deleteCookie, getCookies, getCookie } from "cookies-next";
import moment from "moment";
import { extendMoment } from "moment-range";
// ----------- 第三方 -----------

// ----------- 自製 -----------
import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

import { postNodeApi as postAuthApi } from "@/lib/accountApi";
// ----------- 自製 -----------

// ----------- ICON -----------
import SportType from "@/components/icons/sport/sportType.jsx";
import TypesIcon from "@/components/icons/Types.jsx";
import EventsIcon from "@/components/icons/Events.jsx";
import PlayersIcon from "@/components/icons/players.jsx";
import RegisterationIcon from "@/components/icons/registeration.jsx";
import {
  ClockIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { CheckIcon, XMarkIcon } from "@heroicons/react/24/solid";
// ----------- ICON -----------

// ----------- CHAKRA、MUI -----------
import {
  InputGroup,
  InputRightElement,
  Input,
  Select,
  Button,
  Textarea,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  FormControl,
  FormLabel,
  ModalCloseButton,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { useRecoilState } from "recoil";
import { eventEnabled, eventGame, eventPoint } from "@/atoms/eventFee.js";
import { amountState } from "@/atoms/amount.js";
// ----------- CHAKRA、MUI -----------

function Dashboard() {
  // Router -> 處理路由
  const router = useRouter();
  // Params -> 處理 URL params 將 年份及月份紀錄在 params 中，以便重新整理不會清除選擇紀錄
  const searchParams = useSearchParams();

  // Chakra -> 建立賽事的 Chakra Modal
  const {
    isOpen: isCreateOpen,
    onOpen: onCreateOpen,
    onClose: onCreateClose,
  } = useDisclosure();
  // Chakra -> 編輯賽事的 Chakra Modal
  const {
    isOpen: isEditOpen,
    onOpen: onEditOpen,
    onClose: onEditClose,
  } = useDisclosure();

  const {
    isOpen: isPayConfirmOpen,
    onOpen: onPayConfirmOpen,
    onClose: onPayConfirmClose,
  } = useDisclosure();

  const {
    isOpen: isDeleteConfirmOpen,
    onOpen: onDelteConfirmOpen,
    onClose: onDeleteConfirmClose,
  } = useDisclosure();

  // Chakra -> 提供錯誤訊息的 Toast
  const toast = useToast();

  // Params -> 年份，如果有就會紀錄起來
  const year = searchParams.get("year");
  // Params -> 月份，如果有就會紀錄起來
  const month = searchParams.get("month");

  // 紀錄賽事列表
  const [eventList, setEventList] = useState([]);
  // 判斷賽事是否需要更新
  const [isNeedUpdate, setIsNeedUpdate] = useState(false);
  // 判斷「新增賽事 + 」是否被點擊
  const [isNewIconOnClick, setIsNewIconOnClick] = useState(false);
  // 搜尋欄位的 State
  const [keywords, setKeywords] = useState("");
  const [filteredList, setfilteredList] = useState([]);
  const [keyYear, setKeyYear] = useState("");
  const [keyMonth, setKeyMonth] = useState("");
  const [checkedEventStatusList, setCheckedEventStatusList] = useState([
    "全部",
    "準備中",
    "進行中",
    "已結束",
  ]);
  const [checkedEventPublicList, setCheckedEventPublicList] = useState([
    "全部",
    "已公開",
    "未公開",
  ]);

  // 賽事費用
  const [eventFee, setEventFee] = useState(0);
  // 比賽場數
  const [gameNumber, setGameNumber] = useState(0);
  // 每場比賽收費
  const [chargePerGame, setChargePerGame] = useState(0);
  const [isEventEnabled, setIsEventEnabled] = useRecoilState(eventEnabled);
  const [amount, setAmount] = useRecoilState(amountState);

  // 創建賽事 states
  const [createEventName, setCreateEventName] = useState("");
  const [createEventOrganizer, setCreateEventOrganizer] = useState("");
  const [createEventAddress, setCreateEventAddress] = useState("");
  const [createEventCourtsNums, setCreateEventCourtsNums] = useState(1);
  const [createEventSportType, setCreateEventSportType] = useState("");
  const [createEventSportIconPath, setCreateEventSportIconPath] = useState("");
  const [createEventStartDate, setCreateEventStartDate] = useState("");
  const [createEventEndDate, setCreateEventEndDate] = useState("");
  const [createEventIntro, setCreateEventIntro] = useState("");
  const [createEventIsPublic, setCreateEventIsPublic] = useState(false);

  const [defaultEditCardDatas, setDefaultEditCardDatas] = useState({});
  const [originEventData, setOriginEventDatas] = useState({});
  const [edittedCardDatas, setEdittedCardDatas] = useState({});

  // 創建 input 欄位變化時
  function handleNewEventInput(type, value) {
    const stateSetterMap = {
      name: setCreateEventName,
      organizer: setCreateEventOrganizer,
      address: setCreateEventAddress,
      place: setCreateEventCourtsNums,
      sportType: setCreateEventSportType,
      sportIconPath: setCreateEventSportIconPath,
      start: setCreateEventStartDate,
      end: setCreateEventEndDate,
      intro: setCreateEventIntro,
    };

    const setStateFunction = stateSetterMap[type];

    if (setStateFunction) {
      setStateFunction(value);
    }
  }

  // 更新 input 欄位變化時
  function handleEditEventInput(type, value) {
    // 編輯後的資料
    let edittedData = { ...defaultEditCardDatas };

    // 映射type到相应的属性更新函数
    const typeToUpdater = {
      status: (value) => (edittedData.status = value),
      name: (value) => (edittedData.name = value),
      organizer: (value) => (edittedData.organizer = value),
      address: (value) => (edittedData.address = value),
      courts: (value) => (edittedData.courts = parseInt(value)),
      sportType: (value) => {
        edittedData.sportType = value;

        let sportIconPath = "";
        switch (value) {
          case "羽球":
            sportIconPath = "/sports/BadmintonBirdie.svg";
            break;
          case "桌球":
            sportIconPath = "/sports/PingPongBall.svg";
            break;
          case "飛鏢":
            sportIconPath = "/sports/DartFlight.svg";
            break;
          case "跆拳道":
            sportIconPath = "/sports/TaekwondoKick.svg";
            break;
          case "足球":
            sportIconPath = "/sports/FootBall.svg";
            break;
          case "其他":
            sportIconPath = "/sports/Other.svg";
          default:
            break;
        }
        edittedData.sportIconPath = sportIconPath;
      },
      // sportIconPath: (value) => (edittedData.sportIconPath = value),
      start: (value) => {
        edittedData.date[0] = value;
      },
      end: (value) => {
        edittedData.date[edittedData.date.length - 1] = value;
      },
      intro: (value) => (edittedData.event_intro = value),
      // 可以根据需要添加其他类型
    };

    // 根据type调用相应的属性更新函数
    const updater = typeToUpdater[type];
    if (updater) {
      updater(value);
    }
    // console.log("editedData", type, value);

    // 使用回调函数更新状态
    setDefaultEditCardDatas((prevState) => ({ ...prevState, ...edittedData }));
  }

  // 創建一筆賽事
  async function handleSubmitNewEvent() {
    // 檢查必填項目方法
    function validateRequiredFields(fields) {
      const missingFields = [];

      // 遍历字段对象，检查每个字段是否存在且非空
      for (const fieldName in fields) {
        const value = fields[fieldName];
        // console.log(fieldName, value);

        if (!value || value.toString().trim() === "") {
          missingFields.push(fieldName);
        }
      }

      return missingFields;
    }

    // 需要檢查的資料
    const requiredFields = {
      賽事名稱: createEventName,
      主辦單位: createEventOrganizer,
      活動地點: createEventAddress,
      場地數量: createEventCourtsNums,
      運動種類: createEventSportType,
      活動開始時間: createEventStartDate,
      活動結束時間: createEventEndDate,
    };

    const missingFields = validateRequiredFields(requiredFields);

    if (missingFields.length > 0) {
      // console.error(`以下必填項目未填寫：${missingFields.join(", ")}`);
      toast({
        title: "新增失敗",
        description: `以下必填項目未填寫：${missingFields.join(", ")}`,
        position: "top-right",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } else {
      const Moment = extendMoment(moment);

      const start = new Date(createEventStartDate);
      const end = new Date(createEventEndDate);
      // console.log("所有必填項目已填寫", start, end);

      if (start > end) {
        toast({
          title: "新增失敗",
          description: "請檢查開始與結束日期",
          position: "top-right",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      } else {
        const range = Moment.range(start, end);
        const timeArray = Array.from(range.by("day")).map((time) =>
          time.format("YYYY-MM-DD")
        ); // 每天創建一個時間點

        // console.log("timeArray", timeArray, start < end);
        try {
          const newEventDatas = await postNodeApi("/api/events", {
            name: createEventName,
            organizer: createEventOrganizer,
            address: createEventAddress,
            courts: createEventCourtsNums,
            sportType: createEventSportType,
            sportIconPath: createEventSportIconPath,
            date: timeArray,
            event_intro: createEventIntro,
            is_public: !createEventIsPublic ? -1 : 1,
          });
          // console.log("newEventDatas", newEventDatas);
          setIsNeedUpdate(!isNeedUpdate);
          onCreateClose();
        } catch (err) {
          // console.log("err", err);
          const errCode = err.response.status;

          switch (errCode) {
            case 400:
              toast({
                title: "新增失敗",
                description: "請檢查輸入值",
                position: "top-right",
                status: "error",
                duration: 3000,
                isClosable: true,
              });
              break;

            case 401:
              toast({
                title: "需要登入",
                description: "請重新登入",
                position: "top-right",
                status: "warning",
                duration: 3000,
                isClosable: true,
              });
              break;

            default:
              toast({
                title: "新增失敗",
                description: "請聯絡系統管理員",
                position: "top-right",
                status: "error",
                duration: 3000,
                isClosable: true,
              });
              break;
          }
        }
      }
    }
  }

  // 更新一筆賽事
  async function handleSubmitEditEvent(isReadyToStart) {
    let wiiUpdatedData = {
      ...defaultEditCardDatas,
      start: defaultEditCardDatas.date[0],
      end: defaultEditCardDatas.date[defaultEditCardDatas.date.length - 1],
    };
    // console.log("wiiUpdatedData1", wiiUpdatedData);

    function validateRequiredFields(fields) {
      const missingFields = [];

      // 遍历字段对象，检查每个字段是否存在且非空
      for (const fieldName in fields) {
        const value = fields[fieldName];
        // console.log(fieldName, value);
        if (!value || value.toString().trim() === "") {
          missingFields.push(fieldName);
        }
      }

      return missingFields;
    }

    // 需要檢查的資料
    const requiredFields = {
      賽事名稱: wiiUpdatedData.name,
      主辦單位: wiiUpdatedData.organizer,
      活動地點: wiiUpdatedData.address,
      場地數量: wiiUpdatedData.courts,
      運動種類: wiiUpdatedData.sportType,
      活動開始時間: wiiUpdatedData.start,
      活動結束時間: wiiUpdatedData.end,
    };

    const missingFields = validateRequiredFields(requiredFields);

    if (missingFields.length > 0) {
      // console.error(`以下必填項目未填寫：${missingFields.join(", ")}`);
      toast({
        title: "新增失敗",
        description: `以下必填項目未填寫：${missingFields.join(", ")}`,
        position: "top-right",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } else {
      const Moment = extendMoment(moment);

      const start = new Date(wiiUpdatedData.date[0]);
      const end = new Date(wiiUpdatedData.date[wiiUpdatedData.date.length - 1]);
      if (start > end) {
        toast({
          title: "新增失敗",
          description: "請檢查開始與結束日期",
          position: "top-right",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      } else {
        const range = Moment.range(start, end);
        const timeArray = Array.from(range.by("day")).map((time) =>
          time.format("YYYY-MM-DD")
        ); // 每天創建一個時間點

        wiiUpdatedData.date = [...timeArray];
        // console.log("wiiUpdatedData2", wiiUpdatedData);

        if (wiiUpdatedData.status !== originEventData.status) {
          wiiUpdatedData.isStatusUpdated = true;
        }
        wiiUpdatedData.date = [...timeArray];
        // console.log("wiiUpdatedData2", wiiUpdatedData);
        setEdittedCardDatas(wiiUpdatedData);
        if (isReadyToStart) {
          onEditClose();
          onPayConfirmOpen();
        } else {
          saveEdittedEvent(wiiUpdatedData);
        }
      }
    }
  }

  const saveEdittedEvent = async (wiiUpdatedData) => {
    try {
      const editEventDatas = await patchNodeApi(
        `/api/events/${defaultEditCardDatas._id}`,
        wiiUpdatedData
      );

      setIsNeedUpdate(!isNeedUpdate);
      onEditClose();
    } catch (err) {
      // console.log("err", err);
      const errCode = err.response.status;

      switch (errCode) {
        case 400:
          toast({
            title: "新增失敗",
            description: "請檢查輸入值",
            position: "top-right",
            status: "error",
            duration: 3000,
            isClosable: true,
          });
          break;

        case 401:
          toast({
            title: "需要登入",
            description: "請重新登入",
            position: "top-right",
            status: "warning",
            duration: 3000,
            isClosable: true,
          });
          break;

        default:
          toast({
            title: "新增失敗",
            description: "請聯絡系統管理員",
            position: "top-right",
            status: "error",
            duration: 3000,
            isClosable: true,
          });
          break;
      }
    }
  };

  // 刪除一筆賽事
  async function handleDeleteEvent() {
    try {
      const deleteEventDatas = await deleteNodeApi(
        `/api/events/${defaultEditCardDatas._id}`
      );
      setIsNeedUpdate(!isNeedUpdate);
      onEditClose();
    } catch (err) {
      console.log("err", err);
    }
  }

  // 創建賽事 model onClose
  function handleModelClose() {
    setCreateEventName("");
    setCreateEventOrganizer("");
    setCreateEventAddress("");
    setCreateEventSportType("");
    setCreateEventSportIconPath("");
    setCreateEventStartDate("");
    setCreateEventIntro("");
    setCreateEventIsPublic(false);
    onCreateClose();
  }

  // 更新賽事 model onClose
  function handleEditModelClose() {
    setDefaultEditCardDatas({});
    onEditClose();
  }

  // 賽事 public 按鈕 onClick
  async function handleUpdateEventPublic(is_public, event_id) {
    let newIsPublic;
    if (is_public == "-1") newIsPublic = "1";
    if (is_public == "1") newIsPublic = "-1";
    try {
      await patchNodeApi(`/api/events/${event_id}`, {
        is_public: newIsPublic,
      });
    } catch (err) {
      // console.log("err", err.response.data);
      toast({
        title: "更新失敗",
        description: "請聯絡系統管理員",
        position: "top-right",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  // 搜尋欄位輸入格變化
  function handleKeywordsOnChange(e) {
    const words = e.target.value;
    // console.log("words", words);
    setKeywords(words);
  }

  // 年份變化
  function handleKeyYearOnChange(e) {
    const changeYear = e.target.value;

    if (!month) {
      router.push(`/dashboard?year=${changeYear}`);
    } else {
      router.push(`/dashboard?year=${changeYear}&month=${month}`);
    }
    // console.log(year);
    setKeyYear(year);
  }

  // 月份變化
  function handleKeyMonthOnChange(e) {
    const changeMonth = e.target.value;

    if (!year) {
      router.push(`/dashboard${changeMonth ? "?month=" + changeMonth : ""}`);
    } else {
      router.push(
        `/dashboard?year=${year}${changeMonth ? "&month=" + changeMonth : ""}`
      );
    }
    // console.log(month);
    setKeyMonth(month);
  }

  // 勾選 status
  function handleCheckStatus(status) {
    let checkedStatusList = [...checkedEventStatusList];
    const isInList = checkedStatusList.indexOf(status);

    if (status == "全部" && isInList == -1) {
      checkedStatusList = ["全部", "準備中", "進行中", "已結束"];
    } else if (status == "全部" && isInList != -1) {
      checkedStatusList = [];
    } else {
      if (isInList != -1) {
        checkedStatusList.splice(isInList, 1);
        const fullHouseIdx = checkedStatusList.indexOf("全部");
        if (fullHouseIdx != -1) checkedStatusList.splice(fullHouseIdx, 1);
      } else {
        checkedStatusList.push(status);
      }
    }

    // console.log("checkedStatusList", checkedStatusList);
    setCheckedEventStatusList([...checkedStatusList]);
  }

  // 勾選 public
  function handleCheckPublic(status) {
    let checkedPublicList = [...checkedEventPublicList];
    const isInList = checkedPublicList.indexOf(status);

    if (status == "全部" && isInList == -1) {
      checkedPublicList = ["全部", "已公開", "未公開"];
    } else if (status == "全部" && isInList != -1) {
      checkedPublicList = [];
    } else {
      if (isInList != -1) {
        checkedPublicList.splice(isInList, 1);
        const fullHouseIdx = checkedPublicList.indexOf("全部");
        if (fullHouseIdx != -1) checkedPublicList.splice(fullHouseIdx, 1);
      } else {
        checkedPublicList.push(status);
      }
    }

    // console.log("checkedStatusList", checkedStatusList);
    setCheckedEventPublicList([...checkedPublicList]);
  }

  // 點擊任一按鈕 set event_id cookie
  function onClickAndSetEventIdCookie(id, name) {
    const eventId = getCookie("event_id");
    if (eventId && eventId !== id) {
      // 如果點入不同賽事才需要要清除 cookie
      deleteCookie("nowFilterDateIndex");
      deleteCookie("placeIndex");
    }
    setCookie("event_id", id);
    setCookie("event_name", name);
  }

  // 清除 event_id 的 cookies
  useEffect(() => {
    const cookies = getCookies();
    // 等點進賽事再決定要不要清除 cookie
    // deleteCookie("event_id");
    // deleteCookie("event_name");
    // deleteCookie("nowFilterDateIndex");
    // deleteCookie("placeIndex");
    // console.log("cookies", cookies);
  }, []);

  // 查詢所有 events
  useEffect(() => {
    async function findAllEvents() {
      // console.log("I say 嘎嘎嘎！！！");
      try {
        const res = await getNodeApi("/api/events");
        // console.log("eventList", res);
        const data = res.data.data;
        setEventList([...data]);
      } catch (err) {
        // console.log("eventList", err);
        const errCode = err.response.status;

        switch (errCode) {
          case 400:
            toast({
              title: "查詢失敗",
              description: "請檢查輸入值",
              position: "top-right",
              status: "error",
              duration: 3000,
              isClosable: true,
            });
            break;

          case 401:
            toast({
              title: "需要登入",
              description: "請重新登入",
              position: "top-right",
              status: "warning",
              duration: 3000,
              isClosable: true,
            });
            break;

          default:
            toast({
              title: "查詢失敗",
              description: "目前沒有資料",
              position: "top-right",
              status: "warning",
              duration: 3000,
              isClosable: true,
            });
            break;
        }
      }
    }

    findAllEvents();
  }, [isNeedUpdate]);

  // 年月查詢
  useEffect(() => {
    if (year) {
      setKeyYear(year);
    } else {
      const now = new Date();
      const _year = now.getFullYear();
      // console.log("_year", _year);
      setKeyYear(`${_year}`);
    }

    if (month) {
      setKeyMonth(month);
    } else {
      setKeyMonth("");
    }
  }, [searchParams]);

  // 這裡應該是搜尋欄位
  useEffect(() => {
    const temperaryList = [];
    // console.log("eventList", eventList);

    eventList.forEach((event, idx) => {
      // 文字搜尋池
      const jsonToText = event
        ? event.name +
          event.address +
          event.co_organizer +
          event.content +
          event.event_intro +
          event.organizer
        : "";

      // 時間搜尋池
      const date =
        keyYear || keyMonth
          ? `${keyYear ? keyYear : ""}-${keyMonth ? keyMonth : ""}`
          : "NAN";

      // 狀態搜尋池
      const statusMap = {
        "-1": "已結束",
        1: "準備中",
        2: "進行中",
      };

      // 狀態搜尋池
      const publicMap = {
        "-1": "未公開",
        1: "已公開",
      };

      // 文字搜尋判斷
      const isWordsInText = jsonToText.indexOf(keywords);
      // 時間搜尋判斷
      const isSameDate = event ? event.date[0].indexOf(date) : "";
      // 狀態搜尋判斷（包含useState）
      const isInStatusList = checkedEventStatusList.indexOf(
        statusMap[event.status]
      );
      // 公開搜尋判斷（包含useState）
      const isInPublicList = checkedEventPublicList.indexOf(
        publicMap[event.is_public]
      );
      // console.log("same", statusMap[event.status]);

      // 檢查 有文字 有時間 有狀態 的資料
      if (
        isWordsInText != -1 &&
        (isSameDate != -1 || date == "NAN") &&
        isInStatusList != -1 &&
        isInPublicList != -1
      ) {
        temperaryList.push(event);
      }
    });

    // console.log("temperaryList", temperaryList);

    setfilteredList([...temperaryList]);
  }, [
    eventList,
    keywords,
    keyYear,
    keyMonth,
    checkedEventStatusList,
    checkedEventPublicList,
  ]);

  // 取得比賽總價
  const getEventFee = async (eventId) => {
    const res = await postNodeApi("/api/games/calcEventFee/", {
      event_id: eventId,
    });
    const data = res.data.data;
    setEventFee(data.estimatePrice);
    setGameNumber(data.length);
    setChargePerGame(data.chargePerGame || 60);
  };

  const confirmPayment = async (data) => {
    // 餘額查詢
    const getAmount = async () => {
      const res = await postNodeApi(
        "/api/credits/findRemainingCreditsByUserId"
      );
      setAmount(res.data.data.totalAmount);
    };

    // 扣點
    const handlePay = async () => {
      if (eventFee < 1) {
        toast({
          title: "開通失敗",
          description: "尚未有任何比賽，請先建立比賽後再進行開通",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
        return false;
      }
      try {
        const accessToken = getCookie("accessToken");
        const res = await postAuthApi(
          `/api/user/credits`,
          {
            amount: eventFee,
            type: 2,
            name: `賽事費用-${data.name}`,
            memo: `${gameNumber}場 * ${chargePerGame}元  = ${eventFee} 元`,
          },
          { token: accessToken }
        );

        console.log(res);
        if (res.status == 201) {
          toast({
            title: "開通成功",
            position: "top-right",
            status: "success",
            duration: 3000,
            isClosable: true,
          });
          getAmount();
          return true;
        } else {
          toast({
            title: "開通失敗",
            description: "請稍後重新嘗試",
            position: "top-right",
            status: "warning",
            duration: 3000,
            isClosable: true,
          });
          return false;
        }
      } catch (err) {
        console.log(err);
        toast({
          title: "開通失敗",
          description: "請稍後重新嘗試",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
        return false;
      }
    };

    const isSuccess = await handlePay();
    if (isSuccess) {
      data.is_enable = true;
      setIsEventEnabled(true);
      saveEdittedEvent(data);
    }
    onPayConfirmClose();
  };

  return (
    <div className="flex w-[100%] h-[100%] bg-primary_content_bg_100 gap-6">
      <Modal isOpen={isCreateOpen} onClose={handleModelClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>創建賽事</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <div className="flex flex-col gap-2">
                <div className="flex flex-col">
                  <FormLabel color="#657280">賽事名稱</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥邀請賽"
                    onChange={(e) => {
                      handleNewEventInput("name", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">主辦單位</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥集團"
                    onChange={(e) => {
                      handleNewEventInput("organizer", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動地點</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥運動中心"
                    onChange={(e) => {
                      handleNewEventInput("address", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">運動種類</FormLabel>
                  <Select
                    onChange={(e) => {
                      handleNewEventInput("sportType", e.target.value);
                      let sportIconPath = "";
                      switch (e.target.value) {
                        case "羽球":
                          sportIconPath = "/sports/BadmintonBirdie.svg";
                          break;
                        case "桌球":
                          sportIconPath = "/sports/PingPongBall.svg";
                          break;
                        case "飛鏢":
                          sportIconPath = "/sports/DartFlight.svg";
                          break;
                        case "跆拳道":
                          sportIconPath = "/sports/TaekwondoKick.svg";
                          break;
                        case "足球":
                          sportIconPath = "/sports/FootBall.svg";
                          break;
                        case "其他":
                          sportIconPath = "/sports/Other.svg";
                        default:
                          break;
                      }
                      handleNewEventInput("sportIconPath", sportIconPath);
                    }}
                    defaultValue=""
                  >
                    <option value="">請選擇運動種類</option>
                    <option>羽球</option>
                    <option>桌球</option>
                    <option>飛鏢</option>
                    <option>跆拳道</option>
                    <option>足球</option>
                    <option>其他</option>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動開始日期</FormLabel>
                  <Input
                    type="date"
                    onChange={(e) => {
                      handleNewEventInput("start", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動結束日期</FormLabel>
                  <Input
                    type="date"
                    onChange={(e) => {
                      handleNewEventInput("end", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">賽事簡介</FormLabel>
                  <Textarea
                    onChange={(e) => {
                      handleNewEventInput("intro", e.target.value);
                    }}
                  />
                </div>
                <div className="flex gap-2">
                  <div
                    className={`relative w-[30px] h-[18px] lg:w-[40px] lg:h-[24px] ${
                      !createEventIsPublic
                        ? "bg-content_bg_200"
                        : "bg-primary_500"
                    } rounded-[18px] shadow-[inset_0_0_2px_0_rgba(0,0,0,0.5)] cursor-pointer`}
                    onClick={() => {
                      setCreateEventIsPublic(!createEventIsPublic);
                    }}
                  >
                    <button
                      className={`absolute top-[3px] left-[3px] lg:top-[4px] lg:left-[4px] w-3 h-3 lg:w-4 lg:h-4 rounded-[100%] ${
                        !createEventIsPublic
                          ? "bg-content_bg_100"
                          : "bg-primary_200 translate-x-[0.75rem] lg:translate-x-[1rem]"
                      } duration-500`}
                    />
                  </div>
                  <p>是否公開賽事</p>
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
              onClick={handleModelClose}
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
              onClick={() => {
                handleSubmitNewEvent();
              }}
            >
              <CheckIcon className="w-4 h-4" />
              <p>儲存</p>
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal isOpen={isEditOpen} onClose={handleEditModelClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>編輯賽事</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <div className="flex flex-col gap-2">
                <div className="flex flex-col">
                  <FormLabel color="#657280">賽事狀態</FormLabel>
                  <Select
                    defaultValue={defaultEditCardDatas.status}
                    onChange={(e) => {
                      handleEditEventInput("status", e.target.value);
                    }}
                  >
                    <option value={1}>準備中</option>
                    <option value={2}>進行中</option>
                    <option value={-1}>已結束</option>
                  </Select>
                </div>
                {!defaultEditCardDatas.is_enable && // 尚未開通過比賽
                  defaultEditCardDatas.status == 2 && ( // 進行中
                    <>
                      <div className="text-gray-600 text-[14px]">
                        <div>
                          確認將賽事轉為「進行中」後，系統將依據非輪空的比賽數量扣除費用:
                          <span className="ml-1 font-bold">
                            ${eventFee.toLocaleString()}
                          </span>{" "}
                          ( 計費方式: {gameNumber}場比賽 × $60/每場 = $
                          {eventFee.toLocaleString()} )
                        </div>
                      </div>
                    </>
                  )}
                <div className="flex flex-col">
                  <FormLabel color="#657280">賽事名稱</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥邀請賽"
                    defaultValue={defaultEditCardDatas.name}
                    onChange={(e) => {
                      handleEditEventInput("name", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">主辦單位</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥集團"
                    defaultValue={defaultEditCardDatas.organizer}
                    onChange={(e) => {
                      handleEditEventInput("organizer", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動地點</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥運動中心"
                    defaultValue={defaultEditCardDatas.address}
                    onChange={(e) => {
                      handleEditEventInput("address", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">運動種類</FormLabel>
                  <Select
                    defaultValue={defaultEditCardDatas.sportType}
                    onChange={(e) => {
                      handleEditEventInput("sportType", e.target.value);
                    }}
                  >
                    <option>請選擇運動種類</option>
                    <option>羽球</option>
                    <option>桌球</option>
                    <option>飛鏢</option>
                    <option>跆拳道</option>
                    <option>足球</option>
                    <option>其他</option>
                    {/* <option value={"/sports/BadmintonBirdie.svg"}>羽球</option>
                    <option value={"/sports/PingPongBall.svg"}>桌球</option>
                    <option value={"/sports/DartFlight.svg"}>飛鏢</option>
                    <option value={"/sports/TaekwondoKick.svg"}>跆拳道</option> */}
                  </Select>
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動開始日期</FormLabel>
                  <Input
                    type="date"
                    defaultValue={
                      defaultEditCardDatas.date
                        ? defaultEditCardDatas.date[0]
                        : ""
                    }
                    onChange={(e) => {
                      handleEditEventInput("start", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動結束日期</FormLabel>
                  <Input
                    type="date"
                    defaultValue={
                      defaultEditCardDatas.date
                        ? defaultEditCardDatas.date[
                            defaultEditCardDatas.date.length - 1
                          ]
                        : ""
                    }
                    onChange={(e) => {
                      handleEditEventInput("end", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">賽事簡介</FormLabel>
                  <Textarea
                    defaultValue={defaultEditCardDatas.event_intro}
                    onChange={(e) => {
                      handleEditEventInput("intro", e.target.value);
                    }}
                  />
                </div>
              </div>
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <div className="flex w-full justify-between">
              <div className="flex justify-start">
                <Button
                  variant="ghost"
                  w="93px"
                  h="40px"
                  backgroundColor="#F56060"
                  color="white"
                  className="bg-warn_color_500 gap-2"
                  _hover={{
                    backgroundColor: "#FFDDDD",
                    border: "1px",
                    borderColor: "#F56060",
                    color: "#F56060",
                  }}
                  onClick={() => {
                    onDelteConfirmOpen();
                    onEditClose();
                  }}
                >
                  <TrashIcon className="w-4 h-4" />
                  <p>刪除</p>
                </Button>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  w="93px"
                  h="40px"
                  border="1px"
                  borderColor="#23B4CB"
                  color="#23B4CB"
                  className="gap-2"
                  mr={3}
                  onClick={handleEditModelClose}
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
                  className="bg-primary_500 gap-2"
                  _hover={{
                    backgroundColor: "#C7EFF1",
                    border: "1px",
                    borderColor: "#23B4CB",
                    color: "#23B4CB",
                  }}
                  onClick={() => {
                    handleSubmitEditEvent(
                      !defaultEditCardDatas.is_enable &&
                        defaultEditCardDatas.status == 2
                    );
                  }}
                >
                  <CheckIcon className="w-4 h-4" />
                  <p>儲存</p>
                </Button>
              </div>
            </div>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal isOpen={isPayConfirmOpen} onClose={onPayConfirmClose}>
        <ModalOverlay />
        <ModalContent backgroundColor="#F7F7F7">
          <ModalHeader>
            <div className="flex gap-2">
              <p>確認付款</p>
            </div>
          </ModalHeader>
          <ModalCloseButton />
          {amount - eventFee * 0.8 > 0 ? (
            <>
              <ModalBody>
                <div className="flex flex-col w-full text-text_color_300 gap-4">
                  <span>將扣除點數${eventFee.toLocaleString()}以開始賽事</span>
                  <span>賽事開始後將無法再產生新比賽</span>
                </div>
              </ModalBody>
              <ModalFooter className="gap-4">
                <Button
                  backgroundColor="#F56060"
                  className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-warn_color_300 gap-2 hover:bg-warn_color_300 hover:border-warn_color_500 hover:text-warn_color_500"
                  onClick={() => {
                    confirmPayment(edittedCardDatas);
                  }}
                >
                  <CheckIcon className="w-6 h-6" />
                  <p>確認扣點</p>
                </Button>
              </ModalFooter>
            </>
          ) : (
            <>
              <ModalBody>
                <div className="flex flex-col w-full text-text_color_300 gap-4">
                  <span>餘額不足，請先進行儲值!</span>
                </div>
              </ModalBody>
              <ModalFooter className="gap-4">
                <Button
                  className="h-[2.5rem] text-content_bg_0 bg-primary_500 rounded-[5px] border-[1px] border-primary_500 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                  onClick={() => {
                    router.push("/deposit");
                  }}
                >
                  <CheckIcon className="w-6 h-6" />
                  <p>前往儲值</p>
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      <Modal isOpen={isDeleteConfirmOpen} onClose={onDeleteConfirmClose}>
        <ModalOverlay />
        <ModalContent backgroundColor="#F7F7F7">
          <ModalHeader>
            <div className="flex gap-2">
              <p>確認刪除</p>
            </div>
          </ModalHeader>
          <ModalCloseButton />
          <>
            <ModalBody>
              <div className="flex flex-col w-full text-text_color_300 gap-4">
                <span>
                  <span className="font-bold">{defaultEditCardDatas.name}</span>
                  的所有賽事相關資料將被刪除，且
                  <span className="text-warn_color_500 font-bold">
                    無法回復
                  </span>
                  !
                </span>
              </div>
            </ModalBody>
            <ModalFooter className="gap-2">
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                border="1px"
                borderColor="#23B4CB"
                color="#23B4CB"
                className="gap-2"
                mr={3}
                onClick={onDeleteConfirmClose}
              >
                <XMarkIcon className="w-4 h-4" />
                <p>取消</p>
              </Button>
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                backgroundColor="#F56060"
                color="white"
                className="bg-warn_color_500 gap-2"
                _hover={{
                  backgroundColor: "#FFDDDD",
                  border: "1px",
                  borderColor: "#F56060",
                  color: "#F56060",
                }}
                onClick={() => {
                  handleDeleteEvent();
                  onDeleteConfirmClose();
                }}
              >
                <TrashIcon className="w-4 h-4" />
                <p>刪除</p>
              </Button>
            </ModalFooter>
          </>
        </ModalContent>
      </Modal>
      <div
        className={`absolute right-[3rem] bottom-[3rem] flex w-[4rem] h-[4rem] text-white bg-primary_500 rounded-[100%] justify-center items-center ${
          isNewIconOnClick ? "rotate-[225deg]" : "rotate-0"
        } duration-500 cursor-pointer z-20`}
        onClick={() => {
          setIsNewIconOnClick(!isNewIconOnClick);
        }}
      >
        <PlusIcon className="w-6 h-6" />
      </div>
      <div
        className={`absolute right-[3rem] bottom-[3rem] flex w-[4rem] h-[4rem] bg-white rounded-[100%] justify-center items-center ${
          isNewIconOnClick ? "rotate-[360deg] translate-y-[-6rem]" : "rotate-0"
        } duration-300 cursor-pointer z-10`}
        onClick={() => {
          onCreateOpen();
        }}
      >
        <TypesIcon />
      </div>
      <div className="flex flex-col w-[20%] h-[100%] bg-content_bg_0 px-4 py-8 gap-8">
        <div className="flex flex-col w-[100%] gap-2">
          <div className="flex w-[100%] text-sm font-[700] items-center gap-2">
            <MagnifyingGlassIcon className="w-4 h-4" />
            <p>依關鍵字搜尋</p>
          </div>
          <Input
            variant="unstyled"
            placeholder="輸入關鍵字"
            size="lg"
            border="1px"
            borderColor="#DBDBDB"
            fontSize="1rem"
            paddingY="0.5rem"
            paddingX="1rem"
            _focus={{ borderColor: "#23B4CB" }}
            onChange={(e) => {
              handleKeywordsOnChange(e);
            }}
          />
        </div>
        <div className="flex flex-col w-[100%] gap-2">
          <div className="flex w-[100%] text-sm font-[700] items-center gap-2">
            <ClockIcon className="w-4 h-4" />
            <p>依時間區間搜尋</p>
          </div>
          <div className="flex gap-2">
            <Select
              defaultValue={keyYear ? keyYear : "請選擇年份"}
              placeholder="請選擇年份"
              fontSize="14px"
              onChange={(e) => {
                handleKeyYearOnChange(e);
              }}
            >
              <option>2023</option>
              <option>2024</option>
              <option>2025</option>
              <option>2026</option>
              <option>2027</option>
              <option>2028</option>
              <option>2029</option>
            </Select>
            <Select
              value={keyMonth ? keyMonth : ""}
              fontSize="14px"
              onChange={(e) => {
                handleKeyMonthOnChange(e);
              }}
            >
              <option value="">請選擇月份</option>
              <option>01</option>
              <option>02</option>
              <option>03</option>
              <option>04</option>
              <option>05</option>
              <option>06</option>
              <option>07</option>
              <option>08</option>
              <option>09</option>
              <option>10</option>
              <option>11</option>
              <option>12</option>
            </Select>
          </div>
        </div>
        <div className="flex flex-col w-[100%] gap-2">
          <div className="flex w-[100%] text-sm font-[700] items-center gap-2">
            <FunnelIcon className="w-4 h-4" />
            <p>依狀態搜尋</p>
          </div>
          {["全部", "準備中", "進行中", "已結束"].map((i, idx) => (
            <div key={idx} className="flex gap-2">
              <div
                className={`flex w-[24px] h-[24px] ${
                  checkedEventStatusList.indexOf(i) != -1
                    ? "bg-primary_500"
                    : "border-[2px] border-primary_500"
                } rounded-[5px] justify-center items-center cursor-pointer`}
                onClick={() => {
                  handleCheckStatus(i);
                }}
              >
                <CheckIcon
                  className={`${
                    checkedEventStatusList.indexOf(i) != -1 ? "" : "hidden"
                  }w-5 h-5  text-white`}
                />
              </div>
              <p>{i}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col w-[100%] gap-2">
          <div className="flex w-[100%] text-sm font-[700] items-center gap-2">
            <FunnelIcon className="w-4 h-4" />
            <p>依狀態搜尋</p>
          </div>
          {["全部", "已公開", "未公開"].map((i, idx) => (
            <div key={idx} className="flex gap-2">
              <div
                className={`flex w-[24px] h-[24px] border-[2px] border-primary_500 rounded-[100%] justify-center items-center cursor-pointer`}
                onClick={() => {
                  handleCheckPublic(i);
                }}
              >
                <div
                  className={`${
                    checkedEventPublicList.indexOf(i) != -1 ? "" : "hidden"
                  } w-4 h-4 rounded-[100%] bg-primary_500`}
                />
              </div>
              <p>{i}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col w-[80%] max-h-[100%] overflow-auto p-4 gap-6 scrollbar-none">
        <div
          className={`${
            filteredList.length == 0
              ? "flex w-[100%] h-[100%] justify-center items-center"
              : "hidden"
          }`}
        >
          尚無賽事資料
        </div>
        {filteredList.map((i, idx) => {
          // return <EventCard key={idx} data={i} />;
          return (
            <div
              key={idx}
              id="CardContainer"
              className="w-[80%] min-h-[21.5rem] bg-content_bg_0 shadow-[0_0_4px_0px_rgba(161,204,219,0.5)]"
            >
              <div className={`relative w-[100%] h-[5%] bg-text_color_300`}>
                <div
                  className={`absolute top-0 left-0 h-[100%] bg-subcolor_500 ${
                    i.is_public == "-1" ? "w-0" : "w-[100%]"
                  } duration-[500ms]`}
                />
              </div>
              <div
                id="ContentBlock"
                className="flex w-[100%] h-[95%] px-8 py-8"
              >
                <div className="flex flex-col w-[60%] h-[100%] gap-4">
                  <div
                    id="Title"
                    className="flex h-[10%] text-base lg:text-[24px] font-[700] items-center gap-2"
                  >
                    <div
                      className={`relative w-[30px] h-[18px] lg:w-[40px] lg:h-[24px] ${
                        i.is_public == "-1"
                          ? "bg-content_bg_200"
                          : "bg-primary_500"
                      } rounded-[18px] shadow-[inset_0_0_2px_0_rgba(0,0,0,0.5)] cursor-pointer`}
                      onClick={() => {
                        handleUpdateEventPublic(i.is_public, i._id.toString());
                        setIsNeedUpdate(!isNeedUpdate);
                      }}
                    >
                      <button
                        className={`absolute top-[3px] left-[3px] lg:top-[4px] lg:left-[4px] w-3 h-3 lg:w-4 lg:h-4 rounded-[100%] ${
                          i.is_public == "-1"
                            ? "bg-content_bg_100"
                            : "bg-primary_200 translate-x-[0.75rem] lg:translate-x-[1rem]"
                        } duration-500`}
                      />
                    </div>
                    <p>{i.name}</p>
                  </div>
                  <div
                    id="Details"
                    className="flex flex-col h-[40%] font-[400] text-text_color_500 gap-2"
                  >
                    <p className="text-[20px]">{i.organizer}</p>
                    <div className="flex gap-2">
                      <ClockIcon className="w-6 h-6" />
                      <p>
                        活動日期：
                        {i.date[0] + " 至 " + i.date[i.date.length - 1]}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <MapPinIcon className="w-6 h-6" />
                      <p>活動地點：{i.address}</p>
                    </div>
                  </div>
                  <div
                    id="Options"
                    className="flex w-[100%] h-[50%] gap-4 mt-2 text-xs lg:text-base"
                  >
                    <button
                      id="eventBtn"
                      className="flex flex-col w-[22%] h-[85%] text-primary_500 border-[1px] border-primary_500 rounded-[5px] justify-center items-center p-4 gap-1"
                      onClick={() => {
                        // router.push(`/dashboard/events/${i._id.toString()}`);
                        onClickAndSetEventIdCookie(i._id.toString(), i.name);
                        setDefaultEditCardDatas({ ...i });
                        setOriginEventDatas({ ...i });
                        // console.log("event", i);
                        onEditOpen();
                        getEventFee(i._id.toString());
                      }}
                    >
                      <EventsIcon />
                      <p>賽事管理</p>
                    </button>
                    <button
                      id="typesBtn"
                      className="flex flex-col w-[22%] h-[85%] text-primary_500 border-[1px] border-primary_500 rounded-[5px] justify-center items-center p-4 gap-1"
                      onClick={() => {
                        router.push(
                          `/dashboard/schedules/overview/${i._id.toString()}`
                        );
                        onClickAndSetEventIdCookie(i._id.toString(), i.name);
                        setIsEventEnabled(i.is_enable);
                      }}
                    >
                      <TypesIcon />
                      <p>賽程管理</p>
                    </button>
                    <button
                      id="playersBtn"
                      className="flex flex-col w-[22%] h-[85%] text-primary_500 border-[1px] border-primary_500 rounded-[5px] justify-center items-center p-4 gap-1"
                      onClick={() => {
                        router.push(`/dashboard/players/setup`);
                        onClickAndSetEventIdCookie(i._id.toString(), i.name);
                        setIsEventEnabled(i.is_enable);
                      }}
                    >
                      <PlayersIcon />
                      <p>選手管理</p>
                    </button>
                    <button
                      id="playersBtn"
                      className="flex flex-col w-[22%] h-[85%] text-primary_500 border-[1px] border-primary_500 rounded-[5px] justify-center items-center p-4 gap-1"
                      onClick={() => {
                        router.push(`../admin/dashboard?open=${i._id}`);
                      }}
                    >
                      <RegisterationIcon />
                      <p>報名管理</p>
                    </button>
                  </div>
                </div>
                <div className="relative flex flex-col w-[40%] justify-center items-center">
                  {/* <SportType iconPath={"/sports/BadmintonBirdie.svg"} /> */}
                  <SportType iconPath={i.sportIconPath} />
                  <div
                    id="eventStatusBtn"
                    className={`absolute top-0 right-0 flex w-max h-max text-xl ${
                      i.status == -1
                        ? "text-text_color_100"
                        : i.status == 1
                        ? "text-primary_500"
                        : "text-success_color_300"
                    } font-bold rounded-[5px] justify-center items-center p-4 gap-1`}
                  >
                    <p>
                      {i.status == -1
                        ? "已結束"
                        : i.status == 1
                        ? "準備中"
                        : "進行中"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Dashboard;
