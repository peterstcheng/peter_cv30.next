// app/api/proxy/account/[...path]/route.js

import { NextResponse } from "next/server";

export async function POST(request, { params }) {
  const { path } = params; // 會是 array
  const targetUrl = `${
    process.env.NEXT_PUBLIC_API_ENDPOINT_ACCOUNT
  }/${path.join("/")}`;

  const reqBody = await request.json();

  const token = request.headers.get("authorization");
  const cookie = request.headers.get("cookie"); // 把原始 cookie 一起轉發

  const headers = {
    "Content-Type": "application/json",
  };

  if (token) headers["Authorization"] = token;
  if (cookie) headers["Cookie"] = cookie;

  const res = await fetch(targetUrl, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify(reqBody),
  });

  let setCookie = res.headers.get("set-cookie");

  const data = await res.json();
  // 你可以在這裡選擇是否想把 cookie 寫到 response header（但瀏覽器不會接受跨域 cookie）
  const response = NextResponse.json(data, { status: res.status });

  if (setCookie) {
    // 因為在localhost, 所以要把domain設定拿掉
    setCookie = setCookie.replace(/; Domain=[^;]+/i, "");
    response.headers.set("set-cookie", setCookie);
  }

  return response;
}

export async function GET(request, { params }) {
  const { path } = params;

  const queryString = request.url.includes("?")
    ? "?" + new URL(request.url).searchParams.toString()
    : "";

  const targetUrl = `${
    process.env.NEXT_PUBLIC_API_ENDPOINT_ACCOUNT
  }/${path.join("/")}${queryString}`;

  // 取得原始請求的 headers（如 Authorization、Cookie）
  const token = request.headers.get("authorization");
  const cookie = request.headers.get("cookie"); // 把原始 cookie 一起轉發

  const headers = {
    "Content-Type": "application/json",
  };

  if (token) headers["Authorization"] = token;
  if (cookie) headers["Cookie"] = cookie;

  const res = await fetch(targetUrl, {
    method: "GET",
    headers,
    credentials: "include", //  讓 fetch 保留 cookie（對 proxy 有用）
  });

  const data = await res.json();

  let setCookie = res.headers.get("set-cookie");

  const response = NextResponse.json(data, { status: res.status });

  if (setCookie) {
    // 因為在localhost, 所以要把domain設定拿掉
    setCookie = setCookie.replace(/; Domain=[^;]+/i, "");
    response.headers.set("set-cookie", setCookie);
  }

  return response;
}

// 目前暫時沒有用到PATCH、DELETE 等其他方法，先不新增
