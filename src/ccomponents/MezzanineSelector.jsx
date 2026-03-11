import { ChevronDown, Plus } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProperty } from "../context/Property";
import axios from "axios";
import { useStructureTransForm } from "./useStructureTransForm";
import { useAuth } from "@clerk/clerk-react";

export default function MezzanineSelector() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Mezzanine");
  const ref = useRef(null);
  const { mezzanine, setMezzanine } = useProperty([]);

  const { currentModule, setCurrentModule } = useProperty();

  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { globalRafterDict, setGlobalRafterDict } = useProperty([]);
  const { independentNodeUiDict, setIndependentNodeUiDict } = useProperty([]);
  const { onMainScene, setOnMainScene } = useProperty(true);
  let { gridXSpacing, setGridXSpacing } = useProperty([]);
  const { xInput, setXInput } = useProperty("");
  const { zInput, setZInput } = useProperty("");
  const { combinedData, setCombinedData } = useProperty([]);

  const [delteIndex, setDeleteIndex] = useState(null);
  const [phaseCountForDb, setPhaseCountForDb] = useState(1);
  // const [phaseId, setPhaseId] = useState();
  const { phaseView, setPhaseView } = useProperty(true);
  const { phaseIdForCTB, setPhaseIdForCTB } = useProperty();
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

  /////////// token id//////

  const { userId } = useAuth();

  const deletePhase = () =>
    setMezzanine((p) => p.filter((_, i) => i !== delteIndex));

  const [showPhases, setShowPhases] = useState(true);

  useEffect(() => {
    (async () => {
      await axios.get(
        "http://localhost:5000/api/mezzanineReplica/resetAllMezzanine",
      );
      await axios.get(
        "http://localhost:5000/api/mezzanineReplica/addfirstMezzanineWithCountZero",
        { userToken: userId, moduleId: currentModule },
      );
    })();
  }, []);

  const copyMezzanine = async (mezzanineId, userId, moduleId) => {
    console.log("Phase Id & User Token : ", mezzanineId, userId, moduleId);
    try {
      const mezzanineCopies = await axios.get(
        `${webURL}/api/displayNodesAndMember/getMezzaninedData`,
        {
          params: {
            mezzanineId: mezzanineId,
            userToken: userId,
            moduleId: moduleId,
          },
        },
      );
      console.log(
        "Mezzanine copies Fetched  successfully:",
        mezzanineCopies.data.data,
      );
    } catch (error) {
      console.error("First Error copying Mezzanine  :", error);
    }
    /////////////////////////////////////////
    try {
      const dictData = await axios.get(
        `${webURL}/api/displayNodesAndMember/getAllTheEntries`,
      );

      setCombinedData(dictData.data.data);
    } catch (error) {
      console.error(" Second Error copying Mezzanine :", error);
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
      console.error(" Third Error copying Mezzanine:", error);
    }
  };

  ///////////// Get phase id from function /////

  const getMezzanineId = (id) => {
    const mezz = mezzanine.find((item) => item.id === id);
  };

  // console.log("Mezzanibne scene mode ", sceneMode);

  return (
    <div className="border-t border-gray-700">
      <div className="mt-3 text-white" ref={ref}>
        <h3 className="text-sm font-medium mb-2">Add Mezzanine</h3>

        {/* Dropdown button */}
        <div
          onClick={() => {
            setOpen(!open);
          }}
          className="w-full bg-white/20 px-3 py-[10px] rounded-md text-sm 
                    text-gray-200 border border-[#6b6b6b] cursor-pointer
                    flex items-center justify-between"
        >
          <span>{"Mezzanine"}</span>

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
              {mezzanine.map((mezz, idx) => (
                <div
                  // key={mezz.id} // earlier used one
                  key={idx}
                  onClick={() => {
                    let x = String(mezz.id);
                    copyMezzanine(x, userId, currentModule);
                    setSelected(mezz);
                    setSceneMode("Mezzanine"); /// set it recently for phase & Mezzanine Distinguish purpose..
                    setOpen(false);
                    getMezzanineId(mezz.id);
                    fetchDictData();
                  }}
                  className="px-3 py-2 text-sm cursor-pointer hover:bg-black/30"
                >
                  {mezz.mezzanine}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
