import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import {
  Home,
  Plus,
  Download,
  HelpCircle,
  ChevronDown,
  Trash2,
  ChevronRight,
  Undo2,
  Redo2,
} from "lucide-react";
import { LuPanelLeft } from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";
import { useProperty } from "../../../context/Property";
import FormModal from "../../../components/FormModal";
import ImportOverlay from "../../../components/ImportOverlay";
import { useNavigate } from "react-router-dom";
import PhaseTile from "../../../ccomponents/PhaseTile";
import MainView from "../../../ccomponents/HomeCanvasButton";
import { RefreshPropertyProvider } from "../../../context/RefreshContext";
import DeletedEntitiesPanel from "../../../components/DeletedEntities";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { current } from "@reduxjs/toolkit";
import Mezzanine from "../../../ccomponents/Mezzanine";

// --- START: Helper Components ---
// ... (EditableTitle and IconOnlySidebarButton)
function EditableTitle({ initialTitle, isCollapsed }) {
  const [title, setTitle] = useState(initialTitle);
  const [isEditing, setIsEditing] = useState(false);

  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const finishEditing = () => {
    if (title.trim() === "") setTitle("Untitled");
    setIsEditing(false);
  };

  if (isCollapsed) return null; // Hide title when in collapsed/icon stage

  return isEditing ? (
    <input
      ref={inputRef}
      type="text"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      onBlur={finishEditing}
      onKeyDown={(e) => e.key === "Enter" && finishEditing()}
      className="bg-transparent border-b border-[#256AFF] text-sm font-medium text-white focus:outline-none w-[160px]"
    />
  ) : (
    <span
      onDoubleClick={() => setIsEditing(true)}
      className="text-sm font-medium text-white cursor-text select-none"
    >
      {title}
    </span>
  );
}

// Separate component for the Icon-only button
const IconOnlySidebarButton = ({ onClick }) => (
  <motion.button
    key="sidebar-open-btn"
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -10 }}
    transition={{ duration: 0.2 }}
    whileHover={{ scale: 1.15 }}
    whileTap={{ scale: 0.8 }}
    onClick={onClick}
    // Set to smaller square size (50px) with corner radius (rounded-xl)
    className="absolute top-[15px] left-[15px] p-2 w-[40px] h-[40px] flex items-center justify-center
               rounded-[8px] bg-[#2C2C2C] text-white z-50 shadow-lg"
  >
    <LuPanelLeft className={`w-5 h-5`} />
  </motion.button>
);
// --- END: Helper Components ---

