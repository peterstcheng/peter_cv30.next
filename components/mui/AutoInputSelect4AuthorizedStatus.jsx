"use client";
import * as React from "react";
import { useState, useEffect, useRef } from "react";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

export default function AutoInputSelectStatus({
  // options
  optiondatas = null,
  // placeholder
  placeholder = "請輸入內容...",
  // handleChange
  handleChange = (block, value) => console.log("changed", value),
  // 區分輸入格
  block = null,
  // 初始值
  defaultValue = "",
  dataIndex = null,
  team_side = null,
  time = null,
  color = "black",
}) {
  const muiTheme = createTheme();

  const inputRef = useRef(null);

  const [options, setOptions] = useState([]);

  // 處理 input defaultValue
  const [inputDefaultValue, setInputDefaultValue] = useState(null);

  useEffect(() => {
    // console.log("datas", datas);
    if (optiondatas) {
      const _datas = optiondatas.map((data, idx) => ({
        _id: data._id,
        label: data.name,
        type: data.type,
      }));

      setOptions([..._datas]);
    }
  }, [optiondatas]);

  useEffect(() => {
    // console.log("def", defaultValue);
    setInputDefaultValue(defaultValue);
  }, [defaultValue]);

  return (
    <ThemeProvider theme={muiTheme}>
      <Autocomplete
        disablePortal
        id="combo-box-demo"
        sx={{
          width: "100%",
          backgroundColor: "white",
          "& .MuiInputBase-root": { color: color },
        }}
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
          const returnValue = !newValue ? { label: "" } : { ...newValue };

          setInputDefaultValue(returnValue);
          handleChange(block, returnValue, dataIndex, team_side, time);
        }}
      />
    </ThemeProvider>
  );
}
