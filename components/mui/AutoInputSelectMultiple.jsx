"use client";
import * as React from "react";
import { useState, useEffect, useRef } from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

export default function AutoInputSelectMultiple({
  // options
  datas = [],
  // placeholder
  placeholder = "請輸入內容...",
  // handleChange
  onChange = (block, value) => console.log("multiple changed", block, value),
  // 區分輸入格
  block = "A",
  // 是否需要 select
  isSelect = true,
  // 初始值
  defaultValue = [],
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
      <Autocomplete
        disablePortal
        multiple
        limitTags={2}
        id="multiple-limit-tags"
        options={[...datas]}
        renderOption={(props, option, { inputValue }) => (
          <li {...props} key={option.name}>
            {option.name}
          </li>
        )}
        getOptionLabel={(option) => option.name}
        defaultValue={[...defaultValue]}
        renderInput={(params) => (
          <TextField {...params} placeholder={"請選擇選手"} />
        )}
        sx={{ width: "100%", backgroundColor: "white" }}
        onChange={(e, newValue) => onChange(block, newValue)}
      />
    </ThemeProvider>
  );
}
