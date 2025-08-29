"use client";
import React, { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Switch from "@mui/material/Switch";
import Paper from "@mui/material/Paper";
import Grow from "@mui/material/Grow";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

import PlaceCard from "./PlaceCard.jsx";
import TouchAppIcon from "@mui/icons-material/TouchApp";

const icon = (games) => (
  <Paper
    sx={{
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      // text 20px
      fontSize: 20,
      // font bold
      fontWeight: "bold",
      m: 1,
      // width 跟著子元素
      width: "auto",
    }}
    elevation={2}
  >
    <PlaceCard games={[...games]} />
  </Paper>
);

export default function PlaceBlock({
  placeName = "第一輪",
  place_id = "",
  games = [],
}) {
  const muiTheme = createTheme();

  const [checked, setChecked] = useState(true);

  const handleChange = () => {
    setChecked((prev) => !prev);
  };

  return (
    <ThemeProvider theme={muiTheme}>
      <Box sx={{ height: checked ? "auto" : 20, maxHeight: "100%" }}>
        <div
          className="flex cursor-pointer font-bold hover:text-primary_500 items-center gap-2"
          onClick={handleChange}
        >
          <TouchAppIcon className="w-5 h-5" />
          {placeName}
        </div>
        <Divider sx={{ mt: 1 }} />
        {games.map((g, gId) => (
          <Box key={gId} sx={{ display: "flex", flexDirection: "column" }}>
            <Grow in={checked} {...(checked ? { timeout: 500 * gId } : {})}>
              {icon([{ ...g }])}
            </Grow>
          </Box>
        ))}
      </Box>
    </ThemeProvider>
  );
}
