import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, transform } from "framer-motion";
import { useProperty } from "../context/Property";
import { useSnapshot } from "valtio";
import { state, modes } from "./State";
import * as THREE from "three";
import axios from "axios";
import { CloudFog } from "lucide-react";
import { useStructureTransForm } from "./useStructureTransForm";
import { useDispatch, useSelector } from "react-redux";
import {
  setStructureTransForm,
  deleteStructure,
} from "../slices/structureTransFormSlice";

import { useAuth } from "@clerk/clerk-react";
import { sub } from "three/tsl";

export default function TransformPanel() {
  const [open, setOpen] = useState(false);
  const [isDraggingPanel, setIsDraggingPanel] = useState(false);
  const [selected, setSelected] = useState("Phases");
  const { phases, setPhases } = useProperty([]);
  const { phaseIdForCTB, setPhaseIdForCTB } = useProperty();
  const { subPhaseIdForCTB, setSubPhaseIdForCTB } = useProperty();
  const [localStructure, setLocalStructure] = useState(null);
  const { webURL, setWebURL } = useProperty();
  const { currentMezzanine, setCurrentMezzanine } = useProperty();
  const { mezzanineIdForCTB, setMezzanineIdForCTB } = useProperty("");
  const { sceneMode, setSceneMode } = useProperty(""); // "PHASE" || "MEZZANINE"

  const [px, setPx] = useState("");
  const [py, setPy] = useState("");
  const [pz, setPz] = useState("");
  const [rx, setRx] = useState("");
  const [ry, setRy] = useState("");
  const [rz, setRz] = useState("");
  const [mx, setMx] = useState("");
  const [my, setMy] = useState("");
  const [mz, setMz] = useState("");

  //// ----------------------/////
  const [rxDeg, setRxDeg] = useState("");
  const [ryDeg, setRyDeg] = useState("");
  const [rzDeg, setRzDeg] = useState("");
  //// ----------------------/////

  const { combinedData, setCombinedData } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();
  const { subMezzIdForCTB, setSubMezzIdforCTB } = useProperty();

  const isClickDrag = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  ////// Token Id ///////

  const { userId } = useAuth();

  ///// fetch data from Structure

  const snap = useSnapshot(state);
  const selectedStructure = snap.selectedStructure;

  useEffect(() => {}, [combinedData]);

  ////// UseEffect to store selected structure values in locally
  // useEffect(() => {
  //   if (snap.selectedStructure) {
  //     setLocalStructure({
  //       phaseId: snap.selectedStructure.phaseId,
  //       subPhaseId: snap.selectedStructure.subPhaseId,
  //     });
  //   }
  //   console.log(
  //     "LocalStructure",
  //     localStructure.phaseId,
  //     localStructure.subPhaseId
  //   );
  // }, [snap.selectedStructure]);

  const handleDown = (e) => {
    isClickDrag.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMove = (e) => {
    const dx = Math.abs(e.clientX - dragStart.current.x);
    const dy = Math.abs(e.clientY - dragStart.current.y);
    if (dx > 4 || dy > 4) isClickDrag.current = true;
  };

  const handleClick = () => {
    if (!isClickDrag.current) setOpen((prev) => !prev);
  };

  //////// Set Origin function /////

  const { SavePositionAndRotation, structureMap } = useStructureTransForm();

  const setOrigin = async () => {
    try {
      const position = {
        x: Number(px),
        y: Number(py),
        z: Number(pz),
      };

      const rotation = {
        x: Number(rx),
        y: Number(ry),
        z: Number(rz),
      };

      const response = await axios.post(
        `${webURL}/api/displayNodesAndMember/updatePositionAndRotationFromCBT`,
        {
          phaseIdForCTB,
          subPhaseIdForCTB,
          userToken: userId,
          // moduleName: "XYZ",
          moduleId: currentModule,
          position,
          rotation,
        },
      );
    } catch (error) {
      console.error("Error deleting phase:", error);
    }

    try {
      const dictData = await axios.get(
        `${webURL}/api/displayNodesAndMember/getAllTheEntries`,
      );
      setCombinedData(dictData.data.data);
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };

  const dispatch = useDispatch();

  const setOriginOfCTB = async (
    phaseId,
    mezzanineId,
    type,
    subPhaseId,
    subMezzanineId, // recently added
  ) => {
    try {
      const position = {
        x: Number(px),
        y: Number(py),
        z: Number(pz),
      };

      const rotation = {
        x: Number(rx),
        y: Number(ry),
        z: Number(rz),
      };

      // setCombinedData((prev) => {
      //   return prev.map((item) =>
      //     item.phaseId === phaseId && item.subPhaseId === subPhaseId
      //       ? {
      //           ...item,
      //           origin: JSON.stringify(position),
      //           rotation: JSON.stringify(rotation),
      //         }
      //       : item,
      //   );
      // });
      setCombinedData((prev) =>
        prev.map((item) => {
          if (
            item.type === "Phase" &&
            item.phaseId === phaseId &&
            item.subPhaseId === subPhaseId
          ) {
            return {
              ...item,
              origin: JSON.stringify(position),
              rotation: JSON.stringify(rotation),
            };
          }

          if (
            item.type === "Mezzanine" &&
            item.mezzanineId === mezzanineId &&
            item.subMezzanineId === subMezzanineId
          ) {
            return {
              ...item,
              origin: JSON.stringify(position),
              rotation: JSON.stringify(rotation),
            };
          }

          return item;
        }),
      );

      const updatedMap = {};

      for (const key in structureMap) {
        const item = structureMap[key];

        updatedMap[key] = {
          ...structureMap[key],
          position,
          rotation,
        };

        // if (
        //   sceneMode === "Phase" &&
        //   item.type === "Phase" &&
        //   item.phaseId === phaseId &&
        //   item.subPhaseId === subPhaseId
        // ) {
        //   updatedMap[key] = {
        //     ...item,
        //     position,
        //     rotation,
        //   };
        // }

        // if (
        //   sceneMode === "Mezzanine" &&
        //   item.type === "Mezzanine" &&
        //   item.mezzanineId === mezzanineId &&
        //   item.subPhaseId === subPhaseId
        // ) {
        //   updatedMap[key] = {
        //     ...item,
        //     position,
        //     rotation,
        //   };
        // }
      }

      dispatch(
        setStructureTransForm({
          phaseId,
          mezzanineId,
          type: sceneMode,
          subPhaseId,
          subMezzanineId, // recently added
          position,
          rotation,
        }),
      );

      //////////////// send data to backend ////////

      if (sceneMode === "Phase") {
        const response = await axios.post(
          `${webURL}/api/displayNodesAndMember/setCurrentRotationAndPosition`,

          {
            phaseId,
            subPhaseId,
            userToken: userId,
            // moduleName: "XYZ",
            moduleId: currentModule,

            position: JSON.stringify(position),
            rotation: JSON.stringify(rotation),
          },
        );
      }
      if (sceneMode === "Mezzanine") {
        const response2 = await axios.post(
          `${webURL}/api/displayNodesAndMember/setMezzanineCurrPositionAndRotation`,

          {
            mezzanineId,
            subMezzanineId, // changed from subPhaseId
            userToken: userId,
            moduleId: currentModule,

            position: JSON.stringify(position),
            rotation: JSON.stringify(rotation),
          },
        );
      }

      /////////// fetch data //////

      try {
        const dictData = await axios.get(
          `${webURL}/api/displayNodesAndMember/getAllTheEntries`,
        );
        setCombinedData(dictData.data.data);
      } catch (error) {
        console.error("Error copying phase:", error);
      }
    } catch (error) {
      console.error("Error Setting the Origin & Rotation:", error);
    }
  };

  ///////// Move function ////

  const setMove = async (
    phaseId,
    mezzanineId,
    type,
    subPhaseId,
    subMezzanineId,
  ) => {
    try {
      const movePosition = {
        x: Number(mx),
        y: Number(my),
        z: Number(mz),
      };

      ///// update data in dict ----

      let newPosition;
      let rotation;
      setCombinedData((prev) =>
        prev.map((item) => {
          /////// parse position first .......
          rotation = item.rotation;
          const prevPosition = JSON.parse(item.origin);

          newPosition = {
            x: Number(prevPosition.x) + Number(movePosition.x),
            y: Number(prevPosition.y) + Number(movePosition.y),
            z: Number(prevPosition.z) + Number(movePosition.z),
          };

          if (
            item.type === "Phase" &&
            item.phaseId === phaseId &&
            item.subPhaseId === subPhaseId
          ) {
            return {
              ...item,
              origin: JSON.stringify(newPosition),
              rotation: item.rotation,
            };
          }
          if (
            item.type === "Mezzanine" &&
            item.mezzanineId === mezzanineId &&
            item.subMezzanineId === subMezzanineId // recently added
          ) {
            return {
              ...item,
              origin: JSON.stringify(newPosition),
              rotation: item.rotation,
            };
          }

          // return {
          //   ...item,
          //   origin: JSON.stringify(newPosition),
          //   rotation: item.rotation,
          // };

          return item;
        }),
      );

      const updatedMap = {};

      for (const key in structureMap) {
        updatedMap[key] = {
          ...structureMap[key],
          position: newPosition,
          rotation: JSON.parse(rotation),
        };

        // const item = structureMap[key];

        // if (
        //   sceneMode === "Phase" &&
        //   item.type === "Phase" &&
        //   item.phaseId === phaseId &&
        //   item.subPhaseId === subPhaseId
        // ) {
        //   updatedMap[key] = {
        //     ...item,
        //     position: newPosition,
        //     rotation: JSON.parse(rotation),
        //   };
        // }

        // if (
        //   sceneMode === "Mezzanine" &&
        //   item.type === "Mezzanine" &&
        //   item.mezzanineId === mezzanineId &&
        //   item.subPhaseId === subPhaseId
        // ) {
        //   updatedMap[key] = {
        //     ...item,
        //     position: newPosition,
        //     rotation: JSON.parse(rotation),
        //   };
        // }
      }

      dispatch(
        setStructureTransForm({
          phaseId,
          mezzanineId,
          type: sceneMode,
          subPhaseId,
          subMezzanineId, // recently added
          position: newPosition,
          rotation: JSON.parse(rotation),
        }),
      );

      // if (sceneMode === "Phase") {
      //   dispatch(
      //     setStructureTransForm({
      //       phaseId,
      //       type: "Phase",
      //       subPhaseId,
      //       position: newPosition,
      //       rotation: JSON.parse(rotation),
      //     }),
      //   );
      // }

      //////////////// send data to backend ////////

      if (sceneMode === "Phase") {
        const response = await axios.post(
          `${webURL}/api/displayNodesAndMember/setCurrentRotationAndPosition`,

          {
            phaseId,
            subPhaseId,
            userToken: userId,
            moduleId: currentModule,

            position: JSON.stringify(newPosition),
            rotation,
          },
        );
      }

      if (sceneMode === "Mezzanine") {
        const response2 = await axios.post(
          `${webURL}/api/displayNodesAndMember/setMezzanineCurrPositionAndRotation`,

          {
            mezzanineId,
            subMezzanineId,
            userToken: userId,
            moduleId: currentModule,

            position: JSON.stringify(newPosition),
            rotation,
          },
        );
      }

      /////////// fetch data //////

      try {
        const dictData = await axios.get(
          `${webURL}/api/displayNodesAndMember/getAllTheEntries`,
        );
        // console.log("allEntries:", dictData.data);
        setCombinedData(dictData.data.data);
      } catch (error) {
        console.error("Error copying phase:", error);
      }
    } catch (error) {
      console.log("Error moving the Object", error);
    }
  };

  ////////////////////////////
  const deleteFromCbt = async (type) => {
    // const deleteId = `${phaseIdForCTB}-${subPhaseIdForCTB}`;

    const deleteId =
      type === "Phase"
        ? `${phaseIdForCTB}-${subPhaseIdForCTB}`
        : `${mezzanineIdForCTB}-${subMezzIdForCTB}`;

    try {
      const response = await axios.post(
        `${webURL}/api/displayNodesAndMember/deleteObjectFromCBT`,
        {
          phaseIdForCTB,
          subPhaseIdForCTB,
          mezzanineIdForCTB,
          subMezzanineIdForCTB: subMezzIdForCTB,
          userToken: userId,
          moduleId: currentModule,
          type: sceneMode,
        },
      );

      console.log(response.data);
    } catch (error) {
      console.error("Error deleting phase:", error);
    }

    ///////----delete data from Map ---
    const updatedMap = {};
    for (const key in structureMap) {
      if (key === deleteId) continue;

      updatedMap[key] = structureMap[key];
    }

    // dispatch(
    //   deleteStructure({
    //     phaseId: phaseIdForCTB,
    //     subPhaseId: subPhaseIdForCTB,
    //   }),
    // );

    deleteStructure(
      sceneMode === "Phase"
        ? {
            phaseId: phaseIdForCTB,
            subPhaseId: subPhaseIdForCTB,
            type: "Phase",
          }
        : {
            mezzanineId: mezzanineIdForCTB,
            subMezzanineId: subMezzIdForCTB,
            type: "Mezzanine",
          },
    );

    ////////-------deleet data from Dict ------

    setCombinedData((prev) =>
      prev.filter(
        (item) =>
          !(
            item.phaseId === phaseIdForCTB &&
            item.subPhaseId === subPhaseIdForCTB
          ) ||
          (item.mezzanineId === mezzanineIdForCTB &&
            item.subMezzanineId === subMezzIdForCTB),
      ),
    );

    try {
      const dictData = await axios.get(
        `${webURL}/api/displayNodesAndMember/getAllTheEntries`,
      );
      setCombinedData(dictData.data.data);
    } catch (error) {
      console.error("Error copying phase:", error);
    }
  };

  ///////////////////////////-----------------/////////////////

  return (
    <>
      {isDraggingPanel && (
        <div
          className="fixed inset-0 z-[9000]"
          style={{
            pointerEvents: "auto",
            userSelect: "none",
          }}
        />
      )}

      {/* FLOATING DRAG WRAPPER */}
      <motion.div
        className="fixed z-[9999] select-none"
        drag
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 0, bounceDamping: 0 }}
        onDragStart={() => setIsDraggingPanel(true)}
        onDragEnd={() => setIsDraggingPanel(false)}
        onMouseDown={handleDown}
        onMouseMove={handleMove}
        // onPointerMissed={(e) => {
        //   e.stopPropagation();

        //   setPhaseIdForCTB();
        //   setSubPhaseIdForCTB();
        // }}
        style={{ top: 200, left: 300 }}
      >
        {/* ICON */}
        <div
          onClick={handleClick}
          className="
            w-7 h-7 rounded-full shadow-lg cursor-pointer 
            flex items-center justify-center select-none bg-white/10 
            backdrop-blur-md relative hover:transform hover:scale-120
          "
        >
          <motion.img
            src="/icons/contextual icon.png"
            className="w-7 h-7 pointer-events-none"
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.25 }}
          />
        </div>

        {/* FLOATING PANEL */}
        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.9, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 16 }}
              exit={{ opacity: 0, scale: 0.9, y: 6 }}
              transition={{ duration: 0.2 }}
              className="absolute -right-[90px] pointer-events-auto"
              style={{ transform: "translateX(-50%)" }}
            >
              {/* Arrow */}
              <div
                className="w-4 h-4 bg-[#3E3E3E] absolute left-1/2 -top-2"
                style={{ transform: "translateX(-50%) rotate(45deg)" }}
              />

              {/* Panel Content */}
              <div className="w-[200px] bg-[#3E3E3E] text-white p-3 rounded-lg shadow-xl backdrop-blur-lg text-xs">
                <h2 className="text-sm font-semibold mb-2">Transform</h2>

                <hr className="border-[#858585] mb-3" />

                {/* MODEL INFO (inline dummy data) */}
                <div className="mb-2 bg-[#2E2E2E] p-1 rounded-md text-[9px] flex justify-between">
                  <span className="font-semibold">
                    {/* Phase {phaseIdForCTB} */}
                    {sceneMode === "Phase"
                      ? `Phase ${phaseIdForCTB}`
                      : sceneMode === "Mezzanine"
                        ? `Mezz ${mezzanineIdForCTB}`
                        : ""}
                    {/* {sceneMode === "Phase" && `Phase ${phaseIdForCTB}`}
                    {sceneMode === "Mezzanine" && `Mezz ${mezzaineIdForCTB}`} */}
                  </span>
                  <span className="opacity-70 ">
                    {/* #{subPhaseIdForCTB} */}
                    {sceneMode === "Phase"
                      ? `#${subPhaseIdForCTB}`
                      : sceneMode === "Mezzanine"
                        ? `#${subMezzIdForCTB}`
                        : ""}
                  </span>
                </div>

                {/* ORIGIN + ROTATION */}
                <div className="space-y-2 mb-3">
                  <div className="grid grid-cols-4 gap-1 text-center opacity-80">
                    <div></div>
                    <div>X</div>
                    <div>Y</div>
                    <div>Z</div>

                    <div className="text-left">Origin</div>
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        setPx(e.target.value);
                      }}
                      value={px}
                    />
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        setPy(e.target.value);
                      }}
                      value={py}
                    />
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        setPz(e.target.value);
                      }}
                      value={pz}
                    />

                    <div className="text-left">Rotate</div>
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        // setRx(Number(e.target.value) * (Math.PI / 180));

                        const deg = e.target.value;
                        setRxDeg(deg);
                        setRx(deg === "" ? "" : Number(deg) * (Math.PI / 180));
                      }}
                      value={rxDeg}
                    />
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        // setRy(Number(e.target.value) * (Math.PI / 180));  ///---- earlier working implementation
                        const deg = e.target.value;
                        setRyDeg(deg);

                        setRy(deg === "" ? "" : Number(deg) * (Math.PI / 180));
                      }}
                      // value={ry}  // --- earlier working one
                      value={ryDeg}
                    />
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        // setRz(Number(e.target.value) * (Math.PI / 180));
                        const deg = e.target.value;
                        setRzDeg(deg);

                        setRz(deg === "" ? "" : Number(deg) * (Math.PI / 180));
                      }}
                      value={rzDeg}
                    />
                  </div>

                  <button
                    className="w-full bg-[#256AFF] hover:bg-blue-700 px-2 py-1 rounded text-xs transition"
                    onClick={() => {
                      setOriginOfCTB(
                        phaseIdForCTB,
                        mezzanineIdForCTB,
                        sceneMode,
                        subPhaseIdForCTB,
                        subMezzIdForCTB,
                      );
                      setPx("");
                      setPy("");
                      setPz("");
                      setRx("");
                      setRy("");
                      setRz("");
                      setRyDeg("");
                      setRxDeg("");
                      setRzDeg("");
                    }}
                  >
                    Set
                  </button>
                </div>

                {/* MOVE */}
                <div className="space-y-2 mb-3">
                  <div className="grid grid-cols-4 gap-1 text-center opacity-80">
                    <div></div>
                    <div>X</div>
                    <div>Y</div>
                    <div>Z</div>

                    <div className="text-left">Move</div>
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        setMx(e.target.value);
                      }}
                      value={mx}
                    />
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        setMy(e.target.value);
                      }}
                      value={my}
                    />
                    <input
                      className="bg-[#4a4a4a] p-0.5 rounded"
                      onChange={(e) => {
                        setMz(e.target.value);
                      }}
                      value={mz}
                    />
                  </div>

                  <button
                    className="w-full bg-[#256AFF] hover:bg-blue-700 px-2 py-1 rounded text-xs transition"
                    onClick={() => {
                      setMove(
                        phaseIdForCTB,
                        mezzanineIdForCTB,
                        sceneMode,
                        subPhaseIdForCTB,
                        subMezzIdForCTB,
                      );
                      setMx("");
                      setMy("");
                      setMz("");
                    }}
                  >
                    Move
                  </button>
                </div>

                {/* DELETE */}
                <button
                  className="w-full bg-transparent text-red-400 border border-red-400 px-2 py-1 rounded text-xs hover:bg-white/10 transition"
                  onClick={() => {
                    deleteFromCbt();
                    state.current = null;
                  }}
                >
                  Delete Model
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

{
  /* <input
  value={rxDeg}
  onChange={(e) => {
    const deg = e.target.value;
    setRxDeg(deg);
    setRxRad(deg === "" ? 0 : (Number(deg) * Math.PI) / 180);
  }}
/>; */
}
