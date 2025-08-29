import { createNodeApi } from "./apiFactory";

const adminApiUrl = process.env.NEXT_PUBLIC_API_ENDPOINT_ADMIN;

if (!adminApiUrl) {
  console.error("Missing environment variable: NEXT_PUBLIC_API_ENDPOINT_ADMIN");
}

const { getNodeApi, postNodeApi, patchNodeApi, deleteNodeApi } =
  createNodeApi(adminApiUrl);

export { getNodeApi, postNodeApi, patchNodeApi, deleteNodeApi };
