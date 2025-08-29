"use client";
import React from "react";
import svgPaths from "@/utils/svgPaths.js";

function StatusButton({ gameStatus, currentStatus, text, onClick }) {
  const isActive = gameStatus === currentStatus;
  const bgColor = isActive
    ? "bg-primary_500 text-white"
    : "bg-content_bg_0 text-text_color_100";
  const iconColor = isActive ? "#FFFFFF" : "#DBDBDB";
  const iconPath = svgPaths[currentStatus];

  return (
    <div
      className={`flex flex-col w-[33%] h-[6rem] ${bgColor} border-[1px] border-content_bg_200 rounded-[5px] justify-center items-center cursor-pointer`}
      onClick={onClick}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 使用 iconPath 參數來動態顯示圖標 */}
        {iconPath.map((d, index) => (
          <path key={index} d={d} fill={iconColor} />
        ))}
      </svg>
      <p>{text}</p>
    </div>
  );
}

export default StatusButton;
