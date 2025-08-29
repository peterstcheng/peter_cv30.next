"use client";
import React, {
  useEffect,
  useState,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";

import { getCookie, setCookie } from "cookies-next";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";
import { transition } from "@chakra-ui/react";

const Lottery = forwardRef(
  ({ count, gamesGroup_id, schedule_id, dataSaved }, ref) => {
    const symbolsRef = useRef([]);
    const symbolRef = useRef(null);

    // 在 useImperativeHandle 中提供要給父組件調用的function及state
    useImperativeHandle(ref, () => ({
      spin: () => {
        spin();
      },
      selectedTeams: tempRoundSelectedTeams,
    }));

    const [teams, setTeams] = useState([]); // 所有隊伍
    const [allSelectedTeams, setAllSelectedTeams] = useState([
      {
        _id: "646348b61d20426d69215271",
        name: "????",
      },
    ]); // 所有已排定之隊伍

    const [roundSelectedTeams, setRoundSelectedTeams] = useState([]); // 已手動排入本輪之隊伍
    const [tempRoundSelectedTeams, setTempRoundSelectedTeams] = useState([]); // 目前本輪之隊伍
    const [duration, setDuration] = useState(0);

    const transitionEndCount = useRef(0); // 記錄已觸發的 transitionend 次數
    const [isSpinning, setIsSpinning] = useState(false); // 防止重複點擊的旗標

    const [numBoxes, setNumBoxes] = useState(0); // 顯示的格子數
    const [boxes, setBoxes] = useState([]); // 依照格子數生成的array
    const [offsetTop, setOffsetTop] = useState([0, 0, 0]); // 儲存每個格子的offsetTop

    const [isCopy, setIsCopy] = useState(false);

    const symbolHeight = 80;

    useEffect(() => {
      // 查詢隊伍清單
      const fetchTeams = async () => {
        const teamsData = await getNodeApi(
          `/api/teams/bySchedule/${schedule_id}`
        );
        const datas = teamsData.data.data;
        const formatTeams = datas.map((data, idx) => ({
          _id: data._id,
          name: data.name,
        }));

        // 在最前方加入一個預設空隊伍(用來做為初始值)
        formatTeams.unshift({
          _id: "646348b61d20426d69215271",
          name: "????",
        });

        console.log("fetchTeams", formatTeams);
        if (formatTeams) {
          setTeams(formatTeams);
        }
      };

      // 查詢本輪已排的隊伍
      const fetchRoundSelectedTeams = async () => {
        try {
          const gameTeamIndex = await getNodeApi(
            `/api/games/byGamesGroup/cycleTeamIndex/${gamesGroup_id}`
          );
          const roundSelectedTeams = Object.values(gameTeamIndex.data.data);
          setRoundSelectedTeams(roundSelectedTeams);
        } catch (err) {
          console.log("err", err);
        }
      };

      // 查詢尚未排入的隊伍
      const fetchAssignedTeams = async () => {
        const teamsData = await getNodeApi(
          `/api/teams/assigned/bySchedule/${schedule_id}`
        );
        const datas = teamsData.data.data;
        const formatTeams = datas.map((data, idx) => ({
          _id: data._id,
          name: data.name,
        }));

        // 在最前方加入一個預設空隊伍(用來做為初始值)
        formatTeams.unshift({
          _id: "646348b61d20426d69215271",
          name: "????",
        });
        console.log("fetchAssignedTeams", formatTeams);
        if (formatTeams) {
          setAllSelectedTeams(formatTeams);
        }
      };

      fetchTeams();
      fetchRoundSelectedTeams();
      fetchAssignedTeams();
    }, [gamesGroup_id, schedule_id]);

    const spin = () => {
      if (isSpinning || dataSaved) {
        // 如果正在抽籤，或是已經儲存則阻止後續操作
        return;
      }

      // 設置抽籤過程中為正在抽籤
      setIsSpinning(true);
      transitionEndCount.current = 0;

      // 根據要抽籤的名單數量計算動畫時間
      const duration = teams.length * 100;
      setDuration(duration);

      // 用來儲存選中的隊伍
      const newRoundSelectedTeams = [...roundSelectedTeams];
      const newAllSelectedTeams = [allSelectedTeams, roundSelectedTeams].flat(); //

      let newLotteryCount = 0;
      for (let i = 0; i < numBoxes; i++) {
        if (roundSelectedTeams[i].name !== "") continue;
        newLotteryCount++;

        // 從未選中過的隊伍中隨機抽取隊伍
        const availableTeams = teams.filter(
          (team) =>
            !newAllSelectedTeams.some(
              (selectedTeam) => selectedTeam._id === team._id
            )
        ); // 更新 availableTeams，過濾已選隊伍

        if (availableTeams.length === 0) {
          console.log("沒有更多可選擇的隊伍了！");
          return; // 如果所有隊伍都已經選過，退出循環
        }

        const randomIndex = Math.floor(Math.random() * availableTeams.length);
        const selectedTeam = availableTeams[randomIndex];

        // 反查隊伍在原陣列(所有隊伍)中的編號
        const originalIndex = teams.findIndex(
          (team) => team._id === selectedTeam._id
        );

        if (originalIndex === -1) continue;

        newRoundSelectedTeams[i] = selectedTeam;
        newAllSelectedTeams.push(selectedTeam); // 避免同次抽籤抽到重複的

        // 計算滾動偏移 (為了讓選中位置相近的隊伍時的動畫不要太短以及滾動時的方向性，多複製了一份隊伍內容，讓它至少可以移動滾過整輪。
        // isCopy: 判斷目前位置是在複製的內容上或是原本的位置
        const offset =
          -(originalIndex + (teams.length - 1) * isCopy) * symbolHeight;

        // 更新 offsetTop 時，保證是基於前一個狀態來更新的
        setOffsetTop((prevOffsets) => {
          const updatedOffsets = [...prevOffsets];
          updatedOffsets[i] = offset;
          return updatedOffsets;
        });

        // 模擬過渡結束後的處理
        const handleTransitionEnd = () => {
          transitionEndCount.current += 1; // 每次 transitionend 觸發時增加計數

          // 如果所有 transition 都完成了，則設置 isSpinning 為 false
          if (transitionEndCount.current === newLotteryCount) {
            setIsSpinning(false); // 所有過渡結束後，將 isSpinning 設回 false
            setIsCopy(!isCopy); // 可以執行其他邏輯
          }
        };

        const symbols = symbolsRef[i]; // 獲取 DOM 元素
        symbols.addEventListener("transitionend", handleTransitionEnd, {
          once: true,
        });
      }

      setTempRoundSelectedTeams(newRoundSelectedTeams);

      // 清理事件監聽器，避免內存洩漏
      return () => {
        const symbols = symbolsRef[i];
        if (symbols) {
          for (let i = 0; i < numBoxes; i++) {
            symbols.removeEventListener("transitionend", handleTransitionEnd);
          }
        }
      };
    };

    useEffect(() => {
      // 根據輸入的數字來設定顯示的格子數量
      setNumBoxes(count);
      // 設定顯示的格子數量
      setBoxes(new Array(count).fill(""));
      // 預設offsetTop 0
      setOffsetTop(new Array(count).fill(0));

      // 顯示已填入之隊伍
      if (roundSelectedTeams.length > 0) {
        roundSelectedTeams.map((roundSelectedTeam, idx) => {
          if (roundSelectedTeam.name === "") return;
          const teamIndex = teams.findIndex(
            (team) => team._id === roundSelectedTeam._id
          );
          const offset = -(teamIndex + (teams.length - 1)) * symbolHeight;
          setOffsetTop((prevOffsets) => {
            const updatedOffsets = [...prevOffsets];
            updatedOffsets[idx] = offset;
            return updatedOffsets;
          });
        });
      }
    }, [roundSelectedTeams, teams]);

    return (
      <div className="flex h-full">
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="flex justify-center items-center mb-5">
            {boxes.map((_, boxIdx) => (
              <div
                className={`w-[200px] h-[${symbolHeight}px] border-[1px] mx-2 rounded inline-block overflow-hidden relative shadow-inner`}
              >
                {/* symbols */}

                <div
                  ref={(el) => (symbolsRef[boxIdx] = el)}
                  className={`font-[700] absolute left-0 transition-[top] ease-in-out ${
                    dataSaved ? "text-red-600" : ""
                  }`}
                  style={{
                    transitionDuration: `${duration}ms`,
                    top: `${offsetTop[boxIdx]}px`,
                  }}
                >
                  {teams.map((team, teamIdx) => {
                    return (
                      // symbol
                      <div
                        key={`${boxIdx}_${teamIdx}`}
                        className={`w-[200px] h-[${symbolHeight}px] text-[2rem] text-center pt-4 `}
                      >
                        {team.name}
                      </div>
                    );
                  })}
                  {/* 複製品，用來讓滾輪多轉一輪 */}
                  {teams
                    .filter((team, index) => index !== 0)
                    .map((team, teamIdx) => {
                      return (
                        // symbol
                        <div
                          ref={symbolRef}
                          key={`${boxIdx}_${teamIdx}_copy`}
                          className={`w-[200px] h-[${symbolHeight}px] text-[2rem] text-center pt-4`}
                        >
                          {team.name}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
);

export default Lottery;
