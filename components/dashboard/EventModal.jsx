"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";

import {
  Input,
  Select,
  Button,
  Textarea,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  FormControl,
  FormLabel,
  ModalCloseButton,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";

function EventModal({}) {
  return (
    <>
      <Modal isOpen={isCreateOpen} onClose={handleModelClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>創建賽事</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <div className="flex flex-col gap-2">
                <div className="flex flex-col">
                  <FormLabel color="#657280">賽事名稱</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥邀請賽"
                    onChange={(e) => {
                      handleInput("name", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">主辦單位</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥集團"
                    onChange={(e) => {
                      handleInput("organizer", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動地點</FormLabel>
                  <Input
                    type="text"
                    placeholder="ex. 水哥運動中心"
                    onChange={(e) => {
                      handleInput("address", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">場地數量</FormLabel>
                  <Input
                    type="number"
                    placeholder="ex. 6"
                    onChange={(e) => {
                      handleInput("place", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">運動種類</FormLabel>
                  <Select
                    onChange={(e) => {
                      handleInput("sportType", e.target.value);
                    }}
                  >
                    <option disabled>請選擇運動種類</option>
                    <option>羽球</option>
                    <option>桌球</option>
                    <option>飛鏢</option>
                  </Select>
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動開始日期</FormLabel>
                  <Input
                    type="date"
                    onChange={(e) => {
                      handleInput("start", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">活動結束日期</FormLabel>
                  <Input
                    type="date"
                    onChange={(e) => {
                      handleInput("end", e.target.value);
                    }}
                  />
                </div>
                <div className="flex flex-col">
                  <FormLabel color="#657280">賽事簡介</FormLabel>
                  <Textarea
                    onChange={(e) => {
                      handleInput("intro", e.target.value);
                    }}
                  />
                </div>
                <div className="flex gap-2">
                  <div
                    className={`relative w-[30px] h-[18px] lg:w-[40px] lg:h-[24px] ${
                      !createEventIsPublic
                        ? "bg-content_bg_200"
                        : "bg-primary_500"
                    } rounded-[18px] shadow-[inset_0_0_2px_0_rgba(0,0,0,0.5)] cursor-pointer`}
                    onClick={() => {
                      setCreateEventIsPublic(!createEventIsPublic);
                    }}
                  >
                    <button
                      className={`absolute top-[3px] left-[3px] lg:top-[4px] lg:left-[4px] w-3 h-3 lg:w-4 lg:h-4 rounded-[100%] ${
                        !createEventIsPublic
                          ? "bg-content_bg_100"
                          : "bg-primary_200 translate-x-[0.75rem] lg:translate-x-[1rem]"
                      } duration-500`}
                    />
                  </div>
                  <p>是否公開賽事</p>
                </div>
              </div>
            </FormControl>
          </ModalBody>

          <ModalFooter>
            <Button
              variant="ghost"
              w="93px"
              h="40px"
              border="1px"
              borderColor="#23B4CB"
              color="#23B4CB"
              className="gap-2"
              mr={3}
              onClick={handleModelClose}
            >
              <XMarkIcon className="w-4 h-4" />
              <p>取消</p>
            </Button>
            <Button
              variant="ghost"
              w="93px"
              h="40px"
              backgroundColor="#23B4CB"
              color="white"
              className="gap-2"
              _hover={{
                backgroundColor: "#C7EFF1",
                border: "1px",
                borderColor: "#23B4CB",
                color: "#23B4CB",
              }}
              onClick={() => {
                handleSubmitNewEvent();
              }}
            >
              <CheckIcon className="w-4 h-4" />
              <p>儲存</p>
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
}

export default EventModal;
