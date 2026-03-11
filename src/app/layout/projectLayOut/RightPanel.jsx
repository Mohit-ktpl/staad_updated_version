import { useState } from "react";
import { Plus, Minus, ChevronDown, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
// import { useProperty } from "../context/Property";
import { useProperty } from "../../../context/Property";
import ColumnUI from "../../../columns/ColumnUI";
import RafterUI from "../../../rafters/RafterUI";
import TieMemberUI from "../../../tieMember/TieMemberUI";
import RefreshButton from "../../../RefreshButton";
import CustomGrids from "../../../grids/CustomGrids";
import PhaseSelector from "../../../ccomponents/PhaseSelector";
import CustomGridsForMainCanvas from "../../../grids/CustomGridsForMainCanvas";
import PhaseTile from "../../../ccomponents/PhaseTile";
import axios from "axios";
import ProfilePanel from "../../../features/auth/components/ProfilePanel";
import { useUser } from "@clerk/clerk-react";
import MezzanineGrids from "../../../grids/MezzanineGrids";
import MezzanineSelector from "../../../ccomponents/MezzanineSelector";
import BracedBayUI from "../../../bracedBay/BracedBayUI";
import EndWallColumnsUI from "../../../endWallColumns/EndWallColumnsUI";
import BracingButton from "../../../BracingButton";

export default function RightPanel() {
  // const [columns, setColumnUiDict] = useState([{ id: 1 }]);
  // const [members, setMembers] = useState([{ id: 1 }]);
  // const [ties, setTies] = useState([{ id: 1 }]);

  // NOTIFICATIONS
  const [notifications, setNotifications] = useState([
    { id: 1, message: "Model updated successfully!" },
    { id: 2, message: "Grid plane applied." },
  ]);

  //////////user Image///
  const { user } = useUser();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const { onMainScene, setOnMainScene } = useProperty();
  const { phaseView, setPhaseView } = useProperty(true);
  const [showProfile, setShowProfile] = useState(false);
  const { webURL, setWebURL } = useProperty();
  const { onMezzanine, setOnMezzanine } = useProperty(false);
  const { onPhase, setOnPhase } = useProperty(false);

  const addItem = (list, setList) => setList([...list, { id: Date.now() }]);

  const removeItem = (id, list, setList) =>
    setList(list.filter((item) => item.id !== id));

  const toggleCheckbox = (id, list, setList, key) => {
    setList(
      list.map((item) =>
        item.id === id ? { ...item, [key]: !item[key] } : item,
      ),
    );
  };

  const itemAnim = {
    initial: { opacity: 0, scale: 0.9, y: -6 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.85, y: -6 },
    transition: { duration: 0.18, ease: "easeOut" },
  };
  const generateStaad = async () => {
    try {
      const dictData = await axios.get(
        `${webURL}/api/displayNodesAndMember/getFullGlobalStructure`,
      );

      const staadText = buildStaadContent(
        dictData.data.nodes,
        dictData.data.members,
      );
      downloadTextFile("structure.std", staadText);
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };
  function buildStaadContent(nodes, members) {
    const lines = [];

    lines.push("STAAD SPACE");
    lines.push("START JOB INFORMATION");
    lines.push("ENGINEER DATE " + new Date().toLocaleDateString());
    lines.push("JOB NAME ZAMIL SAMPLE JOB");
    lines.push("JOB CLIENT ZAMIL CLIENT NAME");
    lines.push("JOB NO 25-0001");
    lines.push("ENGINEER NAME ABC");
    lines.push("CHECKER NAME DEF");
    lines.push("APPROVED NAME GHI");
    lines.push("JOB COMMENT COMMENT");
    lines.push("END JOB INFORMATION");
    lines.push("UNIT METER KN");
    lines.push("");

    // JOINT COORDINATES
    lines.push("JOINT COORDINATES");
    Object.entries(nodes).forEach(([id, p]) => {
      if (p.x !== null || p.y !== null || p.z !== null) {
        let x = Number(id) + 1;
        let point_x = p.x;
        let point_y = p.y;
        let point_z = p.z;
        lines.push(
          `${x} ${point_x.toFixed(3)} ${point_y.toFixed(3)} ${point_z.toFixed(3)}`,
        );
      }
    });

    lines.push("");

    // MEMBER INCIDENCES
    lines.push("MEMBER INCIDENCES");
    Object.entries(members).forEach(
      ([memberId, { startNodeId, endNodeId }]) => {
        let x = Number(memberId) + 1;
        lines.push(`${x} ${startNodeId} ${endNodeId}`);
      },
    );

    lines.push("");
    lines.push("FINISH");

    // Use CRLF for Windows-style line endings, similar to StreamWriter
    return lines.join("\r\n");
  }
  function downloadTextFile(filename, text) {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="absolute right-[15px] top-[15px] bottom-[15px] w-[300px] bg-[#2C2C2C] text-white
                 rounded-xl shadow-lg flex flex-col border border-gray-800 z-40 overflow-hidden"
    >
      {/* HEADER */}
      <div className="sticky top-0 z-50 px-4 py-3 flex items-center justify-between border-b border-gray-700">
        {/* User Profile */}
        <div className="flex items-center gap-3">
          <div className="p-[2px] rounded-full border-2 border-[#256AFF]">
            <img
              src={user?.imageUrl || "src/assets/User.jpg"}
              alt="User"
              className="w-[35px] h-[35px] rounded-full"
              onClick={() => setShowProfile(!showProfile)}
            />
          </div>
        </div>

        {/* RIGHT SIDE BUTTONS */}
        <div className="flex items-center gap-3 relative">
          {/* 🔔 CUSTOM NOTIFICATION ICON */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.85 }}
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative"
          >
            <img
              src="/icons/bell.png" // YOUR custom bell icon
              className="w-[20px] h-[20px] object-contain opacity-80 hover:opacity-100 transition"
              alt="Notifications"
            />

            {/* RED DOT */}
            {notifications.length > 0 && (
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute top-[0px] left-[3px] w-1.5 h-1.5 
                           bg-red-500 rounded-full shadow-red-500 shadow-md"
              />
            )}
          </motion.button>

          {/* NOTIFICATION DROPDOWN */}
          {isNotifOpen &&
            ReactDOM.createPortal(
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  className="fixed right-[180px] top-[75px] w-[240px]
                            bg-[#2C2C2C] border border-gray-700 rounded-xl shadow-2xl p-3
                            z-[99999]"
                >
                  {/* HEADER */}
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs text-gray-300 font-medium">
                      Notifications
                    </h4>

                    {notifications.length > 0 && (
                      <button
                        onClick={() => setNotifications([])}
                        className="text-[11px] px-2 py-0.5 border border-[#515151] hover:bg-gray-600 
                                  text-white rounded-md transition"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {/* LIST */}
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-gray-500 text-xs">
                        No new notifications.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className="text-xs text-gray-200 px-2 py-2 rounded-md shadow-sm"
                        >
                          {n.message}
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>,
              document.body,
            )}

          {/* SHARE BUTTON */}
          <div className="p-[0.5px] rounded-md bg-[#ffffff]">
            <button className="px-3 py-1.5 rounded-md text-sm bg-[#3D3D3D] text-white hover:bg-gray-600 transition">
              Share
            </button>
          </div>

          {/* EXPORT BUTTON */}
          <div className="p-[0.5px] rounded-md bg-[#ffffff]">
            <button className="px-3 py-1.5 bg-blue-600 rounded-md text-sm text-white hover:bg-[#256AFF] transition">
              Export
            </button>
          </div>
        </div>
      </div>

      {/* SCROLL AREA */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 scrollbar-hide">
        {/* PROJECT WORKFLOW */}
        {/* <section>
          <h3 className="text-sm font-medium mb-4 text-white">
            Project Workflow
          </h3>

          <div className="flex items-center justify-between relative">
            <div className="absolute inset-x-0 top-1/4 -translate-y-1/2 h-[1.5px] bg-[#D9D9D9] mx-5" />

            {["Line", "Design", "Detailing", "Drawing"].map((step, index) => (
              <div
                key={index}
                className="flex flex-col items-center relative z-10 group"
              >
                <div
                  className={`p-[2px] rounded-full transition-all duration-300 ${
                    index === 0
                      ? "bg-gradient-to-br from-[#256AFF] to-[#1C4BC3]"
                      : "bg-[#D9D9D9]"
                  }`}
                >
                  <div
                    className={`w-[19px] h-[19px] border-[3px] border-[#3A3A3A] rounded-full transition-all duration-300 ${
                      index === 0 ? "bg-[#256AFF]" : "bg-[#3A3A3A]"
                    }`}
                  ></div>
                </div>

                <span className="text-xs mt-1 text-gray-300 whitespace-nowrap">
                  {step}
                </span>
              </div>
            ))}
          </div>
        </section> */}
        {/* ---- User Profile ------  */}
        {showProfile && <ProfilePanel />}
        {/* Grids for main Canvas  */}
        {onMainScene && !onMezzanine && <CustomGridsForMainCanvas />}
        {/* GRID PLANE */}
        {!onMainScene && !onMezzanine && onPhase && <CustomGrids />}
        {/* <PhaseSelector />
         */}
        {onMainScene && <PhaseSelector />}

        {onMainScene && <MezzanineSelector />}
        {/* COLUMN SECTION */}
        {!onMainScene && !onMezzanine && onPhase && <ColumnUI />}
        {/* RAFTER SECTION */}
        {!onMainScene && !onMezzanine && onPhase && <RafterUI />}
        {/* TIE MEMBER SECTION */}
        {!onMainScene && !onMezzanine && onPhase && <TieMemberUI />}

        {onMezzanine && !onMainScene && !onPhase && <MezzanineGrids />}
        {/* {!onMainScene && !onMezzanine && onPhase && <BracedBayUI />} */}

        {!onMezzanine && !onMainScene && onPhase && <EndWallColumnsUI />}
        {/* {!onMainScene && !onMezzanine && onPhase && <BracedBayUI />} */}
      </div>
      <div>{!onMainScene && <RefreshButton />}</div>

      {/* UPDATE MODEL BUTTON */}
      {/* <div className="p-4 border-t border-gray-700">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.9 }}
          className="w-full bg-[#3D3D3D] text-white text-[14px] py-2 rounded-md flex justify-center items-center gap-2 hover:bg-[#4a4a4a] transition"
        >
          <RotateCcw size={14} /> Update Model
        </motion.button>
      </div> */}
      {/* {!onMainScene && <RefreshButton />} */}
      {!onMainScene && !onMezzanine && onPhase && <BracedBayUI />}
      {!onMainScene && <BracingButton />}

      {onMainScene && (
        <motion.div>
          {/* UPDATE MODEL BUTTON */}
          <div className="p-4 border-t border-gray-700">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.9 }}
              className="w-full bg-[#3D3D3D] text-white text-[14px] py-2 rounded-md flex justify-center items-center gap-2 hover:bg-[#4a4a4a] transition"
              onClick={generateStaad}
            >
              {/* <RotateCcw size={14} /> */}
              Generate Staad
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
