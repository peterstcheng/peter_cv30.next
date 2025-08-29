"use client";
import React, { forwardRef, useRef, useEffect, useState } from "react";

import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useToast,
  useDisclosure,
  Drawer,
  DrawerBody,
  DrawerOverlay,
  DrawerContent,
  FormControl,
  FormLabel,
  Input,
  Select,
  Textarea,
  Button,
} from "@chakra-ui/react";
import { XMarkIcon, PencilIcon, CheckIcon } from "@heroicons/react/24/outline";
import { FlagIcon, ArrowRightIcon } from "@heroicons/react/24/solid";
import { Home, Filter, Conditioner } from "@icon-park/react";

import CheckboxesGroup from "@/components/mui/CheckBoxGroup.jsx";
import StatusButton from "@/components/dashboard/overview/game/statusButton.js";
import AutoInputSelect from "@/components/mui/AutoInputSelect.jsx";

function GameTimeAndPlaceFilterModal({
  isModalOpen,
  onModalClose,
  dateOption = [],
  placeOption = [
    {
      name: "場地名稱",
      place_index: 100,
      state: 100,
      isCheck: true,
    },
  ],
  nowDateIndex = 0,
  nowPlaceArr = [],
  filterDateChange,
  filterPlaceChange,
}) {
  return (
    <Modal
      isOpen={isModalOpen}
      onClose={onModalClose}
      scrollBehavior={"inside"}
    >
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>篩選比賽</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl>
            <div className="flex flex-col w-full h-full max-h-full overflow-y-auto gap-2 pb-2">
              <div className="flex w-full h-max gap-2 items-center">
                <Filter />
                <span className="text-xs font-bold">依賽事日期篩選比賽</span>
              </div>
              <div className="flex w-full h-max bg-red-100 gap-2 items-center">
                <AutoInputSelect
                  datas={[...dateOption]}
                  placeholder="依賽事日期篩選比賽"
                  isSelect
                  defaultValue={dateOption[nowDateIndex].name}
                  onChange={filterDateChange}
                />
              </div>
              {/* <div className="flex w-full h-max gap-2 items-center">
                <Filter />
                <span className="text-xs font-bold">依進度篩選</span>
              </div>
              <div className="flex w-full h-max gap-2 items-center">
                <CheckboxesGroup datas={[...stateOption]} />
              </div> */}
              <div className="flex w-full h-[2rem] gap-2 items-center">
                <Filter />
                <span className="text-xs font-bold">依場地篩選比賽</span>
              </div>
              <div className="flex w-full h-max gap-2 pl-5 items-center">
                <CheckboxesGroup
                  datas={[...placeOption]}
                  nowPlaceArr={[...nowPlaceArr]}
                  onFilterChange={filterPlaceChange}
                />
              </div>
            </div>
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <div className="flex w-full justify-between items-center">
            {/* <div>
              <Button
                variant="ghost"
                w="123px"
                h="40px"
                border="1px"
                borderColor="#23B4CB"
                color="#23B4CB"
                className="gap-2"
                mr={3}
                onClick={onModalClose}
              >
                <XMarkIcon className="w-4 h-4" />
                <p>全部清除</p>
              </Button>
            </div> */}
            {/* <div className="">
              <Button
                variant="ghost"
                w="93px"
                h="40px"
                border="1px"
                borderColor="#23B4CB"
                color="#23B4CB"
                className="gap-2"
                mr={3}
                onClick={onModalClose}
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
                onClick={onModalClose}
              >
                <CheckIcon className="w-4 h-4" />
                <p>儲存</p>
              </Button>
            </div> */}
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

export default GameTimeAndPlaceFilterModal;
