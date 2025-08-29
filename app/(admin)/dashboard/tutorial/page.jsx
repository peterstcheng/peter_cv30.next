"use client"; // 確保這是 Client Component

import { useState } from "react";

export default function VideoModal() {
  // 控制目前開啟的影片 URL (null 代表視窗關閉)
  const [currentVideo, setCurrentVideo] = useState(null);

  // 影片清單 (你可以增加更多影片)
  const videoList = [
    {
      id: 1,
      title: "影片 1",
      url: "https://convensports-instructional-videos.s3.ap-northeast-1.amazonaws.com/testvideo.mp4",
    },
    {
      id: 2,
      title: "影片 2",
      url: "https://convensports-instructional-videos.s3.ap-northeast-1.amazonaws.com/testvideo2.mp4",
    },
    {
      id: 3,
      title: "影片 3",
      url: "https://convensports-instructional-videos.s3.ap-northeast-1.amazonaws.com/testvideo3.mp4",
    },
  ];

  return (
    <div>
      {/* 顯示所有播放按鈕 */}
      {videoList.map((video) => (
        <button
          key={video.id}
          onClick={() => setCurrentVideo(video.url)}
          style={{
            margin: "10px",
            padding: "10px 20px",
            fontSize: "18px",
            cursor: "pointer",
            borderRadius: "5px",
            border: "none",
            backgroundColor: "#007BFF",
            color: "#fff",
          }}
        >
          {video.title}
        </button>
      ))}

      {/* 彈出視窗 (當 currentVideo 有值時顯示) */}
      {currentVideo && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={() => setCurrentVideo(null)} // 點擊背景時關閉
        >
          <div
            style={{
              position: "relative",
              width: "80%",
              maxWidth: "800px",
              backgroundColor: "#000",
              padding: "10px",
              borderRadius: "8px",
            }}
            onClick={(e) => e.stopPropagation()} // 阻止點擊內部 div 時關閉
          >
            {/* 關閉按鈕 */}
            <button
              onClick={() => setCurrentVideo(null)} // 這裡確保能關閉
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "red",
                color: "#fff",
                border: "none",
                borderRadius: "50%",
                width: "30px",
                height: "30px",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              X
            </button>

            {/* 影片播放器 */}
            <video
              controls
              autoPlay
              style={{ width: "100%", height: "auto", borderRadius: "8px" }}
            >
              <source src={currentVideo} type="video/mp4" />
              您的瀏覽器不支援影片播放。
            </video>
          </div>
        </div>
      )}
    </div>
  );
}
