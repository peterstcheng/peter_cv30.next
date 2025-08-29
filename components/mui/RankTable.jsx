"use client";
import { useState, useEffect, useRef } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

import DraggableBlock from "./DraggableBlock.jsx";

function createData(
  id,
  team_id,
  rank,
  name,
  credit,
  winPoint,
  losePoint,
  score
) {
  return { id, team_id, rank, name, credit, winPoint, losePoint, score };
}

// const rows = [
//   createData("A-1", "信義國小", 12, 24, 4, 5),
//   createData("A-2", "信義國小", 9.0, 37, 4, 5),
//   createData("A-3", "信義國小", 16.0, 24, 6, 0),
//   createData("A-4", "信義國小", 3.7, 67, 4, 3),
// ];

export default function RankTable({ datas = [], onUpdateOrder }) {
  const muiTheme = createTheme();

  const [blocks, setBlocks] = useState([]);

  // 處理傳進來的資料
  useEffect(() => {
    // console.log("datas", datas);
    const rows = datas.map((data) => {
      const {
        _id,
        credit,
        game_round,
        rank,
        team_id: { name, _id: team_id },
        total_win_point,
        total_win_score,
        total_lose_point,
      } = data;
      return createData(
        _id,
        team_id,
        `${game_round + "-" + rank}`,
        name,
        credit,
        total_win_point,
        total_lose_point,
        total_win_score
      );
    });

    // console.log("rows", rows);
    setBlocks([...rows]);
  }, [datas]);

  useEffect(() => {
    // console.log("blocks", blocks);
    const a = blocks.map((block) => {
      const { id, team_id } = block;

      return { id, team_id };
    });
    // console.log("a", a);
  }, [blocks]);

  const handleDrop = (draggedItemIndex, droppedItemIndex) => {
    const updatedBlocks = [...blocks];
    const [draggedItem] = updatedBlocks.splice(draggedItemIndex, 1);
    updatedBlocks.splice(droppedItemIndex, 0, draggedItem);
    setBlocks(updatedBlocks);
  };

  return (
    <>
      <div className="flex flex-col w-full h-max bg-white border-2 border-primary_content_bg_100">
        {/* 上方 Column */}
        <div className="flex w-full h-[3rem] border-b-2 border-primary_content_bg_100 items-center p-2">
          <div className="flex w-[10%] h-full">
            <span className="flex w-full h-full items-center"></span>
          </div>
          <div className="flex w-[90%] h-full justify-between">
            <span className="flex w-[5rem] h-full justify-end items-center"></span>
            <span className="flex w-[4rem] h-full justify-end items-center">
              積分
            </span>
            <span className="flex w-[4rem] h-full justify-end items-center">
              勝點
            </span>
            <span className="flex w-[4rem] h-full justify-end items-center">
              負點
            </span>
            <span className="flex w-[4rem] h-full justify-end items-center">
              總分
            </span>
          </div>
        </div>
        {/* 下方 datas */}
        <div className="flex w-full h-max">
          {/* rank 標籤 */}
          <div className="flex flex-col w-[10%] h-full border-r-2 border-primary_content_bg_100 items-center">
            {blocks.map((block, bIdx) => (
              <span
                key={bIdx}
                className={`flex w-max h-[2rem] ${
                  bIdx != blocks.length - 1 ? "border-b-2" : ""
                } border-primary_content_bg_100 items-center px-2 py-[1.5rem]`}
              >
                {"A-" + (bIdx + 1)}
              </span>
            ))}
          </div>
          {/* datas */}
          <div className="flex flex-col w-[90%] min-h-full">
            {blocks.map((row, index) => (
              <DraggableBlock
                key={index}
                data={row}
                index={index}
                onDrop={handleDrop}
              >
                <div
                  className={`flex w-full h-[2rem] hover:bg-primary_content_bg_100 text-base ${
                    index != blocks.length - 1 ? "border-b-2" : ""
                  }  border-primary_content_bg_100 justify-between items-center px-2 py-[1.5rem] cursor-pointer`}
                >
                  <div className="flex w-[5rem] h-full justify-center items-center">
                    {row.name}
                  </div>
                  <div className="flex w-[4rem] h-full justify-end items-center">
                    {row.credit}
                  </div>
                  <div className="flex w-[4rem] h-full justify-end items-center">
                    {row.winPoint}
                  </div>
                  <div className="flex w-[4rem] h-full justify-end items-center">
                    {row.losePoint}
                  </div>
                  <div className="flex w-[4rem] h-full justify-end items-center">
                    {row.score}
                  </div>
                </div>
              </DraggableBlock>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
