"use client";
import React, { useState } from "react";

function Upload() {
  const [csvData, setCsvData] = useState(null);

  const handleFileUpload = async (e) => {
    try {
      const file = e.target.files[0];

      if (!file) {
        return;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        // 讀取上傳的CSV文件内容
        const fileData = event.target.result;

        // 將CSV数据存儲再狀態中，以便在頁面上顯示
        setCsvData(fileData);
      };

      reader.readAsText(file);

      const formData = new FormData();
      formData.append("csvFile", file);
      // 發送文件到 Express API
      // const response = await fetch("http://localhost:3001/api/upload", {
        const response = await fetch("http://3.0.node.convensports.com/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        console.log("文件上傳成功");
      } else {
        console.error("上傳文件失敗");
      }
    } catch (error) {
      console.error("處理上傳文件時發生錯誤:", error);
    }
  };

  return (
    <div className="bg-red-100">
      <h1>上傳的CSV文件</h1>
      <label
        className="bg-blue-500 hover:bg-blue-700 text-white py-2 px-4 rounded cursor-pointer"
        htmlFor="fileInput"
      >
        <div className="w-11 bg-slate-600">上傳文件</div>
      </label>
      <input
        style={{ display: "none" }}
        id="fileInput"
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
      />

      {csvData && (
        <div>
          <h2>上傳的CSV數據：</h2>
          <pre>{csvData}</pre>
        </div>
      )}
    </div>
  );
}

export default Upload;
