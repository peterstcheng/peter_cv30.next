import { createNodeApi } from "./apiFactory";

// accountApi.js
const accountUrl = process.env.NEXT_PUBLIC_API_PROXY_BASE
  ? process.env.NEXT_PUBLIC_API_PROXY_BASE // Proxy route path prefix
  : process.env.NEXT_PUBLIC_API_ENDPOINT_ACCOUNT;

if (!accountUrl) {
  console.error(
    "Missing environment variable: NEXT_PUBLIC_API_ENDPOINT_ACCOUNT"
  );
}

/**
 * 專案中所有對 Node.js 後端的 API 請求都應使用這些函式
 */
export const { getNodeApi, postNodeApi, patchNodeApi, deleteNodeApi } =
  createNodeApi(accountUrl);
