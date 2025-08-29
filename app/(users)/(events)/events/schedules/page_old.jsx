"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image.js";

import TypeGroupBlock from "@/components/user/search/schedules/TypeGroupBlock.jsx";
import AutoInputSelect4SearchBySchedule from "@/components/mui/AutoInputSelect4SearchBySchedule.jsx";

import RankTable from "@/components/user/search/ranks/RankTable.jsx";
import RankBlock from "@/components/user/search/ranks/RankBlock.jsx";

import { getNodeApi } from "@/lib/frontApi";
import { getCookie } from "cookies-next";

function page() {
  const event_id = getCookie("userEventId");
  // schedule datas
  const [scheduleDatas, setScheduleDatas] = useState([]);
  // selected schedule
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  // typeGroup datas
  const [typeGroupDatas, setTypeGroupDatas] = useState([]);
  // selected typeGroup
  const [selectedTypeGroup, setSelectedTypeGroup] = useState(null);

  // games
  const [gameDatas, setGameDatas] = useState([]);

  useEffect(() => {
    // use getNodeApi to get data
    async function httpFindAllSchedule() {
      try {
        const schedules = await getNodeApi(
          `/api/schedules/findAll/${event_id}`
        );
        const datas = schedules.data.data.reverse();
        datas.sort((a, b) => a.name.localeCompare(b.name));
        // console.log("datas", datas);

        const formatSchedules = datas.map((data, idx) => ({
          _id: data._id,
          name: data.name,
          type: "schedule",
        }));
        // console.log("formatSchedules", formatSchedules);
        setScheduleDatas([...formatSchedules]);
        setSelectedSchedule(formatSchedules[0]);
      } catch (err) {
        console.log(err);
        // toast({
        //   title: "獲取賽程失敗",
        //   description: "請稍後重新嘗試",
        //   position: "top-right",
        //   status: "warning",
        //   duration: 3000,
        //   isClosable: true,
        // });
      }
    }
    httpFindAllSchedule();
  }, [event_id]);

  useEffect(() => {
    // use getNodeApi to get data
    async function httpFindAllTypeGroup() {
      try {
        const typeGroups = await getNodeApi(
          `/api/typesGroup/bySchedule/${selectedSchedule._id}`
        );
        const datas = typeGroups.data.data;
        // datas.sort((a, b) => a.name.localeCompare(b.name));
        // console.log("datas", datas);

        const formatTypeGroups = datas.map((data, idx) => ({
          _id: data._id,
          name: data.name,
          type: "typeGroup",
        }));
        // console.log("formatTypeGroups", formatTypeGroups);
        setTypeGroupDatas([...formatTypeGroups]);
        setSelectedTypeGroup(formatTypeGroups[0]);
      } catch (err) {
        console.log(err);
        // toast({
        //   title: "獲取賽程失敗",
        //   description: "請稍後重新嘗試",
        //   position: "top-right",
        //   status: "warning",
        //   duration: 3000,
        //   isClosable: true,
        // });
      }
    }
    if (selectedSchedule) {
      httpFindAllTypeGroup();
    }
  }, [selectedSchedule]);

  // 使用 getNodeApi(`/api/games/byTypesGroupForShow/${selectedTypeGroup._id}`);
  useEffect(() => {
    // use getNodeApi to get data
    async function httpFindAllTypeGroup() {
      try {
        const typeGroups = await getNodeApi(
          `/api/games/byTypesGroupForShow/${selectedTypeGroup._id}`
        );
        const datas = typeGroups.data.data;
        // datas.sort((a, b) => a.name.localeCompare(b.name));
        // console.log("datas", datas);
        setGameDatas([...datas]);
      } catch (err) {
        console.log(err);
        // toast({
        //   title: "獲取賽程失敗",
        //   description: "請稍後重新嘗試",
        //   position: "top-right",
        //   status: "warning",
        //   duration: 3000,
        //   isClosable: true,
        // });
      }
    }
    if (selectedSchedule) {
      httpFindAllTypeGroup();
    }
  }, [selectedTypeGroup]);

  // handle select schedule
  const handleSelectSchedule = (type, newValue) => {
    // console.log("selectedSchedule", newValue);
    newValue.name = newValue.label;
    setSelectedSchedule(newValue);
  };

  // handle select typeGroup
  const handleSelectTypeGroup = (type, newValue) => {
    // console.log("selectedTypeGroup", newValue);
    newValue.name = newValue.label;
    setSelectedTypeGroup(newValue);
  };

  return (
    <div className="flex flex-col w-full h-max max-h-full overflow-auto px-4 py-2 gap-8">
      <div className="flex flex-col w-full my-2 gap-4">
        <AutoInputSelect4SearchBySchedule
          optiondatas={[...scheduleDatas]}
          placeholder="請選擇賽程"
          defaultValue={selectedSchedule ? selectedSchedule.name : ""}
          handleChange={handleSelectSchedule}
        />
        <AutoInputSelect4SearchBySchedule
          optiondatas={[...typeGroupDatas]}
          placeholder="請選擇組別"
          defaultValue={selectedTypeGroup ? selectedTypeGroup.name : ""}
          handleChange={handleSelectTypeGroup}
        />
      </div>
      {gameDatas.length != 0 ? (
        gameDatas.map((g, gId) => (
          <div key={gId} className="flex flex-col w-full h-max">
            <div name={g.name} className="flex w-full gap-2 mb-4 items-center">
              {/* <p>Icon</p> */}
              {g.group_type_image ? (
                <Image
                  src={g.group_type_image}
                  alt="ko"
                  width={32}
                  height={32}
                  className="w-8 h-8"
                />
              ) : null}
              <p className="text-xl font-bold">{g.name}</p>
            </div>
            <div className="flex flex-col w-full h-max gap-4">
              <RankBlock gamesGroup_id={g.gamesGroup_id} />
              {g.datas.map((d, dId) => (
                <TypeGroupBlock
                  key={dId}
                  roundName={
                    d.roundValue
                      ? `第 ${dId + 1} 輪 ： ${d.roundValue * 2} 進 ${
                          d.roundValue
                        } `
                      : "循環賽"
                  }
                  games={[...d.games]}
                />
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="flex w-full h-full justify-center items-center">
          <p>尚無賽程資料</p>
        </div>
      )}
    </div>
  );
}

export default page;
