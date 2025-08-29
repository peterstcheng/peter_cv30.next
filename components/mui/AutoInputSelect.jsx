"use client";
import * as React from "react";
import { useState, useEffect, useRef } from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

export default function AutoInputSelect({
  // options
  datas = null,
  // placeholder
  placeholder = "請輸入內容...",
  // handleChange
  onChange = (block, value) => console.log("changed", value),
  // 區分輸入格
  block = null,
  // 是否需要 select
  isSelect = true,
  // 初始值
  defaultValue = "",
  _disabled = false,
}) {
  const muiTheme = createTheme();

  const inputRef = useRef(null);

  const [options, setOptions] = useState([]);

  // 處理 input defaultValue
  const [inputDefaultValue, setInputDefaultValue] = useState(null);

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

  useEffect(() => {
    // console.log("def", defaultValue);
    setInputDefaultValue(defaultValue);
  }, [defaultValue]);

  return (
    <ThemeProvider theme={muiTheme}>
      {!isSelect ? (
        <TextField
          sx={{ width: "100%", backgroundColor: "white" }}
          placeholder={placeholder}
          size="small"
          value={inputDefaultValue}
          onChange={(e, newValue) => {
            // console.log("changed222", e.target.value);
            onChange(block, e.target.value);
            setInputDefaultValue(e.target.value);
          }}
        />
      ) : (
        <Autocomplete
          disabled={_disabled}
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
            // console.log("newValue", newValue);
            if (newValue) {
              const type = block || newValue.type;
              const value = {
                team_id: newValue._id,
                name: newValue.label,
              };
              // 父元件的處理
              if (type) {
                onChange(type, value);
              } else {
                onChange(value);
              }
            } else {
              // 當清除按鈕被點擊時，newValue 會是 null
              // 如果 block prop 沒有被提供，就從 options 中取得類型
              const type = block || (options.length > 0 ? options[0].type : "");
              // 將類型和 null 值傳遞給父層的 onChange 處理函式
              onChange(type, null);
            }
            // input 文字顯示的處理
            setInputDefaultValue(newValue);
            // console.log("changed");
          }}
        />
      )}
    </ThemeProvider>
  );
}
