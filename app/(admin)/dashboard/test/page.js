import React from "react";
import Image from "next/image.js";
import LoadingSymbol from "@/components/dashboard/thereIsNoDatas/loadingSymbol.jsx";
import AutoInputSelectMultiple from "@/components/mui/AutoInputSelectMultiple.jsx";

import UploadExcel from "@/components/test/UploadSche.jsx";

function page() {
  return (
    <div className="flex flex-col w-full h-full">
      <UploadExcel />
      <Image
        src="/test.gif"
        alt="Your GIF Image"
        width={300}
        height={200}
        className="opacity-10"
      />
      <LoadingSymbol />
      <AutoInputSelectMultiple />
    </div>
  );
}

export default page;
