import React, { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import FormLabel from "@mui/material/FormLabel";
import FormControl from "@mui/material/FormControl";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import Checkbox from "@mui/material/Checkbox";
import { debounce } from "lodash";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

export default function CheckboxesGroup({
  datas = [
    {
      name: "選項一",
      isCheck: true,
    },
  ],
  nowPlaceArr = [],
  onFilterChange = () => {
    console.log("a");
  },
}) {
  const muiTheme = createTheme();

  // 是否選擇
  const [isChecked, setIsChecked] = useState(null);
  const [indexArr, setIndexArr] = useState([...nowPlaceArr]);

  useEffect(() => {
    const _datas = datas.reduce((acc, curr) => {
      acc[`${curr.name}`] = curr.isCheck;

      return acc;
    }, {});

    // console.log("_fa", _datas);
    setIsChecked({ ..._datas });
  }, []);

  useEffect(() => {
    const debouncedFilter = debounce(() => {
      console.log("indexArr", indexArr);
      onFilterChange([...indexArr]);
    }, 500); // 延遲 500ms

    debouncedFilter();

    // 清理 debounce 避免記憶體洩漏
    return () => {
      debouncedFilter.cancel();
    };
  }, [indexArr]);

  const handleChange = (event, index) => {
    setIsChecked({
      ...isChecked,
      [event.target.name]: event.target.checked,
    });

    switch (event.target.checked) {
      case true:
        // 如果 event.target.checked 為 true 時執行的代碼
        const insertIndex = parseInt(index);
        // console.log("index", insertIndex);

        if (!isNaN(insertIndex)) {
          // 重複的值刪除只保留一個
          if (!indexArr.includes(insertIndex)) {
            setIndexArr((prevArr) => [...prevArr, insertIndex]);
          }
        }
        break;
      case false:
        // 如果 event.target.checked 為 false 時執行的代碼
        // 找到IndexArr中index的值並刪除
        const removeIndex = indexArr.indexOf(index);
        if (removeIndex !== -1) {
          setIndexArr((prevArr) => {
            const newArr = [...prevArr];
            newArr.splice(removeIndex, 1);
            return newArr;
          });
        }
        break;
      default:
        // 如果 event.target.checked 不是 true 也不是 false 時執行的代碼
        console.log("Checkbox state is unknown.");
        break;
    }
  };

  //   const { gilad, jason, antoine } = state;
  //   const error = [gilad, jason, antoine].filter((v) => v).length !== 2;

  return (
    <ThemeProvider theme={muiTheme}>
      <Box sx={{ display: "flex" }}>
        <FormControl sx={{ pl: 0 }} component="fieldset" variant="standard">
          <FormGroup>
            {datas.map((f, fIdx) => (
              <FormControlLabel
                key={fIdx}
                control={
                  <Checkbox
                    checked={isChecked ? isChecked[f.name] : false}
                    onChange={(e) => handleChange(e, fIdx)}
                    name={f.name}
                  />
                }
                label={f.name}
              />
            ))}
          </FormGroup>
        </FormControl>
      </Box>
    </ThemeProvider>
  );
}
