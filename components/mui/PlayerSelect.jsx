"use client";
import * as React from "react";
import { useState, useEffect, useRef } from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

export default function PlayerSelect({
  datas = [],
  onChange,
  type,
  index,
  // 初始值
  defaultValue = "",
}) {
  const muiTheme = createTheme();

  const inputRef = useRef(null);

  const [options, setOptions] = useState([]);
  const [isOptionsChange, setIsOptionsChange] = useState(false);
  // 處理 input defaultValue
  const [inputDefaultValue, setInputDefaultValue] = useState(null);

  useEffect(() => {
    if (datas.length) {
      const _datas = datas.map((data, idx) => {
        // 檢查 data.players 是否存在且不為空
        const playerNames =
          data.players &&
          data.players.length > 0 &&
          data.schedule_id.game_rule != 2 // 有players, 且不是團體賽，則顯示選手名
            ? `[${data.players.map((player) => player.name).join(", ")}]` // 連接 player.name 成字串
            : ""; // 若 players 是空陣列或不存在，返回預設字串

        return {
          _id: data._id,
          label: `${data.name} ${playerNames}`, // 將 playerNames 加到 label 中
        };
      });

      if (!isOptionsChange) setOptions([..._datas]);
    }
  }, [datas, isOptionsChange]);

  useEffect(() => {
    const isPreviousIndexFormat =
      defaultValue?.includes("-") && defaultValue.length > 1;
    if (defaultValue === "Bye" || isPreviousIndexFormat) {
      setIsOptionsChange(true);
    }

    setInputDefaultValue(defaultValue);
  }, []); // Run only on mount. Parent component should use a key to remount on major state changes.

  useEffect(() => {
    // 当组件渲染后，自动聚焦到文本框
    if (isOptionsChange) inputRef.current.focus();
  }, [isOptionsChange]);

  useEffect(() => {
    // console.log("def", defaultValue);
    // setInputDefaultValue(defaultValue);
  }, [defaultValue]);

  return (
    <ThemeProvider theme={muiTheme}>
      {isOptionsChange ? (
        <TextField
          label={`請輸入 <比賽輪次-名次>，Ex:A-1、B-1、C-2...`}
          onBlur={(e) => {
            if (e.target.value == "") {
              setIsOptionsChange(false);
              const value = {
                index: index,
                team_id: "",
                previous_index: "",
              };
              onChange(value, type);
            }
          }}
          inputRef={inputRef}
          value={inputDefaultValue}
          onChange={(e) => {
            //if (e.target.value == "") {
            //   setIsOptionsChange(false);
            // }
            // console.log("input", input);
            setInputDefaultValue(e.target.value);
            const value = {
              index: index,
              team_id: "",
              previous_index: e.target.value,
            };

            const isValidPreviousIndex =
              value.previous_index?.indexOf("-") != -1;

            if (isValidPreviousIndex || value.previous_index == "Bye") {
              console.log("value", value);
              onChange(value, type);
              console.log("value", value);
              // setInputDefaultValue(e.target.value);
            }
          }}
        />
      ) : (
        <Autocomplete
          disablePortal
          id="combo-box-demo"
          options={options}
          value={inputDefaultValue}
          sx={{ width: "100%" }}
          renderOption={(props, option, { inputValue }) => (
            <li {...props} key={option._id}>
              {option.label}
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label={`請選擇隊伍 或 輸入 " / " 以查看特殊晉級功能`}
              onChange={(e) => {
                if (e.target.value == "/") {
                  console.log("text", e.target.value);
                  setIsOptionsChange(true);
                } else {
                  setIsOptionsChange(false);
                }
              }}
            />
          )}
          onChange={(e, newValue) => {
            if (newValue) {
              const value = {
                index: index,
                team_id: newValue._id,
                name: newValue.label.split(" [")[0],
                previous_index: "",
              };
              console.log(value);
              onChange(value, type);
            } else {
              const value = {
                index: index,
                team_id: "646348b61d20426d69215271",
                name: "",
                previous_index: "",
              };
              onChange(value, type);
            }
            setInputDefaultValue(newValue);
          }}
        />
      )}
    </ThemeProvider>
  );
}
