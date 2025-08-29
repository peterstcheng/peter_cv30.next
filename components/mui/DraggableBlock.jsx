"use client";
import React, { useState } from "react";

const DraggableBlock = ({ data, index, onDrop, children }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (e) => {
    setIsDragging(true);
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const draggedItemIndex = parseInt(e.dataTransfer.getData("text/plain"), 10);
    onDrop(draggedItemIndex, index);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`rounded opacity-100`}
    >
      {children}
    </div>
  );
};

export default DraggableBlock;
