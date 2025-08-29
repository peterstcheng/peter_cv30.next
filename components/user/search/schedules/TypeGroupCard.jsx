"use client";
import React from "react";

import GameCard from "@/components/dashboard/overview/game/GameCard4UserScheduleSearch.jsx";

function TypeGroupCard({ games }) {
  return <GameCard game={[...games]} />;
}

export default TypeGroupCard;
