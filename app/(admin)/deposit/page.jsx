"use client";
import React, { useState, useRef, useEffect } from "react";

// cookies
import { getCookie, deleteCookie } from "cookies-next";

import { Button, useToast } from "@chakra-ui/react";

// custom components
import AddCardIcon from "@mui/icons-material/AddCard";
import NormalTable from "@/components/dashboard/NormalTable";
import DepositModal from "@/components/mui/DepositModal";

import { getNodeApi as getAuthApi } from "@/lib/accountApi";

export default function Home() {
  const toast = useToast();

  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(0);
  const [isNeedUpadte, setIsNeedUpdate] = useState(false);

  // 賽程管理的 cloumns
  const columns = [
    { title: "編號", type: "String" },
    { title: "點數", type: "Number" },
    { title: "交易種類", type: "String" },
    { title: "交易日期", type: "String" },
    { title: "註記", type: "Boolean" },
  ];

  const handleModalOpen = () => {
    setOpen(true);
  };

  const handleModalClose = () => {
    setOpen(false);
    setIsNeedUpdate(!isNeedUpadte);
  };

  // 刪除 cookie
  useEffect(() => {
    const handleDeleteCookie = () => {
      deleteCookie("cv-register-token");
    };
    handleDeleteCookie();
  }, []);

  useEffect(() => {
    setIsNeedUpdate(!isNeedUpadte);
  }, []);

  // 第一次抓取、新增後 抓取資料庫 credits
  useEffect(() => {
    async function httpFindAllUserCredits() {
      try {
        let datas = [];
        let nextIndex = 0;

        const accessToken = getCookie("accessToken");

        while (nextIndex != -1) {
          const dbCredits = await getAuthApi(
            "/api/user/credits?find_index=" + nextIndex,
            { token: accessToken }
          );
          datas = [...datas, ...dbCredits.data.result];
          nextIndex = dbCredits.data.next_index;
        }

        datas.sort((a, b) => {
          const teamA = a.createdAt;
          const teamB = b.createdAt;
          if (teamA < teamB) {
            return 1;
          }
          if (teamA > teamB) {
            return -1;
          }
          return 0;
        });

        const formattedCredits = datas.map((item, sIdx) => [
          { column: "id", data: sIdx + 1, isShow: true },
          { column: "points", data: item.amount, isShow: true },
          { column: "name", data: item.name, isShow: true },
          {
            column: "date",
            data: new Date(item.createdAt).toLocaleString("zh-TW", {
              timeZone: "Asia/Taipei",
              hour12: false,
            }),
            isShow: true,
          },
          {
            column: "memo",
            data: item.memo,
            isShow: true,
          },
          {
            column: "complete",
            data: true,
            isShow: false,
          },
        ]);

        setRows([...formattedCredits]);
        console.log("playerDatas", formattedCredits);
      } catch (err) {
        // console.log(err);
        toast({
          title: "獲取點數紀錄失敗",
          description: "請稍後重新嘗試",
          position: "top-right",
          status: "warning",
          duration: 3000,
          isClosable: true,
        });
      }
    }
    httpFindAllUserCredits();
  }, [isNeedUpadte]);

  return (
    <>
      <div className="h-full flex flex-col">
        <div className="p-2">
          <Button
            className="text-white bg-primary_500 p-2 m-2"
            onClick={handleModalOpen}
          >
            <AddCardIcon className="m-2" /> 儲值
          </Button>
        </div>
        <NormalTable
          className="flex-1"
          columns={columns}
          rows={rows ? rows : []}
          isLastButtonShow={false}
        />
      </div>
      <DepositModal isModalOpen={open} onClose={handleModalClose} />
    </>
  );
}
