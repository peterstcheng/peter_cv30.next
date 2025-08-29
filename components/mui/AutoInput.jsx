"use client";
import React from "react";
import { useState, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

export default function AutoInput({
  handleChange = (e) => console.log("changed", e),
}) {
  const muiTheme = createTheme();

  const inputRef = useRef(null);

  return (
    <ThemeProvider theme={muiTheme}>
      <Box
        component="form"
        sx={{ "& > :not(style)": { m: 1, width: "100%" } }}
        noValidate
        autoComplete="off"
      >
        <TextField
          id="outlined-basic"
          variant="outlined"
          onChange={handleChange}
          placeholder="請輸入至少兩個字元"
        />
      </Box>
    </ThemeProvider>
  );
}
