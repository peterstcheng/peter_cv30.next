"use client";

import React, { useState, useEffect } from "react";
import Drawer from "@mui/material/Drawer";
import CircularProgress from "@mui/material/CircularProgress";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { createTheme, ThemeProvider } from "@mui/material/styles";

import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { Display } from "@icon-park/react";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

import TruncateText from "@/components/dashboard/text/TruncateText.jsx";

const style = {
  display: "flex",
  width: 700,
  height: "100%",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  borderRadius: "8px",
};

export default function DDDrawer({ open, handleClose, datas, isNeedUpdate }) {
  const muiTheme = createTheme();
  console.log(datas);

  const [items, setItems] = useState([
    { id: "1", content: "Item 1" },
    { id: "2", content: "Item 2" },
    { id: "3", content: "Item 3" },
    { id: "4", content: "Item 4" },
  ]);
  const [message, setMessage] = useState("");

  const [isProgressing, setIsProgressing] = useState(false);

  useEffect(() => {
    if (datas) {
      // 用 rank 排序
      datas.sort((a, b) => a.rank - b.rank);
      // 處理成拖曳清單的格式
      const newItems = datas.map((item, index) => ({
        id: item._id,
        content: item.team_id.name,
        ...item,
      }));
      setItems(newItems);
    }
  }, [datas]);

  useEffect(() => {
    console.log("items", items);
  }, [items]);

  // 拖曳結束時的處理，修改清單順序資料庫
  const updateOrder = async (id, index) => {
    try {
      const updatedOrder = await patchNodeApi(`/api/ranks/byRankId/${id}`, {
        rank: index,
      });
      console.log("updatedOrder", updatedOrder);
    } catch (err) {
      console.log("err", err);
    }
  };

  // 拖曳儲存
  const updateOrderWithRetry = async (id, index, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        const result = await updateOrder(id, index);
        return result; // 成功時返回結果
      } catch (err) {
        console.warn(`更新失敗，嘗試第 ${i + 1} 次...`, err);
        if (i === retries - 1) throw err; // 超過重試次數，拋出錯誤
      }
    }
  };

  const handleSaved = async () => {
    try {
      const promises = items.map((item, index) =>
        updateOrderWithRetry(item.id, index + 1)
      );
      setIsProgressing(true);
      await Promise.all(promises);

      // 處理 items 資料
      const _updateRanks = items.map((item, index) => ({
        _id: item._id,
        team_id: item.team_id._id,
      }));

      // 更新所有 rank
      await updateAllRank(_updateRanks);

      setTimeout(() => {
        setIsProgressing(false);
      }, 3000);
      isNeedUpdate();
      console.log("所有更新已完成");
    } catch (err) {
      console.error("某些更新仍然失敗：", err);
    }
  };

  // 因為要更新所有 points 所以再跑一遍全部 rank 更新
  const updateAllRank = async (datas) => {
    try {
      const updatedOrder = await patchNodeApi(
        `/api/ranks/updateAllRank`,
        datas
      );
      console.log("updatedOrder", updatedOrder);
    } catch (err) {
      console.log("err", err);
    }
  };

  const onDragEnd = (result) => {
    const { source, destination } = result;

    // 如果沒有有效的目標（例如拖到清單外），不做任何處理
    if (!destination) return;

    // 更新清單順序
    const newItems = Array.from(items);
    const [movedItem] = newItems.splice(source.index, 1);
    newItems.splice(destination.index, 0, movedItem);
    setItems(newItems);

    // 設定訊息
    setMessage(
      `從第 ${source.index + 1} 個移動到第 ${destination.index + 1} 個`
    );
  };

  // 排名
  const Order = ({ datas }) => {
    const ranks = [...datas];
    console.log("rank", ranks);
    // console.log(`輪次${index}`, ranks);
    return (
      <div className={`flex w-max h-max justify-start items-center`}>
        <div className="flex flex-col gap-6">
          <div className="flex">
            <div className="w-[3rem]"></div>
            <div className="w-[6rem] ml-2"></div>
            <div className="flex w-[3rem] justify-center items-center">
              積分
            </div>
            <div className="flex w-[3rem] justify-center items-center">
              勝局
            </div>
            <div className="flex w-[3rem] justify-center items-center">
              負局
            </div>
            <div className="flex w-[4rem] justify-center items-center">
              總勝分
            </div>
            <div className="flex w-[4rem] justify-center items-center">
              總負分
            </div>
            {/* <div className="flex w-[5rem] justify-center items-center">
                  總得分
                </div> */}
          </div>
          {ranks.map((rank, rankIdx) =>
            rankIdx >= 0 ? (
              <div key={rankIdx} className="flex">
                <div className="w-[3rem]">
                  <p className="flex w-[3rem] rounded-[5px] bg-primary_content_bg_100 justify-center items-center">
                    {rank.game_round + "-" + rank.rank}
                  </p>
                </div>
                <div className="flex w-[6rem] border-t-[1px] justify-start items-center ml-2">
                  <TruncateText text={rank.team_id?.name} maxWidth={"6rem"} />
                </div>
                <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                  {rank.credit}
                </div>
                <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                  {rank.total_win_point}
                </div>
                <div className="flex w-[3rem] border-t-[1px] justify-center items-center">
                  {rank.total_lose_point}
                </div>
                <div className="flex w-[4rem] border-t-[1px] justify-center items-center">
                  {rank.total_win_score}
                </div>
                <div className="flex w-[4rem] border-t-[1px] justify-center items-center">
                  {rank.total_lose_score}
                </div>
              </div>
            ) : null
          )}
        </div>
      </div>
    );
  };

  return (
    <ThemeProvider theme={muiTheme}>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleClose}
        closeAfterTransition
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box sx={style}>
          <div className="flex flex-col w-full items-center">
            <Typography id="modal-title" variant="h6" component="h2">
              排名清單
            </Typography>
            <Typography id="modal-description" sx={{ mb: 2 }}>
              拖曳以調整順序：
            </Typography>
            <div className="flex w-full justify-start gap-8">
              {isProgressing ? (
                <div
                  style={{
                    display: "flex",
                    width: 500,
                    height: 500,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <CircularProgress />
                </div>
              ) : (
                <Order index={1} datas={items} />
              )}

              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="droppable">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      style={{
                        padding: "16px",
                        background: "#f9f9f9",
                        borderRadius: "4px",
                        minHeight: "200px",
                      }}
                    >
                      {items.map((item, index) => (
                        <Draggable
                          key={item.id}
                          draggableId={item.id}
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                padding: "8px",
                                margin: "4px 0",
                                background: "#fff",
                                border: "1px solid #ddd",
                                borderRadius: "4px",
                              }}
                            >
                              {index + 1}. {item.content}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </div>
            <Button
              onClick={handleSaved}
              variant="contained"
              sx={{ mt: 2 }}
              fullWidth
            >
              儲存
            </Button>
          </div>
        </Box>
      </Drawer>
    </ThemeProvider>
  );
}
