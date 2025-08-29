"use client";
import * as React from "react";
import Box from "@mui/material/Box";
import Switch from "@mui/material/Switch";
import Paper from "@mui/material/Paper";
import Grow from "@mui/material/Grow";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";

import RankTable from "./RankTable.jsx";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

import TouchAppIcon from "@mui/icons-material/TouchApp";

const icon = (gamesGroup_id) => (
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
    <RankTable gamesGroup_id={gamesGroup_id} />
  </Paper>
);

export default function RankBlock({
  roundName = "排名表",
  gamesGroup_id = "",
}) {
  const muiTheme = createTheme();

  const [checked, setChecked] = React.useState(true);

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
          {roundName}
        </div>
        <Divider sx={{ mt: 1 }} />
        <Grow in={checked} {...(checked ? { timeout: 500 } : {})}>
          {icon(gamesGroup_id)}
        </Grow>
      </Box>
    </ThemeProvider>
  );
}
