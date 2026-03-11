import React, { useState, useEffect } from "react";
import { useProperty } from "../context/Property";
import axios from "axios";
import { state, modes } from "./State"; // we will create this next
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
// import { useRefreshAndGrids } from "../context/RefreshContext";
import { useAuth } from "@clerk/clerk-react";

const PhaseTile = () => {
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

  const { phases, setPhases } = useProperty([{ phase: "Phase 1", id: 1 }]);
  const [delteIndex, setDeleteIndex] = useState(null);
  const [phaseCountForDb, setPhaseCountForDb] = useState(1);
  // const [phaseId, setPhaseId] = useState();
  const { phaseView, setPhaseView } = useProperty(true);
  const { deletedMembers, setDeletedMemebers } = useProperty([]);
  const { deletedNodes, setDeletedNodes } = useProperty([]);
  const { userModules, setUserModules } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();
  const { webURL } = useProperty();
  const { setMezzGlobalNodeDict } = useProperty([]);
  const { setMezzGlobalColumnDict } = useProperty([]);
  const { setOnPhase } = useProperty(false);
  const { setOnMezzanine } = useProperty(false);
  const { selected, setSelected } = useProperty();
  const { setSceneMode } = useProperty(""); // "PHASE" || "MEZZANINE"
  const { importClick, setImportClick } = useProperty(false);
  const { clearAllClicked } = useProperty(false);

  const { bracedBayUIDict, setBracedBayUIDict } = useProperty([
    {
      id: 1,
      bayNotext: "",
      bayNo: [],
      sideBay: false,
      roofBay: false,
      splitCount: 0,
    },
  ]);
  const { bracedBay, setBracedBay } = useProperty({ enabled: false });
  const { endWallColumnsUIDict, setEndWallColumnsDict } = useProperty([
    { id: 1, endWallText: "", endWallArrInput: [], start: false, end: false },
  ]);

  const { bracingsNodeDict, setBracingsNodeDict } = useProperty([]);
  const { bracingsMemberDict, setBracingsMemberDict } = useProperty([]);
  const { selectedBracings, setSelectedBracings } = useProperty([
    { id: 1, type: "", start_point: 0, end_point: 0, bayNo: [] },
  ]);

  const { staadNodes, setStaadNodes } = useProperty([]);
  const { staadMembers, setStaadMembers } = useProperty([]);

  const { bracingUnitDict, setBracingUnitDict } = useProperty([]);
  const { tempBracingUnit, setTempBracingUnit } = useProperty([]);

  const { tempBraceUiDict, setTempBraceUiDict } = useProperty([]);

  const { bayNumberArr, setBayNumberArr } = useProperty([]);
  const { tempBayNoArr, setTempBayNoArr } = useProperty([]);

  const addPhase = () =>
    setPhases((p) => [
      ...p,
      { phase: `Phase ${p.length + 1}`, id: p.length + 1 },
    ]);

  /////////// Token Id ///////////
  const { userId } = useAuth();

  const AddPhaseCountZeroInDb = async () => {
    const replica = await axios.post(
      `${webURL}/api/phaseReplica/addsPhaseWithId`,
      {
        phaseId: String(phaseCountForDb + 1),
        userToken: userId,
        moduleId: currentModule,
        phaseCount: 0,
      },
    );

    setPhaseCountForDb(phaseCountForDb + 1);
  };

  const deletePhase = () =>
    setPhases((p) => p.filter((_, i) => i !== delteIndex));

  const [showPhases, setShowPhases] = useState(true);

  const OnUpdateClick = async () => {
    setcolumnUiDict([]);
    setXDirSpacingList([]);
    setGlobalColumnDict([]);
    setGlobalNodeDict([]);
    setLocalRafterUi([]);
    setGridXSpacing([]);
    setGridZSpacing([]);
    setTieMemberUiDict([]);
    setXInput("");
    setZInput("");
    setGrids([]);
    setDeletedNodes([]);
    setDeletedMemebers([]);
    setBracingsNodeDict([]);
    setBracingsMemberDict([]);
    setStaadNodes([]);
    setStaadMembers([]);

    setImportClick(false);
    setBracingUnitDict([]);

    /////fetch data ////

    //----- clear bracing bayText input ------

    // setBracedBayUIDict((prev) => {
    //   return prev.map((b) => ({ ...b, bayNotext: "" }));
    // });

    // setEndWallColumnsDict((prev) => {
    //   return prev.map((col) => ({
    //     ...col,
    //     endWallText: "",
    //   }));
    // });

    try {
      const [columns, xSpacing, rafters, tieMembers, nodes, gridX, gridZ] =
        await Promise.all([
          axios.get(`${webURL}/api/columns`, {
            params: {
              phaseId: currentPhase,
              userToken: userId,
              moduleId: currentModule,
            },
          }),
          axios.get(`${webURL}/api/xSpacing`, {
            params: {
              phaseId: currentPhase,
              userToken: userId,
              moduleId: currentModule,
            },
          }),
          axios.get(`${webURL}/api/rafters`, {
            params: {
              phaseId: currentPhase,
              userToken: userId,
              moduleId: currentModule,
            },
          }),
          axios.get(`${webURL}/api/tieMembers`, {
            params: {
              phaseId: currentPhase,
              userToken: userId,
              moduleId: currentModule,
            },
          }),
          axios.get(`${webURL}/api/nodes`, {
            params: {
              phaseId: currentPhase,
              userToken: userId,
              moduleId: currentModule,
            },
          }),
        ]);

      const columnData = columns.data?.data ?? [];

      const spacingDataRaw = xSpacing.data?.data ?? [];

      const spacingData = spacingDataRaw.map((item) => ({
        id: item.id,
        value: item.xSpacing,
      }));

      const rafterDataRaw = rafters.data.data;
      const tieMemberData = tieMembers.data.data;
      const nodesData = nodes.data?.data ?? [];

      const [xInput, zInput] = await Promise.all([
        axios.get(`${webURL}/api/xInput`, {
          params: {
            phaseId: currentPhase,
            userToken: userId,
            moduleId: currentModule,
          },
        }),
        axios.get(`${webURL}/api/zInput`, {
          params: {
            phaseId: currentPhase,
            userToken: userId,
            moduleId: currentModule,
          },
        }),
      ]);

      await axios.get(`${webURL}/api/combinedNodeAndMember`, {
        params: {
          phaseId: currentPhase,
          userToken: userId,
          moduleId: currentModule,
        },
      });

      const braceInput = await axios.get(`${webURL}/api/bracingsInput`, {
        params: {
          phaseId: currentPhase,
          userToken: userId,
          moduleId: currentModule,
        },
      });
      const bracingUnitsInput = await axios.get(
        `${webURL}/api/bracingsUnitDict`,
        {
          params: {
            phaseId: currentPhase,
            userToken: userId,
            moduleId: currentModule,
          },
        },
      );

      const bracedBayInput = braceInput?.data?.data ?? [];

      const xInputData = xInput?.data?.data?.[0]?.xInput?.[0] ?? "";

      const ZInputData = zInput?.data?.data?.[0]?.zInput?.[0] ?? "";
      const bracingsUnitsData = bracingUnitsInput?.data?.data ?? [];

      ///--------convert the fetched X & Z parsed Input data
      const XInputarr = xInputData.trim().split(/\s+/).map(Number);
      const ZInputarr = ZInputData.trim().split(/\s+/).map(Number);
      const compressedXInput = compressInput(XInputarr);
      const compressedZInput = compressInput(ZInputarr);

      setcolumnUiDict(columnData);
      setXDirSpacingList(spacingData);
      setLocalRafterUi(rafterDataRaw);
      setTieMemberUiDict(tieMemberData);

      setIndependentNodeUiDict(nodesData);
      // setXInput(xInputData || "");
      setXInput(compressedXInput || "");
      // setZInput(ZInputData || "");
      setZInput(compressedZInput || "");

      setBracingUnitDict(bracingsUnitsData);
      setTempBracingUnit(bracingsUnitsData); // temp Brace Units

      console.log("Bracings Unit Data fetched--------", bracingsUnitsData);

      if (bracedBayInput.length > 0) {
        setBracedBayUIDict(
          bracedBayInput.map((item) => ({
            id: item.id,
            bayNo: item.bayNo,
            bayNotext: item.bayNotext,
            sideBay: item.sideBay,
            roofBay: item.roofBay,
            splitCount: item.splitCount, //  just added
          })),
        );
      } else if (bracedBay.enabled === true) {
        setBracedBayUIDict([
          {
            id: 1,
            bayNotext: "",
            bayNo: [],
            sideBay: false,
            roofBay: false,
            splitCount: 0, // recnetly added
          },
        ]);
      }

      const fetchedBayNo = bracedBayInput.flatMap((item) => item.bayNo || []);
      setBayNumberArr(fetchedBayNo);

      setTempBayNoArr(fetchedBayNo);

      setTempBraceUiDict(
        bracedBayInput.map((item) => ({
          id: item.id,
          bayNo: item.bayNo,
          bayNotext: item.bayNotext,
          sideBay: item.sideBay,
          roofBay: item.roofBay,
          splitCount: item.splitCount, //  need to fill
        })),
      );

      const backend_endwallColumn = await axios.get(
        `${webURL}/api/endWallColumnInput/getEndWallColmsInput`,
        {
          params: {
            phaseId: currentPhase,
            userToken: userId,
            moduleId: currentModule,
          },
        },
      );

      const fetched_endwallColumn = backend_endwallColumn.data.data;

      console.log("Fetched End wall Columns...", fetched_endwallColumn);

      if (fetched_endwallColumn.length > 0) {
        setEndWallColumnsDict(
          fetched_endwallColumn.map((item) => ({
            id: item.id,
            endWallArrInput: item.endWallArrInput,
            endWallText: item.endWallText,
            start: item.start,
            end: item.end,
          })),
        );
      }

      /// ---------- Fetch deleted nodes & members -------------///

      const deletedData = await axios.get(`${webURL}/api/deleteNodes`, {
        params: {
          phaseId: currentPhase,
          userToken: userId,
          moduleId: currentModule,
        },
      });
      const data = await axios.get(`${webURL}/api/deleteMemebers`, {
        params: {
          phaseId: currentPhase,
          userToken: userId,
          moduleId: currentModule,
        },
      });

      const deletedNodes = deletedData.data.data.map((node) => node.id);
      const deletedMembers = data.data.data.map((col) => ({
        id: col.id,
        type: col.type,
      }));

      //--- made changes here... to resolve delete dict bug---

      setDeletedNodes(deletedNodes || []);
      setDeletedMemebers(deletedMembers || []);
    } catch (err) {
      console.error("Error fetching phase data:", err);
    }
  };

  ///-------------ReConverting parsed X & Z Input --------------

  const compressInput = (arr) => {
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

    return result.join(" ");
  };

  useEffect(() => {
    if (!currentPhase) return;

    OnUpdateClick();
  }, [currentPhase]);

  /////////// Phase Click button for Auto grids & Update model //////

  const onPhaseClick = async (phaseId) => {
    //#region  made changes here ..

    setOnPhase(true);

    setOnMezzanine(false);

    try {
      setGlobalNodeDict([]);
      setGlobalColumnDict([]);
      // setGrids([]);
      setMezzGlobalNodeDict([]);
      setMezzGlobalColumnDict([]);
      setBracingsNodeDict([]);
      setBracingsMemberDict([]);
      setStaadNodes([]);
      setStaadMembers([]);

      const combinedNodeAndMember = await axios.get(
        `${webURL}/api/combinedNodeAndMember`,
        {
          params: {
            phaseId: phaseId,
            userToken: userId,
            moduleId: currentModule,
          },
        },
      );
      const xyz = combinedNodeAndMember.data.data;

      console.log("Fetched data from phase switch--------", xyz);

      //---------fetch bracings nodes & Members data---------
      const bracings_NodesAndMembers = await axios.get(
        `${webURL}/api/combinedNodeAndMember/fetchBracingsNAM`,
        {
          params: {
            phaseId: phaseId,
            userToken: userId,
            moduleId: currentModule,
          },
        },
      );

      const fetchedData = xyz.find(
        (item) => String(item.phaseId) === String(phaseId),
      );

      const gridsData = JSON.parse(fetchedData?.grids || "[]");
      const nodesData = JSON.parse(fetchedData?.nodeDict || "[]");
      const memberData = JSON.parse(fetchedData?.memberDict || "[]");

      const braces = bracings_NodesAndMembers.data.data;

      const fetched_Bracings_Data = bracings_NodesAndMembers.data.data;

      const bracingsMembers = JSON.parse(
        fetched_Bracings_Data.bracingsMemberDict || "[]",
      );
      const bracingsNodes = JSON.parse(
        fetched_Bracings_Data.bracingsNodeDict || "[]",
      );

      console.log(
        "Fetched bracings Nodes & Members after phase switch------------",
        braces,
      );

      const deletedData = await axios.get(`${webURL}/api/deleteNodes`, {
        params: {
          phaseId: phaseId,
          userToken: userId,
          moduleId: currentModule,
        },
      });

      const data = await axios.get(`${webURL}/api/deleteMemebers`, {
        params: {
          phaseId: phaseId,
          userToken: userId,
          moduleId: currentModule,
        },
      });

      const deletedNodes = deletedData.data.data.map((node) => node.id);
      const deletedMembers = data.data.data.map((col) => col.id);

      const filteredNodes = nodesData.filter(
        (n) => !deletedNodes.includes(n.id),
      );

      let filteredMembers;

      filteredMembers = memberData.filter(
        (m) => !deletedMembers.includes(m.id),
      );

      const selectedType = selectedBracings?.type?.toLowerCase();

      setGlobalColumnDict(filteredMembers);
      setGlobalNodeDict(filteredNodes);
      setGrids(gridsData);

      setBracingsMemberDict(bracingsMembers);
      setBracingsNodeDict(bracingsNodes);

      //#endregion
    } catch (error) {
      console.error("Error fetching phase data:", error);
    }
  };

  const isPointOnMember = (point, member) => {
    return (
      (Math.abs(point.x - member.startLocation.x) < 0.001 ||
        Math.abs(point.x - member.endLocation.x) < 0.001) &&
      (Math.abs(point.z - member.startLocation.z) < 0.001 ||
        Math.abs(point.z - member.endLocation.z) < 0.001)
    );
  };

  // useEffect(() => {
  //   onPhaseClick(1);
  // }, []);

  return (
    <>
      <div className="h-full">
        <div className="flex justify-between m-4 items-center text-gray-300 text-xs uppercase mt-4 mb-2">
          <span>Phases</span>

          <div className="flex items-center gap-2 ">
            <motion.button
              whileHover={{ scale: 1.15 }}
              onClick={() => setShowPhases((s) => !s)}
            >
              <ChevronDown
                size={14}
                className={`${showPhases ? "rotate-0" : "-rotate-90"}`}
              />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.8 }}
              onClick={() => {
                addPhase();
                AddPhaseCountZeroInDb();
              }}
            >
              <Plus size={13} />
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {showPhases && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="space-y-1 m-2"
            >
              {phases.map((phase, idx) => (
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
                    setCurrentPhase(phase.id);
                    setOnMainScene(false);
                    setOnPhase(true);
                    setSelected("Phase"); // set recently --- earlier ----- setSelected(phase)
                    setSceneMode("Phase"); // set scene mode for phase & mezz purpose...
                    onPhaseClick(phase.id);

                    setDeletedNodes([]);
                    setDeletedMemebers([]);
                  }}
                  // 2. Add cursor-pointer for better UX
                  className={`flex items-center justify-between w-full px-3 py-2 rounded-md text-sm cursor-pointer ${
                    // 3. Check against the activeIndex state
                    phase.id === currentPhase && selected === "Phase"
                      ? "bg-[#4566AF] text-white"
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}
                >
                  <span>{phase.phase}</span>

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
                  Are you sure you want to delete this phase?
                </h2>

                <div className="flex justify-center gap-3 mt-2">
                  <button
                    onClick={() => {
                      deletePhase(currentPhase);
                      setDeleteIndex(null);
                    }}
                    className="px-3 py-1.5 bg-[#A50000] text-white rounded-md text-sm hover:bg-red-700"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => deletePhase(null)}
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

export default PhaseTile;
//  <AnimatePresence>
//    {showPhases && (
//      <div className="mt-2">
//        {phases.map((p, i) => (
//          <div key={i} className="text-gray-200">
//            {p}
//          </div>
//        ))}
//      </div>
//    )}
//  </AnimatePresence>;
