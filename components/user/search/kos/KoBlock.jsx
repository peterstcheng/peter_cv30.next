"use client";
import * as React from "react";
import Box from "@mui/material/Box";
import Switch from "@mui/material/Switch";
import Paper from "@mui/material/Paper";
import Grow from "@mui/material/Grow";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

import KoCard from "./KoCard.jsx";
import TouchAppIcon from "@mui/icons-material/TouchApp";

const icon = (
  <Paper
    sx={{
      display: "flex",
      m: 1,
      // width 跟著子元素
      width: "auto",
      gap: "2rem",
      backgroundColor: "yellow",
    }}
    elevation={2}
  >
    <KoCard />
  </Paper>
);

export default function KoBlock({ roundName = "第一輪" }) {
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
        {[0, 1, 2, 3].map((e, eId) => (
          <Box key={eId} sx={{ display: "flex", flexDirection: "column" }}>
            <Grow
              in={checked}
              //   style={{ transformOrigin: "0 0 0" }}
              {...(checked ? { timeout: 500 * eId } : {})}
            >
              {icon}
            </Grow>
          </Box>
        ))}
      </Box>
    </ThemeProvider>
  );
}
