import React from "react";
import Image from "next/image.js";

// icon：要傳入顯示的 圖示
// text：要顯示的文字
function NoDatasSymbol({
  iconPath = "/no_datas_icon.svg",
  text = "沒有資料喔",
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <Image
        alt="no Datas"
        width={100}
        height={100}
        src={`${process.env.NEXT_PUBLIC_BASE_PATH}${iconPath}`}
      />
      <p className="text-xl text-text_color_100 font-bold">{text}</p>
    </div>
  );
}

export default NoDatasSymbol;
