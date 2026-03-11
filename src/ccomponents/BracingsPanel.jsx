import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProperty } from "../context/Property";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";

export default function BracingsPanel() {
  const [open, setOpen] = useState(false);

  // 1. FIXED: Use useState instead of let variables
  const [splitCount, setSplitCountState] = useState("");
  const [structureType, setStructureType] = useState("1");

  const { bracingUnitDict, webURL, currentModule, currentPhase } =
    useProperty();

  const { selectedBracings, setSelectedBracings } = useProperty([
    {
      id: 1,
      type: "",
      start_point: 0,
      end_point: 0,
      bayNo: [],
      unitId: null,
      frameNumber: null,
    },
  ]);

  const { userId } = useAuth();

  const isClickDrag = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    isClickDrag.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    const dx = Math.abs(e.clientX - dragStart.current.x);
    const dy = Math.abs(e.clientY - dragStart.current.y);
    if (dx > 4 || dy > 4) isClickDrag.current = true;
  };

  const handleClick = () => {
    if (!isClickDrag.current) {
      setOpen((prev) => !prev);
    }
  };

  // 2. FIXED: Simplified the function to use state values directly
  const splitOnClickedBracings = async (splitCount, structureType) => {
    try {
      const response = await axios.post(
        `${webURL}/api/bracingsUnitDict/updateIfExistsUnitDict`,
        {
          phaseId: currentPhase,
          userToken: userId,
          moduleId: currentModule,
          unitId: selectedBracings?.unitId,
          splitCount: splitCount, // Uses the state value
          structureType: structureType, // Uses the state value
        },
      );

      console.log("Success:", response.data);

      // alert("Split count updated successfully!");
    } catch (error) {
      console.error("Error updating backend:", error);
    }
  };

  return (
    <>
      <motion.div
        className="fixed z-[9999]"
        style={{ top: 100, left: 450 }}
        drag
        dragMomentum={false}
        dragElastic={0}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
      >
        <motion.div
          onClick={handleClick}
          whileTap={{ scale: 0.9 }}
          className="w-7 h-7 rounded-full shadow-lg cursor-pointer flex items-center justify-center bg-white/10 backdrop-blur-md relative"
        >
          <motion.img
            src="/icons/contextual icon.png"
            alt=""
            className="w-7 h-7 pointer-events-none"
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          />
        </motion.div>

        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.7, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -6 }}
              className="absolute left-1/2 mt-3"
              style={{ transform: "translateX(-50%)" }}
            >
              <div className="w-4 h-4 absolute -top-2 left-1/2 -translate-x-1/2 rotate-45 bg-[#3E3E3E]" />

              <div className="w-[220px] bg-[#3E3E3E] text-white p-4 rounded-xl shadow-xl select-none backdrop-blur-lg">
                <div className="mb-3 bg-[#2E2E2E] p-2 rounded-md text-[10px] flex justify-between">
                  <span className="font-semibold">
                    {selectedBracings?.type || "No Type"}
                  </span>
                  <span className="opacity-70">
                    {selectedBracings?.id || "N/A"}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 items-center gap-2 text-[11px]">
                    <div className="opacity-80">Split Count</div>
                    <input
                      // type="number"
                      className="bg-[#4a4a4a] px-2 py-1 rounded text-center outline-none focus:ring-1 focus:ring-blue-500"
                      // 3. FIXED: Controlled input
                      value={splitCount}
                      onChange={(e) => setSplitCountState(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 items-center gap-2 text-[11px]">
                    <div className="opacity-80">Split Type</div>
                    <select
                      className="bg-[#4a4a4a] px-2 py-1 rounded text-center outline-none focus:ring-1 focus:ring-blue-500"
                      // 4. FIXED: Controlled select
                      value={structureType}
                      onChange={(e) => setStructureType(e.target.value)}
                    >
                      <option value="1">Type 1</option>
                      <option value="2">Type 2</option>
                      <option value="3">Type 3</option>
                    </select>
                  </div>

                  <button
                    className="w-full bg-[#256AFF] hover:bg-blue-700 px-2 py-1.5 rounded-md text-xs transition"
                    onMouseDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() =>
                      splitOnClickedBracings(splitCount, structureType)
                    }
                  >
                    Set Split Count
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
