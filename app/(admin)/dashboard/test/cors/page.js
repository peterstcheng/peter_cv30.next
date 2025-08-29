"use client";
import React, { useEffect } from "react";
import { getNodeApi, postNodeApi, patchNodeApi } from "@/lib/adminApi";

function page() {
  useEffect(() => {
    async function findDbGameDatasById(id) {
      const dbGameDatas = await postNodeApi(`/api/place/allGames`, {
        event_id: "65e6883f85f05ecccc37daca",
      });
      console.log("dbGameDatas", dbGameDatas.data.data);
    }
    findDbGameDatasById();
  }, []);
  return <div>page</div>;
}

export default page;
