// hooks/useProcessedArray.js

const processedData = (dataArray, type) => {
  const processFunction = (item) => ({
    _id: item._id,
    name: item.name,
    type: type,
  });

  return dataArray.map(processFunction);
};

export default processedData;
