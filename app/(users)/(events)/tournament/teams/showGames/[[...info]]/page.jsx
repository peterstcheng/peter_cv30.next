"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation.js";
import { useRecoilState, useRecoilValue } from "recoil";

import {
  ArrowLongDownIcon,
  UserCircleIcon,
  UserGroupIcon,
} from "@heroicons/react/24/solid";

import { useToast } from "@chakra-ui/react";
import webSocket from "socket.io-client";

import { defaultSocket } from "@/atoms/socket.js";

import AutoInputSelectTeam from "@/components/mui/AutoInputSelect4AuthorizedTeam.jsx";
import GameCard from "@/components/user/Authorized/games/GameCard.jsx";
import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";
import processedDatas from "@/utils/processedDatas.js";

import { getCookie, setCookie } from "cookies-next";

function page({ params }) {
  const { info } = params;
  const router = useRouter();
  const toast = useToast();

  let event_id = getCookie("userEventId");

  // TODO: 這裡的預設的 eventIdCookie 和 eventNameCookie 可以考慮改成從 API 取得，抓最新的一個 event
  if (!event_id) {
    setCookie("userEventId", "67579f2881c0b8c26cd248d8");
    event_id = getCookie("userEventId");
  }

  const [emailValue, setEmailValue] = useState("");
  const [codeValue, setCodeValue] = useState("");
  const [teamIdArr, setTeamIdArr] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [selectedTeamName, setSelectedTeamName] = useState("");
  const [gamesArr, setGamesArr] = useState([]);
  const [codeGamesArr, setCodeGamesArr] = useState([]);
  const [codeTeamsArr, setCodeTeamsArr] = useState([]);
  const [codesArr, setCodesArr] = useState([]);

  // web socket 區域
  const [ws, setWs] = useState(null);
  const [wsRes, setWsRes] = useState("I am water.");
  // socket url
  const socketUrl = useRecoilValue(defaultSocket);

  // socket start
  const connectWebSocket = () => {
    // 連線 websocket
    setWs(webSocket(`${socketUrl}`));
  };

  useEffect(() => {
    connectWebSocket();
  }, []);

  useEffect(() => {
    if (ws) {
      //連線成功在 console 中打印訊息
      console.log("success connect!");
      //設定監聽
      initWebSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws, wsRes]);

  const initWebSocket = () => {
    //對 getMessage 設定監聽，如果 server 有透過 getMessage 傳送訊息，將會在此被捕捉
    ws.on("dataUpdated", (message) => {
      console.log("message", message);
      setWsRes(message);
    });
    setWsRes("I am water.");
  };

  // socket end

  // 取得 email 及 code
  useEffect(() => {
    // console.log("info", info);
    const decodedString = decodeURIComponent(info[0]);
    // console.log("decodedString", decodedString, info[1]);
    if (info) {
      setEmailValue(decodedString);
      setCodeValue(info[1]);
    }
  }, [info]);

  // 透過 url params 資料查詢隊伍資訊
  useEffect(() => {
    async function findTeamsInfo() {
      try {
        const dbTeam = await postNodeApi(`/api/teams/byEmail`, {
          event_id: event_id,
          email: emailValue,
          key_code: codeValue,
        });

        const teams = dbTeam.data.data;

        if (!teams) {
          toast({
            title: "查詢出戰資料",
            description: "尚無需出戰比賽或是信箱及密碼有誤，請重新確認。",
            position: "bottom",
            status: "warning",
            duration: 3000,
            isClosable: true,
          });
        } else {
          // 將賽程名稱帶入隊伍名稱
          const convertTeams = teams.map((team) => {
            return {
              ...team,
              name: `${team.name} - ${team.schedule_id.name}`,
            };
          });

          const _teamValue = convertTeams[0];
          const idArray = processedDatas(convertTeams, "team");
          console.log("idArray", idArray);
          setTeamIdArr([...idArray]);
          setSelectedTeamId(idArray[0]._id);
          setSelectedTeamName(idArray[0].name);
        }
      } catch (err) {
        if (err.request) {
          // 請求已發出，但沒有收到回應 (網路錯誤)
          toast({
            title: "連線異常",
            description: "無法連線至伺服器，請稍後再試。",
            status: "error",
            duration: 5000,
            isClosable: true,
          });
        }

        console.log("err", err);
      }
    }

    if (emailValue) findTeamsInfo();
  }, [emailValue, codeValue]);

  // 查詢此隊伍有的比賽
  useEffect(() => {
    async function findAuthorizedGamesByTeamId() {
      try {
        const dbGames = await getNodeApi(
          `/api/games/findAuthorizedGamesByTeam/${selectedTeamId}`
        );
        const games = dbGames.data.data;
        console.log("games", games);
        setGamesArr([...games]);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (selectedTeamId) findAuthorizedGamesByTeamId();
  }, [selectedTeamId, wsRes]);

  function handleRouterPush(gameId, teamSide) {
    router.push(`/tournament/teams/showGames/game/${gameId}/${teamSide}`);
  }

  // 切換隊伍
  function handleTeamChange(e, newValue) {
    setSelectedTeamId(newValue._id);
    setSelectedTeamName(newValue.label);
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex w-full h-max min-h-full p-6">
        <div className="container mx-auto">
          {/* 基本資訊欄位區塊 */}
          <div className="w-full mb-4">
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 text-lg font-semibold gap-2">
              <div className="flex w-full items-center gap-2">
                <UserCircleIcon className="w-6 h-6" />
                <p className="w-max">信箱：</p>
                <p className="max-w-[70%] break-all">{emailValue}</p>
              </div>
              <div className="flex w-full items-center gap-2">
                <UserGroupIcon className="w-6 h-6" />
                <p className="w-max">隊伍：</p>
                <div className="w-[70%] break-all">
                  <AutoInputSelectTeam
                    optiondatas={[...teamIdArr]}
                    defaultValue={selectedTeamName}
                    handleChange={handleTeamChange}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 需編輯的比賽卡片區塊 */}
          <div className="flex flex-col w-full items-start">
            {/* <h2 className="text-primary_content_bg_400 text-lg font-[400] mb-2">
            尚未決定出戰陣容
          </h2> */}
            {/* 在這裡添加您的比賽卡片內容 */}
            {/* 比賽info */}
            {gamesArr.map((game, gIdx) => (
              <GameCard
                key={gIdx}
                game={game}
                selectedTeamName={selectedTeamName}
                handleRouterPush={handleRouterPush}
              />
            ))}
            {/* 沒有比賽時 */}
            <div className="flex w-full text-text_color_100 justify-center items-center">
              <ArrowLongDownIcon className="w-5 h-5" />
              <p className="">找不到比賽時請嘗試下拉更新</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default page;
