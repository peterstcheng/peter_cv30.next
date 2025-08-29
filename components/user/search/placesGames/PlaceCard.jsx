"use client";
import React from "react";

import GameCard from "@/components/dashboard/overview/game/GameCard4UserScheduleSearch.jsx";

function PlaceCard({ games }) {
  return <GameCard game={[...games]} />;
}

export default PlaceCard;
