import { motion, AnimatePresence, frame } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Plus,
  Minus,
  ChevronDown,
  RotateCcw,
  CloudLightning,
} from "lucide-react";
import { useProperty } from "./context/Property";

import axios from "axios";
import { CreateMember, CreateNode, renumberArray } from "./Functions";
import { useAuth } from "@clerk/clerk-react";
import { v4 as uuidv4 } from "uuid";

export default function BracingButton() {
  const { columnUiDict } = useProperty([]);
  const { localRafterUi } = useProperty([]);
  const { x_dir_spacing_list } = useProperty([]);
  const { gridZSpacing } = useProperty([]);
  const { webURL } = useProperty();
  const { bracedBayUIDict } = useProperty([
    {
      id: 1,
      bayNotext: "",
      bayNo: [],
      sideBay: false,
      roofBay: false,
      splitCount: 0,
    },
  ]);
  const { onBracedClicked } = useProperty(false);
  const { bracingsNodeDict, setBracingsNodeDict } = useProperty([]);
  const { bracingsMemberDict, setBracingsMemberDict } = useProperty([]);
  const { selectedBracings, setSelectedBracings } = useProperty([
    { id: 1, type: "", start_point: 0, end_point: 0, bayNo: [] },
  ]);
  const { currentModule } = useProperty();
  const { currentPhase } = useProperty();
  const { splitCountDict, setSplitCountDict } = useProperty([]); /// currently set
  const { bracingUnitDict, setBracingUnitDict } = useProperty([]);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { grids, setGrids } = useProperty([]);
  const { sceneMode } = useProperty("PHASE"); // "PHASE" || "MEZZANINE"

  let nodeDict = [];
  let memberDict = [];

  const { userId } = useAuth();
  let renumbered_crossBracings = [];

  let current_BracingUnits = [];
  let bracingsUnitsData = [];
  let current_bayNumberArr = [];
  let bracingsUnits_BayNo = [];

  //   let globalNodeId =
  //     globalNodeDict.length > 0
  //       ? Math.max(...globalNodeDict.map((node) => node.id)) + 1
  //       : 1;
  //   let globalMemberId =
  //     globalColumnDict.length > 0
  //       ? Math.max(...globalColumnDict.map((member) => member.id)) + 1
  //       : 1;

  let globalNodeId = 1;
  let globalMemberId = 1;

  // function filterByExclusionList(mainData, exclusionList) {
  //   // 1. Create a Set of "Unit_Bay_Frame" strings from the exclusion list for O(1) lookup
  //   const exclusionSet = new Set(
  //     exclusionList.map((typeStr) => {
  //       const parts = typeStr.split("_");
  //       // We only care about the first 3 numbers: Unit, Bay, and Frame
  //       return `${parts[0]}_${parts[1]}_${parts[2]}`;
  //     }),
  //   );

  //   console.log("Exclusion dict found---------", exclusionSet);

  //   // 2. Filter the main dictionary
  //   return mainData.filter((item) => {
  //     const parts = item.type.split("_");
  //     const itemKey = `${parts[0]}_${parts[1]}_${parts[2]}`;

  //     console.log("Item Key---------", itemKey);

  //     // Keep the item ONLY if its Unit_Bay_Frame key is NOT in the exclusion set
  //     return !exclusionSet.has(itemKey);
  //   });
  // }

  function filterMainDictionary(mainData, exclusionList) {
    return mainData.filter(function (item) {
      // 1. Extract the IDs from the main dictionary item's type string
      // Example: "4_2_3_side_brace" -> ["4", "2", "3"]
      let parts = item.type.split("_");
      let itemUnit = parts[0];
      let itemBay = parts[1];
      let itemFrame = parts[2];

      // 2. Check if this specific triplet exists in the exclusion list
      // We use .some() to see if ANY object in the exclusion list matches
      let shouldExclude = exclusionList.some(function (ex) {
        return (
          ex.unitId == itemUnit &&
          ex.bayNo == itemBay &&
          ex.frameNumber == itemFrame
        );
      });

      // 3. The If/Else Logic
      if (shouldExclude) {
        // We found a match in the exclusion list!
        console.log(
          `Excluding: Unit ${itemUnit}, Bay ${itemBay}, Frame ${itemFrame}`,
        );
        return false; // Remove from the result
      } else {
        // No match found, keep this item
        return true; // Keep in the result
      }
    });
  }

  function separateBySplitCount(data) {
    return data.reduce(
      (acc, item) => {
        if (item.splitCount === 1) {
          acc.countIsOne.push(item);
        } else {
          acc.countIsNotOne.push(item);
        }
        return acc;
      },
      { countIsOne: [], countIsNotOne: [] },
    );
  }

  // function for updating Node dict for..Roof Bracings-----

  // function updateNodeDictionary(unitDict, nodeDict) {
  //   // Determine the next available ID
  //   let nextId = Math.max(...nodeDict.map((n) => n.id), 0) + 1;

  //   // Helper to check if node exists
  //   const nodeExists = (p) =>
  //     nodeDict.some(
  //       (n) =>
  //         Math.abs(n.x - p.x) < 0.001 &&
  //         Math.abs(n.y - p.y) < 0.001 &&
  //         Math.abs(n.z - p.z) < 0.001,
  //     );

  //   unitDict.forEach((unit) => {
  //     if (unit.splitCount <= 0) return;

  //     const n = unit.splitCount;
  //     for (let i = 0; i <= n; i++) {
  //       // Calculate points along both main lines (sp1-ep1 and sp2-ep2)
  //       const ratio = i / n;

  //       const points = [
  //         {
  //           x: unit.sp1.x + ratio * (unit.ep1.x - unit.sp1.x),
  //           y: unit.sp1.y + ratio * (unit.ep1.y - unit.sp1.y),
  //           z: unit.sp1.z + ratio * (unit.ep1.z - unit.sp1.z),
  //         },
  //         {
  //           x: unit.sp2.x + ratio * (unit.ep2.x - unit.sp2.x),
  //           y: unit.sp2.y + ratio * (unit.ep2.y - unit.sp2.y),
  //           z: unit.sp2.z + ratio * (unit.ep2.z - unit.sp2.z),
  //         },
  //       ];

  //       points.forEach((p) => {
  //         if (!nodeExists(p)) {
  //           nodeDict.push({ id: nextId++, x: p.x, y: p.y, z: p.z });
  //         }
  //       });
  //     }
  //   });
  //   return nodeDict;
  // }
  function updateNodeDictionary(filteredUnitDict, globalNodeDict) {
    let extraNodes = [];
    let nextId = Math.max(...globalNodeDict.map((n) => n.id), 0) + 1;

    const nodeExists = (p) => {
      const all = [...globalNodeDict, ...extraNodes];
      return all.some(
        (n) =>
          Math.abs(n.x - p.x) < 0.001 &&
          Math.abs(n.y - p.y) < 0.001 &&
          Math.abs(n.z - p.z) < 0.001,
      );
    };

    filteredUnitDict.forEach((unit) => {
      const n = unit.splitCount;
      const sType = String(unit.structureType);

      if (n <= 1) return;

      for (let i = 1; i < n; i++) {
        const ratio = i / n;

        // Point on Line 1 (sp1 -> ep1)
        const p1 = {
          x: unit.sp1.x + ratio * (unit.ep1.x - unit.sp1.x),
          y: unit.sp1.y + ratio * (unit.ep1.y - unit.sp1.y),
          z: unit.sp1.z + ratio * (unit.ep1.z - unit.sp1.z),
        };

        // Point on Line 2 (sp2 -> ep2)
        const p2 = {
          x: unit.sp2.x + ratio * (unit.ep2.x - unit.sp2.x),
          y: unit.sp2.y + ratio * (unit.ep2.y - unit.sp2.y),
          z: unit.sp2.z + ratio * (unit.ep2.z - unit.sp2.z),
        };

        let pointsToCreate = [];

        if (sType === "1") {
          // Type 1 (Cross): Needs both nodes at every interval
          pointsToCreate.push(p1, p2);
        } else if (sType === "2") {
          // Type 2 (Zig-Zag): Only needs one node at this interval
          // If i is 1, 3, 5... create p2. If i is 2, 4, 6... create p1
          // (Matches the landing point of the Zig-Zag path)
          pointsToCreate.push(i % 2 !== 0 ? p2 : p1);
        } else if (sType === "3") {
          // Type 3 (Zig-Zag Mirror): Opposite of Type 2
          pointsToCreate.push(i % 2 !== 0 ? p1 : p2);
        }

        pointsToCreate.forEach((p) => {
          if (!nodeExists(p)) {
            extraNodes.push({ id: nextId++, x: p.x, y: p.y, z: p.z });
          }
        });
      }
    });

    return extraNodes;
  }
  function generateCrossLines(filteredUnitDict, globalNodeDict, extraNodeDict) {
    const lines = [];
    let memberId = 1;

    const findId = (p) => {
      const allNodes = [...globalNodeDict, ...extraNodeDict];
      const found = allNodes.find(
        (n) =>
          Math.abs(n.x - p.x) < 0.001 &&
          Math.abs(n.y - p.y) < 0.001 &&
          Math.abs(n.z - p.z) < 0.001,
      );
      return found ? found.id : null;
    };

    filteredUnitDict.forEach((unit) => {
      const n = unit.splitCount || 1;
      const sType = String(unit.structureType); // "1", "2", or "3"

      for (let i = 0; i < n; i++) {
        const rS = i / n; //--start ratio
        const rE = (i + 1) / n;

        // Coordinates for the current segment's 4 corners
        const p1_S = {
          x: unit.sp1.x + rS * (unit.ep1.x - unit.sp1.x),
          y: unit.sp1.y + rS * (unit.ep1.y - unit.sp1.y),
          z: unit.sp1.z + rS * (unit.ep1.z - unit.sp1.z),
        };
        const p1_E = {
          x: unit.sp1.x + rE * (unit.ep1.x - unit.sp1.x),
          y: unit.sp1.y + rE * (unit.ep1.y - unit.sp1.y),
          z: unit.sp1.z + rE * (unit.ep1.z - unit.sp1.z),
        };
        const p2_S = {
          x: unit.sp2.x + rS * (unit.ep2.x - unit.sp2.x),
          y: unit.sp2.y + rS * (unit.ep2.y - unit.sp2.y),
          z: unit.sp2.z + rS * (unit.ep2.z - unit.sp2.z),
        };
        const p2_E = {
          x: unit.sp2.x + rE * (unit.ep2.x - unit.sp2.x),
          y: unit.sp2.y + rE * (unit.ep2.y - unit.sp2.y),
          z: unit.sp2.z + rE * (unit.ep2.z - unit.sp2.z),
        };

        /////just added for struts........btwn bracings
        if (sType === "1" && i > 0 && i < n) {
          lines.push({
            id: memberId++,
            startLocation: p1_S,
            endLocation: p2_S,
            startNodeId: findId(p1_S),
            endNodeId: findId(p2_S),
            type: `${unit.unitId}_${unit.bayNo}_${unit.locationType}_${uuidv4()}`,
          });
        }

        // Define the two possible diagonal paths
        const pathA = { start: p1_S, end: p2_E }; // Forward Diagonal
        const pathB = { start: p2_S, end: p1_E }; // Backward Diagonal

        let segmentsToDraw = [];

        if (sType === "1") {
          // Cross: Draw both
          segmentsToDraw.push(pathA, pathB);

          // lines.push({
          //   id: memberId++,
          //   startLocation: p1_S,
          //   endLocation: p2_S,
          //   startNodeId: findId(p1_S),
          //   endNodeId: findId(p2_S),
          //   type: `${unit.unitId}_${unit.bayNo}_${unit.locationType}_${uuidv4()}`,
          // });
        } else if (sType === "2") {
          // Zig-Zag Type A: Alternate based on index i
          // i=0: A, i=1: B, i=2: A...
          segmentsToDraw.push(i % 2 === 0 ? pathA : pathB);
        } else if (sType === "3") {
          // Zig-Zag Type B: Mirror of Type A
          // i=0: B, i=1: A, i=2: B...
          segmentsToDraw.push(i % 2 === 0 ? pathB : pathA);
        }

        segmentsToDraw.forEach((seg) => {
          lines.push({
            id: memberId++,
            startLocation: seg.start,
            endLocation: seg.end,
            startNodeId: findId(seg.start),
            endNodeId: findId(seg.end),
            type: `${unit.unitId}_${unit.bayNo}_${unit.locationType}_${uuidv4()}`,
          });
        });
      }
    });

    return lines;
  }

  useEffect(() => {}, [currentPhase]);

  const OnBracingButton = async () => {
    // let updatedBracing_Members = [...bracingsMemberDict];
    let updatedBracing_Members = [];
    let temp_splitCountDict = [...splitCountDict];

    const uuid = uuidv4();

    //#region  Braced bay (Bracing)

    // const keyFor = (p) => `${p.x}|${p.y}|${p.z}`;
    const ROUND = (v, p = 1e-6) => Math.round((Number(v) || 0) / p) * p;
    const keyFor = (p) => `${ROUND(p.x)}|${ROUND(p.y)}|${ROUND(p.z)}`;

    const nodeIdByKey = new Map();

    let maxNodeId = 0;

    let rafter_bracing_unit = [];
    let newBracingUnits = [];
    let generated_bracings = [];

    let z_value_bay = 0;

    for (const n of globalNodeDict ?? []) {
      if (typeof n?.id === "number") {
        maxNodeId = Math.max(maxNodeId, n.id);
        nodeIdByKey.set(
          keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
          n.id,
        );
      }
    }

    const ensureNodeFor = (loc /* {x,y,z} */) => {
      const p = { x: +loc.x || 0, y: +loc.y || 0, z: +loc.z || 0 };
      const k = keyFor(p);
      const hit = nodeIdByKey.get(k);
      if (hit) return hit;
      // const id = globalNodeId++
      // nodeIdByKey.set(k, id);

      return -1;
    };

    let x_val = 0;
    let x_values_array = [];
    let z_val_array = [];
    let globalUnitId = 0;
    // const splitCount = bracedBayUIDict[0].splitCount;

    //-------Summed positions of Spacing ----------

    for (let k = 0; k < x_dir_spacing_list.length; k++) {
      x_values_array.push(x_dir_spacing_list[k].value);
    }

    let nextZ = 0;
    let currentZ = 0;
    let splitCount = 1;
    let bay_z;
    let updatedNodes = [];
    let mergedMembers = [];
    let mergedNodes = [];
    let filtered_mergedNodes = [];
    let filtered_mergedMembers = [];

    for (let i = 0; i < gridZSpacing.length; i++) {
      z_value_bay += gridZSpacing[i];
      z_val_array.push(z_value_bay);
    }

    // if (onBracedClicked) {

    // let bracings_units = bracingUnitDict
    //   .map((braceUnit) => braceUnit.bayNo)
    //   .flat();

    // bracingsUnits_BayNo = [...new Set(bracings_units)];

    current_bayNumberArr = bracedBayUIDict?.[0]?.bayNo;

    const braceInput = await axios.get(`${webURL}/api/bracingsInput`, {
      params: {
        phaseId: currentPhase,
        userToken: userId,
        moduleId: currentModule,
      },
    });

    const bracedBayInput = braceInput?.data?.data ?? [];

    let selcted_locationType = "";

    if (bracedBayUIDict[0].sideBay === true) {
      selcted_locationType = "side";
    } else if (bracedBayUIDict[0].roofBay === true) {
      selcted_locationType = "roof";
    }

    const bracingUnitsInput = await axios.get(
      `${webURL}/api/bracingsUnitDict/bracingUnitdict`,
      {
        params: {
          phaseId: currentPhase,
          userToken: userId,
          moduleId: currentModule,
          bayNo: current_bayNumberArr,
          locationType: selcted_locationType || "",
          sideBay: bracedBayUIDict[0].sideBay || false,
          roofBay: bracedBayUIDict[0].roofBay || false,
        },
      },
    );

    bracingsUnitsData = bracingUnitsInput?.data?.data ?? [];
    console.log("Fetched Bracings data from backend...", bracingsUnitsData);

    const { countIsOne, countIsNotOne } =
      separateBySplitCount(bracingsUnitsData);

    //-------------------------- New Implementation --------------------

    if (bracedBayUIDict[0].bayNotext === "") {
      setSplitCountDict([]);
    }

    if (bracedBayUIDict[0].bayNotext !== "") {
      for (const bay of current_bayNumberArr ?? []) {
        updatedNodes = updateNodeDictionary(bracingsUnitsData, globalNodeDict);

        const crossBraceLines = generateCrossLines(
          bracingsUnitsData,
          globalNodeDict,
          updatedNodes,
        );

        console.log("Updated nodes----------", updatedNodes);

        setBracingsMemberDict(crossBraceLines);

        const start_idx = globalColumnDict.length;

        renumbered_crossBracings = renumberArray(
          crossBraceLines,
          start_idx + 1,
        );
        console.log(
          "Bracings Cross Lines-----------------",
          renumbered_crossBracings,
        );

        mergedMembers = [...globalColumnDict, ...renumbered_crossBracings];
        mergedNodes = [...globalNodeDict, ...updatedNodes];
      }
    }

    setBracingsNodeDict(updatedNodes);

    //#region Send Bracing data To Backend

    //----------Bracings UI Input ..///
    const b = await axios.post(`${webURL}/api/bracingsInput`, {
      phaseId: currentPhase,
      userToken: userId,
      moduleId: currentModule,

      bracings:
        bracedBayUIDict[0]?.bayNo?.length > 0
          ? bracedBayUIDict.map((item) => ({
              id: item.id,
              bayNo: item.bayNo,
              bayNotext: item.bayNotext,
              sideBay: item.sideBay,
              roofBay: item.roofBay,
              splitCount: item.splitCount, // recently added
            }))
          : [],
    });
    await axios.post(`${webURL}/api/combinedNodeAndMember`, {
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      moduleId: currentModule,
      memberDict: JSON.stringify(mergedMembers) || "",
      nodeDict: JSON.stringify(mergedNodes) || "",
      grids: JSON.stringify(grids) || "",
      origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
      rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
      subPhaseId: 0,
      type: sceneMode,
      mezzanineId: 0,
      subMezzanineId: 0,
    });

    const brace_backend = await axios.post(
      `${webURL}/api/combinedNodeAndMember/saveBracingsNodesAndMembers`,
      {
        phaseId: currentPhase,
        userToken: userId,
        moduleId: currentModule,
        bracingsMemberDict: JSON.stringify(renumbered_crossBracings) || "",
        bracingsNodeDict: JSON.stringify(updatedNodes) || "",
      },
    );
    console.log("brace_backend data-----------", brace_backend.data.data);

    //#endregion

    updatedNodes = [];
  };

  //#endregion

  return (
    <>
      <motion.div>
        {/* UPDATE MODEL BUTTON */}
        <div className="p-4 border-t border-gray-700">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.9 }}
            className="w-full bg-[#3D3D3D] text-white text-[14px] py-2 rounded-md flex justify-center items-center gap-2 hover:bg-[#4a4a4a] transition"
            onClick={OnBracingButton}
          >
            {/* <RotateCcw size={14} /> */}
            Update Bracings
          </motion.button>
        </div>
      </motion.div>
    </>
  );
}