export default function App() {
  const navigate = useNavigate();
  const [phases, setPhases] = useState([]);
  const [activePhaseIndex, setActivePhaseIndex] = useState(null);
  const [sidebarStage, setSidebarStage] = useState("full");
  const [showPhases, setShowPhases] = useState(true);
  const [phaseToDelete, setPhaseToDelete] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const { phaseView, setPhaseView } = useProperty(true);

  // help menu + modal states
  const [isHelpMenuOpen, setIsHelpMenuOpen] = useState(false);
  const [helpMenuPosition, setHelpMenuPosition] = useState({ top: 0, left: 0 });
  const helpButtonRef = useRef(null);
  const [formModal, setFormModal] = useState(null);

  // 2. NEW STATE FOR IMPORT MODAL
  const [showImportModal, setShowImportModal] = useState(false);

  const isSidebarOpen = sidebarStage !== "icon";
  const isSidebarCollapsed = sidebarStage === "collapsed";

  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const [showOverlay, setShowOverLay] = useState(true);
  const { grids, setGrids } = useProperty([]);
  const { xInput, setXInput } = useProperty("");
  const { zInput, setZInput } = useProperty("");
  const { phaseIdForCTB, setPhaseIdForCTB } = useProperty();
  const { subPhaseIdForCTB, setSubPhaseIdForCTB } = useProperty();
  const { currentPhase, setCurrentPhase } = useProperty();
  const { gridZSpacing, setGridZSpacing } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();
  const { staadNodes, setStaadNodes } = useProperty([]);
  const { staadMembers, setStaadMembers } = useProperty([]);
  const { webURL, setWebURL } = useProperty();
  const { importClick, setImportClick } = useProperty(false);
  const { columnUiDict, setcolumnUiDict } = useProperty([]);
  const { x_dir_spacing_list, setXDirSpacingList } = useProperty([]);
  const { localRafterUi, setLocalRafterUi } = useProperty([]);
  const { setBracingUnitDict } = useProperty([]);
  const { bracingsNodeDict, setBracingsNodeDict } = useProperty([]);
  const { bracingsMemberDict, setBracingsMemberDict } = useProperty([]);

  const { userId } = useAuth();

  // main canvas

  const handleMainCanvas = () => {
    setActivePhaseIndex(null);
    navigate("/project/id");
  };

  // rendering 3d plane for phases

  const renderNewPlane = (id) => {
    setActivePhaseIndex(id);

    navigate(`/project/id/phase/${id + 1}`);
  };

  // Logic for the two-stage toggle with automatic second stage (Unchanged)
  const toggleSidebar = () => {
    if (sidebarStage === "full") {
      setSidebarStage("collapsed"); // Stage 1: Collapse height
      // Automatically transition to icon stage after a short delay (200ms for snappier feel)
      setTimeout(() => {
        setSidebarStage("icon");
      }, 200);
    } else if (sidebarStage === "collapsed") {
      // This path only handles direct click from collapsed state if auto-transition is interrupted
      setSidebarStage("icon");
    } else {
      setSidebarStage("full"); // Stage 3: Maximize
    }
  };

  const maximizeSidebar = () => setSidebarStage("full");

  // const addPhase = () => setPhases((p) => [...p, `Phase ${p.length + 1}`]);

  // --- Framer Motion Stage Variants (Unchanged from previous answer) ---
  const smoothTransition = {
    duration: 0.35,
    ease: "easeInOut",
  };

  const sidebarVariants = {
    full: {
      opacity: 1,
      x: 15,
      scale: 1,
      width: 250,
      height: "calc(100vh - 30px)",
      borderRadius: "12px",
      transition: smoothTransition,
    },
    collapsed: {
      opacity: 1,
      x: 15,
      scale: 1,
      width: 250,
      height: 70,
      borderRadius: "12px",
      transition: smoothTransition,
    },
    icon: {
      opacity: 0,
      x: -50,
      scale: 0.85,
      width: 50,
      height: 50,
      borderRadius: "12px",
      transition: {
        duration: 0.25,
        opacity: { delay: 0.15, duration: 0.1 },
      },
    },
  };

  const contentVariants = {
    full: {
      opacity: 1,
      height: "auto",
      pointerEvents: "auto",
      transition: { duration: 0.3, ease: "easeOut" },
    },
    collapsed: {
      opacity: 0,
      height: 0,
      pointerEvents: "none",
      transition: { duration: 0.3, ease: "easeOut" },
    },
  };

  const menuItems = [
    // ... menuItems (Unchanged)
    {
      label: "Home",
      icon: Home,
      action: () => alert("Navigating to Home..."),
    },
    {
      label: "File",
      submenu: [
        {
          label: "New",
          icon: "/icons/new.png",
          action: () => alert("New File Created"),
        },
        {
          label: "Open",
          icon: "/icons/open.png",
          action: () => alert("Opening File..."),
        },
        {
          label: "Save",
          icon: "/icons/save.png",
          action: () => alert("File Saved"),
        },
        {
          label: "Save As",
          icon: "/icons/save-as.png",
          action: () => alert("Save As..."),
        },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { label: "Undo", icon: Undo2, action: () => alert("Undo action") },
        { label: "Redo", icon: Redo2, action: () => alert("Redo action") },
      ],
    },
  ];

  const helpMenuItems = [
    // ... helpMenuItems (Unchanged)
    { label: "Staad Builder Docs", action: () => alert("Opening Docs...") },
    { label: "Tutorial", action: () => alert("Opening Tutorial...") },
    { type: "divider" },
    { label: "Send Feedback", action: () => setFormModal("feedback") },
    { label: "Report Bug", action: () => setFormModal("bug") },
    { label: "Feature Request", action: () => setFormModal("feature") },
  ];

  useEffect(() => {
    // ... close handlers (Unchanged)
    const close = (e) => {
      if (menuOpen && !e.target.closest(".main-dropdown-container")) {
        setMenuOpen(false);
        setActiveSubmenu(null);
      }
      if (isHelpMenuOpen && !e.target.closest(".help-dropdown-container")) {
        setIsHelpMenuOpen(false);
      }
    };
    if (menuOpen || isHelpMenuOpen)
      document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen, isHelpMenuOpen]);

  const openHelpMenu = () => {
    // ... openHelpMenu (Unchanged)
    if (helpButtonRef.current) {
      const rect = helpButtonRef.current.getBoundingClientRect();
      const upwardShift = 20;
      const top = rect.top - 200 - upwardShift;
      const left = rect.left;
      setHelpMenuPosition({ top, left });
      setIsHelpMenuOpen(true);
    }
  };

  function handleFormSubmit(type, payload) {
    // ... handleFormSubmit (Unchanged)
    console.log("Submitted", type, payload);
    alert(`${type} submitted — check console for payload.`);
  }

  // NEW: Handler for file import
  function handleFileImport(file) {
    console.log("File Imported:", file.name, file);
    alert(`File "${file.name}" imported successfully!`);
    // Here you would add the actual file processing/upload logic
  }

  //#region File Import

  const parseStaadFile = (inputFile) => {
    const lines = String(inputFile)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l !== ""); //// empty entries

    const nodes = [];
    const members = [];
    const nodeMap = {};

    let type = null;
    let parsedMembers;

    for (let line of lines) {
      if (line.startsWith("*")) continue;

      if (line.startsWith("JOINT COORDINATES")) {
        type = "NODES";
        continue;
      }

      if (line.startsWith("MEMBER INCIDENCES")) {
        type = "MEMBERS";
        continue;
      }

      // Stop parsing
      if (
        line.startsWith("START") ||
        line.startsWith("SUPPORTS") ||
        line.startsWith("LOAD") ||
        line.startsWith("FINISH")
      ) {
        type = null;
        continue;
      }

      // -----------------  Nodes -----------------
      if (type === "NODES") {
        // const parts = line.split(/\s+/).map(Number);

        // if (parts.length === 4 && !parts.some(isNaN)) {
        //   const [id, x, y, z] = parts; ///// ......parts = line.split(/\s+/).map(Number)

        //   nodes.push({ id, x, y, z });

        //   nodeMap[id] = { id, x, y, z };

        // }

        // const nodesEntries = String(line).split(";");
        const nodesEntries = line.split(";");

        for (const node of nodesEntries) {
          const nodesData = node.trim();

          if (!nodesData) continue;

          const parts = nodesData.split(/\s+/).map(Number);

          if (parts.length === 4 && !parts.some(isNaN)) {
            const [id, x, y, z] = parts; ///// ......parts = line.split(/\s+/).map(Number)

            nodes.push({ id, x, y, z });

            nodeMap[id] = { id, x, y, z };
          }
        }
      }

      // ----------------- MEMBERS ----------------
      if (type === "MEMBERS") {
        // const parts = line.split(/\s+/).map(Number);

        // if (parts.length === 3 && !parts.some(isNaN)) {
        //   const [id, start, end] = parts;

        //   members.push({ id, start, end });

        const memberEntries = line.split(";");
        for (const member of memberEntries) {
          const memberData = member.trim();

          if (!member) continue;

          const parts = memberData.split(/\s+/).map(Number);

          if (parts.length === 3 && !parts.some(isNaN)) {
            const [id, start, end] = parts; ///// ......parts = line.split(/\s+/).map(Number)

            members.push({ id, start, end });
          }
        }
      }

      //   parsedMembers = members.map((m) => {
      //     const startNode = nodeMap[m.start];
      //     const endNode = nodeMap[m.end];

      //     if (!startNode || !endNode) return null;

      //     return {
      //       id: m.id,
      //       type: setTypeOfMember(startNode, endNode),
      //       startLocation: startNode,
      //       endLocation: endNode,
      //     };
      //   });
    }

    // ----------------- Parsed MEMBER  -----------------
    parsedMembers = members.map((m) => {
      const startNode = nodeMap[m.start];
      const endNode = nodeMap[m.end];

      if (!startNode || !endNode) return null;

      return {
        id: m.id,
        type: setTypeOfMember(startNode, endNode),
        startLocation: startNode,
        endLocation: endNode,
      };
    });

    // setGlobalNodeDict(nodes);
    // setGlobalColumnDict(parsedMembers);

    return { nodes, members: parsedMembers };
  };

  const setTypeOfMember = (start, end) => {
    if (start.x === end.x && start.z === end.z) return "COLUMN";

    if (start.y === end.y) return "TIE";
    else return "RAFTER";
  };
  ////------ STAAD Parsing ----
  const handleOnFileSelection = async (file) => {
    console.log("Entered in Import File Function....");
    setGlobalNodeDict([]);
    setGlobalColumnDict([]);
    setGrids([]);
    setStaadMembers([]);
    setStaadNodes([]);
    setcolumnUiDict([]);
    setXDirSpacingList([]);
    setLocalRafterUi([]);
    setBracingUnitDict([]);
    setBracingsNodeDict([]);
    setBracingsMemberDict([]);
    // setXInput("");
    // setZInput("");

    try {
      const fileText = await file.text();
      const parsedStaadData = parseStaadFile(fileText);

      ///----------- store data in backend ----------
      const nodes = parsedStaadData.nodes;
      const members = parsedStaadData.members;

      await axios.post(`${webURL}/api/combinedNodeAndMember`, {
        phaseId: currentPhase,
        userToken: userId,
        moduleName: "XYZ",
        moduleId: currentModule,
        memberDict: JSON.stringify(members) || "",
        nodeDict: JSON.stringify(nodes) || "",
        // grids: JSON.stringify(grids) || "",
        grids: JSON.stringify(grids) || "",
        origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
        rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
        subPhaseId: 0,
      });

      //// -------Set Parsed Data -------
      setStaadNodes(nodes);
      setStaadMembers(members);

      ///--------------- Recent changes for staad import ----

      let type;
      let columnPoints = [];
      let ridgePoints = [];
      let prevX = 0;
      let startNode = 0;

      const column_enpoints = members
        .filter(
          (member) => member.type === "COLUMN" && member.startLocation.y <= 0,
        )
        .map((member) => member.endLocation);

      const column_startPoints = members
        .filter(
          (member) => member.type === "COLUMN" && member.startLocation.y <= 0,
        )
        .map((member) => member.startLocation);

      const rafter_nodes = members
        .filter(
          (member) =>
            member.type === "RAFTER" &&
            member.startLocation &&
            member.endLocation,
        )
        .map((member) => member.startLocation && member.endLocation);

      const rafters = members
        .filter((m) => m.type === "RAFTER")
        .flatMap((m) => [m.startLocation, m.endLocation]);

      const round = (num) => Number(num.toFixed(3));

      const unique_rafterNodes = [
        ...new Map(rafters.map((n) => [`${n.x}-${n.y}-${n.z}`, n])).values(),
      ];

      const sorted_rafterNodes = unique_rafterNodes.sort(
        (a, b) => a.x - b.x || a.y - b.y,
      );

      // for(const rafter of sorted_rafterNodes.length)
      for (let i = 0; i <= sorted_rafterNodes.length - 1; i++) {
        const rafter = sorted_rafterNodes[i];

        const next_rafter = sorted_rafterNodes[i + 1];

        // const IsColumnPoint = column_enpoints.some(
        //   (col) =>
        //     col.x - rafter.x < 0.001 &&
        //     col.y - rafter.y < 0.001 &&
        //     col.z - rafter.z < 0.001,
        // );
        const IsColumnPoint = column_enpoints.some(
          (col) =>
            col.x === rafter.x && col.y === rafter.y && col.z === rafter.z,
        );

        let curr_point = rafter;

        if (IsColumnPoint) {
          type = "COLUMN";

          const round = (num) => Number(num.toFixed(2));

          const column_x = curr_point.x - prevX;

          columnPoints.push({
            id: curr_point.id,
            // x: rafter.x,
            x: round(column_x),
            y: rafter.y,
            z: rafter.z,
          });

          prevX = round(curr_point.x);

          const sorted_nodes = nodes.sort((a, b) => a.x - b.x || a.y - b.y);

          // startNode = sorted_nodes.find(
          //   (node) => node.x === curr_point.x && node.z === curr_point.z,
          // );

          // startNode = curr_point.id - 1;

          setcolumnUiDict((prev) => [
            ...prev,
            {
              id: curr_point.id,
              type: "COLUMN",
              startLocation: {
                x: round(column_x),
                y: 0,
                z: round(curr_point.z),
              },
              endLocation: {
                x: round(column_x),
                y: round(curr_point.y),
                z: round(curr_point.z),
              },
              startNodeId: -1,
              endNodeId: -1,
            },
          ]);

          setXDirSpacingList((prev) => {
            return [...prev, { id: curr_point.id, value: round(column_x) }];
          });
        } else {
          // type = "Ridge/Eave";

          const ridge_x = curr_point.x - prevX;

          ridgePoints.push({
            id: curr_point.id,
            // x: rafter.x,
            x: round(ridge_x),
            y: round(rafter.y),
            z: round(rafter.z),
          });

          prevX = round(curr_point.x);

          setcolumnUiDict((prev) => [
            ...prev,
            {
              id: curr_point.id,
              type: "RIDGE/EAVE",
              startLocation: {
                x: round(ridge_x),
                y: 0,
                z: round(curr_point.z),
              },
              endLocation: {
                x: round(ridge_x),
                y: round(curr_point.y),
                z: round(curr_point.z),
              },
              startNodeId: -1,
              endNodeId: -1,
            },
          ]);

          setXDirSpacingList((prev) => {
            return [...prev, { id: curr_point.id, value: round(ridge_x) }];
          });
        }

        if (i + 1 < sorted_rafterNodes.length) {
          setLocalRafterUi((prev) => [
            ...prev,
            {
              id: curr_point.id,
              startIsHeight: false,
              startNode: curr_point?.id,
              endIsHeight: false,
              endNode: next_rafter?.id,
            },
          ]);
        }
      }
    } catch (err) {
      console.error("File read error:", err);
    }
  };

  //#endregion

  return (
    <div className="min-h-screen w-screen flex overflow-hidden bg-white relative">
      {/* Sidebar Open Button (Only shows when fully minimized) */}
      {!isSidebarOpen && <IconOnlySidebarButton onClick={maximizeSidebar} />}

      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={
              sidebarStage === "full"
                ? { opacity: 0, x: -40, scale: 0.9 }
                : "icon"
            }
            animate={sidebarStage}
            exit="icon"
            variants={sidebarVariants}
            style={{ originX: 0 }}
            className="absolute top-[15px] bg-[#2C2C2C] text-white flex flex-col justify-between overflow-hidden
              border-r border-gray-800 shadow-lg z-40"
          >
            {/* TOP BAR (Unchanged) */}
            <div
              className={`relative flex items-center justify-between px-4 py-4 min-h-[70px]`}
            >
              <div className="flex items-center gap-2 relative">
                <img
                  src="/logo.svg"
                  alt="Logo"
                  className="w-5 h-5 object-contain"
                />
                <h2
                  className={`text-sm ${
                    isSidebarCollapsed ? "hidden" : "block"
                  }`}
                >
                  Staad Builder
                </h2>

                <motion.button
                  onClick={() => setMenuOpen((m) => !m)}
                  className={`flex items-center gap-1 text-gray-400 hover:text-white transition ${
                    isSidebarCollapsed ? "hidden" : "block"
                  }`}
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </motion.button>
              </div>

              {/* Sidebar Collapse/Maximize Button (Unchanged) */}
              {sidebarStage !== "icon" && (
                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.8 }}
                  onClick={toggleSidebar}
                >
                  <LuPanelLeft
                    className={`w-5 h-5 text-white ${
                      isSidebarCollapsed ? "rotate-0" : "rotate-180"
                    }`}
                  />
                </motion.button>
              )}
            </div>

            {/* COLLAPSIBLE CONTENT CONTAINER (Unchanged) */}
            <motion.div
              initial="full"
              animate={isSidebarCollapsed ? "collapsed" : "full"}
              variants={contentVariants}
              className="flex-1 flex flex-col overflow-y-auto scrollbar-hide"
            >
              {/* PROJECT TITLE (Unchanged) */}
              <div className="px-4 pt-2 pb-3 border-b border-gray-700">
                <div className="flex items-center justify-between">
                  <EditableTitle
                    initialTitle="KTPL – Staad Model"
                    isCollapsed={isSidebarCollapsed}
                  />
                  <span className="text-[10px] text-[#84ABFF] bg-[#353F56] px-2 py-[3px] rounded-[4px]">
                    Free
                  </span>
                </div>
              </div>

              {/* MAIN CONTENT (Unchanged) */}
              {/* <div className="flex-1 p-4 overflow-y-auto scrollbar-hide">
                <div className="text-gray-300 text-xs mb-2 uppercase">
                  Workspace
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => handleMainCanvas()}
                  className={`flex justify-between items-center text-sm text-white  px-2 py-2 w-full rounded-md mb-3 transition ${
                    activePhaseIndex === null
                      ? "bg-[#4566AF]"
                      : "hover:bg-gray-700"
                  }`}
                >
                  <span>Main Canvas</span>
                  <Home size={15} />
                </motion.button> */}

              <MainView />
              {/* {phaseView && <PhaseTile />} */}

              <PhaseTile />
              <Mezzanine />
              <DeletedEntitiesPanel />

              {/* PHASES (Unchanged) */}

              {/* <AnimatePresence>
                  {showPhases && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-1"
                    >
                      {phases.map((phase, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.2 }}
                          //------------phase modification------------
                          // 1. Add the onClick handler here
                          onClick={() => renderNewPlane(idx)}
                          // 2. Add cursor-pointer for better UX
                          className={`flex items-center justify-between w-full px-3 py-2 rounded-md text-sm cursor-pointer ${
                            // 3. Check against the activeIndex state
                            idx === activePhaseIndex
                              ? "bg-[#4566AF] text-white"
                              : "text-gray-300 hover:bg-gray-700 hover:text-white"
                          }`}
                        >
                          <span>{phase}</span>

                          <motion.button
                            whileHover={{ scale: 1.3 }}
                            whileTap={{ scale: 0.85 }}
                            onClick={() => setPhaseToDelete(idx)}
                          >
                            <Trash2 size={14} />
                          </motion.button>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence> */}

              {/* FOOTER */}
              <div className="p-4 border-t border-gray-700 space-y-1">
                {/* 3. UPDATED IMPORT BUTTON */}
                <motion.button
                  onClick={() => {
                    setShowImportModal(true);
                    setImportClick(true);
                  }}
                  className="flex items-center gap-2 text-gray-300 hover:text-white transition text-sm w-full px-3 py-2 rounded-md hover:bg-gray-700"
                >
                  <Download size={14} />
                  Import
                </motion.button>

                <motion.button
                  ref={helpButtonRef}
                  onClick={openHelpMenu}
                  className="flex items-center gap-2 text-gray-300 hover:text-white transition text-sm w-full px-3 py-2 rounded-md hover:bg-gray-700"
                >
                  <HelpCircle size={14} />
                  Help & Feedback
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN DROPDOWN MENU (Unchanged) */}
      {/* ... (Menu and Submenu Portals) */}
      {menuOpen &&
        ReactDOM.createPortal(
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -6 }}
            transition={{ duration: 0.18 }}
            className="main-dropdown-container fixed left-[75px] top-[70px] z-[9999] w-[200px] rounded-xl border border-[#3E3E3E] bg-gradient-to-b from-[#2C2C2C] to-[#1E1E1E] shadow-md py-2"
          >
            {menuItems.map((item, i) => (
              <div
                key={i}
                className="relative group"
                onMouseEnter={() =>
                  setActiveSubmenu(item.submenu ? item.label : null)
                }
                onMouseLeave={() => setActiveSubmenu(null)}
              >
                <button
                  onClick={item.action}
                  className="flex justify-between items-center w-full px-4 py-2 text-sm text-gray-200 hover:bg-[#353535] hover:text-white rounded-md"
                >
                  <div className="flex items-center gap-2">
                    <span>{item.label}</span>
                  </div>

                  {item.submenu && <ChevronRight size={14} />}
                </button>

                <AnimatePresence>
                  {item.submenu && activeSubmenu === item.label && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-[190px] top-0 w-[160px] bg-[#2C2C2C] border border-[#3E3E3E] rounded-lg shadow py-2"
                    >
                      {item.submenu.map((sub, j) => (
                        <button
                          key={j}
                          onClick={sub.action}
                          className="flex justify-between items-center w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-[#353535] hover:text-white"
                        >
                          <span>{sub.label}</span>

                          {sub.icon &&
                            (typeof sub.icon === "string" ? (
                              <img
                                src={sub.icon}
                                alt=""
                                className="w-[18px] h-[18px] object-contain"
                              />
                            ) : (
                              React.createElement(sub.icon, { size: 18 })
                            ))}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </motion.div>,
          document.body,
        )}

      {/* HELP MENU PORTAL (Unchanged) */}
      {/* ... (Help Menu Portal) */}
      {isHelpMenuOpen &&
        ReactDOM.createPortal(
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 10 }}
              transition={{ duration: 0.18 }}
              style={{ top: helpMenuPosition.top, left: helpMenuPosition.left }}
              className="help-dropdown-container fixed z-[9999] w-[220px] rounded-xl border border-[#3E3E3E] bg-gradient-to-b from-[#2C2C2C] to-[#1E1E1E] shadow-xl py-2"
            >
              {helpMenuItems.map((item, i) =>
                item.type === "divider" ? (
                  <hr key={i} className="border-t border-[#3E3E3E] my-2" />
                ) : (
                  <button
                    key={i}
                    onClick={() => {
                      item.action();
                      setIsHelpMenuOpen(false); // close menu on selection
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-[#353535] hover:text-white"
                  >
                    {item.label}
                  </button>
                ),
              )}
            </motion.div>
          </AnimatePresence>,
          document.body,
        )}

      {/* DELETE CONFIRMATION (Unchanged) */}
      {/* ... (Delete Confirmation Modal) */}
      {/* <AnimatePresence>
        {phaseToDelete !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 backdrop-blur-sm"
          >
            <div className="bg-[#2C2C2C] p-5 rounded-xl border border-gray-700 w-[280px] text-center shadow-lg">
              <h2 className="text-white text-sm font-medium mb-3">
                Are you sure you want to delete this phase?
              </h2>

              <div className="flex justify-center gap-3 mt-2">
                <button
                  onClick={() => {
                    setPhases((p) => p.filter((_, i) => i !== phaseToDelete));
                    setPhaseToDelete(null);
                  }}
                  className="px-3 py-1.5 bg-[#A50000] text-white rounded-md text-sm hover:bg-red-700"
                >
                  Delete
                </button>
                <button
                  onClick={() => setPhaseToDelete(null)}
                  className="px-3 py-1.5 bg-[#3D3D3D] text-gray-200 rounded-md text-sm hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence> */}

      {/* Form Modal (Unchanged) */}
      <AnimatePresence>
        {formModal && (
          <FormModal
            type={formModal}
            onClose={() => setFormModal(null)}
            onSubmit={handleFormSubmit}
          />
        )}
      </AnimatePresence>

      {/* 4. RENDER THE IMPORT OVERLAY */}
      <AnimatePresence>
        {showImportModal && (
          <ImportOverlay
            onClose={() => setShowImportModal(false)}
            // onFileSelected={handleFileImport}
            onFileSelected={handleOnFileSelection}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
