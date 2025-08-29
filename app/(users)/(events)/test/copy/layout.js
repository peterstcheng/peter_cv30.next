"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image.js";
import { usePathname, useRouter } from "next/navigation.js";
import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/frontApi";
import { ChakraProvider } from "@chakra-ui/react";

export default function userLayout({ children, params }) {
  const pathName = usePathname();
  const router = useRouter();

  const [eventId, setEventId] = useState("");
  const [eventDatas, setEventDatas] = useState({});

  const [eventsList, setEventsList] = useState([]);

  const [schedulesList, setSchedulesList] = useState([]);
  const [selectScheduleId, setSelectScheduleId] = useState("");

  useEffect(() => {
    // console.log("111", params.eventId[1]);
    if (params.eventId[1]) setSelectScheduleId(params.eventId[1]);
  }, []);

  // 查詢 Event 資料
  useEffect(() => {
    // url 上的 eventId
    const urlEventId = params.eventId[0];
    // console.log("pa", params);

    async function httpFindEvent() {
      try {
        const dbEventDatas = await getNodeApi(
          `/api/events/users/${urlEventId}`
        );
        const datas = dbEventDatas.data.data;
        console.log("dbEventDatas", datas);
        setEventDatas({ ...datas });
      } catch (err) {
        console.log("err", err);
      }
    }
    async function httpFindSchedule() {
      try {
        const dbEventDatas = await getNodeApi(
          `/api/schedules/findall/${urlEventId}`
        );
        const datas = dbEventDatas.data.data;
        // console.log("schedules", datas);
        setSchedulesList([...datas]);
        // setSelectScheduleId(datas[0]._id);
      } catch (err) {
        console.log("err", err);
      }
    }

    if (urlEventId) {
      // httpFindEvent().then(router.push(`/events/${urlEventId}`));
      httpFindEvent();
      httpFindSchedule();
    }
  }, []);
  return (
    <section className="flex flex-col w-[100%] h-max justify-center items-center">
      <div className="flex flex-col w-[100%] h-[13.43rem] bg-primary_500 justify-center items-center lg:h-[25.6rem] px-2">
        <div className="relative flex flex-col w-[100%] h-[100%] justify-center items-center gap-2">
          {/* <Image
            alt="sport"
            src={eventDatas.sportType}
            width={300}
            height={300}
            className="w-[80px] h-[80px] lg:w-[200px] lg:h-[200px]"
            onClick={() => {
              onOpen();
            }}
          /> */}
          <h1 className="text-[16px] text-content_bg_0 text-center font-[700]">
            {eventDatas.name ? eventDatas.name : "尚未選擇賽事"}
          </h1>
          <span className="text-[12px] text-content_bg_0 text-center font-[200]">
            {eventDatas.organizer ? eventDatas.organizer : "賽事主辦方"}
          </span>
          <div className="absolute bottom-[-1rem] left-[50%] translate-x-[-50%] w-[80%] h-[2rem] lg:w-[20%] z-10">
            <select
              className="w-[100%] h-[100%] border-[1px] border-content_bg_200 px-2"
              value={selectScheduleId}
              onChange={(e) => {
                if (params.eventId[1]) {
                  router.push(`/events/${params.eventId[0]}/${e.target.value}`);
                } else {
                  router.push(`${pathName}/${e.target.value}`);
                }
                // console.log("path", pathName, "fff");
              }}
            >
              <option value={""}>{"請選擇賽程"}</option>
              {schedulesList.map((schedule, sIdx) => (
                <option
                  key={sIdx}
                  value={schedule._id}
                  // selected={selectScheduleId == schedule._id}
                >
                  {schedule.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="flex flex-col w-[100%] lg:w-[450px] h-max justify-center items-center">
        <ChakraProvider>{children}</ChakraProvider>
      </div>
    </section>
  );
}
