import React, { useState, useEffect } from "react";
import { useProperty } from "../context/Property";
import axios from "axios";
import {
  Home,
  Plus,
  Minus,
  ChevronDown,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { useAuth } from "@clerk/clerk-react";

const Mezzanine = () => {
  const { currentMezzanine, setCurrentMezzanine } = useProperty();

  const { gridZSpacing, setGridZSpacing } = useProperty([]);

  const { onMainScene, setOnMainScene } = useProperty(true);
  let { gridXSpacing, setGridXSpacing } = useProperty([]);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { combinedData, setCombinedData } = useProperty([]);
  const { grids, setGrids } = useProperty([]);
  const { xInputMezz, setXInputMezz } = useProperty("");
  const { zInputMezz, setZInputMezz } = useProperty("");
  const { mezzGlobalNodeDict, setMezzGlobalNodeDict } = useProperty([]);
  const { mezzGlobalColumnDict, setMezzGlobalColumnDict } = useProperty([]);

  const { mezzanine, setMezzanine } = useProperty([
    { mezzanine: "Mezzanine 1", id: 1 },
  ]);

  const [delteIndex, setDeleteIndex] = useState(null);
  const [mezzanineCountForDb, setMezzanineCountForDb] = useState(1);
  const { deletedMembers, setDeletedMemebers } = useProperty([]);
  const { deletedNodes, setDeletedNodes } = useProperty([]);
  const { userModules, setUserModules } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();
  const { webURL, setWebURL } = useProperty();
  const { onMezzanine, setOnMezzanine } = useProperty(false);
  const { onPhase, setOnPhase } = useProperty(false);
  // const [selected, setSelected] = useState("Mezzanine");
  const { selected, setSelected } = useProperty();

  const { sceneMode, setSceneMode } = useProperty(""); // "PHASE" || "MEZZANINE"

  const { setBracingsNodeDict } = useProperty([]);
  const { setBracingsMemberDict } = useProperty([]);

  const addMezzanine = () =>
    setMezzanine((m) => [
      ...m,
      { mezzanine: `Mezzanine ${m.length + 1}`, id: m.length + 1 },
    ]);

  /////////// Token Id ///////////
  const { userId } = useAuth();

  const AddMezzCountZeroInDb = async () => {
    const replica = await axios.post(
      `${webURL}/api/mezzanineReplica/addsMezzanineWithId`,
      {
        mezzanineId: String(mezzanineCountForDb + 1),
        userToken: userId,
        moduleId: currentModule,
        mezzanineCount: 0,
      },
    );

    console.log("Mezz Replica", replica);

    setMezzanineCountForDb(mezzanineCountForDb + 1);
  };

  const deleteMezzanine = () =>
    setMezzanine((m) => m.filter((_, i) => i !== delteIndex));

  const [showMezzanines, setShowMezzanine] = useState(true);

  ///-------------Compress / ReConverting parsed X & Z Input --------------

  const compressInput = (arr) => {
    // console.log("Entered in xInput for loop");

    if (!arr.length) return "";

    let cnt = 1;
    let result = [];

    for (let i = 1; i <= arr.length; i++) {
      if (arr[i] === arr[i - 1]) {
        cnt++;
      } else {
        result.push(cnt > 1 ? `${arr[i - 1]}*${cnt}` : `${arr[i - 1]}`);

        cnt = 1;
      }
    }

    // console.log("Result after parsed", result);

    return result.join(" ");
  };

  const OnMezzUpdateClick = async () => {
    setXInputMezz([]);
    setZInputMezz([]);
    setMezzGlobalColumnDict([]);
    setMezzGlobalNodeDict([]);
    setGlobalColumnDict([]);
    setGlobalNodeDict([]);
    setBracingsNodeDict([]);
    setBracingsMemberDict([]);

    ///---------Fetch grids data ----

    const xInput = await axios.get(`${webURL}/api/mezzXInput`, {
      params: {
        mezzanineId: currentMezzanine,
        userToken: userId,
        moduleId: currentModule,
      },
    });

    const zInput = await axios.get(`${webURL}/api/mezzZInput`, {
      params: {
        mezzanineId: currentMezzanine,
        userToken: userId,
        moduleId: currentModule,
      },
    });

    const xInputData = xInput?.data?.data?.[0]?.xInput?.[0] ?? "";

    const ZInputData = zInput?.data?.data?.[0]?.zInput?.[0] ?? "";

    ///--------convert the fetched X & Z parsed Input data
    const XInputarr = xInputData.trim().split(/\s+/).map(Number);
    const ZInputarr = ZInputData.trim().split(/\s+/).map(Number);
    const compressedXInput = compressInput(XInputarr);
    const compressedZInput = compressInput(ZInputarr);

    setXInputMezz(compressedXInput);
    setZInputMezz(compressedZInput);
  };

  useEffect(() => {
    if (!currentMezzanine) return;

    OnMezzUpdateClick();
  }, [currentMezzanine]);

  /////////// Phase Click button for Auto grids & Update model //////

  const onMezzanineClick = async (mezzanineId) => {
    try {
      setGlobalColumnDict([]);
      setGlobalNodeDict([]);
      setMezzGlobalNodeDict([]);
      setMezzGlobalNodeDict([]);
      setGrids([]);
      setBracingsNodeDict([]);
      setBracingsMemberDict([]);

      console.log(
        "Current Module id from Mezzanine click",
        mezzanineId,
        userId,
        currentModule,
      );

      setOnMezzanine(true);
      // setSceneMode("MEZZANINE");
      setOnPhase(false);

      const combinedNodeAndMember = await axios.get(
        `${webURL}/api/mezzCombinedData`,
        {
          params: {
            mezzanineId: mezzanineId,
            userToken: userId,
            moduleId: currentModule,
          },
        },
      );
      const xyz = combinedNodeAndMember.data.data;

      console.log("Xyz", xyz);

      const fetchedData = xyz.find(
        (item) => String(item.mezzanineId) === String(mezzanineId),
      );

      console.log("Fetched data from mezzanine", fetchedData);

      const nodesData = JSON.parse(fetchedData.nodeDict);
      const membersData = JSON.parse(fetchedData.memberDict);

      console.log("Nodes data got", nodesData);
      console.log("Members data got", membersData);

      setMezzGlobalColumnDict(membersData);
      setMezzGlobalNodeDict(nodesData);

      // setOnMezzanine(false); //---- working --mezz grids getting displayed if commented & ui's getting cleared
    } catch (error) {
      console.error("Error fetching phase data:", error);
    }
  };

  return (
    <>
      <div className="h-full">
        <div className="flex justify-between m-4 items-center text-gray-300 text-xs uppercase mt-4 mb-2 ">
          <span>Mezzanine</span>

          <div className="flex items-center gap-2 ">
            <motion.button
              whileHover={{ scale: 1.15 }}
              onClick={() => setShowMezzanine((s) => !s)}
            >
              <ChevronDown
                size={14}
                className={`${showMezzanines ? "rotate-0" : "-rotate-90"}`}
              />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.8 }}
              onClick={() => {
                addMezzanine();
                AddMezzCountZeroInDb();
              }}
            >
              <Plus size={13} />
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {showMezzanines && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-1 m-2"
            >
              {mezzanine.map((mezz, idx) => (
                <motion.div
                  key={idx}
                  // initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  //------------phase modification------------
                  // 1. Add the onClick handler here

                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentMezzanine(mezz.id);
                    setOnMainScene(false);
                    // setOnPhase(false);
                    setSelected("Mezzanine"); // set recently --earlier set it as..setSelected(mezz)
                    setSceneMode("Mezzanine");
                    onMezzanineClick(mezz.id);
                    setDeletedNodes([]);
                    setDeletedMemebers([]);
                    console.log("Mezz selection", selected);
                  }}
                  // 2. Add cursor-pointer for better UX
                  className={`flex items-center justify-between w-full px-3 py-2 rounded-md text-sm cursor-pointer ${
                    // 3. Check against the activeIndex state
                    mezz.id === currentMezzanine && selected === "Mezzanine"
                      ? "bg-[#4566AF] text-white"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                >
                  <span>{mezz.mezzanine}</span>

                  <motion.button
                    whileHover={{ scale: 1.3 }}
                    whileTap={{ scale: 0.85 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteIndex(idx);
                    }}
                  >
                    <Trash2 size={14} />
                  </motion.button>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* DELETE CONFIRMATION (Unchanged) */}
        {/* ... (Delete Confirmation Modal) */}
        <AnimatePresence>
          {delteIndex !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 backdrop-blur-sm"
            >
              <div className="bg-[#2C2C2C] p-5 rounded-xl border border-gray-700 w-[280px] text-center shadow-lg">
                <h2 className="text-white text-sm font-medium mb-3">
                  Are you sure you want to delete this Mezzanine ?
                </h2>

                <div className="flex justify-center gap-3 mt-2">
                  <button
                    onClick={() => {
                      deleteMezzanine(currentMezzanine);
                      setDeleteIndex(null);
                    }}
                    className="px-3 py-1.5 bg-[#A50000] text-white rounded-md text-sm hover:bg-red-700"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => deleteMezzanine(null)}
                    className="px-3 py-1.5 bg-[#3D3D3D] text-gray-200 rounded-md text-sm hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default Mezzanine;
