"use client";
import React, { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
} from "@chakra-ui/react";

import { useRouter } from "next/navigation";

// icons
import LocalPoliceIcon from "@mui/icons-material/LocalPolice";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  p: 4,
};

export default function FunctionLockModal({
  isModalOpen = false,
  onClose = () => {},
}) {
  const router = useRouter();

  const [open, setOpen] = React.useState(false);

  const handleSubmit = () => {
    router.push("/deposit");
  };

  useEffect(() => {
    console.log("isModalOpen", isModalOpen);
    setOpen(isModalOpen);
  }, [isModalOpen]);

  return (
    <Modal isOpen={open} onClose={onClose}>
      <ModalOverlay />
      <ModalContent className="text-center w-[400px] bg-white border-[2px] border-black shadow-2xl p-4">
        <ModalHeader className="flex flex-col items-center">
          <LocalPoliceIcon className="w-[100px] h-[100px] text-amber-400 mb-4" />
          功能尚未開通
        </ModalHeader>
        <p className="text-gray-600 mb-5">請先進行儲值</p>
        <button
          className="flex w-full bg-primary_500 text-white rounded p-2 justify-center items-center"
          type="submit"
          onClick={handleSubmit}
        >
          <p className="inline-block px-2">前往儲值</p>
        </button>
      </ModalContent>
    </Modal>
  );
}
