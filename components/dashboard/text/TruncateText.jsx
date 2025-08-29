import React, { useRef, useState, useEffect } from "react";

function TruncateText({ text, maxWidth }) {
  const textRef = useRef(null);
  const [isOverflow, setIsOverflow] = useState(false);

  // console.log("MaxWidth", maxWidth);

  useEffect(() => {
    const checkOverflow = () => {
      if (textRef.current) {
        setIsOverflow(
          textRef.current.scrollWidth > textRef.current.clientWidth
        );
      }
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);

    return () => {
      window.removeEventListener("resize", checkOverflow);
    };
  }, [text]);

  return (
    <div className="relative group" style={{ maxWidth }}>
      <div ref={textRef} className="truncate">
        {text}
      </div>
      {isOverflow && (
        <div className="absolute top-0 left-0 w-max bg-content_bg_100 border-[1px] rounded p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          {text}
        </div>
      )}
    </div>
  );
}

export default TruncateText;
