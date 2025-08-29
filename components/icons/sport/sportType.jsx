import React from "react";
import Image from "next/image.js";

function SportType({ iconPath }) {
  return (
    <Image
      alt="sportType"
      width={200}
      height={200}
      src={`${process.env.NEXT_PUBLIC_BASE_PATH}${iconPath}`}
      priority
    />
  );
}

export default SportType;
