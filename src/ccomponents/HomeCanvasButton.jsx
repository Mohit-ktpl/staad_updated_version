import React, { Suspense, use, useEffect, useState } from "react";
import { useProperty } from "../context/Property";
import Structure from "./Structure";
import { OrbitControls } from "@react-three/drei";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Home } from "lucide-react";
import axios from "axios";
import { useStructureTransForm } from "./useStructureTransForm";
import { useSelector } from "react-redux";
import { useAuth } from "@clerk/clerk-react";

const MainView = () => {
  const { combinedData, setCombinedData } = useProperty([]);
  const [activePhaseIndex, setActivePhaseIndex] = useState(null);
  const { onMainScene, setOnMainScene } = useProperty();
  const { currentPhase, setCurrentPhase } = useProperty();
  const { phases, setPhases } = useProperty([]);
  const { phaseCount, setPhaseCount } = useProperty(0);
  const { currentModule, setCurrentModule } = useProperty();
  const { webURL, setWebURL } = useProperty();
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);

  useEffect(() => {
    setPhaseCount(0);
    (async () => {
      await axios.delete(`${webURL}/api/displayNodesAndMember/emptyCollection`);
    })();
  }, []);

  //////////////// Token id ////////

  const { userId } = useAuth();
  const mainCanvasClick = async () => {
    setOnMainScene(true);

    console.log("User Id From Token", userId);
  };

  const copyPhase = async (phaseId) => {
    try {
      const phaseCopies = await axios.get(
        "http://localhost:5000/api/displayNodesAndMember",
        {
          params: {
            phaseId: phaseId,
            userToken: userId,
            moduleId: currentModule,
          },
        }
      );
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };
  const refresh = async () => {
    try {
      const dictData = await axios.get(
        "http://localhost:5000/api/displayNodesAndMember/getAllTheEntries"
      );
      // console.log("allEntries:", dictData.data);
      setCombinedData(dictData.data.data);
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };

  ///////////// Save function ////

  const { structureMap } = useStructureTransForm();

  const saveStructure = async () => {
    for (const key in structureMap) {
      const data = structureMap[key];

      console.log("Data from Home Canvas", data);

      let phaseId = data.phaseId;
      let subPhaseId = data.subPhaseId;

      let position = JSON.stringify({
        x: data.position.x,
        y: data.position.y,
        z: data.position.z,
      });
      let rotation = JSON.stringify({
        x: data.rotation.x,
        y: data.rotation.y,
        z: data.rotation.z,
      });

      console.log(
        "Pos & rotn from Save Structure btn",
        phaseId,
        subPhaseId,
        position,
        rotation
      );

      await axios.post(
        `${webURL}/api/displayNodesAndMember/setCurrentRotationAndPosition`,

        {
          phaseId,
          subPhaseId,
          userToken: userId,
          moduleId: currentModule,
          position,
          rotation,
        }
      );
    }
    //////// changes made here ..////////

    try {
      const dictData = await axios.get(
        `${webURL}/api/displayNodesAndMember/getAllTheEntries`
      );
      // console.log("allEntries:", dictData.data);
      setCombinedData(dictData.data.data);
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };

  const map = useSelector((state) => state.structure.structureMap);
  // console.log("Structure", map);

  return (
    <>
      <section className="w-64 bg-[#2c2c2c] flex flex-col border-b border-[#525151]">
        <div className="flex-1 p-4 overflow-y-auto scrollbar-hide">
          <div className="text-gray-300 text-xs mb-2 uppercase">Workspace</div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={mainCanvasClick}
            className={`flex justify-between items-center text-sm text-white  px-2 py-2 w-full rounded-md mb-3 transition ${
              activePhaseIndex === null ? "bg-[#4566AF]" : "hover:bg-gray-700"
            }`}
          >
            <span>Main Canvas</span>
            <Home size={15} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            // onClick={refresh}
            onClick={saveStructure}
            className={`flex justify-between items-center text-sm text-white  px-2 py-2 w-full rounded-md mb-3 transition ${
              activePhaseIndex === null ? "bg-[#4566AF]" : "hover:bg-gray-700"
            }`}
          >
            <span>Save</span>
            <Home size={15} />
          </motion.button>
          {/* <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={copyPhase(1)}
            className={`flex justify-between items-center text-sm text-white  px-2 py-2 w-full rounded-md mb-3 transition ${
              activePhaseIndex === null ? "bg-[#4566AF]" : "hover:bg-gray-700"
            }`}
          >
            <span>1</span>
            <Home size={15} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={copyPhase(2)}
            className={`flex justify-between items-center text-sm text-white  px-2 py-2 w-full rounded-md mb-3 transition ${
              activePhaseIndex === null ? "bg-[#4566AF]" : "hover:bg-gray-700"
            }`}
          >
            <span>2</span>
            <Home size={15} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={copyPhase(3)}
            className={`flex justify-between items-center text-sm text-white  px-2 py-2 w-full rounded-md mb-3 transition ${
              activePhaseIndex === null ? "bg-[#4566AF]" : "hover:bg-gray-700"
            }`}
          >
            <span>3</span>
            <Home size={15} />
          </motion.button> */}
        </div>
      </section>
    </>
  );
};

export default MainView;
