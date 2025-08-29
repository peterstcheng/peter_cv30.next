"use client";
import * as React from "react";
import { useState, useEffect, useRef } from "react";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

import RadioButtonCheckedIcon from "@mui/icons-material/RadioButtonChecked";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AutoAwesomeMotionIcon from "@mui/icons-material/AutoAwesomeMotion";
import SwipeVerticalIcon from "@mui/icons-material/SwipeVertical";
import ScoreboardIcon from "@mui/icons-material/Scoreboard";
import MultipleStopIcon from "@mui/icons-material/MultipleStop";
import DownloadingIcon from "@mui/icons-material/Downloading";

import ListSubheader from "@mui/material/ListSubheader";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Collapse from "@mui/material/Collapse";
import InboxIcon from "@mui/icons-material/MoveToInbox";
import DraftsIcon from "@mui/icons-material/Drafts";
import SendIcon from "@mui/icons-material/Send";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import StarBorder from "@mui/icons-material/StarBorder";

import { createTheme, ThemeProvider, styled } from "@mui/material/styles";

const ITEM_HEIGHT = 48;
export default function RightMenu({
  games,
  seletedIndex,
  handleSelectGame,
  onGameIdDrawerOpen,
  onGameExcelDownload,
  placeId,
}) {
  const muiTheme = createTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  const [open, setOpen] = useState(true);

  const handleClick = () => {
    setOpen(!open);
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleGameIdDrawerOpen = () => {
    handleClose();
    onGameIdDrawerOpen();
  };

  const handleGameExcelDownload = () => {
    handleClose();
    onGameExcelDownload();
  };

  return (
    <ThemeProvider theme={muiTheme}>
      <IconButton
        aria-label="more"
        id="long-button"
        aria-controls={openMenu ? "long-menu" : undefined}
        aria-expanded={openMenu ? "true" : undefined}
        aria-haspopup="true"
        onClick={handleMenuClick}
      >
        {games.length > 1 ? <AutoAwesomeMotionIcon /> : <MoreVertIcon />}
      </IconButton>
      <Menu
        id="long-menu"
        MenuListProps={{
          "aria-labelledby": "long-button",
        }}
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleClose}
        // PaperProps={{
        //   style: {
        //     maxHeight: ITEM_HEIGHT * 10,
        //     width: "auto",
        //   },
        // }}
      >
        <List
          sx={{
            width: `15rem`,
            maxWidth: 500,
            bgcolor: "background.paper",
          }}
          component="nav"
          aria-labelledby="nested-list-subheader"
          subheader={
            <ListSubheader component="div" id="nested-list-subheader">
              控制比賽
            </ListSubheader>
          }
        >
          {/* 處理重疊比賽的顯示 */}
          {games.length > 1 ? (
            <>
              <ListItemButton onClick={handleClick}>
                <ListItemIcon>
                  <SwipeVerticalIcon />
                </ListItemIcon>
                <ListItemText primary="切換比賽" />
                {open ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
              <Collapse in={open} timeout="auto" unmountOnExit>
                {games.map((game, gIdx) => (
                  <List key={gIdx} component="div" disablePadding>
                    <ListItemButton
                      sx={{ pl: 4 }}
                      onClick={() => handleSelectGame(gIdx, placeId)}
                    >
                      <ListItemIcon>
                        {seletedIndex == gIdx ? (
                          <RadioButtonCheckedIcon />
                        ) : (
                          <RadioButtonUncheckedIcon />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          game.schedule_id.name +
                          " " +
                          game.typesGroup_id.name +
                          " " +
                          game.game_round
                        }
                      />
                    </ListItemButton>
                  </List>
                ))}
              </Collapse>
            </>
          ) : null}

          <ListItemButton onClick={handleGameIdDrawerOpen}>
            <ListItemIcon>
              <ScoreboardIcon />
            </ListItemIcon>
            <ListItemText primary="完整資訊" />
          </ListItemButton>
          <ListItemButton>
            <ListItemIcon>
              <MultipleStopIcon />
            </ListItemIcon>
            <ListItemText primary="變更場地" />
          </ListItemButton>
          <ListItemButton onClick={handleGameExcelDownload}>
            <ListItemIcon>
              <DownloadingIcon />
            </ListItemIcon>
            <ListItemText primary="下載出賽名單" />
          </ListItemButton>
        </List>
      </Menu>
    </ThemeProvider>
  );
}
