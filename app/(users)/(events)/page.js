import EventCard from "@/components/user/EventCard.jsx";

async function getData() {
  const apiEndpoint =
    process.env.NEXT_PUBLIC_API_ENDPOINT_FRONT + "/api/events/all/withoutLogin";
  // console.log("apiEndpoint", apiEndpoint);
  const res = await fetch(apiEndpoint, { next: { revalidate: 0 } });
  // The return value is *not* serialized
  // You can return Date, Map, Set, etc.

  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error("Failed to fetch data");
  }

  console.log("apiEndpoint", apiEndpoint);

  return res.json();
}

export default async function Page() {
  const data = await getData();
  const eventsList = [...data.data];

  console.log(data);

  return (
    <div className="flex flex-col w-full h-full px-5 py-10 gap-4 overflow-auto scrollbar-none">
      {eventsList.map((e, eId) => (
        <EventCard
          key={eId}
          id={e._id.toString()}
          name={e.name}
          organizer={e.organizer}
          start_date={e.date[0]}
          end_date={e.date[e.date.length - 1]}
          address={e.address}
          // 2024.08.06 chou 更新 加入運動類型圖示路徑
          sportIconPath={e.sportIconPath}
        />
      ))}
    </div>
  );
}
