"use client";
import React from "react";

import GameCard from "@/components/dashboard/overview/game/GameCard4UserSearch.jsx";

function KoCard({ handleClick }) {
  return (
    <GameCard
      game={[
        {
          _id: "6684b55cd57190bacc11e10a",
          schedule_id: {
            _id: "6684b4cdd57190bacc11e065",
            name: "家長組",
          },
          typesGroup_id: {
            _id: "6684b4e9d57190bacc11e071",
            name: "預賽",
          },
          gamesGroup_id: {
            order: "B",
          },
          game_date: "2023-08-19",
          game_status: "preparing",
          game_round: "B",
          team_A_id: {
            _id: "6684b5c9d57190bacc11e1d7",
            name: "LINO",
          },
          team_B_id: {
            _id: "6684b5d1d57190bacc11e1dc",
            name: "SFC松山",
          },
          team_A_score: 0,
          team_B_score: 0,
          winner: "",
          game_number: "4",
          time_id: {
            _id: "6684b635d57190bacc11e2b1",
            time_index: 2,
            time_name: "09:10",
            time_date: "2023-08-19",
          },
          place_id: {
            _id: "6684b644d57190bacc11e2c2",
            place_index: 3,
            place_name: "場地4",
          },
        },
      ]}
    />
  );
}

export default KoCard;
