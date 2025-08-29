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

import { getNodeApi, postNodeApi, patchNodeApi } from "@/lib/adminApi";
import TeamNormalTable from "@/components/dashboard/TeamNormalTable.jsx";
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
    { title: "賽程名稱", type: "String" },
    { title: "隊伍名稱", type: "String" },
    { title: "聯絡Email", type: "String" },
  ];
  // 資料 rows
  const [rows, setRows] = useState([]);

  // 賽程選項
  const [scheOption, setScheOption] = useState([]);

  // 編輯紀錄 team 資料
  const [isNewTeamData, setIsNewTeamData] = useState(false);
  const [newTeamData, setNewTeamData] = useState(null);
  const [editTeamData, setEditTeamData] = useState(null);

  // 查詢隊伍：分頁數字
  const [findIndex, setFindIndex] = useState(0);

  // 查詢 所有賽程
  useEffect(() => {
    async function findAllEventSchedules() {
      try {
        // 賽程資訊
        const dbSchedule = await getNodeApi(
          `/api/schedules/findAll/${eventId}`
        );
        const schedule = dbSchedule.data.data;
        const scheduleOptions = schedule.map((sItem) => {
          const _returnOption = {
            _id: sItem._id,
            name: sItem.name,
            type: "schedule",
          };
          return _returnOption;
        });
        // console.log("scheduleOptions", scheduleOptions);
        setScheOption([...scheduleOptions]);
      } catch (err) {
        console.log("err", err);
      }
    }
    findAllEventSchedules();
  }, [eventId]);

  // 透過 eventId 找到所有隊伍，因為很多所以必須使用 分頁模式 ，處理 find_index
  useEffect(() => {
    async function findAllEventTeams() {
      try {
        // 賽程資訊
        const dbTeams = await postNodeApi(`/api/teams/byEvent/`, {
          event_id: eventId,
          find_index: findIndex,
        });
        const teams = dbTeams.data.data;
        // console.log("teams", teams);
        const nextIndex = dbTeams.data.next_index;
        setFindIndex(nextIndex);

        // 組合回傳 Rows 資料
        const _rows = teams.map((team, tIdx) => {
          return [
            { column: "id", data: tIdx + rows.length + 1, isShow: true },
            {
              column: "scheduleName",
              data: team.schedule_id.name,
              isShow: true,
            },
            { column: "teamName", data: team.name, isShow: true },

            {
              column: "contactEmail",
              data: team.contact_email,
              isShow: true,
            },
            {
              column: "editable",
              data: "editable",
              isShow: false,
              handleClick: () => {
                onModalOpen();
                console.log("team", team);
                setEditTeamData({ ...team });
              },
            },
          ];
        });
        // console.log("schedules", rows);
        setRows((prevRow) => [...prevRow, ..._rows]);
      } catch (err) {
        console.log("err", err);
      }
    }
    if (findIndex != -1) findAllEventTeams();
  }, [findIndex]);

  // 新增隊伍
  async function handleNewSubmit() {
    console.log("newTeamData", newTeamData);
    const submitData = {
      ...newTeamData,
      event_id: eventId,
      schedule_id: newTeamData.schedule_id._id,
    };
    console.log("submitData", submitData);

    try {
      // 賽程資訊
      const newTeam = await postNodeApi(`/api/teams`, {
        ...submitData,
      });
      const _newTeam = newTeam.data.data;
      console.log("team", _newTeam);
      setFindIndex(0);
      setRows([]);
      setIsNewTeamData(false);
      onModalClose(); // 關閉 Modal
    } catch (err) {
      console.log("err", err);
    }
  }

  // 更新隊伍
  async function handleEditSubmit() {
    console.log("editTeamData", editTeamData);
    const submitData = {
      ...editTeamData,
      schedule_id: editTeamData.schedule_id._id,
    };
    console.log("submitData", submitData);

    try {
      // 賽程資訊
      const updateTeam = await patchNodeApi(`/api/teams/${editTeamData._id}`, {
        ...submitData,
      });
      const team = updateTeam.data.data;
      console.log("team", team);
      setFindIndex(0);
      setRows([]);
      onModalClose(); // 關閉 Modal
    } catch (err) {
      console.log("err", err);
    }
  }

  function handleOpenTeamModal() {
    setIsNewTeamData(true);
    setEditTeamData(null);
    onModalOpen();
  }

  // 新增賽程：關閉 Modal，同時清除兩個 input state
  function handleCloseEditTeamModal() {
    onModalClose(); // 關閉 Modal
  }

  return (
    <>
      {findIndex != -1 ? (
        <LoadingSymbol />
      ) : (
        <TeamNormalTable
          columns={columns}
          rows={rows ? rows : []}
          onNewClick={handleOpenTeamModal}
        />
      )}
      <Modal isOpen={isModalOpen} onClose={handleCloseEditTeamModal}>
        <ModalOverlay />
        <ModalContent backgroundColor="#F7F7F7">
          <ModalHeader>{isNewTeamData ? "新增隊伍" : "編輯隊伍"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <div className="flex flex-col w-[100%] text-text_color_300 gap-4">
              <div className="flex flex-col gap-2">
                <p>賽程</p>
                <AutoInputSelect
                  datas={[...scheOption]}
                  placeholder="請選擇賽程"
                  defaultValue={
                    (editTeamData && editTeamData.schedule_id.name) ||
                    (newTeamData && newTeamData.schedule_id.name)
                  }
                  onChange={(type, value) => {
                    console.log("out", value);
                    const editSchedule = {
                      _id: value.team_id,
                      name: value.name,
                    };
                    if (!isNewTeamData) {
                      setEditTeamData({
                        ...editTeamData,
                        schedule_id: { ...editSchedule },
                      });
                    } else {
                      if (newTeamData) {
                        setNewTeamData({
                          ...newTeamData,
                          schedule_id: { ...editSchedule },
                        });
                      } else {
                        setNewTeamData({
                          schedule_id: { ...editSchedule },
                        });
                      }
                    }
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>隊伍名稱</p>
                <AutoInputSelect
                  placeholder="例如：水哥隊伍"
                  isSelect={false}
                  defaultValue={editTeamData && editTeamData.name}
                  onChange={(block, value) => {
                    console.log("outname", value);
                    const editName = value;
                    if (!isNewTeamData) {
                      setEditTeamData({
                        ...editTeamData,
                        name: editName,
                      });
                    } else {
                      if (newTeamData) {
                        setNewTeamData({
                          ...newTeamData,
                          name: editName,
                        });
                      } else {
                        setNewTeamData({
                          name: editName,
                        });
                      }
                    }
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>聯絡Email</p>
                <AutoInputSelect
                  placeholder="例如：example@conven.com"
                  isSelect={false}
                  defaultValue={editTeamData && editTeamData.contact_email}
                  onChange={(block, value) => {
                    console.log("outemail", value);
                    const editName = value;

                    if (!isNewTeamData) {
                      setEditTeamData({
                        ...editTeamData,
                        contact_email: editName,
                      });
                    } else {
                      if (newTeamData) {
                        setNewTeamData({
                          ...newTeamData,
                          contact_email: editName,
                        });
                      } else {
                        setNewTeamData({
                          contact_email: editName,
                        });
                      }
                    }
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>驗證碼</p>
                <AutoInputSelect
                  placeholder="例如：noset"
                  isSelect={false}
                  defaultValue={editTeamData && editTeamData.key_code}
                  onChange={(block, value) => {
                    console.log("out", value);
                    const editName = value;

                    if (!isNewTeamData) {
                      setEditTeamData({
                        ...editTeamData,
                        key_code: editName,
                      });
                    } else {
                      if (newTeamData) {
                        setNewTeamData({
                          ...newTeamData,
                          key_code: editName,
                        });
                      } else {
                        setNewTeamData({
                          key_code: editName,
                        });
                      }
                    }
                  }}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter className="gap-4">
            <Button
              className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
              onClick={handleCloseEditTeamModal}
            >
              <XMarkIcon className="w-6 h-6" />
              <p>取消</p>
            </Button>
            <Button
              backgroundColor={"#23B4C8"}
              className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
              onClick={() => {
                if (!isNewTeamData) {
                  handleEditSubmit();
                } else {
                  handleNewSubmit();
                }
              }}
            >
              <CheckIcon className="w-6 h-6" />
              <p>儲存</p>
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default MyComponent;
