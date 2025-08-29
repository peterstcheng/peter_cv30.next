import axios from "axios";

/**
 * 建立一組通用的 API 呼叫函式。
 * 這些函式預設使用 cookie (withCredentials: true) 進行驗證。
 * 如果在 config 中傳入 token，則會優先使用 Bearer Token 進行驗證。
 * @param {string} baseUrl API 的基礎 URL
 */
export function createNodeApi(baseUrl) {
  // 內部輔助函式，用於建立請求設定
  const createConfig = (token, customConfig = {}) => {
    const config = {
      withCredentials: true, // 預設啟用 cookie
      ...customConfig,
      headers: {
        ...customConfig.headers,
      },
    };

    if (token) {
      // 如果有 token，則加入 Authorization 標頭
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  };

  const getNodeApi = async (apiPath, config = {}) => {
    const { token, ...axiosConfig } = config;
    return axios.get(`${baseUrl}${apiPath}`, createConfig(token, axiosConfig));
  };

  const postNodeApi = async (apiPath, apiObj, config = {}) => {
    const { token, ...axiosConfig } = config;
    return axios.post(
      `${baseUrl}${apiPath}`,
      apiObj,
      createConfig(token, axiosConfig)
    );
  };

  const patchNodeApi = async (apiPath, apiObj, config = {}) => {
    const { token, ...axiosConfig } = config;
    return axios.patch(
      `${baseUrl}${apiPath}`,
      apiObj,
      createConfig(token, axiosConfig)
    );
  };

  const deleteNodeApi = async (apiPath, config = {}) => {
    const { token, ...axiosConfig } = config;
    return axios.delete(
      `${baseUrl}${apiPath}`,
      createConfig(token, axiosConfig)
    );
  };

  return {
    getNodeApi,
    postNodeApi,
    patchNodeApi,
    deleteNodeApi,
  };
}
