"use client";
import React from "react";
import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
} from "@chakra-ui/react";

function CreateTime() {
  // 時間序列 Modal
  const {
    isOpen: isCreateTimeModalOpen,
    onOpen: onCreateTimeModalOpen,
    onClose: onCreateTimeModalClose,
  } = useDisclosure();
  return (
    <Modal isOpen={isCreateTimeModalOpen} onClose={onCreateTimeModalClose}>
      <ModalOverlay />
      <ModalContent backgroundColor="#F7F7F7">
        <ModalHeader>
          <div className="flex gap-2">
            <p>時間</p>
          </div>
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <div className="flex flex-col w-full text-text_color_300 gap-4">
            time
          </div>
        </ModalBody>
        <ModalFooter className="gap-4">
          <Button
            backgroundColor="white"
            className="h-[2.5rem] bg-content_bg_0 text-primary_500 border-[1px] border-primary_500 rounded-[5px] gap-2"
            onClick={() => {
              onCreateTimeModalClose();
            }}
          >
            <XMarkIcon className="w-6 h-6" />
            <p>取消</p>
          </Button>
          <Button
            backgroundColor="#23B4CB"
            className="h-[2.5rem] text-content_bg_0 rounded-[5px] border-[1px] border-primary_200 gap-2 hover:bg-primary_200 hover:border-primary_500 hover:text-primary_500"
            onClick={() => {
              // console.log("up", updateTeamsList);
              onCreateTimeModalClose();
            }}
          >
            <CheckIcon className="w-6 h-6" />
            <p>儲存</p>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default CreateTime;
