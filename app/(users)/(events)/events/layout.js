"use client";
import React, { useState, useEffect, createContext } from "react";

import { getCookie } from "cookies-next";

export const LayoutContext = createContext();

function SearchLayout({ children }) {
  const event_id = getCookie("userEventId");
  const event_name = getCookie("userEventName");
  // event_name
  const [eventName, setEventName] = useState("");

  useEffect(() => {
    // set event name
    setEventName(event_name);
  }, [event_name]);
  return (
    <LayoutContext.Provider value={{ eventName, setEventName }}>
      <div className="flex flex-col w-full h-full overflow-auto">
        <span className="bg-white rounded text-xl font-bold px-5 py-2">
          {eventName}
        </span>
        {children}
      </div>
    </LayoutContext.Provider>
  );
}

export default SearchLayout;
