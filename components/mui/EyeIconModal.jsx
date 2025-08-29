"use client";
import React, { useState, useEffect } from "react";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Fade from "@mui/material/Fade";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 800,
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  p: 4,
};

export default function EyeIconModal({ points = null, open, handleClose }) {
  const muiTheme = createTheme();

  const [pointsData, setPointsData] = useState([]);

  useEffect(() => {
    // console.log("init", open);
    if (points) setPointsData([...points]);
  }, [open, points]);

  useEffect(() => {
    // if (pointsData) console.log("pointsD", pointsData);
  }, [pointsData]);

  return (
    <ThemeProvider theme={muiTheme}>
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open}
        onClose={() => handleClose()}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
      >
        <Fade in={open}>
          <Box sx={style}>
            <Typography
              id="transition-modal-title"
              variant="h6"
              component="h2"
              onClick={() => {
                console.log("lll", pointsData);
              }}
            >
              團體賽賽點對陣選手：我想做的跟場地查詢那個UI差不多
            </Typography>
            {pointsData.map((point, pIdx) => (
              <div key={pIdx} className="flex flex-col">
                <div>第{pIdx + 1}點</div>
                <div className="flex gap-8">
                  <div className="flex flex-col">
                    <p>隊伍Ａ：{point.teamAName}</p>
                    <p>
                      選手：
                      {point.teamAPlayer.length > 0
                        ? point.teamAPlayer
                        : "尚未填寫出賽名單"}
                    </p>
                  </div>
                  <div className="flex flex-col">
                    <p>隊伍B：{point.teamBName}</p>
                    <p>
                      選手：
                      {point.teamBPlayer.length > 0
                        ? point.teamBPlayer
                        : "尚未填寫出賽名單"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Box>
        </Fade>
      </Modal>
    </ThemeProvider>
  );
}
