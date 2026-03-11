import { ChevronDown, Plus } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProperty } from "../context/Property";
import axios from "axios";
import { useStructureTransForm } from "./useStructureTransForm";
import { useAuth } from "@clerk/clerk-react";

export default function PhaseSelector() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Phases");
  const ref = useRef(null);
  const { phases, setPhases } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();

  const { instances, setInstances } = useProperty([]);
  const { phaseCount, setPhaseCount } = useProperty();
  const { currentPhase, setCurrentPhase } = useProperty();
  const { columnUiDict, setcolumnUiDict } = useProperty([]);
  const { localRafterUi, setLocalRafterUi } = useProperty([]);
  const { tieMemberUiDict, setTieMemberUiDict } = useProperty([]);
  const { x_dir_spacing_list, setXDirSpacingList } = useProperty([]);
  const { gridZSpacing, setGridZSpacing } = useProperty([]);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { globalRafterDict, setGlobalRafterDict } = useProperty([]);
  const { independentNodeUiDict, setIndependentNodeUiDict } = useProperty([]);
  const { onMainScene, setOnMainScene } = useProperty(true);
  let { gridXSpacing, setGridXSpacing } = useProperty([]);
  const { xInput, setXInput } = useProperty("");
  const { zInput, setZInput } = useProperty("");
  const { combinedData, setCombinedData } = useProperty([]);
  const { phaseId, setPhaseId } = useProperty();
  const { grids, setGrids } = useProperty([]);

  const [delteIndex, setDeleteIndex] = useState(null);
  const [phaseCountForDb, setPhaseCountForDb] = useState(1);
  // const [phaseId, setPhaseId] = useState();
  const { phaseView, setPhaseView } = useProperty(true);
  const { phaseIdForCTB, setPhaseIdForCTB } = useProperty();
  const { subPhaseIdForCTB, setSubPhaseIdForCTB } = useProperty();
  const { webURL, setWebURL } = useProperty();
  const { sceneMode, setSceneMode } = useProperty(""); // "PHASE" || "MEZZANINE"

  const phaseRef = useRef();

  const [newSubId, setNewSubId] = useState(1);

  // Click outside to close
  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  /////////////////////////////
  // useEffect(() => {
  // }, [phases]);

  const addPhase = () =>
    setPhases((p) => [
      ...p,
      { phase: `Phase ${p.length + 1}`, id: p.length + 1 },
    ]);

  /////////// token id//////

  const { userId } = useAuth();

  const deletePhase = () =>
    setPhases((p) => p.filter((_, i) => i !== delteIndex));

  const [showPhases, setShowPhases] = useState(true);

  // useEffect(() => {
  //   (async () => {
  //     await axios.get("http://localhost:5000/api/phaseReplica/resetAllPhase");
  //     const res = await axios.get(
  //       "http://localhost:5000/api/phaseReplica/addfirstPhaseWithCountZero",
  //       {  userToken: userId, moduleId: currentModule }
  //     );

  //   })();
  // }, []);

  const copyPhase = async (phaseId, userId, moduleId) => {
    try {
      const phaseCopies = await axios.get(
        `${webURL}/api/displayNodesAndMember`,
        {
          params: {
            phaseId: phaseId,
            userToken: userId,
            moduleId: moduleId,
          },
        },
      );
    } catch (error) {
      console.error("Error copying phase:", error);
    }
    /////////////////////////////////////////
    try {
      const dictData = await axios.get(
        `${webURL}/api/displayNodesAndMember/getAllTheEntries`,
      );

      setCombinedData(dictData.data.data);
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };

  /////////////////fetch Dict data -----

  const fetchDictData = async () => {
    try {
      const dictData = await axios.get(
        `${webURL}/api/displayNodesAndMember/getAllTheEntries`,
      );

      setCombinedData(dictData.data.data);
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };

  ///////////// Get phase id from function /////

  const getPhaseId = (id) => {
    const phase = phases.find((item) => item.id === id);
  };

  /////////// data from Redux Map ////////
  const { SavePositionAndRotation, structureMap } = useStructureTransForm();

  return (
    <div className="border-t border-gray-700">
      <div className="mt-3 text-white" ref={ref}>
        <h3 className="text-sm font-medium mb-2">Add Phase</h3>

        {/* Dropdown button */}
        <div
          onClick={() => {
            setOpen(!open);
          }}
          className="w-full bg-white/20 px-3 py-[10px] rounded-md text-sm 
                    text-gray-200 border border-[#6b6b6b] cursor-pointer
                    flex items-center justify-between"
        >
          <span>{"Phases"}</span>

          <motion.div
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center"
          >
            <ChevronDown size={18} className="text-gray-300" />
          </motion.div>
        </div>

        {/* Dropdown list */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 4, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              // onClick={(e) => {
              //   e.stopPropagation();
              // }}
              className="w-full bg-white/20 text-white rounded-md mt-2 shadow-lg py-2 overflow-hidden"
            >
              {phases.map((phase, idx) => (
                <div
                  key={phase.id}
                  // ref={phaseRef}
                  onClick={() => {
                    // ref.current;
                    let x = String(phase.id);
                    copyPhase(x, userId, currentModule);
                    setSelected(phase);
                    setSceneMode("Phase"); /// set it recently for phase & Mezzanine Distinguish purpose..
                    setOpen(false);
                    getPhaseId(phase.id);
                    fetchDictData();
                    // SavePositionAndRotation(
                    //   phase.id,
                    //   newSubId,
                    //   { x: 0, y: 0, z: 0 },
                    //   { x: 0, y: 0, z: 0 }
                    // );
                  }}
                  className="px-3 py-2 text-sm cursor-pointer hover:bg-black/30"
                >
                  {phase.phase}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
