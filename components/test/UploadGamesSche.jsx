"use client";
import React, { useState } from "react";
import { getCookie } from "cookies-next";

const UploadPage = ({ typesGroupIndex, onUpdateData }) => {
  const eventId = getCookie("event_id");
  const [file, setFile] = useState(null);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleSubmit = async () => {
    try {
      console.log("doUpload");
      const formData = new FormData();
      formData.append("file", file);
      formData.append("typesGroupIndex", typesGroupIndex);

      await fetch(
        `https://3.0.web.node.convensports.com/api/upload/uploadGamesExcel/${eventId}`,
        // `http://localhost:3001/api/upload/uploadGamesExcel/${eventId}`,
        {
          method: "POST",
          body: formData,
        }
      );
      onUpdateData();
    } catch (error) {
      console.error("上傳失敗:", error);
      // 在這裡處理錯誤
    }
  };

  // 下載範例檔目前未使用
  const handleDownload = async () => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `https://3.0.web.node.convensports.com/api/upload/downloadSchedule/${eventId}`,
        // `http://localhost:3001/api/upload/downloadSchedule/${eventId}`,
        {
          method: "GET", // 或者你服務器端默認接受 GET 請求
          // 如果有其他 headers 或者 body，可以在這裡添加
        }
      );

      // 確認響應是成功的
      if (!response.ok) {
        throw new Error("下載失敗");
      }

      // 將響應轉換為 Blob
      const blob = await response.blob();

      // 創建一個 URL 來下載這個文件
      const url = window.URL.createObjectURL(blob);

      // 創建一個隱藏的 <a> 元素來觸發下載
      const a = document.createElement("a");
      a.href = url;
      a.download = "schedules.xlsx";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("下載失敗:", error);
      // 在這裡處理錯誤
    }
  };

  return (
    <div className="flex gap-2 items-center">
      {/* <div className="flex gap-2 mr-[5rem] items-center">
        <span className="font-bold">下載匯入資料格式</span>
        <button
          className="border-[1px] border-black rounded font-bold p-1"
          onClick={handleDownload}
        >
          下載
        </button>
      </div> */}
      <span className="font-bold">匯入資料</span>
      <input type="file" className="w-[15rem]" onChange={handleFileChange} />
      <button
        className="border-[1px] border-black rounded font-bold p-1"
        onClick={handleSubmit}
      >
        上傳
      </button>
    </div>
  );
};

export default UploadPage;
