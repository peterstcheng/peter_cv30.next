"use client";
import React, { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";
import PointCard from "../dashboard/overview/game/PointCard.jsx";

import { getNodeApi } from "@/lib/frontApi";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";
import { DataArray } from "@mui/icons-material";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  p: 4,
};

export default function GameDatasModal({
  isModalOpen = false,
  onClose = () => {},
  game = null,
}) {
  const muiTheme = createTheme();

  const [open, setOpen] = React.useState(false);
  const [gameId, setGameId] = React.useState("");

  const [pointData, setPointData] = React.useState(null);
  const [matchData, setMatchData] = React.useState(null);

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

  // fetch point data
  useEffect(() => {
    if (gameId) {
      //   console.log("gameId", gameId);
      async function httpFindPoint() {
        try {
          // const point = await getNodeApi(`/api/points/byGame/${gameId}`);
          // console.log("point", point.data.data);

          const match = await getNodeApi(
            `/api/matches/GameMatchAndGroupByPoint/${gameId}`
          );
          console.log("match", match.data.data);

          // 确保客户端按 point_number 和 match_number 排序
          const sortedData = match.data.data.sort((a, b) => {
            if (
              a["matchs"][0].point_info.point_number ===
              b["matchs"][0].point_info.point_number
            ) {
              return a["matchs"][0].match_number - b["matchs"][0].match_number;
            }
            return (
              a["matchs"][0].point_info.point_number -
              b["matchs"][0].point_info.point_number
            );
          });

          setMatchData([...sortedData]);
        } catch (err) {
          console.log(err);
        }
      }

      httpFindPoint();

      // 3秒刷新一次
      const interval = setInterval(() => {
        console.log("fetch point data");
        httpFindPoint();
      }, 30000);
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
          {matchData
            ? matchData.map((data, idx) => (
                <div name={"card"} key={idx} className="flex flex-col gap-4">
                  <Typography
                    id="modal-modal-title"
                    variant="h6"
                    component="h2"
                  >
                    第 {idx + 1} 賽點
                  </Typography>
                  {data.matchs.map((match, mIdx) => (
                    <PointCard key={mIdx} game={[{ ...match }]} gIdx={mIdx} />
                  ))}
                </div>
              ))
            : null}
          {/* {pointData
            ? pointData.map((data, idx) => (
                <div name={"card"} key={idx} className="flex flex-col gap-4">
                  <Typography
                    id="modal-modal-title"
                    variant="h6"
                    component="h2"
                  >
                    第 {idx + 1} 賽點
                  </Typography>
                  <PointCard game={[{ ...data }]} gIdx={0} />
                </div>
              ))
            : null} */}
        </Box>
      </Modal>
    </ThemeProvider>
  );
}
