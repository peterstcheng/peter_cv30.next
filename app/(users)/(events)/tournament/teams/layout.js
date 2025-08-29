export default function userLayout({ children }) {
  return (
    <div className="w-full h-full flex items-start justify-center">
      <div className="w-full h-full text-center">
        <div className="flex h-[15%] justify-center items-center">
          <h1 className="text-2xl font-semibold">填寫出賽名單</h1>
        </div>
        <div className="flex w-full h-[0.5rem] bg-gradient-to-r from-[#64F5D2] to-[#557DFF] bg-200% animate-gradient-x"></div>
        <div className="w-full h-[85%] bg-primary_content_bg_100">
          {children}
        </div>
      </div>
    </div>
  );
}
