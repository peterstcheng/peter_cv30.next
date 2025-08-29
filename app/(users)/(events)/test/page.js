"use client";
import React, { useState } from "react";
import DDModal from "@/components/mui/DragAndDropList/DDDrawer";

const DragAndDropList = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex justify-center items-center w-screen h-screen bg-blue-100">
      {/* 按鈕用於開啟 Modal */}
      <button
        onClick={() => setOpen(true)}
        className="px-4 py-2 bg-blue-500 text-white rounded shadow"
      >
        開啟拖曳清單
      </button>

      {/* Modal 組件 */}
      <DDModal open={open} handleClose={() => setOpen(false)} />
    </div>
  );
};

export default DragAndDropList;
