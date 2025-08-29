"use client";
import React, { useState, useEffect, useRef } from "react";

import { getCookie, setCookie } from "cookies-next";
import { defaultSocket } from "@/atoms/socket.js";

import { getNodeApi, postNodeApi } from "@/lib/adminApi";
import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Switch,
  Checkbox,
  useDisclosure,
  Icon,
} from "@chakra-ui/react";
import LibraryAddCheckIcon from "@mui/icons-material/LibraryAddCheck";

function page() {
  // Chakra -> 篩選場地的 Chakra Modal
  const {
    isOpen: isFilterOpen,
    onOpen: onFilterOpen,
    onClose: onFilterClose,
  } = useDisclosure();

  // 排版
  // verticalMode: true 為縱向排列, false 為橫向排列
  const [verticalMode, setVerticalMode] = useState(false);
  // horizontalFlip: true 為水平翻轉
  const [horizontalFlip, setHorizontalFlip] = useState(false);
  const [cols, setCols] = useState(5);

  const event_id = getCookie("event_id");
  const [currentTime, setCurrentTime] = useState(null);
  // api更新時間
  // 儲存最新的更新時間
  const lastUpdateRef = useRef(null);
  // x秒以前
  const [timeAgo, setTimeAgo] = useState(null);

  // 2024-07-05 新增
  // 存取 賽事場地資料
  const [places, setPlaces] = useState([]);
  const [filteredPlaces, setFilteredPlaces] = useState([]);
  // 存取 比賽資訊
  const [gameInfo, setGameInfo] = useState({});

  // 批量勾選
  const [selectedPlaceIds, setSelectedPlaceIds] = useState([]);
  const lastCheckedIndexRef = useRef(null);

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "---";
    const date = new Date(dateStr);
    const pad = (n) => n.toString().padStart(2, "0");

    const yyyy = date.getFullYear();
    const MM = pad(date.getMonth() + 1); // 月份是从0开始的
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const mm = pad(date.getMinutes());
    const ss = pad(date.getSeconds());

    return `${yyyy}-${MM}-${dd} ${hh}:${mm}:${ss}`;
  };

  // 2024-07-05 新增
  useEffect(() => {
    async function fetchPlace() {
      try {
        const { data } = await getNodeApi(
          `/api/place/findPlacesByEvent/${event_id}`
        );
        const fetchedPlaces = data?.data || [];
        setPlaces(fetchedPlaces);
        setSelectedPlaceIds(fetchedPlaces.map((p) => p._id.toString()));
      } catch (err) {
        console.log(err);
      }
    }
    fetchPlace();

    // 每秒更新時間的狀態
    const updateDiff = () => {
      const now = new Date();
      setCurrentTime(formatDateTime(now));

      if (!lastUpdateRef.current) {
        setTimeAgo("---");
        return;
      }

      const diffMs = now.getTime() - lastUpdateRef.current.getTime();
      const seconds = Math.floor(diffMs / 1000);

      setTimeAgo(`${seconds} 秒前`);
    };

    updateDiff(); // 初始化先跑一次
    const interval = setInterval(updateDiff, 1000);

    return () => clearInterval(interval); // 清除 interval
  }, []);

  useEffect(() => {
    const selected = places.filter((place) =>
      selectedPlaceIds.includes(place._id.toString())
    );
    setFilteredPlaces(selected);
  }, [selectedPlaceIds, places]);

  // 當篩選的場地列表變更時，清理 gameInfo 中不再需要的資料
  useEffect(() => {
    const validKeys = new Set(
      filteredPlaces.map(
        (p) =>
          `${event_id?.toString().slice(-5)}-${p.place_index
            .toString()
            .padStart(4, "0")}`
      )
    );

    setGameInfo((prevGameInfo) => {
      const newGameInfo = {};
      for (const key in prevGameInfo) {
        if (validKeys.has(key)) {
          newGameInfo[key] = prevGameInfo[key];
        }
      }
      return newGameInfo;
    });
  }, [filteredPlaces]);

  // 2024-07-05 新增
  // 以 event_id 、 place_index 、 status == "starting || preparing" 查詢比賽資訊
  useEffect(() => {
    async function fetchMatchInfo() {
      const place_indices = filteredPlaces?.map((place) => {
        return place.place_index.toString();
      });

      if (!place_indices || place_indices.length === 0) {
        setGameInfo({}); // 清空資訊
        return;
      }

      try {
        const results = await postNodeApi(
          "/api/points/fetchNewestMatchStatusByEventPlaces",
          { event_id, place_indices }
        );

        const newData = results?.data?.data;

        if (newData) {
          console.log(new Date());
          lastUpdateRef.current = new Date(); // 更新資料時間
          // 過濾掉 value 為 null 的 key
          const filteredData = Object.fromEntries(
            Object.entries(newData).filter(([_, v]) => v !== null)
          );

          // 合併到舊資料中
          setGameInfo((prev) => ({
            ...prev,
            ...filteredData,
          }));
        }
      } catch (err) {
        console.log(err);
      }
    }
    fetchMatchInfo();

    // 每10秒更新一次;
    const interval = setInterval(() => {
      fetchMatchInfo();
    }, 10000);
    // 移除 interval
    return () => clearInterval(interval);
  }, [filteredPlaces]);

  // 篩選場地
  const handleCheckboxChange = (clickedIndex, event) => {
    const clickedPlaceId = places[clickedIndex]._id.toString();

    // 按下Shift批量勾選
    if (event.nativeEvent.shiftKey && lastCheckedIndexRef.current !== null) {
      const start = Math.min(lastCheckedIndexRef.current, clickedIndex);
      const end = Math.max(lastCheckedIndexRef.current, clickedIndex);

      const rangePlaceIds = places
        .slice(start, end + 1)
        .map((p) => p._id.toString());

      const isChecking = !selectedPlaceIds.includes(clickedPlaceId);

      if (isChecking) {
        setSelectedPlaceIds((prevIds) => [
          ...new Set([...prevIds, ...rangePlaceIds]),
        ]);
      } else {
        const rangeSet = new Set(rangePlaceIds);
        setSelectedPlaceIds((prevIds) =>
          prevIds.filter((id) => !rangeSet.has(id))
        );
      }
    } else {
      // 一般勾選
      setSelectedPlaceIds((prevIds) => {
        if (prevIds.includes(clickedPlaceId)) {
          return prevIds.filter((id) => id !== clickedPlaceId);
        } else {
          return [...prevIds, clickedPlaceId];
        }
      });
    }
    lastCheckedIndexRef.current = clickedIndex;
  };

  // 變更排列方向
  // 在縱向模式下，將一維陣列重新排序，以便在網格中垂直顯示
  // data: 原始資料陣列
  // itemsPerColumn: 希望每欄顯示的項目數量 (即行數)
  const transposeColumns = (data, itemsPerColumn) => {
    if (!data?.length || itemsPerColumn <= 0) {
      return [];
    }
    // 根據每欄的項目數，計算出實際需要多少欄
    const numCalculatedCols = Math.ceil(data.length / itemsPerColumn);
    const result = [];

    // 遍歷最終佈局的每一行和每一欄，從原始數據中提取正確的項目
    for (let row = 0; row < itemsPerColumn; row++) {
      for (let col = 0; col < numCalculatedCols; col++) {
        const index = col * itemsPerColumn + row;
        if (index < data.length) {
          result.push(data[index]);
        }
      }
    }
    return result;
  };

  // 水平翻轉
  const flipHorizontally = (data, itemsPerRow) => {
    if (!data?.length || itemsPerRow <= 0) {
      return data;
    }
    const result = [];
    for (let i = 0; i < data.length; i += itemsPerRow) {
      const chunk = data.slice(i, i + itemsPerRow);
      result.push(...chunk.reverse());
    }
    return result;
  };

  // 根據排列模式，計算出 CSS Grid 實際需要的欄數
  const gridCols = verticalMode
    ? Math.ceil(filteredPlaces.length / cols) || 1
    : cols;

  const getRenderData = () => {
    let data = filteredPlaces;
    if (verticalMode) {
      data = transposeColumns(data, cols);
    }
    if (horizontalFlip) {
      data = flipHorizontally(data, gridCols);
    }
    return data;
  };

  const dataToRender = getRenderData();

  return (
    <>
      <div className="flex justify-between">
        <div className="flex-1 p-4">
          <p>排列模式</p>
          <div>
            橫向
            <Switch
              className="mx-2"
              isChecked={verticalMode}
              onChange={(e) => setVerticalMode(e.target.checked)}
            />
            直向
          </div>
          <div>
            由左至右
            <Switch
              className="mx-2"
              isChecked={horizontalFlip}
              onChange={(e) => setHorizontalFlip(e.target.checked)}
            />
            由右至左
          </div>
        </div>

        <div className="flex-1 text-center gap-1 my-2">
          <p className="text-2xl mb-2">
            <span className="font-bold">{currentTime}</span>
          </p>
          <p className="text-xl">於 {timeAgo} 前更新</p>
        </div>
        <div className="flex-1 text-right text-sm p-2">
          <span className="text-red-500 font-bold">*</span>
          若有場地變為紅色，表示過久未有資料更新，請確認場上情況
        </div>
      </div>
      <div className="w-full flex justify-center p-3">
        <div
          className={`${!verticalMode && "w-full"} grid gap-8`}
          style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
        >
          {dataToRender.map((place, index) => {
            const key = `${event_id?.toString().slice(-5)}-${place?.place_index
              ?.toString()
              .padStart(4, "0")}`;
            const match = gameInfo[key];

            const formattedTime = formatDateTime(match?.last_update_time);

            const timeDiffFromNow = (timeStr) => {
              const time = new Date(timeStr);
              const now = new Date();
              const diffMs = now - time; // 差距（毫秒）

              return diffMs / (60 * 1000); // 差幾分鐘
            };

            let noUpdatedForTooLong = false;
            // 未更新時間大於 2 分鐘
            if (timeDiffFromNow(formattedTime) > 2) {
              noUpdatedForTooLong = true;
            }

            return (
              <div
                key={key}
                className="h-[8rem] max-w-[20rem] flex flex-col gap-2 shadow-lg"
              >
                <p className="h-[2rem] flex w-full font-bold text-[24px] justify-center">
                  {`${place.place_name}`}
                </p>

                <div
                  className={`flex flex-col flex-1 ${
                    noUpdatedForTooLong
                      ? "bg-red-500 text-white"
                      : !match?.team_A_score &&
                        !match?.team_B_score &&
                        formattedTime === "---"
                      ? "bg-orange-300"
                      : "bg-white"
                  }`}
                >
                  <div className="flex-1 flex justify-between font-bold text-5xl">
                    <div className="flex-1 flex justify-center items-center border border-primary_content_bg_400">
                      {match?.team_A_score || "--"}
                    </div>
                    <div className="flex-1 flex justify-center items-center border border-primary_content_bg_400">
                      {match?.team_B_score || "--"}
                    </div>
                  </div>
                  <div className="bg-primary_500  text-white flex justify-between items-center px-2">
                    更新時間: {formattedTime}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Button
        position="fixed"
        bottom="10"
        right="10"
        w="16"
        h="16"
        bg="primary_900"
        borderRadius="full"
        boxShadow="lg"
        onClick={onFilterOpen}
        // 建議為 Chakra 元件加上 hover 效果，提升使用者體驗
        _hover={{ bg: "primary_800" }}
      >
        <Icon as={LibraryAddCheckIcon} w={8} h={8} color="white" />
      </Button>
      <Modal
        blockScrollOnMount={false}
        isOpen={isFilterOpen}
        onClose={onFilterClose}
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>篩選場地</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Checkbox
              isChecked={
                places.length > 0 && selectedPlaceIds.length === places.length
              }
              isIndeterminate={
                selectedPlaceIds.length > 0 &&
                selectedPlaceIds.length < places.length
              }
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedPlaceIds(places.map((p) => p._id.toString()));
                } else {
                  setSelectedPlaceIds([]);
                }
                lastCheckedIndexRef.current = null;
              }}
            >
              全選
            </Checkbox>
            <br />
            <div className="grid grid-cols-5 gap-2">
              {places.map((place, index) => (
                <Checkbox
                  key={place._id}
                  isChecked={selectedPlaceIds.includes(place._id.toString())}
                  onChange={(e) => handleCheckboxChange(index, e)}
                >
                  {place.place_name}
                </Checkbox>
              ))}
            </div>
            <br />
            <p className="text-sm">
              <span className="text-red-500 font-bold">*</span>
              勾選時按下<span className="font-bold">shift</span>可進行批量勾選
            </p>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={onFilterClose}>
              關閉
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default page;
