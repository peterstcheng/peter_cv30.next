"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation.js";
import Image from "next/image.js";

import {
  Button,
  Input,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useToast,
  useDisclosure,
  Select,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
} from "@chakra-ui/react";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckIcon,
  XMarkIcon,
  PencilIcon,
  ArrowUpIcon,
  ArrowsUpDownIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";
import { getCookie } from "cookies-next";

function Page() {
  const cookieEventId = getCookie("event_id");

  // team
  const {
    isOpen: isTeamModalOpen,
    onOpen: onTeamModalOpen,
    onClose: onTeamModalClose,
  } = useDisclosure();

  // delete
  const {
    isOpen: isDeleteAlertOpen,
    onOpen: onDeleteAlertOpen,
    onClose: onDeleteAlertClose,
  } = useDisclosure();

  const toast = useToast();

  const tableHead2 = ["ID", "賽程", "隊伍名稱", "聯絡Email"];

  // 資料處理區塊
  // DB team List
  const [scheduleList, setScheduleList] = useState([]);
  const [perPageNum, setPerPageNum] = useState(10);
  const [nowPage, setNowPage] = useState(1);
  const [perPageData, setPerPageData] = useState([]);
  const [pageBtnsArr, setPageBtnsArr] = useState([]);
  const [isNeedUpadte, setIsNeedUpdate] = useState(false);

  // DB teams List
  const [teamsList, setTeamsList] = useState([]);
  const pages = Math.ceil(teamsList?.length / perPageNum);
  // 選手 Email
  const [inputEmail, setInputEmail] = useState("");
  // 隊伍 id
  const [inputTeamId, setInputTeamId] = useState("");
  // 四位數驗證碼
  const [inputKeyCode, setInputKeyCode] = useState(null);

  // 用於搜尋及傳送的 隊伍名稱
  const [inputTeamName, setInputTeamName] = useState("");
  // scheduleId 更新後，DB 中查詢的 teams 的列表
  const [scheduleTeamList, setScheduleTeamList] = useState([]);
  // teamName 輸入後查詢字串池，是否顯示配對選項
  const [isShowTeamsList, setIsShowTeamsList] = useState(false);
  // teams 的 options 配對選項
  const [matchedTeamsList, setMatchedTeamsList] = useState([]);

  const [inputScheduleId, setInputScheduleId] = useState("");
  // const [scheduleName, setScheduleName] = useState("");

  // update 區塊
  const [isHandleUpdate, setIsHandleUpdate] = useState(false);

  // delete team
  const [deleteId, setDeleteId] = useState("");

  // 賽程排序
  const [sortBy, setSortBy] = useState("");

  // 模糊查詢 賽程 或 隊伍名稱
  const [searchBy, setSearchBy] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // 批次上傳選手
  const [csvData, setCsvData] = useState(null);

  const handleClick = () => {
    setIsEditing(!isEditing);
  };

  const handleInputChange = (e) => {
    setSearchBy(e.target.value);
  };

  const handleInputBlur = () => {
    setIsEditing(false);
  };

  // event_id Cookie
  useEffect(() => {
    console.log("cookieEventId", cookieEventId);
    // if (inputBirthdayRef) inputBirthday.current.value = "1996/02/11";
  }, [cookieEventId]);
  //表格頁數
  useEffect(() => {
    const minDataNum = (nowPage - 1) * perPageNum;
    const maxDataNum = nowPage * perPageNum - 1;
    const data = [];
    const pageBtnArr = [];

    teamsList.forEach((item, index) => {
      const num = index;

      if (num >= minDataNum && num <= maxDataNum) {
        data.push(item);
      }
    });

    // test
    const searchKeyword = searchBy; // 您要搜索的关键字

    // 使用 filter 方法进行模糊搜索
    const filteredData = data.filter((item) => {
      // 此示例中搜索 name 和 contact_email 两个字段
      const searchFields = [
        item.name,
        item.contact_email,
        item.schedule_id.name,
      ];

      // 使用正则表达式进行搜索，不区分大小写
      const regex = new RegExp(searchKeyword, "i");
      // console.log("regex", regex);

      // 检查是否有字段包含搜索关键字
      return searchFields.some((field) => {
        // console.log("field", field);
        return regex.test(field);
      });
    });

    // console.log("filteredData", filteredData);
    // test

    // console.log("setPerPageData", data);
    filteredData.sort((a, b) => {
      switch (sortBy) {
        case "schedule_id":
          return a.schedule_id.name.localeCompare(b.schedule_id.name);
        case "team_id":
          if (a.team_id) return a.team_id.name.localeCompare(b.team_id.name);
        case "name":
          if (a.name) return a.name.localeCompare(b.name);
        default:
          return 0; // 默认情况下，不排序
      }
    });

    setPerPageData([...filteredData]);

    for (let i = 0; i < pages; i++) {
      pageBtnArr.push(i);
      setPageBtnsArr(pageBtnArr);

      if (i >= pages) break;
    }
  }, [perPageNum, pages, nowPage, teamsList, sortBy, searchBy]);

  // 第一次抓取、新增後 抓取資料庫 schedule
  useEffect(() => {
    async function httpFindAllSchedule() {
      try {
        const schedules = await getNodeApi(
          `/api/schedules/findAll/${cookieEventId}`
        );
        const datas = schedules.data.data.reverse();
        datas.sort((a, b) => a.name.localeCompare(b.name));
        setScheduleList([...datas]);
        // console.log("datas", datas);
      } catch (err) {
        // console.log(err);
        toast({
          title: "獲取賽程失敗",
          description: "請稍後重新嘗試",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    }
    httpFindAllSchedule();
  }, [cookieEventId]);

  // 第一次抓取、新增後 抓取資料庫 teams
  useEffect(() => {
    async function httpFindAllEventTeams() {
      try {
        const teams = await getNodeApi(`/api/teams/byEvent/${cookieEventId}`);
        const datas = teams.data.data.reverse();
        setTeamsList([...datas]);
        // console.log("teams", datas);
      } catch (err) {
        // console.log(err);
        toast({
          title: "獲取隊伍失敗",
          description: "請稍後重新嘗試",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    }
    httpFindAllEventTeams();
  }, [cookieEventId, isNeedUpadte]);

  // schedule id 改變後將 teams name 導入模糊查詢池
  useEffect(() => {
    const teamsNamePool = scheduleTeamList.reduce((acc, curr) => {
      const teamName = curr.name + ",";
      acc += teamName;
      return acc;
    }, "");

    // 當 inputTeamName 發生改變，比對模糊查詢池，有找到就設定 isShowTeamList
    if (!inputTeamName) {
      setIsShowTeamsList(false);
    } else {
      const isNameInPool = teamsNamePool.includes(inputTeamName);
      // console.log("a", isNameInPool);
      setIsShowTeamsList(isNameInPool);
    }
    const match = scheduleTeamList.reduce((acc, curr) => {
      const isNameMatched = curr.name.includes(inputTeamName);
      if (isNameMatched) acc.push(curr);
      return acc;
    }, []);
    // console.log("match", match);
    setMatchedTeamsList([...match]);
    // setTeamsSearchingPool(teamsNamePool);
  }, [scheduleTeamList, inputTeamName]);

  // 選擇 scheduleId 的 onChange
  async function onScheduleIdChange(id) {
    setInputScheduleId(id);
    try {
      const teams = await getNodeApi(`/api/teams/bySchedule/${id}`);
      const datas = teams.data.data.reverse();
      setScheduleTeamList([...datas]);
      // console.log("teams datas", datas);
    } catch (err) {
      // console.log(err);
      toast({
        title: "獲取隊伍失敗",
        description: "請稍後重新嘗試",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  // 取消編輯 teams Modal useState
  function handleCloseTeamsModal() {
    setInputScheduleId("");
    setInputTeamId("");
    setInputTeamName("");
    setInputEmail("");
    setInputKeyCode(null);
    onTeamModalClose();
  }

  // 打開隊伍資料編輯
  function handleOnOpenTeamModalForUpdate(
    team_id,
    team_name,
    schedule_id,
    email,
    keyCode
  ) {
    // setIsHandleUpdate(true);
    setIsHandleUpdate(true);
    setInputTeamId(team_id);
    setInputTeamName(team_name);
    setInputScheduleId(schedule_id);
    setInputEmail(email);
    setInputKeyCode(keyCode);

    onTeamModalOpen();
  }

  // 更新隊伍資料
  async function handleUpdateTeam() {
    // 取得 event_id -> cookieEventId
    // 取得 schedule_id -> inputScheduleId
    // 取得 team_id -> inputTeamId
    // 取得 team_name -> inputTeamName
    // 取得 team email -> inputEmail

    const newDatas = {
      event_id: cookieEventId,
      schedule_id: inputScheduleId,
      name: inputTeamName,
      contact_email: inputEmail,
      key_code: inputKeyCode,
    };

    let isValidEmail = false;
    function isValidEmailFunc(email) {
      const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
      return emailRegex.test(email);
    }
    const email = inputEmail;
    if (isValidEmailFunc(email)) {
      isValidEmail = true;
    } else {
      isValidEmail = false;
    }

    function showWarningMessage(missingField) {
      toast({
        title: "新增選手",
        description: `請填入完整資料，缺少之選項：${missingField}`,
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }

    switch (true) {
      case !inputScheduleId:
        showWarningMessage("inputScheduleId");
        break;
      case !inputTeamName:
        showWarningMessage("inputTeamName");
        break;
      case email && !isValidEmail:
        showWarningMessage("isValidEmail");
        break;
      // case inputKeyCode == "noset":
      //   showWarningMessage("isValidKeyCode");
      //   break;
      default:
        // console.log("newDatas", newDatas);
        try {
          await patchNodeApi(`/api/teams/${inputTeamId}`, newDatas);
          handleCloseTeamsModal();
          setIsNeedUpdate(!isNeedUpadte);
        } catch (err) {
          toast({
            title: "創建賽程失敗",
            description: "請稍後重新嘗試",
            position: "top-right",
            status: "warning",
            duration: 3000,
            isClosable: true,
          });
        }
        break;
    }
  }

  //批次上傳選手之匯入檔案
  const handleFileUpload = async (e) => {
    try {
      const file = e.target.files[0];

      if (!file) {
        return;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        // 讀取上傳的CSV文件内容
        const fileData = event.target.result;

        // 將CSV数据存儲再狀態中，以便在頁面上顯示
        setCsvData(fileData);
      };

      reader.readAsText(file);

      const formData = new FormData();
      formData.append("csvFile", file);
      // 發送文件到 Express API
      const response = await fetch(
        "http://3.0.node.convensports.com/api/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      // const response = await fetch("http://sam0305.ros.tw:9431/api/upload", {
      //   method: "POST",
      //   body: formData,
      // });

      if (response.ok) {
        console.log("文件上傳成功");
        setIsNeedUpdate(!isNeedUpadte);
      } else {
        console.error("上傳文件失敗");
      }
    } catch (error) {
      console.error("處理上傳文件時發生錯誤:", error);
    }
  };

  async function handleDeleteTeam(team_id) {
    const id = team_id;
    try {
      await deleteNodeApi(`/api/teams/${id}`);
      setIsNeedUpdate(!isNeedUpadte);
      onDeleteAlertClose();
      setDeleteId("");
      // console.log("delete team ok");
    } catch (err) {
      console.log("err", err);
    }
  }

  return (
    <div className="flex flex-col w-[100%] h-[100%]">
      <div
        id="optionArea"
        className={`relative flex w-[100%] h-[5%] text-sm font-[700] bg-content_bg_100 border-[1px] border-t-[0px] border-content_bg_200 justify-start items-center px-2 py-1 gap-5`}
      >
        <div className="flex flex-row h-[95%] rounded-[5px] gap-1 cursor-pointer justify-center items-center hover:bg-content_bg_0 p-2">
          <MagnifyingGlassIcon
            className="w-6 h-6 text-primary_500 cursor-pointer"
            onClick={handleClick}
          />
          {isEditing ? (
            <input
              type="text"
              value={searchBy}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              className="border border-primary_500 rounded p-1"
            />
          ) : (
            <p onClick={handleClick}>篩選搜尋</p>
          )}
        </div>
        <div className="absolute right-4 flex flex-row h-[95%] rounded-[5px] gap-1 cursor-pointer justify-center items-center hover:bg-content_bg_0 p-2">
          <ArrowUpIcon className="w-6 h-6 text-primary_500" />
          {/* <p>批次上傳</p> */}
          <label htmlFor="fileInput">
            <p>批次上傳</p>
          </label>
          <input
            style={{ display: "none" }}
            id="fileInput"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
          />
        </div>
      </div>
      <Modal isOpen={isTeamModalOpen} onClose={handleCloseTeamsModal}>
        <ModalOverlay />
        <ModalContent backgroundColor="#F7F7F7">
          <ModalHeader>編輯隊伍</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <div className="flex flex-col w-[100%] text-text_color_300 gap-4">
              <div className="flex flex-col gap-2">
                <p>賽程</p>
                <Select
                  placeholder="請選擇賽程"
                  value={inputScheduleId}
                  className={`bg-content_bg_0 ${
                    inputScheduleId
                      ? "text-text_color_500"
                      : "text-content_bg_200"
                  }`}
                  onChange={(e) => {
                    onScheduleIdChange(e.target.value);
                  }}
                >
                  {scheduleList.map((i, idx) => (
                    <option key={idx} value={i._id.toString()}>
                      {i.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <p>隊伍名稱</p>
                <Input
                  type="text"
                  className={`bg-content_bg_0 ${
                    inputTeamName
                      ? "text-text_color_500"
                      : "text-content_bg_200"
                  }`}
                  value={inputTeamName}
                  onChange={(e) => {
                    if (!inputScheduleId) {
                      toast({
                        title: "流程錯誤",
                        description: "請先選擇賽程",
                        position: "top-right",
                        status: "warning",
                        duration: 3000,
                        isClosable: true,
                      });
                    } else {
                      setInputTeamName(e.target.value);
                    }
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>聯絡Email</p>
                <Input
                  type="text"
                  placeholder="例如：example@conven.com"
                  value={inputEmail}
                  className="bg-content_bg_0 text-text_color_500 placeholder:text-content_bg_200"
                  onChange={(e) => {
                    setInputEmail(e.target.value);
                    // console.log("eee", e.target.value);
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>四位數驗證碼</p>
                <Input
                  type="number"
                  placeholder="1117"
                  value={inputKeyCode}
                  className="bg-content_bg_0 text-text_color_500 placeholder:text-content_bg_200"
                  onChange={(e) => {
                    setInputKeyCode(e.target.value);
                  }}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter className="gap-4">
            <Button
              backgroundColor="white"
              className="h-[2.5rem] text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
              onClick={() => {
                handleCloseTeamsModal();
              }}
            >
              <XMarkIcon className="w-6 h-6" />
              <p>取消</p>
            </Button>
            <Button
              backgroundColor="#23B4CB"
              className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
              onClick={() => {
                handleUpdateTeam();
              }}
            >
              <CheckIcon className="w-6 h-6" />
              <p>儲存</p>
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <AlertDialog isOpen={isDeleteAlertOpen} onClose={onDeleteAlertClose}>
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              {"刪除隊伍"}
            </AlertDialogHeader>

            <AlertDialogBody>
              {"請注意！刪除隊伍會將隊伍內所有選手全部刪除。"}
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button onClick={onDeleteAlertClose}>取消</Button>
              <Button
                colorScheme="red"
                onClick={() => {
                  handleDeleteTeam(deleteId);
                }}
                ml={3}
              >
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
      <div
        id="mainContainer"
        className={`flex ${
          teamsList.length != 0 ? "hidden" : ""
        } w-[100%] h-[90%] max-h-[90%] bg-content_bg_0 overflow-y-auto gap-2`}
      >
        <div className="flex flex-col w-[100%] h-[100%] text-text_color_300 justify-center items-center">
          <Image
            alt="no_datas"
            src={`${process.env.NEXT_PUBLIC_BASE_PATH}/no_datas_icon.svg`}
            width={88}
            height={86}
            priority
          />
          <p>沒有資料哦</p>
        </div>
      </div>
      <div
        id="mainContainer"
        className={`flex ${
          teamsList.length == 0 ? "hidden" : ""
        } w-[100%] h-[90%] max-h-[90%] bg-content_bg_0 overflow-y-auto gap-2`}
      >
        <div id="datas" className="relative flex flex-col w-[100%] p-4 pt-0">
          <div className="sticky top-0 left-0 flex w-[100%] h-[6%] bg-content_bg_0 border-b-[1px] border-content_bg_200 text-lg font-[700]">
            <div className="flex w-[7%] h-[100%] justify-start items-center">
              {tableHead2[0]}
            </div>
            <div
              className="flex w-[18%] h-[100%] justify-start items-center gap-2"
              onClick={() => setSortBy("schedule_id")}
            >
              {tableHead2[1]}
              <ArrowsUpDownIcon className="w-4 h-4 font-bold cursor-pointer hover:text-primary_200" />
            </div>
            <div
              className="flex w-[15%] h-[100%] justify-start items-center gap-2"
              onClick={() => setSortBy("team_id")}
            >
              {tableHead2[2]}
              <ArrowsUpDownIcon className="w-4 h-4 font-bold cursor-pointer hover:text-primary_200" />
            </div>
            <div
              className="flex w-[20%] h-[100%] justify-start items-center gap-2"
              onClick={() => setSortBy("name")}
            >
              {tableHead2[3]}
            </div>
          </div>
          <div className="flex flex-col w-[100%] h-[94%]">
            {perPageData.map((i, idx) => {
              return (
                <div
                  key={idx}
                  className="flex w-[100%] text-lg font-[500] border-b-[1px] border-content_bg_200 pt-2 pb-2"
                >
                  <div className="flex w-[7%] h-[100%] justify-start items-center">
                    {idx + 1}
                  </div>
                  <div className="flex w-[18%] h-[100%] justify-start items-center">
                    {i.schedule_id.name}
                  </div>
                  <div className="flex w-[15%] h-[100%] justify-start items-center">
                    {i.name}
                  </div>
                  <div className="relative flex w-[20%] h-[100%] justify-start items-center">
                    <p className="truncate block max-w-[100%]">
                      {i.contact_email}
                    </p>
                  </div>

                  <div className="flex w-[40%] h-[100%] justify-end items-center">
                    <Button
                      backgroundColor={"#FFFFFF"}
                      className="font-[700] gap-2"
                      onClick={() => {
                        setDeleteId(i._id);
                        onDeleteAlertOpen();
                        // console.log("iii", i);
                      }}
                    >
                      <XCircleIcon className="w-6 h-6 text-primary_500" />
                      <p>刪除</p>
                    </Button>
                    <Button
                      backgroundColor={"#FFFFFF"}
                      className="font-[700] gap-2"
                      onClick={() => {
                        handleOnOpenTeamModalForUpdate(
                          i._id,
                          i.name,
                          i.schedule_id._id,
                          i.contact_email,
                          i.key_code
                        );
                      }}
                    >
                      <PencilIcon className="w-5 h-5 text-primary_500" />
                      <p>編輯</p>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div
        id="tableFooter"
        className="absolute bottom-0 left-0 flex w-[100%] h-[5%] bg-content_bg_100 border-[1px] border-content_bg_200 justify-end items-center p-4 gap-4"
      >
        <div className="flex">
          <p>每頁筆數：</p>
          <select
            className="bg-content_bg_100"
            onChange={(e) => {
              setPerPageNum(e.target.value);
            }}
          >
            <option>10</option>
            <option>20</option>
            <option>30</option>
          </select>
        </div>
        <div className="flex">
          <p className="indent-4">
            {nowPage}-{pages} 的 {nowPage}
          </p>
        </div>
        <div className="flex gap-4">
          <ChevronLeftIcon
            className={`${
              nowPage == 1 ? "text-text_color_100" : ""
            } w-6 h-6 cursor-pointer`}
            onClick={() => {
              let _nowPage = nowPage;
              if (nowPage != 0) {
                setNowPage(_nowPage - 1);
              }
            }}
          />
          <ChevronRightIcon
            className={`${
              nowPage == pages ? "text-text_color_100" : ""
            } w-6 h-6 cursor-pointer`}
            onClick={() => {
              let _nowPage = nowPage;
              if (nowPage != pages) {
                setNowPage(_nowPage + 1);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default Page;
