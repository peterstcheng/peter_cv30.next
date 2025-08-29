"use client";
import React from "react";
import { useState, useEffect, useRef } from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

export default function AutoInputSelect4ScheAndTypeG({
  // options
  datas = null,
  // placeholder
  placeholder = "請輸入內容...",
  // handleChange
  onChange = (type, value) => console.log("changed", value),
  // 初始值
  defaultValue = "",
}) {
  const muiTheme = createTheme();

  const [options, setOptions] = useState([]);

  // 處理輸入的預設文字 input defaultValue
  const [inputDefaultValue, setInputDefaultValue] = useState(null);

  // 將 options 資料格式化
  useEffect(() => {
    // console.log("datas", datas);
    if (datas) {
      const _datas = datas.map((data, idx) => ({
        _id: data._id,
        label: data.name,
        type: data.type,
      }));

      setOptions([..._datas]);
    }
  }, [datas]);

  // 處理預設文字
  useEffect(() => {
    // console.log("def", defaultValue);
    setInputDefaultValue(defaultValue);
  }, [defaultValue]);

  return (
    <ThemeProvider theme={muiTheme}>
      <Autocomplete
        disablePortal
        id="combo-box-demo"
        sx={{ width: "100%", backgroundColor: "white" }}
        options={options}
        value={inputDefaultValue}
        renderOption={(props, option, { inputValue }) => (
          <li {...props} key={option._id}>
            {option.label}
          </li>
        )}
        renderInput={(params) => (
          <div className="flex">
            <TextField {...params} placeholder={placeholder} size="small" />
          </div>
        )}
        onChange={(e, newValue) => {
          // 屬於哪一個資料編輯
          // 專屬 schedule_id
          if (newValue) {
            const type = newValue.type;
            // 處理成固定的回傳格式
            const value = {
              _id: newValue._id,
              name: newValue.label,
            };
            // 父元件的處理 onChange
            onChange(type, value);
          } else {
            onChange("schedule_id", null);
          }
          // input 文字顯示的處理
          setInputDefaultValue(newValue);
          // console.log("changed");
        }}
      />
    </ThemeProvider>
  );
}
