"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation.js";

import { ArrowUturnLeftIcon, CheckIcon } from "@heroicons/react/24/outline";

import {
  useToast,
  useDisclosure,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  AlertDialogCloseButton,
  Button,
} from "@chakra-ui/react";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

import GameCard from "@/components/user/Authorized/games/GameCard.jsx";
import AutoInputSelect4AuthorizedPlayer from "@/components/mui/AutoInputSelect4AuthorizedPlayer.jsx";
import processedData from "@/utils/processedDatas.js";

import players from "@/components/icons/players.jsx";

function page({ params }) {
  const { gameId } = params;
  const toast = useToast();
  const router = useRouter();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const [searchGameId, setSearchGameId] = useState("");
  const [searchTeamSide, setSearchTeamSide] = useState("");
  const [isTeamA, setIsTeamA] = useState(null);

  // game info
  const [gameInfo, setGameInfo] = useState({});
  const [pointsArr, setPointsArr] = useState([]);
  const [pointRule, setPointRule] = useState([]);

  // 選手資料
  const [playersArr, setPlayersArr] = useState([]);

  const [willUpdatePlayersData, setWillUpdatePlayersData] = useState({});
  // const [selectPlayers, setSelectPlayers] = useState([]);
  // const [defaultPlayerArr, setDefaultPlayerArr] = useState([]);

  // 設定 gameId teamId state
  useEffect(() => {
    if (!gameId) {
      toast({
        title: "查詢出戰資料",
        description: "尚無需出戰比賽，請向賽務組重新確認。",
        position: "bottom",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    } else {
      // console.log("gameId", gameId);
      setSearchGameId(gameId[0]);
      setSearchTeamSide(gameId[1]);
    }
  }, [gameId]);

  // 查詢 此gameId 之 points
  useEffect(() => {
    async function findGamePointAndPlayerInfo() {
      try {
        const dbPoints = await postNodeApi(
          `/api/points/findGamePointAndPlayerInfo`,
          {
            game_id: searchGameId,
            team_side: searchTeamSide,
          }
        );
        const points = dbPoints.data.data;
        console.log("points", points);
        setPointsArr([...points.ids]);
        setGameInfo(points.gameInfo);

        const _players = points.playerInfo;
        const _playersArr = processedData(_players, "player");
        setPlayersArr([..._playersArr]);

        // 處理填寫選手介面需要的資料
      } catch (err) {
        console.log("err", err);
      }
    }

    if (searchGameId) findGamePointAndPlayerInfo();
  }, [searchGameId]);

  // 更新將要更新的選手資料
  function handleChangePlayer(e, newValue, pointIndex, playerIndex) {
    const _willUpdatePlayersData = { ...willUpdatePlayersData };

    const updatePointId = pointsArr[pointIndex].pointId;

    if (!_willUpdatePlayersData[updatePointId]) {
      _willUpdatePlayersData[updatePointId] = {};
      _willUpdatePlayersData[updatePointId].point_id = updatePointId;
      _willUpdatePlayersData[updatePointId][`team_${searchTeamSide}_players`] =
        [];
      _willUpdatePlayersData[updatePointId][`team_${searchTeamSide}_players`][
        playerIndex
      ] = {
        id: newValue._id,
        name: newValue.label,
      };
    } else {
      console.log("newValue", newValue);

      if (!newValue.label) {
        // 移除陣列 index
        _willUpdatePlayersData[updatePointId][`team_${searchTeamSide}_players`][
          playerIndex
        ] = null;
      } else {
        _willUpdatePlayersData[updatePointId][`team_${searchTeamSide}_players`][
          playerIndex
        ] = {
          id: newValue._id,
          name: newValue.label,
        };
      }
    }

    console.log("willUpdatePlayersData", _willUpdatePlayersData);

    setWillUpdatePlayersData({ ..._willUpdatePlayersData });
  }

  // 送出
  async function handleSubmit() {
    try {
      // const dbUpdate = await patchNodeApi(
      //   `/api/points/updatePlayers`,
      //   willUpdatePlayersData
      // );

      const convertObjectToArray = (obj) => {
        return Object.keys(obj).map((key) => ({
          point_id: obj[key].point_id,
          [`team_${searchTeamSide}_players`]: !obj[key][
            `team_${searchTeamSide}_players`
          ][0]
            ? []
            : obj[key][`team_${searchTeamSide}_players`],
        }));
      };
      const dataArray = convertObjectToArray(willUpdatePlayersData);
      console.log("dataArray", dataArray);

      if (dataArray.length === 0) throw new Error("請選擇選手");

      // use promise.all 和 call api patchNodeApi /updatePointPlayerForAuthorized
      // 這樣可以確保所有的 api 都成功才會更新成功
      const promises = dataArray.map((data) => {
        return patchNodeApi(`/api/points/updatePointPlayerForAuthorized`, data);
      });
      // promise.all 會等待所有的 api 都成功才會進入 then
      Promise.all(promises)
        .then((res) => {
          console.log("res", res);

          toast({
            title: "更新選手",
            description: "選手更新成功",
            position: "bottom",
            status: "success",
            duration: 3000,
            isClosable: true,
          });
        })
        .then(async () => {
          // call post api /updateGameNodeAuthStatus
          await postNodeApi(`/api/games/updateGameAuthStatus`, {
            gameId: searchGameId,
            [`team_${searchTeamSide}_isAuthorized`]: false,
            [`team_${searchTeamSide}_authorizedStatus`]: "排點完成",
          });
        })
        .then(() => {
          router.back();
        })
        .catch((err) => {
          console.log("err", err);
          toast({
            title: "更新選手",
            description: "選手更新失敗",
            position: "bottom",
            status: "error",
            duration: 3000,
            isClosable: true,
          });
        });
    } catch (err) {
      console.log("err", err);
    }
  }

  return (
    <div className="flex flex-col w-full h-full overflow-auto">
      <GameCard game={gameInfo} />
      {pointsArr.map((point, idx) => {
        // 判斷選手人數

        const ruleCountMap = {
          S: 1, // 單打
          D: 2, // 雙打
          T: 3, // 3P
        };

        const playerCount = ruleCountMap[point.point_rule[idx]] || 1; // 預設為 1

        // console.log("point", point);
        return (
          <div
            key={point.pointId}
            className="flex flex-col w-full h-max bg-red-100 border border-gray-300 rounded-[5px] p-4 mb-4 items-start gap-2"
          >
            <p className="text-lg font-semibold mb-1">第{idx + 1}賽點</p>
            <div className="flex w-full gap-2">
              {Array.from({ length: playerCount }).map((_, playerIndex) => (
                <AutoInputSelect4AuthorizedPlayer
                  key={playerIndex}
                  optiondatas={[...playersArr]}
                  pointIndex={idx}
                  playerIndex={playerIndex}
                  handleChange={handleChangePlayer}
                />
              ))}
            </div>
          </div>
        );
      })}
      <div className="flex w-full px-6 py-4 gap-4">
        <button
          className="flex w-1/2 bg-white border-[1px] border-primary_200 text-primary_500 rounded-[5px] p-2 gap-2 justify-center items-center"
          onClick={() => router.back()}
        >
          <ArrowUturnLeftIcon className="w-6 h-6" />
          <p>返回</p>
        </button>
        <button
          className="flex w-1/2 bg-primary_500 text-white rounded-[5px] p-2 gap-2 justify-center items-center"
          onClick={handleSubmit}
        >
          <CheckIcon className="w-6 h-6" />
          <p>送出</p>
        </button>
      </div>
    </div>
  );
}

export default page;
