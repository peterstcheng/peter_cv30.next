"use client";
import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation.js";

import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import InboxIcon from "@mui/icons-material/MoveToInbox";
import MailIcon from "@mui/icons-material/Mail";
import DensityMediumOutlinedIcon from "@mui/icons-material/DensityMediumOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import LoginOutlinedIcon from "@mui/icons-material/LoginOutlined";
import ScoreboardOutlinedIcon from "@mui/icons-material/ScoreboardOutlined";

import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import Filter9PlusOutlinedIcon from "@mui/icons-material/Filter9PlusOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import HistoryToggleOffOutlinedIcon from "@mui/icons-material/HistoryToggleOffOutlined";
import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";

export default function AnchorTemporaryDrawer() {
  const router = useRouter();
  const pathname = usePathname();

  const [state, setState] = useState({
    top: false,
  });

  const [isClient, setIsClient] = useState(false);

  // 只在客戶端進行渲染
  useEffect(() => {
    setIsClient(true);
  }, []);

  const toggleDrawer = (anchor, open) => (event) => {
    if (
      event.type === "keydown" &&
      (event.key === "Tab" || event.key === "Shift")
    ) {
      return;
    }
    setState({ ...state, [anchor]: open });
  };

  const list = (anchor) => (
    <Box
      sx={{ width: anchor === "top" || anchor === "bottom" ? "auto" : 250 }}
      role="presentation"
      onClick={toggleDrawer(anchor, false)}
      onKeyDown={toggleDrawer(anchor, false)}
    >
      <List>
        {[
          "即時比分",
          "查詢賽程",
          "查詢場地",
          "查詢隊伍",
          "查詢選手",
          "團體賽排賽點",
          "選手報名",
          "返回首頁",
        ].map((text, index) => {
          if (pathname === "/" && index <= 4) {
            return null;
          }
          return (
            <ListItem
              key={text}
              disablePadding
              onClick={() => {
                // 不同的 index router.push 不同的頁面
                if (text === "查詢賽程") {
                  router.push("/events/schedules");
                } else if (text === "查詢場地") {
                  router.push("/events/places");
                } else if (text === "查詢隊伍") {
                  router.push("/events/teams");
                } else if (text === "查詢選手") {
                  router.push("/events/players");
                } else if (text === "團體賽排賽點") {
                  router.push("/tournament/teams/login");
                } else if (text === "選手報名") {
                  router.push("https://register.convensports.com");
                } else if (text === "即時比分") {
                  router.push("/events/current_match");
                } else {
                  router.push("/");
                }
              }}
            >
              <ListItemButton>
                <ListItemIcon>
                  {text === "查詢賽程" ? (
                    <CalendarTodayOutlinedIcon />
                  ) : text === "查詢場地" ? (
                    <Filter9PlusOutlinedIcon />
                  ) : text === "查詢隊伍" ? (
                    <PeopleAltOutlinedIcon />
                  ) : text === "查詢選手" ? (
                    <PeopleAltOutlinedIcon />
                  ) : text === "團體賽排賽點" ? (
                    <HistoryToggleOffOutlinedIcon />
                  ) : text === "選手報名" ? (
                    <GroupAddOutlinedIcon />
                  ) : text === "即時比分" ? (
                    <ScoreboardOutlinedIcon />
                  ) : (
                    <HomeOutlinedIcon />
                  )}
                </ListItemIcon>
                <ListItemText primary={text} />
              </ListItemButton>
            </ListItem>
          );
        })}
        <Divider />
        <Divider />
        {["聯絡我們", "賽事評估", "主辦方登入"].map((text, index) => (
          <ListItem
            key={text}
            disablePadding
            onClick={() => {
              if (index === 0) {
                window.open("https://www.facebook.com/convensports", "_blank");
              } else if (index === 1) {
                window.open(
                  "https://docs.google.com/forms/d/e/1FAIpQLSf75R7dTjl9QmuBQHpMgGtiLafDNM8xD3VgTvc1Tn-c36XAcw/viewform",
                  "_blank"
                );
              } else {
                router.push("/login");
              }
            }}
          >
            <ListItemButton>
              <ListItemIcon>
                {index === 0 ? (
                  <LocalPhoneOutlinedIcon />
                ) : index === 1 ? (
                  <MailIcon />
                ) : (
                  <LoginOutlinedIcon />
                )}
              </ListItemIcon>
              <ListItemText primary={text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  // 在客戶端渲染時才顯示內容
  if (!isClient) {
    return null;
  }

  return (
    <div>
      {["top"].map((anchor) => (
        <React.Fragment key={anchor}>
          <Button onClick={toggleDrawer(anchor, true)}>
            <DensityMediumOutlinedIcon />
          </Button>
          <Drawer
            anchor={anchor}
            open={state[anchor]}
            onClose={toggleDrawer(anchor, false)}
          >
            {list(anchor)}
          </Drawer>
        </React.Fragment>
      ))}
    </div>
  );
}
