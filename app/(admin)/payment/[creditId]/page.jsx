"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRecoilState } from "recoil";
import { userEnabled } from "@/atoms/userEnabled";
import { amountState } from "@/atoms/amount"; // 引入 可用點數的 Atom
import { getCookie } from "cookies-next";

import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import CloseIcon from "@mui/icons-material/Close";
import { Button } from "@chakra-ui/react";

import { getNodeApi as getAuthApi } from "@/lib/accountApi";

export default function Home(props) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // recoil state
  const [isEnable, setIsEnable] = useRecoilState(userEnabled);
  // 可用點數的
  const [balance, setBalance] = useRecoilState(amountState);

  // state
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null); // "1" = success, "-1" = failed
  const [depositAmount, setDepositAmount] = useState(0);
  const [retMsg, setRetMsg] = useState("處理中，請稍候...");

  useEffect(() => {
    const creditId = props.params.creditId;

    if (!creditId) {
      setResult("-1");
      setRetMsg("找不到訂單編號");
      return;
    }

    const fetchStatus = async () => {
      const accessToken = getCookie("accessToken");
      try {
        const res = await getAuthApi(`/api/user/credits/${creditId}`, {
          token: accessToken,
        });
        const data = res.data;

        if (data.status === 1) {
          setResult("1");
          setDepositAmount(data.amount || 0);
          setBalance(null); // 清除可用點數 (讓Header重抓)
          setIsEnable(data.isEnable);
        } else if (data.status === -1) {
          setResult("-1");
          setRetMsg("尚未付款完成，請稍候或聯絡客服");
        } else {
          setResult("-1");
          setRetMsg("交易失敗或訂單無效");
        }
      } catch (err) {
        console.error(err);
        setResult("-1");
        setRetMsg("無法查詢訂單狀態，請稍後再試");
      } finally {
        setLoading(false); // 無論成功或失敗都結束 loading
      }
    };

    fetchStatus();
  }, [props.params.creditId]);

  return (
    <div className="flex w-full h-full bg-primary_content_bg_100 items-center justify-center">
      <div className="flex flex-col items-center w-[30em] h-[30em] bg-white text-text_color_300 rounded-lg p-8">
        <div className="flex flex-col w-full h-full justify-center items-center gap-4">
          {loading ? (
            <>
              <div className="animate-spin rounded-full border-4 border-t-4 border-t-[#23B4CB] border-gray-200 w-16 h-16" />
              <p className="text-[20px] text-text_color_300">{retMsg}</p>
            </>
          ) : result === "1" ? (
            <>
              <div className="rounded-full bg-green-500 text-white p-2 w-20 h-20 flex items-center justify-center">
                <CheckOutlinedIcon fontSize="large" />
              </div>
              <p className="text-[24px]">儲值成功</p>
              <hr className="w-full" />
              <p>儲值金額: ${depositAmount.toLocaleString()}</p>
            </>
          ) : (
            <>
              <div className="rounded-full bg-red-500 text-white p-2 w-20 h-20 flex items-center justify-center mb-2">
                <CloseIcon fontSize="large" />
              </div>
              <p className="text-[24px]">交易失敗</p>
              <hr className="w-full" />
              <p>{retMsg}</p>
            </>
          )}
        </div>

        {!loading && (
          <Button
            className="mt-auto mb-10"
            variant="ghost"
            w="40%"
            h="40px"
            backgroundColor="#23B4CB"
            color="white"
            _hover={{
              backgroundColor: "#C7EFF1",
              border: "1px",
              borderColor: "#23B4CB",
              color: "#23B4CB",
            }}
            onClick={() => router.push("/deposit")}
          >
            <p>回點數管理</p>
          </Button>
        )}
      </div>
    </div>
  );
}
