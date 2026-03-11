import LeftBarPanel from "./LeftBarPanel";
import MenuBar from "./MenuBar";
import Topbar from "./Topbar";
import Footer from "./Footer";
import UpgradeBanner from "./UpgradeBanner";
import { Outlet } from "react-router-dom";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { useProperty } from "../../../context/Property";
import { useEffect } from "react";

export default function HomeLayout({ children }) {
  const TOPBAR_HEIGHT = "64px";

  const { userModules, setUserModules } = useProperty([]);
  const { webURL, setWebURL } = useProperty();

  // ---- User Token -----
  const { userId } = useAuth();

  const fetchUserModules = async () => {
    const moduleId = userModules.length + 1;
    // console.log("Module------------", moduleId);

    const res = await axios.get(`${webURL}/api/modules`, {
      params: {
        userToken: userId,
      },
    });

    setUserModules(res.data.data);
  };

  useEffect(() => {
    fetchUserModules();
  }, []);

  return (
    <div className="h-screen bg-[#1E1E1E] text-white">
      {/* Topbar */}
      <div className="h-[64px]">
        <Topbar />
      </div>

      {/* Body */}
      <div
        className="flex"
        style={{ height: `calc(100vh - ${TOPBAR_HEIGHT})` }}
      >
        {/* Sidebar (starts below topbar) */}
        <LeftBarPanel />
        <div className="w-full">
          {/* Menu header */}
          <div className="flex-1 overflow-y-auto px-6 w-full py-4">
            <MenuBar />
          </div>

          {/* upgrade poster */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <UpgradeBanner />
          </div>

          {/* Main content */}
          <main className="flex-1 overflow-y-auto px-6 py-4">
            <Outlet />
          </main>

          {/* Footer */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            <Footer />
          </div>
        </div>
      </div>
    </div>
  );
}
