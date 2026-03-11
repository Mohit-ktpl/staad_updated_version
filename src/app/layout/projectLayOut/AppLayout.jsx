import React from "react";
import LeftPanel from "./LeftPanel";
import RightPanel from "./RightPanel";
import TopToolbar from "./TopToolbar";
import { Outlet } from "react-router-dom";
import { useProperty } from "../../../context/Property";
// import "./layout.css";
export default function AppLayout() {
  const { onMainScene, setOnMainScene } = useProperty();
  const { createBtnClicked, setCreateBtnClicked } = useProperty(false);

  return (
    <div className="layout-container">
      <TopToolbar />

      <div className="layout-body">
        <LeftPanel />

        <main className="layout-main">
          <Outlet /> {/* child routes pages content */}
        </main>

        <RightPanel />

        {/* {createBtnClicked && (
          <>
            <LeftPanel />
            <RightPanel />
          </>
        )} */}
      </div>
    </div>
  );
}
