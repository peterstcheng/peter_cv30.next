"use client";
import React, { useEffect, useState, useRef } from "react";
import Image from "next/image.js";

// icons
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import ArrowLeftIcon from "@mui/icons-material/ArrowLeft";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import ExpandMoreOutlinedIcon from "@mui/icons-material/ExpandMoreOutlined";

function RoundsGameCard({
  data: groupedGames,
  gameBoxWidth,
  roundBoxWidth,
  roundBoxPaddingX,
  gameDatas,
  handleGameDetail,
  handleUpdateTeamsAndGame,
  boxIsToggled,
}) {
  const [dynamicHeight, setDynamicHeight] = useState(0); // 動態高度

  // 控制顯示哪一輪
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0); // 當前輪數
  const [translateAnimating, setTranslateAnimating] = useState(false); // 控制左右滑動畫狀態
  const [boxHeightAnimating, setBoxHeightAnimating] = useState(false); // 控制每輪盒子動態高度的動畫狀態
  const [translateDirectionLeft, setTranslateDirectionLeft] = useState(true); // 盒子是否是向左滑 (判斷是下一輪，還是前一輪)

  const titleRef = useRef(null); // 比賽標題大小
  const dragStartX = useRef(0); // 拖動的起始位置

  const [rounds, setRounds] = useState([]);

  const [boxToggle, setBoxToggle] = useState(boxIsToggled || false);

  useEffect(() => {
    let groups = [];
    const groupedGamesList = groupedGames.datas.reduce((acc, curr, index) => {
      if (
        groups.length === 0 ||
        groups[0].game_round.split("_")[0] === curr.game_round.split("_")[0]
      ) {
        groups.push(curr);
      } else {
        groups.sort(compareRounds);
        acc.push(groups);
        groups = [curr];
      }

      if (index === groupedGames.datas.length - 1) {
        groups.sort(compareRounds);
        acc.push(groups);
      }

      return acc;
    }, []);

    groupedGamesList.sort((a, b) => compareRounds(a[0], b[0]));

    // console.log("groupedGamesList", groupedGamesList);

    setRounds(groupedGamesList);

    function compareRounds(a, b) {
      const roundASplit = a.game_round.split("_");
      const roundBSplit = b.game_round.split("_");
      const roundANum = Number(roundASplit[1]);
      const roundBNum = Number(roundBSplit[1]);
      return roundANum - roundBNum;
    }
  }, [groupedGames]);

  // 拖動滑動事件
  // 開始拖動
  const handleDragStart = (e) => {
    dragStartX.current = e.clientX || e.touches[0].clientX;
  };

  // 結束拖動
  const handleDragEnd = (e) => {
    const dragEndX = e.clientX || e.changedTouches[0].clientX;
    // 比較開始與結束距離，判斷是向左還是向右
    if (dragEndX - dragStartX.current > 100) {
      // 向右滑
      if (currentRoundIndex === 0) return; // 第一輪時沒有效果
      // 觸發前一輪
      handleNextRound(false);
    } else if (dragEndX - dragStartX.current < -100) {
      // 向左滑
      if (currentRoundIndex + 1 >= rounds.length) return; // 最後一輪時沒有效果
      // 觸發下一輪
      handleNextRound(true);
    }
  };

  const handleNextRound = (isLeft) => {
    if (translateAnimating) return; // 防止動畫正在進行時觸發新的操作
    setTranslateDirectionLeft(isLeft);
    setTranslateAnimating(true); // 開始動畫
    // 設置動畫完成後的延遲處理
    setTimeout(() => {
      setTranslateAnimating(false); // 結束左右移動後需關閉transform的動畫，避免之後新渲染的輪數會有回彈的動畫

      // 移動到下一輪的定點後，才開始渲染新一輪的內容
      setCurrentRoundIndex(currentRoundIndex + (isLeft ? 1 : -1)); // 向左滑時當前輪數+1, 反之-1

      setBoxHeightAnimating(true); // 開始進行盒子的收縮
      setTimeout(() => {
        setBoxHeightAnimating(false); // 結束盒子收縮的動畫狀態
      }, 500);
    }, 500);
  };

  const handleToggleRoundBox = () => {
    setBoxToggle(!boxToggle);
  };

  // 計算容器的動態高度;
  useEffect(() => {
    if (rounds && rounds.length > 0) {
      // 動態高度: 每個卡片加上間距
      const containerHeight =
        rounds[currentRoundIndex].length * (135 + 20) + 20; // 每個卡片為135, 間距為 20
      setDynamicHeight(containerHeight);
    }
  }, [rounds, currentRoundIndex]);

  // 渲染round盒子包含裡面的比賽卡片(要渲染第幾輪)
  const renderRound = (roundIndex) => {
    const round = rounds[roundIndex];
    return (
      <>
        {/* 卡片資料迴圈(比賽, 第幾個比賽) */}
        {round.map((match, matchIndex) => {
          // 找出對應的比賽內容 ( 用於顯示比賽詳細內容 )
          let gIdx = 0;
          // 只需要渲染當前輪及下一輪的就好
          if (
            roundIndex === currentRoundIndex ||
            roundIndex - 1 === currentRoundIndex
          ) {
            const games = gameDatas?.datas[roundIndex]?.games;
            if (games) {
              gIdx = games?.findIndex((game) => game.game_id === match._id);
            }
          }

          return (
            <div
              key={match._id}
              className="flex flex-col height-[250px] border-[1px] border-gray-300 rounded transition-opacity duration-1000"
            >
              <div
                className={`flex justify-between p-2 font-bold cursor-pointer text-[14px] ${
                  match.game_status == "preparing"
                    ? "bg-primary_200"
                    : match.game_status == "finished"
                    ? "bg-content_bg_200"
                    : "bg-success_color_300"
                } `}
                onClick={() => {
                  handleGameDetail(
                    match._id,
                    gameDatas ? gameDatas.datas[roundIndex]?.games[gIdx] : null
                  );
                }}
              >
                <div>{match.game_round}</div>
                {/* <div>Court 4</div> */}
              </div>
              <div
                className="cursor-pointer"
                onClick={() => {
                  if (typeof handleUpdateTeamsAndGame === "function") {
                    handleUpdateTeamsAndGame(match); // 管理後台可以編輯
                  } else {
                    // 觀眾前台只能查看
                    handleGameDetail(
                      match._id,
                      gameDatas
                        ? gameDatas.datas[roundIndex]?.games[gIdx]
                        : null
                    );
                  }
                }}
              >
                <div className="flex items-center justify-between p-2 space-x-2">
                  <PersonOutlineOutlinedIcon className="w-8 h-8" />
                  <div className="flex items-center flex-1 font-bold overflow-hidden">
                    <span className="truncate">
                      {match.team_A_id &&
                      match.team_A_id._id.slice(
                        match.team_A_id._id.length - 5,
                        match.team_A_id._id.length
                      ) != "15271"
                        ? match.team_A_id.name
                        : match.team_A_previous_index
                        ? match.team_A_previous_index
                        : ""}
                    </span>
                  </div>
                  <div className="flex flex-shrink-0 justify-center items-center bg-green-500 text-white rounded w-8 h-8 font-bold">
                    {match.team_A_score}
                  </div>
                </div>
                <div className="flex items-center justify-between p-2 space-x-2">
                  <PersonOutlineOutlinedIcon className="w-8 h-8" />
                  <div className="flex items-center flex-1 font-bold overflow-hidden">
                    <span className="truncate">
                      {match.team_B_id &&
                      match.team_B_id._id.slice(
                        match.team_B_id._id.length - 5,
                        match.team_B_id._id.length
                      ) != "15271"
                        ? match.team_B_id.name
                        : match.team_B_previous_index
                        ? match.team_B_previous_index
                        : ""}
                    </span>
                  </div>
                  <div className="flex flex-shrink-0 justify-center items-center bg-red-500 text-white rounded w-8 h-8 font-bold">
                    {match.team_B_score}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </>
    );
  };

  return (
    <div className="flex max-h-full px-1 py-5">
      {rounds.length > 0 && (
        <div
          className="max-w-[536px] border-[1px] overflow-hidden rounded"
          style={{ width: gameBoxWidth }}
        >
          {/* 比賽標題 */}
          <div ref={titleRef} className="text-center border-b-[1px] bg-white">
            {/* 比賽名稱 */}
            <div className="flex p-2 bg-content_bg_200">
              <Image
                alt="icon"
                src={`${process.env.NEXT_PUBLIC_BASE_PATH}${groupedGames.image_path}`}
                width={24}
                height={24}
              />
              <p className="font-[700] tracking-wider">
                {groupedGames.name + "#" + groupedGames.order}
              </p>
              <button
                className="ml-auto cursor-pointer"
                onClick={() => {
                  handleToggleRoundBox();
                }}
              >
                {boxToggle ? "展開" : "收起"}
                <ExpandMoreOutlinedIcon
                  className={`${boxToggle ? "" : "rotate-180"}`}
                />
              </button>
            </div>
            <div className="flex justify-between p-1">
              {/* 輪數選擇 */}
              <button
                onClick={() => {
                  handleNextRound(false);
                }}
                className={`${
                  currentRoundIndex > 0 ? "opacity-100" : "opacity-0" // 第 1 round時不顯示
                }`}
                disabled={currentRoundIndex > 0 ? false : true} // 第 1 round 不可點選
              >
                <ArrowLeftIcon />
                <span className="text-xs">上一輪</span>
              </button>
              第 {currentRoundIndex + 1} 輪
              <button
                onClick={() => {
                  handleNextRound(true);
                }}
                className={`${
                  currentRoundIndex + 1 < rounds.length // 最後 1 round不顯示
                    ? "opacity-100"
                    : "opacity-0"
                }`}
                disabled={currentRoundIndex + 1 < rounds.length ? false : true} // 最後 1 round不可點選
              >
                <span className="text-xs">下一輪</span>
                <ArrowRightIcon />
              </button>
            </div>
          </div>
          {/* 比賽內容 */}
          {/* 總共會渲染4輪比賽: currentIndex -1, 0, 1, 2  */}
          <div
            className={`${
              boxToggle ? "" : "py-[16px]"
            } transition-[max-height] duration-300 flex overflow-x-hidden overflow-y-scroll bg-white rounded`}
            style={{
              maxHeight: boxToggle ? 0 : "calc(100% - 74px)",
            }}
            onTouchStart={handleDragStart}
            onTouchEnd={handleDragEnd}
            onMouseUp={handleDragEnd}
            onMouseDown={handleDragStart}
          >
            {/* 第-1輪 (往前一輪滑動時顯示用) */}
            <div
              className={`flex flex-col justify-around ${
                translateAnimating // 左右滑的動畫是否正在進行
                  ? "transition-[transform] ease-in duration-500"
                  : "" // 靜止位置
              } ${
                boxHeightAnimating // 盒子收縮的動畫是否正在被觸發
                  ? "transition-[height] ease-in-out duration-[500ms]"
                  : ""
              }
            `}
              style={{
                padding: `0 ${roundBoxPaddingX}px`,
                transform: `translateX(${
                  translateAnimating // 是否正在左右滑動?
                    ? translateDirectionLeft // 正在滑，往左或是往右?
                      ? -roundBoxWidth * 2 //往左 (translateX)
                      : 0 // 往右
                    : currentRoundIndex + 1 === rounds.length // 靜止狀態 最後一輪的translateX-100%
                    ? -gameBoxWidth // 完整寬度的靜止狀態
                    : -roundBoxWidth // 一般寬的靜止狀態
                }px)`,
                minWidth:
                  currentRoundIndex + 1 === rounds.length // 最後一輪為完整寬度
                    ? gameBoxWidth // 完整寬度
                    : roundBoxWidth, // 半寬
                height: dynamicHeight, // 外層動態高度
              }}
            >
              {currentRoundIndex > 0 // 第2輪才有比賽內容，第一輪為避免跑版先渲染外層空盒子
                ? // 渲染比賽卡片
                  renderRound(currentRoundIndex - 1)
                : ""}
            </div>
            {/* 當前輪 */}
            <div
              className={`flex flex-col justify-around ${
                translateAnimating // 左右滑的動畫是否正在進行
                  ? "transition-[transform] ease-in duration-500"
                  : "" // 靜止位置
              } ${
                boxHeightAnimating // 盒子高度收縮的動畫是否正在進行
                  ? "transition-[height] ease-in-out duration-[500ms]"
                  : ""
              }
            `}
              style={{
                padding: `0 ${roundBoxPaddingX}px`,
                transform: `translateX(${
                  translateAnimating // 是否正在左右滑動?
                    ? translateDirectionLeft // 正在滑動，往左或是往右?
                      ? -roundBoxWidth * 2 //往左 ( -*2 => translateX: -200%)
                      : 0 // 往右
                    : currentRoundIndex + 1 === rounds.length // 靜止狀態 最後一輪的 translate-100%因卡片寬度不同所以另外判斷
                    ? -gameBoxWidth // 整個寬度的靜止狀態
                    : -roundBoxWidth // 一般寬的靜止狀態
                }px)`,
                minWidth:
                  currentRoundIndex + 1 === rounds.length // 最後一輪
                    ? gameBoxWidth // 卡片為整個寬度
                    : roundBoxWidth, // 其餘為一般寬度
                height: dynamicHeight, // 盒子的動態高度
              }}
            >
              {/* 渲染比賽卡片 */}
              {renderRound(currentRoundIndex)}
            </div>

            {/* 下一輪 (顯示在右側，所以最後一輪就沒有資料) */}
            {currentRoundIndex + 1 < rounds.length && (
              <div
                className={`flex flex-col justify-around ${
                  translateAnimating // 左右移動的動畫
                    ? "transition-[transform] ease-in duration-500" // 動畫效果
                    : "" //靜止
                } ${
                  boxHeightAnimating // 高度收縮的動畫
                    ? "transition-[height] ease-in-out duration-[500ms]"
                    : "" // 靜止
                }
            `}
                style={{
                  padding: `0 ${roundBoxPaddingX}px`,
                  transform: `translateX(${
                    translateAnimating // 是否正在左右滑動?
                      ? translateDirectionLeft // 正在滑動，往左或是往右?
                        ? -roundBoxWidth * 2 //往左  ( = translateX: -200%)
                        : 0 // 往右
                      : -roundBoxWidth // 靜止狀態 (= translateX: -100%)
                  }px)`,
                  minWidth:
                    currentRoundIndex + 1 === rounds.length - 1 // 倒數第二輪 (為最後一輪的全寬卡片作準備)
                      ? gameBoxWidth // 完全寬度
                      : roundBoxWidth, // 一般寬度
                  height: dynamicHeight,
                }}
              >
                {renderRound(currentRoundIndex + 1)}
              </div>
            )}

            {/* 下下一輪 ( 向下一輪滑動時顯示用，倒數第二輪就沒有資料 ) */}
            {currentRoundIndex + 2 < rounds.length && (
              <div
                className={`flex flex-col justify-around ${
                  translateAnimating
                    ? "transition-[transform] ease-in duration-500"
                    : "" // 靜止狀態
                } ${
                  boxHeightAnimating // 盒子高度的收縮
                    ? "transition-[height] ease-in-out duration-[500ms]"
                    : "" // 靜止
                }
            `}
                style={{
                  padding: `0 ${roundBoxPaddingX}px`,
                  transform: `translateX(${
                    translateAnimating // 是否正在左右滑動?
                      ? translateDirectionLeft // 正在滑動，往左或是往右?
                        ? -roundBoxWidth * 2 //往左
                        : 0 // 往右
                      : -roundBoxWidth // 靜止狀態 (= translateX: -100%)
                  }px)`,
                  minWidth: roundBoxWidth,
                  height: dynamicHeight,
                }}
              >
                {renderRound(currentRoundIndex + 2)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default RoundsGameCard;
