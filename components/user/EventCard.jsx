"use client";
import React, { useEffect } from "react";
import Image from "next/image.js";
import { useRouter } from "next/navigation.js";

import { setCookie, deleteCookie } from "cookies-next";

import {
  BuildingLibraryIcon,
  BuildingOffice2Icon,
  ClockIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";

function EventCard({
  id,
  name,
  organizer,
  start_date,
  end_date,
  address,
  sportIconPath,
}) {
  const router = useRouter();

  useEffect(() => {
    deleteCookie("userEventId");
    deleteCookie("userEventName");
  }, []);

  return (
    <div
      className="flex flex-col w-[100%] h-max bg-white rounded-[5px] shadow-eventCard"
      onClick={() => {
        router.push(`/events/current_match?eventId=${id}`);
        setCookie("userEventId", id);
        setCookie("userEventName", name);
      }}
    >
      <div className="w-full h-[10px] rounded-tr-[5px] rounded-tl-[5px] bg-subcolor_500"></div>
      <div className="flex w-full h-max px-5 py-5 gap-1">
        <div className="flex flex-col w-[80%] h-max text-xs gap-1">
          <div className="text-lg font-bold">{name}</div>
          <div className="flex gap-1 items-center">
            <BuildingOffice2Icon className="w-4 h-4" />
            <p>主辦單位：{organizer}</p>
          </div>
          <div className="flex gap-1 items-center">
            <ClockIcon className="w-4 h-4" />
            <p>活動日期：{start_date + " 至 " + end_date}</p>
          </div>
          <div className="flex gap-1 items-center">
            <MapPinIcon className="w-4 h-4" />
            <p>活動地點：{address}</p>
          </div>
        </div>
        <div
          className="flex flex-col w-[20%] h-[100
        %] justify-center items-center"
        >
          <Image
            priority
            alt="sport"
            // 2024.08.06 chou 更新 圖片改用傳入的路徑
            src={`${process.env.NEXT_PUBLIC_BASE_PATH}${sportIconPath}`}
            width={200}
            height={200}
          />
        </div>
      </div>
    </div>
  );
}

export default EventCard;
