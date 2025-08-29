"use client";
import React, { useState, useEffect, Suspense } from "react";
import { getCookie } from "cookies-next";
import { useRouter, usePathname } from "next/navigation.js";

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
} from "@chakra-ui/react";
import { XMarkIcon, CheckIcon } from "@heroicons/react/24/outline";

import { getNodeApi, postNodeApi } from "@/lib/adminApi";
import NormalTable from "@/components/dashboard/NormalTable.jsx";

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
    { title: "分組", type: "String" },
    { title: "賽程", type: "String" },
    { title: "競賽類型", type: "String" },
    { title: "選手人數", type: "Number" },
  ];
  // 資料 rows
  const [rows, setRows] = useState(null);

  // 新增賽程： 分組
  const [newScheduleGroup, setNewScheduleGroup] = useState("");
  // 新增賽程： 名稱
  const [newScheduleName, setNewScheduleName] = useState("");

  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // 透過 eventId 找到所有賽程資料
  useEffect(() => {
    async function findAllEventSchedules() {
      try {
        // 賽程資訊
        const dbSchedules = await getNodeApi(
          `/api/schedules/findAll/${eventId}`
        );
        const schedules = dbSchedules.data.data;
        console.log("schedules", schedules);

        // 選手資訊
        async function findAllSchedulePlayers(id) {
          try {
            // 選手人數資訊
            const dbPlayersBySchedule = await getNodeApi(
              `/api/players/bySchedule/${id}`
            );
            const players = dbPlayersBySchedule.data.data;
            // console.log("p", players);
            return players;
          } catch (err) {
            console.log("err", err);
            return 0;
          }
        }
        // 建立尋找選手的 promise 陣列
        const promiseFindPlayersNumber = schedules.map((schedule, sIdx) =>
          findAllSchedulePlayers(schedule._id)
        );
        // 尋找選手
        const playersLength = await Promise.all(promiseFindPlayersNumber);
        // console.log("promise", playersLength);
        // 組合回傳 Rows 資料
        const _rows = schedules.map((schedule, sIdx) => {
          return [
            { column: "id", data: sIdx + 1, isShow: true },
            { column: "group", data: schedule.group, isShow: true },
            { column: "name", data: schedule.name, isShow: true },
            {
              column: "gameRule",
              data: schedule.game_rule == 2 ? "團體賽" : "個人賽",
              isShow: true,
            },
            { column: "players", data: playersLength[sIdx], isShow: true },
            {
              column: "complete",
              data: schedule.is_gamesGroup_complete ? "finish" : "unFinish",
              isShow: false,
              handleClick: () => {
                router.push(`/dashboard/schedules/${schedule._id.toString()}`);
              },
            },
          ];
        });
        // console.log("schedules", rows);
        setRows([..._rows]);
      } catch (err) {
        console.log("err", err);
      }
    }
    console.log("event_id", eventId);
    if (eventId) findAllEventSchedules();
  }, [isNeedUpdate]);

  // 新增賽程：處理文字 onChange
  function handleInputChange(type, text) {
    if (type === "group") {
      setNewScheduleGroup(text);
    } else if (type === "name") {
      setNewScheduleName(text);
    }
  }
  // 新增賽程：關閉 Modal，同時清除兩個 input state
  function handleCloseNewScheduleModal() {
    setNewScheduleGroup(""); // 清除分組 input state
    setNewScheduleName(""); // 清除賽程名稱 input state
    onModalClose(); // 關閉 Modal
  }

  // 新增賽程：創建新賽程
  async function handleCreateNewSchedule() {
    // 取得 event_id

    const createDatas = {
      event_id: eventId,
      group: newScheduleGroup,
      name: newScheduleName,
    };

    try {
      const schedule = await postNodeApi("/api/schedules", createDatas);
      // console.log("schedule", schedule);
      setIsNeedUpdate(!isNeedUpdate);
      handleCloseNewScheduleModal();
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
      <NormalTable
        columns={columns}
        rows={rows ? rows : []}
        onNewClick={onModalOpen}
      />
      <Modal isOpen={isModalOpen} onClose={handleCloseNewScheduleModal}>
        <ModalOverlay />
        <ModalContent backgroundColor="#F7F7F7">
          <ModalHeader>新建賽程</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <div className="flex flex-col w-[100%] text-text_color_300 gap-4">
              <div className="flex flex-col gap-2">
                <p>分組</p>
                <Input
                  backgroundColor="#FFFFFF"
                  type="text"
                  value={newScheduleGroup}
                  onChange={(e) => handleInputChange("group", e.target.value)}
                  placeholder="請輸入分組名稱，例如：男子組"
                />
              </div>
              <div className="flex flex-col gap-2">
                <p>賽程名稱</p>
                <Input
                  backgroundColor="#FFFFFF"
                  type="text"
                  value={newScheduleName}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="請輸入賽程名稱，例如：18歲男子組單打"
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter className="gap-4">
            <Button
              className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
              onClick={handleCloseNewScheduleModal}
            >
              <XMarkIcon className="w-6 h-6" />
              <p>取消</p>
            </Button>
            <Button
              backgroundColor={"#23B4C8"}
              className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
              onClick={handleCreateNewSchedule}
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
