import React from "react";
import NoDatasSymbol from "@/components/dashboard/thereIsNoDatas/noDatasSymbol.jsx";
import Image from "next/image.js";
function Page() {
  return (
    <div className="flex w-full h-full justify-center items-center">
      <NoDatasSymbol iconPath={"/no_datas_icon.svg"} text={"沒有資料喔"} />
    </div>
  );
}

export default Page;
