"use client";
import React, { useState, useEffect } from "react";

import {
  Bars3Icon,
  CalendarDaysIcon,
  FlagIcon,
  UserGroupIcon,
  UserIcon,
  TableCellsIcon,
  RectangleStackIcon,
  ArrowsPointingOutIcon,
  ClockIcon,
  EyeIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/solid";
import ViewTimelineOutlinedIcon from "@mui/icons-material/ViewTimelineOutlined";
import { useRouter } from "next/navigation.js";
import { usePathname } from "next/navigation.js";
import Link from "next/link.js";
import { getCookie, deleteCookie } from "cookies-next";

import {
  getNodeApi,
  postNodeApi,
  patchNodeApi,
  deleteNodeApi,
} from "@/lib/adminApi";

import { useRecoilState } from "recoil";
import { userEnabled } from "@/atoms/userEnabled";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathName = usePathname();
  const cookies_eventId = getCookie("event_id");
  const accessToken = getCookie("accessToken");

  const [schedulesMenu, setScheduleMenu] = useState(false);
  const [pathNameState, setPathNameState] = useState(false);
  // 檢查帳號是否儲值開通
  const [isuserEnabled, setIsuserEnabled] = useRecoilState(userEnabled);

  const [menus, setMenus] = useState([
    {
      name: "點數管理",
      icon: CurrencyDollarIcon,
      path: "/deposit",
    },
  ]);

  useEffect(() => {
    // setEventCookieState(!eventCookieState);
    //console.log("pathName", pathName);
    if (
      pathName == "/dashboard" ||
      pathName == "/deposit"
    ) {
      setPathNameState(false);
    } else {
      setPathNameState(true);
    }
  }, [pathName]);

  useEffect(() => {
    // console.log("cookies_eventId", cookies_eventId);
    if (isuserEnabled) {
      if (pathNameState) {
        setMenus([
          {
            name: "賽事管理",
            icon: FlagIcon,
            path: "/dashboard",
          },
          {
            name: "賽程管理",
            icon: CalendarDaysIcon,
            path: `/dashboard/schedules/overview/${cookies_eventId}`,
          },
          {
            name: "隊伍管理",
            icon: UserGroupIcon,
            path: `/dashboard/teams/setup`,
          },
          {
            name: "選手管理",
            icon: UserIcon,
            path: `/dashboard/players/setup`,
          },
          {
            name: "比賽管理",
            icon: TableCellsIcon,
            path: "/dashboard/games",
          },
          {
            name: "比賽排程",
            icon: ClockIcon,
            path: "/dashboard/games/overview/setup",
          },
          {
            name: "裁判總表",
            icon: RectangleStackIcon,
            path: "/dashboard/games/overview",
          },
          {
            name: "比賽監視器",
            icon: EyeIcon,
            path: "/dashboard/games/monitor",
          },
          {
            name: "比賽授權",
            icon: ArrowsPointingOutIcon,
            path: "/dashboard/teamSetup",
          },
          {
            name: "使用教學",
            icon: AcademicCapIcon,
            path: "/dashboard/tutorial",
          },
          {
            name: "點數管理",
            icon: CurrencyDollarIcon,
            path: "/deposit",
          },
        ]);
      } else {
        setMenus([
          {
            name: "賽事管理",
            icon: FlagIcon,
            path: "/dashboard",
          },
          {
            name: "點數管理",
            icon: CurrencyDollarIcon,
            path: "/deposit",
          },
        ]);
      }
    } else {
      setMenus([
        {
          name: "點數管理",
          icon: CurrencyDollarIcon,
          path: "/deposit",
        },
      ]);
    }
  }, [isuserEnabled, pathNameState]);

  // 沒有 accessToken 就強制轉首頁
  useEffect(() => {
    // console.log("accessToken", accessToken);s
    if (!accessToken) {
      deleteCookie("event_id");
      deleteCookie("event_name");

      setTimeout(() => {
        router.push("/");
      }, [1500]);
    }
  }, []);

  return (
    <div
      className={`flex flex-col ${
        isOpen ? "w-[18rem]" : "w-[4rem]"
      } h-full bg-primary_500 duration-500 text-gray-100 z-20 drop-shadow-[4px_0_4px_rgba(161,204,219,0.5)]`}
    >
      <div className={`flex h-[4rem] items-center px-2`}>
        <div
          className={`${
            isOpen
              ? "w-[70%] translate-x-0"
              : "w-0 opacity-0 translate-x-[-7rem] overflow-hidden"
          } flex justify-start duration-500`}
        >
          康凡賽務3.0
        </div>
        <div
          className={`flex ${
            isOpen ? "w-[30%] justify-end" : "w-[100%] justify-center"
          } duration-500`}
        >
          <Bars3Icon
            className="w-8 h-8 cursor-pointer"
            onClick={() => {
              setIsOpen(!isOpen);
            }}
          />
        </div>
      </div>
      <div
        className={`
            relative flex flex-col h-[100%] gap-4 pb-4 duration-500
          `}
      >
        {menus.map((i, idx) => {
          return idx <= menus.length - 1 ? (
            <div key={idx}>
              <Link
                key={idx}
                href={i.path}
                className={`flex h-[3rem] group gap-3.5 text-sm font-medium rounded-md px-2 py-2 items-cenoncter hover:bg-[#EAF2F6] hover:text-[#23B4C8] z-40`}
              >
                <div
                  className={`${!isOpen ? "translate-x-2" : ""} duration-500`}
                >
                  {/* 明顯是 icon */}
                  {React.createElement(i.icon, {
                    className: "w-8 h-8",
                  })}
                </div>
                {/* 固定的文字 */}
                <h2
                  className={`
                    whitespace-pre duration-500 ${
                      !isOpen && "opacity-0 translate-x-28 overflow-hidden"
                    } text-xl
                  `}
                >
                  {i.name}
                </h2>
                {/* 跳出來的 標籤 */}
                <h2
                  className={`${
                    isOpen && "hidden"
                  } absolute left-48 flex bg-white font-semibold whitespace-pre text-gray-900 rounded-md drop-shadow-lg px-0 py-0 w-0 overflow-hidden group-hover:px-2 group-hover:py-1 group-hover:left-14 group-hover:duration-75 group-hover:w-fit z-40`}
                >
                  {i.name}
                </h2>
              </Link>
              <Link
                className={`absolute flex left-0 bottom-0 ${
                  isOpen ? "w-[80%] translate-x-[1.625rem]" : "w-[80%]"
                } translate-x-[0.375rem] -translate-y-4 font-bold p-2 bg-primary_500 shadow-md hover:shadow-lg hover:transform hover:scale-110 hover:ring-2 ring-white hover:bg-primary_500 rounded-[5px] cursor-pointer duration-500 justify-center`}
                key={"logout"}
                href={"/login"}
                onClick={async () => {
                  await getNodeApi(`/auth/logout`);
                  deleteCookie("event_id");
                  deleteCookie("event_name");
                }}
              >
                登出
              </Link>
            </div>
          ) : (
            <Link
              className={`absolute flex left-0 bottom-0 ${
                isOpen ? "w-[80%] translate-x-[1.625rem]" : "w-[80%]"
              } translate-x-[0.375rem] -translate-y-4 font-bold p-2 bg-primary_500 shadow-md hover:shadow-lg hover:transform hover:scale-110 hover:ring-2 ring-white hover:bg-primary_500 rounded-[5px] cursor-pointer duration-500 justify-center`}
              key={"logout"}
              href={"/login"}
              onClick={async () => {
                await getNodeApi(`/auth/logout`);
                deleteCookie("event_id");
                deleteCookie("event_name");
              }}
            >
              登出
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default Sidebar;
