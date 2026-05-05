import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { C, GLOBAL_CSS } from "../theme";

export default function MainLayout() {
  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: C.gray50 }}>
        <Navbar />
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          <Sidebar />
          <main style={{ flex: 1, overflowY: "auto", background: C.gray50 }}>
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}
