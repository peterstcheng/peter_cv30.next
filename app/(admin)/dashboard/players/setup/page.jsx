"use client";
import React, { useState, useEffect } from "react";
import { getCookie } from "cookies-next";
import { useRouter, usePathname } from "next/navigation.js";

import {
  Button,
  Input,
  Select,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useToast,
  useDisclosure,
} from "@chakra-ui/react";
import { XMarkIcon, CheckIcon } from "@heroicons/react/24/outline";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";
import NormalTable4Players from "@/components/dashboard/NormalTable4Players.jsx";
import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";
import LoadingSymbol from "@/components/dashboard/thereIsNoDatas/loadingSymbol.jsx";

function MyComponent() {
  const router = useRouter();
  // cookie 中的 eventId
  const eventId = getCookie("event_id");

  // 新增 Modal 的展開
  const {
    isOpen: isModalOpen,
    onOpen: onModalOpen,
    onClose: onModalClose,
  } = useDisclosure();

  // 也許是錯誤訊息
  const toast = useToast();

  // 賽程管理的 cloumns
  const columns = [
    { title: "編號", type: "String" },
    { title: "選手名稱", type: "String" },
    { title: "隊伍名稱", type: "String" },
    { title: "賽程名稱", type: "String" },
    { title: "聯絡Email", type: "String" },
  ];

  // 隊伍選項
  const [dbTeams, setDbTeams] = useState([]);

  // 資料 rows
  const [rows, setRows] = useState([]);
  // 查詢選手：分頁數字
  const [findIndex, setFindIndex] = useState(0);
  // 查詢隊伍：分頁數字
  // 2024-08-01 chou 修改，移除findTeamIndex 檢查條件， 因已改用 schedule 查詢 teams
  // const [findTeamIndex, setFindTeamIndex] = useState(0);

  // 展開的 edit Modal 標題
  const [editModalTitle, setEditModalTitle] = useState(null);

  // 賽程 id 用來查詢該賽程的所有隊伍
  const [scheduleId, setScheduleId] = useState(null);

  // edit player
  const [onEdittedPlayer, setOnEdittedPlayer] = useState(null);
  // default player
  const [defaultPlayer, setDefaultPlayer] = useState(null);

  // 2024-08-01 chou 新增
  // 賽程id 用來查詢該賽程的所有隊伍
  const [dbSchedules, setDbSchedules] = useState(null);

  // 找到所有賽程
  useEffect(() => {
    async function findAllEventSchedule() {
      try {
        // 賽程資訊
        const dbSchedules = await getNodeApi(
          `/api/schedules/findall/${eventId}`
        );
        const schedules = dbSchedules.data.data;
        // console.log("schedules", schedules);

        // 處理成 autoInput 需要的格式
        const fixedSchedules = schedules.map((schedule) => {
          const returnData = {
            _id: schedule._id,
            name: schedule.name,
          };
          return returnData;
        });

        setDbSchedules([...fixedSchedules]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (eventId) findAllEventSchedule();
  }, [eventId]);

  // 2024-08-01 chou 新增
  // 找到該賽程的所有隊伍
  useEffect(() => {
    async function findAllScheduleTeam() {
      try {
        // 賽程資訊
        const dbTeams = await getNodeApi(`/api/teams/bySchedule/${scheduleId}`);
        const teams = dbTeams.data.data;
        console.log("teams", teams);

        // 處理成 autoInput 需要的格式
        const fixedTeams = teams.map((team) => {
          const returnData = {
            _id: team._id,
            name: team.name,
          };
          return returnData;
        });

        setDbTeams([...fixedTeams]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (scheduleId) {
      findAllScheduleTeam();
    } else {
      setDbTeams([]);
    }
  }, [scheduleId]);

  // 透過 eventId 找到所有選手，因為很多所以必須使用 分頁模式 ，處理 find_index
  useEffect(() => {
    async function findAllEventPlayers() {
      try {
        // 賽程資訊
        const dbPlayers = await postNodeApi(`/api/players/byEvent/`, {
          event_id: eventId,
          find_index: findIndex,
        });
        const players = dbPlayers.data.data;
        // console.log("players", players);

        const nextIndex = dbPlayers.data.next_index;
        setFindIndex(nextIndex);

        // 組合回傳 Rows 資料
        const _rows = players.map((player, pIdx) => {
          return [
            { column: "id", data: pIdx + rows.length + 1, isShow: true },
            { column: "name", data: player.name, isShow: true },
            { column: "teamName", data: player.team_id.name, isShow: true },
            {
              column: "scheduleName",
              data: player.schedule_id.name,
              isShow: true,
            },
            {
              column: "contactEmail",
              data: player.contact_email,
              isShow: true,
            },
            {
              column: "editable",
              data: "editable",
              isShow: false,
              handleClick: () => {
                handleOpenPatchPlayerModal();
                setDefaultPlayer({
                  _id: player._id,
                  schedule_id: player.schedule_id._id,
                  scheduleName: player.schedule_id.name,
                  name: player.name,
                  contact_email: player.contact_email,
                  gender: player.gender,
                  team_name: player.team_id.name,
                });
              },
            },
          ];
        });
        // console.log("_rows", _rows);
        setRows((prevRow) => [...prevRow, ..._rows]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (findIndex != -1) findAllEventPlayers();
  }, [findIndex]);

  // 查看修改狀態
  useEffect(() => {
    // sort by rows  => row[3].data
    if (findIndex == -1) {
      const _rows = [...rows];
      _rows.sort((a, b) => {
        if (a[3].data < b[3].data) {
          return -1;
        }
        if (a[3].data > b[3].data) {
          return 1;
        }
        return 0;
      });
      setRows([..._rows]);
    }
  }, [findIndex]);

  // 打開 新增選手 Modal
  const handleOpenCreatePlayerModal = () => {
    setEditModalTitle({ title: "新增選手", type: "create" });
    onModalOpen();
  };

  // 打開 編輯選手 Modal
  const handleOpenPatchPlayerModal = () => {
    setEditModalTitle({ title: "編輯選手", type: "patch" });
    onModalOpen();
  };

  // 新增選手：處理input onChange
  function handleInputChange(type, value) {
    console.log("type", type);
    console.log("value", value);
    let _onEdittedPlayer = { ...onEdittedPlayer };
    switch (type) {
      case "schedule_id":
        // 執行代碼塊1
        _onEdittedPlayer.schedule_id = value.team_id;
        // 2024-08-01 chou 更新
        // 更新時同步更新 scheduleId，觸發 findAllScheduleTeam
        setScheduleId(value.team_id);
        break;
      case "name":
        // 執行代碼塊1
        _onEdittedPlayer.name = value;
        break;
      case "contact_email":
        // 執行代碼塊2
        _onEdittedPlayer.contact_email = value;
        break;
      case "gender":
        // 執行代碼塊3
        _onEdittedPlayer.gender = value.name;
        break;
      case "team_name":
        // 執行代碼塊3
        _onEdittedPlayer.team_name = value.name;
        break;
      // 其他情況
      default:
        // 執行代碼塊3
        break;
    }
    setOnEdittedPlayer({ ..._onEdittedPlayer });
  }

  // 新增賽程：關閉 Modal，同時清除兩個 input state
  function handleCloseNewPlayerModal() {
    setFindIndex(0);
    setRows([]);
    setOnEdittedPlayer(null);
    setDefaultPlayer(null);
    onModalClose(); // 關閉 Modal
  }

  // 創建新選手
  async function handleCreateNewPlayer() {
    // 取得 event_id

    const createDatas = {
      ...onEdittedPlayer,
      event_id: eventId,
    };
    console.log("createDatas", createDatas);

    try {
      const players = await postNodeApi("/api/players", createDatas);
      console.log("players", players);
      handleCloseNewPlayerModal();
    } catch (err) {
      console.log("err", err);
      toast({
        title: "創建賽程失敗",
        description: "請稍後重新嘗試",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  // 更新選手
  async function handlePatchPlayer(id) {
    const patchDatas = {
      ...defaultPlayer,
      ...onEdittedPlayer,
      event_id: eventId,
    };
    console.log("patchDatas", patchDatas);

    try {
      const players = await patchNodeApi(`/api/players/${id}`, patchDatas);
      console.log("players", players);
      handleCloseNewPlayerModal();
    } catch (err) {
      console.log("err", err);
      toast({
        title: "創建賽程失敗",
        description: "請稍後重新嘗試",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  // 刪除選手
  async function handleDeletePlayer(id) {
    try {
      const players = await deleteNodeApi(`/api/players/${id}`);
      console.log("players", players);
      handleCloseNewPlayerModal();
    } catch (err) {
      console.log("err", err);
      toast({
        title: "創建賽程失敗",
        description: "請稍後重新嘗試",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  }

  return (
    <>
      {/* 2024-08-01 chou 修改，移除findTeamIndex 檢查條件， 因已改用 schedule 查詢 teams */}
      {/* {findIndex != -1 || findTeamIndex != -1 ? ( */}
      {findIndex != -1 ? (
        <LoadingSymbol />
      ) : (
        <NormalTable4Players
          columns={columns}
          rows={rows ? rows : []}
          onNewClick={handleOpenCreatePlayerModal}
          onUpdateData={handleCloseNewPlayerModal}
        />
      )}
      <Modal isOpen={isModalOpen} onClose={handleCloseNewPlayerModal}>
        <ModalOverlay />
        <ModalContent backgroundColor="#F7F7F7">
          <ModalHeader>{editModalTitle && editModalTitle.title}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <div className="flex flex-col w-[100%] text-text_color_300 gap-4">
              <div className="flex flex-col gap-2">
                <p>賽程</p>
                <AutoInputSelect
                  datas={dbSchedules ? [...dbSchedules] : []}
                  placeholder="請選擇賽程"
                  onChange={handleInputChange}
                  block="schedule_id"
                  defaultValue={defaultPlayer && defaultPlayer.scheduleName}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>選手姓名</p>
                <AutoInputSelect
                  placeholder="例如：水哥"
                  isSelect={false}
                  onChange={handleInputChange}
                  block="name"
                  defaultValue={defaultPlayer && defaultPlayer.name}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>Email</p>
                <AutoInputSelect
                  placeholder="例如：example@conven.com"
                  isSelect={false}
                  onChange={handleInputChange}
                  block="contact_email"
                  defaultValue={defaultPlayer && defaultPlayer.contact_email}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>性別</p>
                <AutoInputSelect
                  datas={[
                    { _id: 1, name: "男性" },
                    { _id: 2, name: "女性" },
                    { _id: 3, name: "其他" },
                  ]}
                  placeholder="請選擇性別"
                  onChange={handleInputChange}
                  block="gender"
                  defaultValue={defaultPlayer && defaultPlayer.gender}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>隊伍</p>
                <AutoInputSelect
                  datas={dbTeams ? [...dbTeams] : []}
                  placeholder="請選擇隊伍"
                  onChange={handleInputChange}
                  block="team_name"
                  defaultValue={defaultPlayer && defaultPlayer.team_name}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            className="flex"
            style={{
              justifyContent:
                editModalTitle && editModalTitle.type == "create"
                  ? "end"
                  : "space-between",
            }}
          >
            <div
              className="flex gap-2"
              style={{
                display:
                  editModalTitle && editModalTitle.type == "create"
                    ? "none"
                    : "",
              }}
            >
              <Button
                className="h-[2.5rem] bg-content_bg_0 text-warn_color_500 border-[1px] border-warn_color_500 rounded-[5px] gap-2"
                onClick={() =>
                  handleDeletePlayer(defaultPlayer && defaultPlayer._id)
                }
              >
                <XMarkIcon className="w-6 h-6" />
                <p>刪除</p>
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
                onClick={handleCloseNewPlayerModal}
              >
                <XMarkIcon className="w-6 h-6" />
                <p>取消</p>
              </Button>
              <Button
                backgroundColor={"#23B4C8"}
                className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
                onClick={
                  editModalTitle && editModalTitle.type == "create"
                    ? handleCreateNewPlayer
                    : () =>
                        handlePatchPlayer(defaultPlayer && defaultPlayer._id)
                }
              >
                <CheckIcon className="w-6 h-6" />
                <p>儲存</p>
              </Button>
            </div>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default MyComponent;
