"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { getCookie, setCookie } from "cookies-next";

import AddTaskIcon from "@mui/icons-material/AddTask";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";

import {
  Heading,
  Modal,
  ModalBody,
  ModalOverlay,
  ModalContent,
  ModalCloseButton,
  Stack,
  InputGroup,
  InputLeftAddon,
  Input,
  Select,
  useToast,
} from "@chakra-ui/react";
import { useRecoilState } from "recoil";
import { userEnabled } from "@/atoms/userEnabled";
import { amountState } from "@/atoms/amount"; // 引入 可用點數的 Atom

import { postNodeApi as postAuthApi } from "@/lib/accountApi";

export default function DepositModal({
  isModalOpen = false,
  onClose = () => {},
}) {
  // Chakra -> 提供錯誤訊息的 Toast
  const toast = useToast();

  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [isEnable, setIsEnable] = useRecoilState(userEnabled);

  // 可用餘額的 recoil state
  const [amount, setAmount] = useRecoilState(amountState);

  // 使用 useRef 來引用表單
  const formRef = useRef();

  const [formData, setFormData] = useState({
    Send_Type: "0", // 傳送型態(0: 信用卡)
    Pay_Mode_No: "2", // 付款模式
    CustomerId: "DB0E7A9523CCE334847023D65B169B9E", // 商店代號
    Order_No: "",
    Amount: 0,
    TransCode: "00", // 交易類別(0: 授權交易)
    Buyer_Name: "", // 消費者姓名
    Buyer_Telm: "", // 消費者電話
    Buyer_Mail: "", // 消費者email
    Buyer_Memo: "點數加值", // 交易內容
    TransMode: "1", // 交易模式(1: 一般交易; 2:分期)
    Installment: "0", // 分期期數
    Return_url: "",
    Callback_Url: process.env.NEXT_PUBLIC_API_ENDPOINT_ACCOUNT + "/callback",
  });

  const handleChange = (e) => {
    let { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    event.preventDefault(); // 阻止表單的預設提交行為
    if (!formData.Amount) {
      toast({
        title: "未選擇金額",
        description: "請選擇您欲儲值金額",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (!formData.Buyer_Mail || !formData.Buyer_Name || !formData.Buyer_Telm) {
      toast({
        title: "資料填寫未完全",
        description: "請完整填寫所有欄位",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    try {
      const accessToken = getCookie("accessToken");
      const res = await postAuthApi(
        `/api/user/credits`,
        {
          amount: formData.Amount,
          type: -1,
          name: "點數加值",
          memo: "尚未完成付款",
        },
        { token: accessToken }
      );

      // 檢查 HTTP 狀態碼是否在成功的範圍 (200-299)
      if (res.status < 200 || res.status >= 300) {
        // 如果 API 回應不為 ok，就拋出錯誤，讓 catch 區塊來處理
        throw new Error("儲值失敗，請稍後再試。");
      }
      const orderId = res.data._id;
      formData.Order_No = orderId;
      formData.Return_url =
        window.location.origin +
        process.env.NEXT_PUBLIC_BASE_PATH +
        "/payment/" +
        orderId;

      // 創建一個隱藏的表單元素並提交
      const form = formRef.current; // 使用 useRef 獲取表單元素

      // 添加隱藏的 input
      Object.keys(formData).forEach((key) => {
        if (!form[key]) {
          // 如果表單中沒有對應的 input，才動態創建
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = formData[key];
          form.appendChild(input);
        }
      });

      // 提交表單
      form.submit();
    } catch (err) {
      console.log(err);
      toast({
        title: "儲值失敗",
        description: err.message || "請稍後重新嘗試",
        position: "top-right",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    setOpen(isModalOpen);
  }, [isModalOpen]);

  return (
    <>
      <Modal isOpen={open} onClose={onClose}>
        <ModalOverlay />
        <ModalContent className="text-text_color_300 bg-white border-[2px] border-black shadow-2xl p-4">
          <ModalCloseButton />
          <ModalBody>
            <div>
              <div className="text-center mb-3">
                <p className="text-4xl text-primary_500 font-bold pt-3">
                  點數儲值
                </p>
              </div>
            </div>
            <div className="flex-auto p-3">
              <form
                ref={formRef}
                action="https://n.gomypay.asia/ShuntClass.aspx"
                method="POST"
                onSubmit={handleSubmit}
              >
                <div className="relative w-full mb-3">
                  <Select
                    name="Amount"
                    placeholder="請選擇欲儲值金額"
                    onChange={handleChange}
                  >
                    {[10000, 15000, 20000].map((item, index) => (
                      <option key={index} value={item}>
                        ${item.toLocaleString()}
                      </option>
                    ))}
                  </Select>
                </div>
                <p>*若需儲值更高金額請洽聯絡窗口</p>
                <hr className="my-5" />
                <Heading as="h6" size="sm" mb={4}>
                  付款人資訊
                </Heading>
                <div className="flex gap-3">
                  <Stack spacing={4}>
                    <InputGroup>
                      <InputLeftAddon>
                        <PersonIcon className="mr-2" />
                        姓名
                      </InputLeftAddon>
                      <Input
                        name="Buyer_Name"
                        onChange={handleChange}
                        placeholder="請輸入姓名"
                      />
                    </InputGroup>
                    <InputGroup>
                      <InputLeftAddon>
                        <PhoneIcon className="mr-2" />
                        電話
                      </InputLeftAddon>
                      <Input
                        name="Buyer_Telm"
                        onChange={handleChange}
                        placeholder="請輸入電話"
                      />
                    </InputGroup>
                    <InputGroup>
                      <InputLeftAddon>
                        <EmailIcon className="mr-2" />
                        信箱
                      </InputLeftAddon>
                      <Input
                        name="Buyer_Mail"
                        onChange={handleChange}
                        placeholder="請輸入Email"
                      />
                    </InputGroup>
                  </Stack>
                </div>
                <div className="flex text-center mt-6 gap-2">
                  <button
                    className="flex w-full bg-primary_500 text-white rounded p-2 justify-center items-center"
                    type="submit"
                    onClick={handleSubmit}
                  >
                    <AddTaskIcon />
                    <p
                      className="inline-block px-2"
                      onClick={() => {
                        setIsEnable(true);
                      }}
                    >
                      立即儲值
                    </p>
                  </button>
                </div>
              </form>
            </div>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}
