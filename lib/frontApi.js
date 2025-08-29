import { createNodeApi } from "./apiFactory";

const frontApiUrl = process.env.NEXT_PUBLIC_API_ENDPOINT_FRONT;

if (!frontApiUrl) {
  console.error("Missing environment variable: NEXT_PUBLIC_API_ENDPOINT_FRONT");
}

const { getNodeApi, postNodeApi, patchNodeApi, deleteNodeApi } =
  createNodeApi(frontApiUrl);

export { getNodeApi, postNodeApi, patchNodeApi, deleteNodeApi };
