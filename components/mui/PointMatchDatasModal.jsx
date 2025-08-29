"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import PointMatchCard from "../dashboard/overview/game/PointMatchCard.jsx";

import { getNodeApi } from "@/lib/frontApi";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";
import { DataArray } from "@mui/icons-material";

// socket 相關
import { useRecoilState, useRecoilValue } from "recoil";
import webSocket from "socket.io-client";
import { defaultSocket } from "@/atoms/socket.js";

import CloseIcon from "@mui/icons-material/Close";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  maxHeight: "calc(100%  - 20px)",
  overflow: "auto",
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  p: 4,
};

export default function PointMatchDatasModal({
  isModalOpen = false,
  onClose = () => {},
  game = null,
}) {
  const muiTheme = createTheme();

  const [open, setOpen] = useState(false);
  const [gameId, setGameId] = useState("");

  const [pointData, setPointData] = useState(null);
  const [timeIds, setTimeIds] = useState(null);

  const pointsRef = useRef(pointData);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    onClose();
    setOpen(false);
  };

  useEffect(() => {
    setOpen(isModalOpen);
  }, [isModalOpen]);

  useEffect(() => {
    if (game) {
      //   console.log("game", game);
      setGameId(game.game_id);
    }
  }, [game]);

  // // web socket 區域

  // const [ws, setWs] = useState(null);
  // // socket url
  // const socketUrl = useRecoilValue(defaultSocket);

  // // socket start
  // const connectWebSocket = useCallback(() => {
  //   if (!ws) {
  //     setWs(new webSocket(`${socketUrl}`));
  //   }
  // }, [ws]);

  // 更新 points 時同步 pointsRef
  useEffect(() => {
    pointsRef.current = pointData;
  }, [pointData]);

  // useEffect(() => {
  //   if (isModalOpen) {
  //     connectWebSocket(); // 只有modalOpen的時候才打開
  //   } else if (ws) {
  //     ws.close(); // modal關閉就斷開socket
  //     setWs(null); // Clear the WebSocket state
  //   }
  //   return () => {
  //     if (ws) {
  //       ws.close(); // Ensure WebSocket is closed when the component unmounts
  //     }
  //   };
  // }, [isModalOpen, connectWebSocket, ws]);

  // useEffect(() => {
  //   if (ws) {
  //     //連線成功在 console 中打印訊息
  //     console.log("success connect!");
  //     //設定監聽
  //     initWebSocket();
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [ws]);

  // // WebSocket 初始化與事件監聽
  // const initWebSocket = () => {
  //   if (ws && isModalOpen) {
  //     const updateFromWs = (pointsToUpdate, _wsMatchData) => {
  //       if (pointsToUpdate) {
  //         pointsToUpdate.map((point) => {
  //           if (point._id === _wsMatchData._id) {
  //             console.log(point);
  //             console.log(_wsMatchData);
  //             point.currentMatchIndex = _wsMatchData.currentMatchIndex;
  //             point.match_datas = _wsMatchData.match_datas;
  //             point.game_status = _wsMatchData.game_status;
  //             point.place_id = _wsMatchData.place;
  //             point.time_id = _wsMatchData.time;
  //             point.team_A = _wsMatchData.team_A;
  //             point.team_A_players = _wsMatchData.team_A_players;
  //             point.team_B = _wsMatchData.team_B;
  //             point.team_B_players = _wsMatchData.team_B_players;
  //             setPointData(pointsToUpdate);
  //           }
  //         });
  //         console.log("比賽排程更新，請重新整理！");
  //         // 更新 matchData 或其他邏輯
  //         // setMatchData(_wsMatchData);
  //       }
  //     };
  //     // 確保只註冊一次監聽器
  //     ws.on("pointScoreUpdated", (data) => {
  //       const _wsMatchData = data.datas._doc || data.datas;
  //       console.log("接收到的比賽資料", _wsMatchData);

  //       const pointsToUpdate = JSON.parse(JSON.stringify(pointsRef.current));
  //       updateFromWs(pointsToUpdate, _wsMatchData);
  //     });

  //     ws.on("pointMatchUpdated", (data) => {
  //       const _wsMatchData = data.datas._doc || data.datas;
  //       console.log("接收到的比賽資料", _wsMatchData);

  //       const pointsToUpdate = JSON.parse(JSON.stringify(pointsRef.current));
  //       updateFromWs(pointsToUpdate, _wsMatchData);
  //     });

  //     return () => {
  //       ws.off("pointScoreUpdated");
  //     };
  //   }
  // };

  // // 在 WebSocket 連接成功後再初始化事件
  // useEffect(() => {
  //   if (ws && timeIds) {
  //     timeIds.forEach((timeId) => {
  //       console.log("join:", timeId);
  //       ws.emit("joinRoom", timeId);
  //     });
  //     initWebSocket();
  //   }
  // }, [ws, timeIds]);

  // fetch point data
  useEffect(() => {
    if (gameId) {
      //   console.log("gameId", gameId);
      async function httpFindPoint() {
        try {
          const point = await getNodeApi(`/api/points/byGame/${gameId}`);

          // 确保客户端按 point_number 和 match_number 排序
          const sortedData = point.data.data.sort((a, b) => {
            return a.point_number - b.point_number;
          });

          let timeIdArray = new Set();
          setPointData([...sortedData]);
          sortedData.map((data) => {
            if (data.time_id) {
              timeIdArray.add(data.time_id._id);
            }
          });
          setTimeIds(timeIdArray);
        } catch (err) {
          console.log(err);
        }
      }

      httpFindPoint();

      // // 3秒刷新一次
      const interval = setInterval(() => {
        // console.log("fetch point data");
        httpFindPoint();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [gameId]);

  return (
    <ThemeProvider theme={muiTheme}>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <div className="flex justify-end">
            <CloseIcon className="cursor-pointer" onClick={handleClose} />
          </div>
          {pointData
            ? pointData.map((data, idx) => (
                <div name={"card"} key={idx} className="flex flex-col gap-4">
                  <Typography
                    id="modal-modal-title"
                    variant="h6"
                    component="h2"
                  >
                    第 {idx + 1} 賽點
                  </Typography>
                  {data.match_datas.map((match, mIdx) => (
                    <PointMatchCard key={mIdx} game={{ ...data }} mIdx={mIdx} />
                  ))}
                </div>
              ))
            : null}
        </Box>
      </Modal>
    </ThemeProvider>
  );
}
