"use client";

import { useRecoilState } from "recoil";
import { userEnabled } from "@/atoms/userEnabled";
import FunctionLockModal from "@/components/mui/FunctionLockModal";

export default function DashboardLayout({ children }) {
  const [isEnale, setIsEnable] = useRecoilState(userEnabled);
  return (
    <section className="w-full h-full">
      {children}
      <FunctionLockModal isModalOpen={!isEnale} />{" "}
    </section>
  );
}
