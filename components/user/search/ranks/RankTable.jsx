"use client";
import React, { useState, useEffect, useCallback } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

// socket 相關
import { useRecoilState, useRecoilValue } from "recoil";
import webSocket from "socket.io-client";
import { defaultSocket } from "@/atoms/socket.js";
import { getNodeApi } from "@/lib/frontApi";
import TruncateText from "@/components/dashboard/text/TruncateText.jsx";

function RankTable({ gamesGroup_id = "" }) {
  const muiTheme = createTheme();

  // rows
  const [rows, setRows] = useState([]);

  const [isNeedUpdate, setIsNeedUpdate] = useState(false);

  // web socket 區域

  const [ws, setWs] = useState(null);
  // socket url
  const socketUrl = useRecoilValue(defaultSocket);

  // socket start
  const connectWebSocket = useCallback(() => {
    if (!ws) {
      setWs(new webSocket(`${socketUrl}`));
    }
  }, [ws]);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [connectWebSocket, ws]);

  useEffect(() => {
    if (ws) {
      //連線成功在 console 中打印訊息
      console.log("success connect!");
      //設定監聽
      initWebSocket();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ws]);

  // WebSocket 初始化與事件監聽
  const initWebSocket = () => {
    if (ws) {
      ws.on("rankUpdated", (data) => {
        console.log("rankUpdated", isNeedUpdate);
        setIsNeedUpdate((prev) => !prev);
      });

      return () => {
        ws.off("rankUpdated");
      };
    }
  };

  // console.log("gamesGroup_id", gamesGroup_id);

  useEffect(() => {
    // use getNodeApi to get data
    async function httpFindGameRankbyGamesGroupId() {
      try {
        const gameRank = await getNodeApi(
          `/api/ranks/byGamesGroup/${gamesGroup_id}`
        );
        const datas = gameRank.data.data;
        console.log("datas", datas);
        // format datas
        const formatDatas = datas.map((data, idx) => ({
          rank: data.rank,
          teamName: data.team_id.name,
          players: data.players,
          credit: data.credit,
          totalDrawCount: data.total_draw_count,
          totalWinPoint: data.total_win_point,
          totalLosePoint: data.total_lose_point,
          totalWinScore: data.total_win_score,
          totalLoseScore: data.total_lose_score,
        }));
        // console.log("formatDatas", formatDatas);
        setTimeout(() => {
          // sort by rank
          formatDatas.sort((a, b) => a.rank - b.rank);
          setRows([...formatDatas]);
        }, 1000);
      } catch (err) {
        console.log(err);
      }
    }
    httpFindGameRankbyGamesGroupId();
  }, [gamesGroup_id, isNeedUpdate]);

  return (
    <ThemeProvider theme={muiTheme}>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: "10%" }}>排名</TableCell>
              <TableCell sx={{ width: "20%" }}>隊伍名稱</TableCell>
              <TableCell sx={{ width: "15%" }} align="center">
                積分
              </TableCell>
              <TableCell sx={{ width: "15%" }} align="center">
                勝點
              </TableCell>
              <TableCell sx={{ width: "15%" }} align="center">
                負點
              </TableCell>
              <TableCell sx={{ width: "15%" }} align="center">
                總得分
              </TableCell>
              <TableCell sx={{ width: "15%" }} align="center">
                總失分
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rId) => (
              <TableRow
                key={rId}
                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
              >
                <TableCell component="th" scope="row" sx={{ width: "10%" }}>
                  {row.rank}
                </TableCell>
                <TableCell sx={{ width: "20%" }}>
                  <TruncateText
                    text={
                      row.teamName +
                      (row.players && row.players.some((p) => p.name?.trim())
                        ? ` (${row.players
                            .map((p) => p.name)
                            .filter(Boolean)
                            .join(", ")})`
                        : "")
                    }
                    maxWidth="100px"
                  />
                </TableCell>
                <TableCell sx={{ width: "15%" }} align="center">
                  {row.credit}
                </TableCell>
                <TableCell sx={{ width: "15%" }} align="center">
                  {row.totalWinPoint}
                </TableCell>
                <TableCell sx={{ width: "15%" }} align="center">
                  {row.totalLosePoint}
                </TableCell>
                <TableCell sx={{ width: "15%" }} align="center">
                  {row.totalWinScore}
                </TableCell>
                <TableCell sx={{ width: "15%" }} align="center">
                  {row.totalLoseScore}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </ThemeProvider>
  );
}

export default RankTable;
