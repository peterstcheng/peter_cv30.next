'use client';

import { ChakraProvider } from "@chakra-ui/react";
import Header from "@/components/dashboard/Header.jsx";
import Sidebar from "@/components/dashboard/Sidebar.jsx";

export default function AdminLayoutClient({ children }) {
  return (
    <ChakraProvider>
      <div className="flex w-[100vw] h-[100vh]">
        <Sidebar />
        <div className="flex flex-col w-full h-full max-h-full overflow-auto scrollbar-none">
          <div className="w-full h-full">
            <Header />
            <div className="h-[95%]">{children}</div>
          </div>
        </div>
      </div>
    </ChakraProvider>
  );
}
