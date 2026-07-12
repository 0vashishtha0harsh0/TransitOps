import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppLayout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="topbar-panel mx-6 mt-6 lg:mx-8">
          <Topbar />
        </div>
        <main className="flex-1 overflow-y-auto px-6 pb-6 pt-4 sm:px-8 sm:pb-8">{children}</main>
      </div>
    </div>
  );
}
