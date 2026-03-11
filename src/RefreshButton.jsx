import { useProperty } from "./context/Property";
import {
  CreateNode,
  CreateNodeAndMember,
  CreateMember,
  renumberArray,
} from "./Functions";
import axios from "axios";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Plus, Minus, ChevronDown, RotateCcw } from "lucide-react";
import ReactDOM from "react-dom";
import { useAuth } from "@clerk/clerk-react";
import { createColumnUnitDict } from "./FunctionsForBracings";
import { createRafterUnitDict } from "./FunctionsForBracings";
import { renumberBracingUnitDict } from "./FunctionsForBracings";
// import { moduleRunnerTransform } from "vite";

export default function RefreshButton() {
  //   const { independentNodeUiDict,  setIndependentNodeUiDict } = useProperty([]);
  const { columnUiDict } = useProperty([]);
  const { localRafterUi } = useProperty([]);
  const { tieMemberUiDict } = useProperty([]);
  const { x_dir_spacing_list } = useProperty([]);
  const { gridZSpacing } = useProperty([]);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { independentNodeUiDict } = useProperty([]);

  const { indepedentMemberUI } = useProperty([]);
  const { indepedentMemberDict, setIndependentMemberDict } = useProperty([]);
  let { gridXSpacing, setGridXSpacing } = useProperty([]);
  const { currentPhase } = useProperty();
  const { xInput, setXInput } = useProperty("");
  const { zInput, setZInput } = useProperty("");
  const { grids, setGrids } = useProperty([]);

  const { clearColumns } = useProperty([]);
  const { clearNodes } = useProperty([]);
  const { clearAllClicked } = useProperty(false);
  const { userModules, setUserModules } = useProperty([]);
  const { currentModule } = useProperty();
  const { staadNodes } = useProperty([]);
  const { staadMembers } = useProperty([]);
  const { webURL } = useProperty();
  let { xValues } = useProperty();
  let { zValues } = useProperty();
  const { primaryDirection } = useProperty("X");

  const { currentMezzanine } = useProperty();
  const { onMezzanine } = useProperty(false);
  const { mezzGlobalNodeDict, setMezzGlobalNodeDict } = useProperty([]);
  const { mezzGlobalColumnDict, setMezzGlobalColumnDict } = useProperty([]);
  const { xInputMezz } = useProperty("");
  const { zInputMezz } = useProperty("");
  const { sceneMode } = useProperty("PHASE"); // "PHASE" || "MEZZANINE"
  const { importClick } = useProperty(false);
  const { onPhase } = useProperty(false);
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

  const { onBracedClicked } = useProperty(false);

  const { endWallColumnsUIDict, setEndWallColumnsDict } = useProperty([
    { id: 1, endWallText: "", endWallArrInput: [], start: false, end: false },
  ]);

  /// recently added.........
  // let { globalNodeId } = useProperty(1);
  // let { globalMemberId } = useProperty(1);
  const { setBracingsMeta } = useProperty([]);
  const { bracingsNodeDict, setBracingsNodeDict } = useProperty([]);
  const { bracingsMemberDict, setBracingsMemberDict } = useProperty([]);
  const { selectedBracings, setSelectedBracings } = useProperty([
    { id: 1, type: "", start_point: 0, end_point: 0, bayNo: [] },
  ]);
  const { setStaadNodes } = useProperty([]);
  const { setStaadMembers } = useProperty([]);
  const { bracingUnitDict, setBracingUnitDict } = useProperty([]);
  const { tempBracingUnit, setTempBracingUnit } = useProperty([]);
  const { tempBraceUiDict, setTempBraceUiDict } = useProperty([]);
  const { splitCountDict, setSplitCountDict } = useProperty([]); /// currently set

  // const { tempBayNoArr, setTempBayNoArr } = useProperty([]);
  // const { bayNumberArr, setBayNumberArr } = useProperty([]);

  const nodeDict = [];
  const inodeDict = [];
  const memberDict = [];
  const mezzanineNodeDict = [];
  const mezzMemberDict = [];
  const bracedBayNodeDict = [];
  const bracedBayMemberDict = [];

  let globalNodeId = 1;
  let globalMemberId = 1;
  let z_value = 0;
  let nodeCreationFlag = true;
  let nodeId = 1;

  let staadNodeId = 1;
  let staadMemberId = 1;

  let tempBayNoArr = [];
  let prevBayNumbeArr = [];
  let current_bayNumberArr = [];
  let bracingsUnits_BayNo = [];

  // let local_bracingUnitsDict = [];
  // let newBracingsUnits = [];

  /////////// Token Id ///
  const { userId } = useAuth();

  const mezzNodeMap = new Map();

  const parseGridInput = (input) => {
    return input
      .trim()
      .split(/\s+/)
      .flatMap((inp) => {
        if (inp.includes("*")) {
          const [value, count] = inp.split("*").map(Number);

          if (Number.isNaN(value) || Number.isNaN(count)) return [];

          // ------- place the value * count in input -----
          return Array(count).fill(value);
        }

        const num = Number(inp);

        return Number.isNaN(num) ? [] : [num];
      });
  };
  let current_BracingUnits = [];
  let bracingsUnitsData = [];
  let bayNumberArr = [];

  const OnRefreshButton = async () => {
    clearColumns();
    clearNodes();

    setGlobalColumnDict([]);
    setGlobalNodeDict([]);
    setMezzGlobalColumnDict([]);
    setMezzGlobalNodeDict([]); //-- clear data before import...
    setStaadNodes([]);
    setStaadMembers([]);
    setBracingUnitDict([]);
    setBracingsMemberDict([]);
    setBracingsNodeDict([]);

    /// Col UI Map //////
    const colUiById = new Map((columnUiDict ?? []).map((c) => [c.id, c]));
    const nodeUIById = new Map(
      (independentNodeUiDict ?? []).map((c) => [c.id, c]),
    );

    ///////////////////////
    // const keyFor = (p) => `${p.x}|${p.y}|${p.z}`;
    const ROUND = (v, p = 1e-6) => Math.round((Number(v) || 0) / p) * p;
    const keyFor = (p) => `${ROUND(p.x)}|${ROUND(p.y)}|${ROUND(p.z)}`;

    // Build a map of existing nodes so we can dedupe
    const nodeIdByKey = new Map();
    const mezzNodeIds = new Map();
    const breastBayNodeIds = new Map();

    let maxNodeId = 0;
    for (const n of nodeDict ?? []) {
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

    ///// Ensure Node function for Mezzanine ---

    const ensureNode = (point) => {
      const key = keyFor(point);

      if (mezzNodeIds.has(key)) {
        return mezzNodeIds.get(key);
      }

      const newNode = CreateNode(globalNodeId++, point, mezzanineNodeDict);
      mezzNodeIds.set(key, newNode);

      return newNode;
    };
    const ensureNodeForEndWall = (point) => {
      const key = keyFor(point);

      if (nodeIdByKey.has(key)) {
        return nodeIdByKey.get(key);
      }

      const newNode = CreateNode(globalNodeId++, point, nodeDict);
      nodeIdByKey.set(key, newNode);

      return newNode;
    };

    //---- Function to find end point of endWall Column

    const getEndWallColumnEndPoint = (rafter1, rafter2, columnBase) => {
      if (!rafter1 && !rafter2) {
        console.warn("Invalid rafters ..");
      }

      const x1 = rafter1.x;
      const y1 = rafter1.y;
      const x2 = rafter2.x;
      const y2 = rafter2.y;
      const xc = columnBase.x;
      const zc = columnBase.z;

      if (y1 === y2) {
        console.log("Invalid Rafter");
        return;
      }

      const y = y1 + (y2 - y1) * ((xc - x1) / (x2 - x1));

      return { x: xc, y, z: zc };
    };

    //--- find Rafter Nodes Line

    const findRafterNodesSegment = (rafterNodes, columPoint) => {
      const x = columPoint.x;

      for (let i = 0; i < rafterNodes.length - 1; i++) {
        const r1 = rafterNodes[i];
        const r2 = rafterNodes[i + 1];

        if (x >= r1.x && x <= r2.x) {
          return { r1, r2 };
        }
      }

      return null;

      // const { x: x1, y: y1 } = rafter1;
      // const { x: x2, y: y2 } = rafter2;
      // const { x: xc, z: zc } = columnBase;
    };

    const findStaadRafters = (rafterNodes, columPoint) => {
      const x = columPoint.x;

      for (let i = 0; i < rafterNodes.length - 1; i++) {
        const r1 = rafterNodes[i];
        const r2 = rafterNodes[i + 1];

        const min_val = Math.min(r1.startLocation.x, r2.startLocation.x);
        const max_val = Math.max(r1.startLocation.x, r2.endLocation.x);

        if (x >= min_val && x <= max_val) {
          console.log("Columns x value from function  ---------", x);

          return { r1, r2 };
        }
      }

      return null;
    };
    const getRafterZ = (rafter) => {
      if (!rafter) return null;

      const node = globalNodeDict.find((n) => n.id === rafter.startNode);

      if (!node) return null;

      return node ? node.z : 0;
    };

    let mezzXSpacing = parseGridInput(xInputMezz);
    let mezzZSpacing = parseGridInput(zInputMezz);

    //#region  Z - Spacing Iteration ////
    let currZ = 0;
    // let independentNodeId = globalNodeDict.length + 1;

    if (bracedBayUIDict[0].bayNotext === "") {
      setSplitCountDict([]);
    }

    //////////////////////////

    for (let i = 0; i < gridZSpacing.length; i++) {
      z_value += gridZSpacing[i];
      let complete_x_val = 0;

      for (const col of columnUiDict) {
        const x_spacing = Number(
          x_dir_spacing_list.find((x) => x.id === col.id)?.value ?? 0,
        );
        complete_x_val += x_spacing;

        // complete_x_val += Number(x_dir_spacing_list[i].value);

        const colData = colUiById.get(col.id);
        if (!colData) return;

        const start_y_val = colData.startLocation.y;
        const end_y_val = colData?.endLocation.y;

        const start_point = { x: complete_x_val, y: start_y_val, z: z_value };
        const end_point = { x: complete_x_val, y: end_y_val, z: z_value };

        if (col.type.trim() === "COLUMN") {
          //   const startNode = { id: globalNodeId++, start_point };
          //   const endNode = { id: globalNodeId++, end_point };

          //// Function call ///

          //   CreateNode(globalNodeId++ ,start_point, nodeDict)
          //   CreateNode(globalNodeId++ ,startNode, nodeDict)
          let startId = globalNodeId++;
          let endId = globalNodeId++;

          let type = "COLUMN";
          CreateNodeAndMember(
            globalMemberId++,
            startId,
            endId,
            start_point,
            end_point,
            nodeDict,
            memberDict,
            type,
          );
        } else {
          /////////////// Ridge/Eave Logic here....../////////
          CreateNode(globalNodeId++, end_point, nodeDict);
        }
      }

      //#region  rafter cases ////
      const rafterMap = new Map((localRafterUi ?? []).map((r) => [r.id, r]));

      //#region  Variables

      let x_value_comparer = 0;
      let prev_rafter_x_val = 0;

      //#endregion

      for (const rafter of localRafterUi) {
        const ui = rafterMap.get(rafter.id);

        //#region  Rafter Case I

        if (!ui.startIsHeight && !ui.endIsHeight) {
          const startNodeFromUI = ui.startNode;
          const endNodeFromUI = ui.endNode;

          //// check if node ids exists
          const startNode = nodeDict.find((n) => n.id === startNodeFromUI);
          const endNode = nodeDict.find((n) => n.id === endNodeFromUI);
          // let startId = globalNodeId++
          // let endId = globalNodeId++

          if (startNode && endNode) {
            if (startNode.z - endNode.z < 2) {
              const startLocation = {
                x: startNode.x,
                y: startNode.y,
                z: z_value,
              };
              const endLocation = {
                x: endNode.x,
                y: endNode.y,
                z: z_value,
              };

              let type = "Rafter";

              for (const n of nodeDict ?? []) {
                if (typeof n?.id === "number") {
                  maxNodeId = Math.max(maxNodeId, n.id);
                  nodeIdByKey.set(
                    keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                    n.id,
                  );
                }
              }
              const startNodeId = ensureNodeFor(startLocation);
              const endNodeId = ensureNodeFor(endLocation);
              // const startNodeId = nodeDict.find((n) => n.id === startNodeFromUI)

              CreateMember(
                globalMemberId++,
                startNodeId,
                endNodeId,
                startLocation,
                endLocation,
                memberDict,
                type,
              );
              prev_rafter_x_val = endLocation.x;
            }
          }
        }

        //#region  Rafter Case II

        if (!ui.startIsHeight && ui.endIsHeight) {
          const startNode = nodeDict.find((node) => node.id === ui.startNode);
          const startLocation = startNode
            ? { x: startNode.x, y: startNode.y, z: z_value }
            : rafter.startLocation;

          let startNode_x_value = startNode.x || 0;
          // let x_value_end = startNode.x || 0

          /////////////.......................
          x_value_comparer = 0;
          //////////////////////////............///////////
          for (let i = 0; i < x_dir_spacing_list.length; i++) {
            x_value_comparer += x_dir_spacing_list[i].value;

            if (Math.abs(startNode_x_value - x_value_comparer) < 0.02) {
              startNode_x_value = x_value_comparer;

              if (i + 1 < x_dir_spacing_list.length) {
                // startNode_x_value += startNode_x_value + x_dir_spacing_list[i + 1].value;
                startNode_x_value += x_dir_spacing_list[i + 1].value;
              }
              break;
            }
          }
          const endLocation = {
            x: startNode_x_value,
            y: Number(ui.endNode) || 0,
            z: z_value,
          };
          //// Fin Node Id By Location ///////

          for (const n of nodeDict ?? []) {
            if (typeof n?.id === "number") {
              maxNodeId = Math.max(maxNodeId, n.id);
              nodeIdByKey.set(
                keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                n.id,
              );
            }
          }
          const startNodeId = ensureNodeFor(startLocation);

          ///////// Add EndNode to Dict
          const endNodeId = CreateNode(globalNodeId++, endLocation, nodeDict);

          ////////// store Prev Rafter X Value /////
          // prev_rafter_x_val = startNode_x_value
          prev_rafter_x_val = endLocation.x;

          let type = "RAFTER";

          CreateMember(
            globalMemberId++,
            startNodeId,
            endNodeId,
            startLocation,
            endLocation,
            memberDict,
            type,
          );
        }

        //#endregion

        //#region  Rafter Case III
        if (ui.startIsHeight && !ui.endIsHeight) {
          const endNode = nodeDict.find((node) => node.id === ui.endNode);

          const endLocation = endNode
            ? { x: endNode.x, y: endNode.y, z: z_value }
            : rafter.endLocation;

          let endNode_x_value = endNode.x || 0;
          x_value_comparer = 0;

          for (const spacing of x_dir_spacing_list) {
            x_value_comparer += spacing.value;

            if (Math.abs(endNode_x_value - x_value_comparer) < 0.02) {
              endNode_x_value = x_value_comparer - spacing.value;
            }
          }
          const startLocation = {
            x: endNode_x_value,
            y: Number(ui.startNode) || 0,
            z: z_value,
          };

          /////// store Prev Rafter X Value /////

          //////// Find ednNode Id By location /////

          for (const n of nodeDict ?? []) {
            if (typeof n?.id === "number") {
              maxNodeId = Math.max(maxNodeId, n.id);
              nodeIdByKey.set(
                keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                n.id,
              );
            }
          }
          const endNodeId = ensureNodeFor(endLocation);
          const startNodeId = CreateNode(
            globalNodeId++,
            startLocation,
            nodeDict,
          );
          let type = "RAFTER";
          prev_rafter_x_val = endLocation.x;

          CreateMember(
            globalMemberId++,
            startNodeId,
            endNodeId,
            startLocation,
            endLocation,
            memberDict,
            type,
          );
        }

        //#endregion

        //#region  Rafter Case IV

        if (ui.startIsHeight && ui.endIsHeight) {
          let startNode_x_value = prev_rafter_x_val;

          ///////// get next spacing x value if prev rafter xval === 0 ///////////
          if (prev_rafter_x_val === 0) {
            prev_rafter_x_val += x_dir_spacing_list[0].value;
            startNode_x_value = prev_rafter_x_val;
          }

          x_value_comparer = 0;

          for (let i = 0; i < x_dir_spacing_list.length; i++) {
            x_value_comparer += x_dir_spacing_list[i].value;

            if (Math.abs(startNode_x_value - x_value_comparer) < 0.02) {
              startNode_x_value = x_value_comparer;

              if (x_dir_spacing_list.length > i + 1) {
                startNode_x_value += x_dir_spacing_list[i + 1].value;
                break;
              }
            }
          }
          const startLocation = {
            x: prev_rafter_x_val,
            y: Number(ui.startNode) || 0,
            z: z_value,
          };
          const endLocation = {
            x: startNode_x_value,
            y: Number(ui.endNode) || 0,
            z: z_value,
          };
          /////// Find Node Id
          let sid;
          for (const n of nodeDict ?? []) {
            if (typeof n?.id === "number") {
              maxNodeId = Math.max(maxNodeId, n.id);
              nodeIdByKey.set(
                keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                n.id,
              );
            }
          }
          sid = ensureNodeFor(startLocation);

          if (sid === -1) {
            sid = CreateNode(globalNodeId++, startLocation, nodeDict);
          }
          let eid;
          for (const n of nodeDict ?? []) {
            if (typeof n?.id === "number") {
              maxNodeId = Math.max(maxNodeId, n.id);
              nodeIdByKey.set(
                keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                n.id,
              );
            }
          }
          eid = ensureNodeFor(endLocation);
          if (eid === -1) {
            eid = CreateNode(globalNodeId++, endLocation, nodeDict);
          }

          let type = "RAFTER";
          CreateMember(
            globalMemberId++,
            sid,
            eid,
            startLocation,
            endLocation,
            memberDict,
            type,
          );

          prev_rafter_x_val = endLocation.x;
        }

        //#endregion

        //#endregion
      }

      //#endregion

      //#region  Tie Member
      for (const n of nodeDict ?? []) {
        if (typeof n?.id === "number") {
          maxNodeId = Math.max(maxNodeId, n.id);
          nodeIdByKey.set(
            keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
            n.id,
          );
        }
      }

      //#region  STAAD Replicas

      ///----------- Staad Member Replica Creation -----------////////////

      // if (importClick) {
      //   setGlobalColumnDict([]);
      //   setGlobalNodeDict([]);
      //   setMezzGlobalColumnDict([]);
      //   setMezzGlobalNodeDict([]); //-- clear data before import...

      //   const staadNodeMap = new Map();

      //   for (const node of staadNodes) {
      //     const nodePoint = { x: node.x, y: node.y, z: z_value };

      //     const nodeId = CreateNode(staadNodeId++, nodePoint, nodeDict);

      //     staadNodeMap.set(node.id, nodeId);
      //   }

      //   // const staadNodeMap = new Map((staadNodes ?? []).map((n) => [n.id, n]));

      //   for (const member of staadMembers) {
      //     if (member.type === "COLUMN") {
      //       // const startNode_staad = staadMembers.find(
      //       //   (n) => n.id === member.startLocation
      //       // );
      //       // const endNode_staad = staadMembers.find(
      //       //   (n) => n.id === member.endLocation
      //       // );
      //       const startNode_staad = member.startLocation;
      //       const endNode_staad = member.endLocation;

      //       if (startNode_staad && endNode_staad) {
      //         const startPoint = {
      //           x: startNode_staad.x,
      //           y: startNode_staad.y,
      //           z: z_value,
      //         };

      //         const endPoint = {
      //           x: endNode_staad.x,
      //           y: endNode_staad.y,
      //           z: z_value,
      //         };

      //         // const startNodeId = CreateNode(staadNodeId++, startPoint, nodeDict);
      //         // const endNodeId = CreateNode(staadNodeId++, endPoint, nodeDict);
      //         const startNodeId = staadNodeMap.get(member.startLocation.id);
      //         const endNodeId = staadNodeMap.get(member.endLocation.id);

      //         let type = "StaadMemberReplicaColumn";

      //         CreateNodeAndMember(
      //           staadMemberId++,
      //           startNodeId,
      //           endNodeId,
      //           startPoint,
      //           endPoint,
      //           nodeDict,
      //           memberDict,
      //           type,
      //         );
      //       }
      //     }

      //     if (member.type === "RAFTER") {
      //       const startNode_staad = member.startLocation;
      //       const endNode_staad = member.endLocation;

      //       if (startNode_staad && endNode_staad) {
      //         const startPoint = {
      //           x: startNode_staad.x,
      //           y: startNode_staad.y,
      //           z: z_value,
      //         };

      //         const endPoint = {
      //           x: endNode_staad.x,
      //           y: endNode_staad.y,
      //           z: z_value,
      //         };

      //         // const startNodeId = CreateNode(staadNodeId++, startPoint, nodeDict);
      //         // const endNodeId = CreateNode(staadNodeId++, endPoint, nodeDict);
      //         const startNodeId = staadNodeMap.get(member.startLocation.id);
      //         const endNodeId = staadNodeMap.get(member.endLocation.id);

      //         let type = "StaadMemberReplicaRafter";

      //         CreateMember(
      //           staadMemberId++,
      //           startNodeId,
      //           endNodeId,
      //           startPoint,
      //           endPoint,
      //           memberDict,
      //           type,
      //         );
      //       }
      //     }

      //     if (member.type === "TIE") {
      //       const startNode_staad = member.startLocation;
      //       const endNode_staad = member.endLocation;

      //       if (startNode_staad && endNode_staad) {
      //         const startPoint = {
      //           x: startNode_staad.x,
      //           y: startNode_staad.y,
      //           z: z_value,
      //         };

      //         const endPoint = {
      //           x: endNode_staad.x,
      //           y: endNode_staad.y,
      //           z: z_value,
      //         };

      //         // const startNodeId = CreateNode(staadNodeId++, startPoint, nodeDict);
      //         // const endNodeId = CreateNode(staadNodeId++, endPoint, nodeDict);
      //         const startNodeId = staadNodeMap.get(member.startLocation.id);
      //         const endNodeId = staadNodeMap.get(member.endLocation.id);

      //         let type = "StaadMemberReplicaTie";

      //         CreateMember(
      //           staadMemberId++,
      //           startNodeId,
      //           endNodeId,
      //           startPoint,
      //           endPoint,
      //           memberDict,
      //           type,
      //         );
      //       }
      //     }
      //   }
      // }
    }

    //#endregion -----------------------------
    //#region  Tie Member
    for (const n of nodeDict ?? []) {
      if (typeof n?.id === "number") {
        maxNodeId = Math.max(maxNodeId, n.id);
        nodeIdByKey.set(
          keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
          n.id,
        );
      }
    }

    for (let i = 0; i < gridZSpacing.length; i++) {
      {
        const nodeMap = new Map(nodeDict.map((n) => [n.id, n]));
        currZ += gridZSpacing[i];
        const currZVal = currZ;
        const nextZ = gridZSpacing[i + 1];

        if (i + 1 < gridZSpacing.length) {
          for (const tie of tieMemberUiDict) {
            const nodeId = Number(tie.nodeNo); //

            /////////// First Frame Id ....////////
            if (isNaN(nodeId)) {
              console.warn("Invalid node ID:", tie);
              return;
            }
            const node = nodeMap.get(nodeId);

            if (node) {
              const startPoint = {
                x: node?.x,
                y: node?.y,
                z: currZVal ?? 0,
              };
              for (const n of nodeDict ?? []) {
                if (typeof n?.id === "number") {
                  maxNodeId = Math.max(maxNodeId, n.id);
                  nodeIdByKey.set(
                    keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                    n.id,
                  );
                }
              }

              const startNodeId = ensureNodeFor(startPoint);

              const endPoint = {
                x: node?.x ?? null,
                y: node?.y ?? null,
                z: currZ + nextZ ?? 0,
              };

              const endNodeId = ensureNodeFor(endPoint);
              let type = "TIE";
              CreateMember(
                globalMemberId++,
                startNodeId,
                endNodeId,
                startPoint,
                endPoint,
                memberDict,
                type,
              );
            }
          }
        }
      }
    }
    //#endregion -----------------------------

    //////////////// Independent node Creation ///////////

    for (const inode of independentNodeUiDict) {
      const startpoint = { x: inode.x, y: inode.y, z: inode.z };
      if (ensureNodeFor(startpoint) < 0) {
        CreateNode(globalNodeId++, startpoint, inodeDict);
      }
    }

    //#region Indendent member Creation

    const memberMap = new Map((indepedentMemberUI ?? []).map((m) => [m.id, m]));
    const memberCreationFlag = true;

    if (memberCreationFlag) {
      for (const member of indepedentMemberUI) {
        const memberUi = memberMap.get(member.id);

        const startNode_m = nodeDict.find((n) => n.id === memberUi.startNode);
        const endNode_m = nodeDict.find((n) => n.id === memberUi.endNode);

        let type = "IndependentMember";

        const startNodeId = startNode_m.id;
        const endNodeId = endNode_m.id;

        const startLocation = {
          x: startNode_m.x,
          y: startNode_m.y,
          z: startNode_m.z,
        };
        const endLocation = {
          x: endNode_m.x,
          y: endNode_m.y,
          z: endNode_m.z,
        };

        CreateMember(
          globalMemberId++,
          startNodeId,
          endNodeId,
          startLocation,
          endLocation,
          memberDict,
          type,
        );
      }
    }

    //#endregion

    //#region  Mezzanine Floor Placing ------------

    let x_value = 0;
    let MezzZ_value = 0;
    let currentX = 0;

    ///-------- store nodes in Mezz Nodes Map --------

    for (const node of mezzNodeMap) {
      const nodePoint = { x: node.x, y: node.y, z: node.z };

      const nodeId = CreateNode(globalNodeId++, nodePoint, nodeDict);

      mezzNodeMap.set(node.id, nodeId);
    }

    for (const n of mezzanineNodeDict ?? []) {
      if (typeof n?.id === "number") {
        maxNodeId = Math.max(maxNodeId, n.id);
        nodeIdByKey.set(
          keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
          n.id,
        );
      }
    }

    //----- summed positions of Spacing ----------

    let primaryX = [0];
    let primaryZ = [0];

    //----- Primary X --------

    for (let i = 0; i < mezzZSpacing.length; i++) {
      primaryX.push(primaryX[i] + mezzZSpacing[i]);
    }

    //----- Primary Z --------
    for (let i = 0; i < mezzXSpacing.length; i++) {
      primaryZ.push(primaryZ[i] + mezzXSpacing[i]);
    }

    const totalX = mezzXSpacing.reduce((sum, value) => sum + value, 0);

    if (primaryDirection === "X" && onMezzanine) {
      setGlobalNodeDict([]);
      setGlobalColumnDict([]);

      for (let i = 0; i < primaryX.length; i++) {
        currentX = primaryX[i];

        // const startNodeId = globalNodeId++;
        // const endNodeId = globalNodeId++;

        const start_point = { x: 0, y: 0, z: currentX };
        const end_point = { x: totalX, y: 0, z: currentX };

        // const startNodeId = getNodeId(start_point);
        // const endNodeId = getNodeId(end_point);

        // const startNodeId = CreateNode(globalNodeId++, start_point, nodeDict);
        // const endNodeId = CreateNode(globalNodeId++, end_point, nodeDict);
        const startNodeId = ensureNode(start_point);
        const endNodeId = ensureNode(end_point);

        let type = "primaryBeam";

        if (startNodeId != endNodeId) {
          CreateNodeAndMember(
            globalMemberId++,
            startNodeId,
            endNodeId,
            start_point,
            end_point,
            mezzanineNodeDict,
            mezzMemberDict,
            type,
          );
        }

        // currentZ = 0;
      }

      for (let i = 0; i < primaryX.length - 1; i++) {
        const prevZ = primaryX[i];
        const currZ = primaryX[i + 1];
        let currentX = 0;

        for (let j = 0; j < mezzXSpacing.length; j++) {
          currentX += mezzXSpacing[j];

          MezzZ_value += mezzZSpacing[j]; //

          // const startNodeId = globalNodeId++;
          // const endNodeId = globalNodeId++;

          const start_point = { x: currentX, y: 0, z: prevZ };
          const end_point = {
            x: currentX,
            y: 0,
            z: currZ,
          };

          // const startNodeId = getNodeId(start_point);
          // const endNodeId = getNodeId(end_point);

          // const startNodeId = CreateNode(globalNodeId++, start_point, nodeDict);
          // const endNodeId = CreateNode(globalNodeId++, end_point, nodeDict);
          const startNodeId = ensureNode(start_point);
          const endNodeId = ensureNode(end_point);

          let type = "secondaryBeam";

          if (startNodeId != endNodeId) {
            CreateNodeAndMember(
              globalMemberId++,
              startNodeId,
              endNodeId,
              start_point,
              end_point,
              mezzanineNodeDict,
              mezzMemberDict,
              type,
            );
          }
        }
      }
    }

    const totalZ = mezzZSpacing.reduce((sum, value) => sum + value, 0);

    if (primaryDirection === "Z" && onMezzanine) {
      for (let i = 0; i < primaryZ.length; i++) {
        currentX = primaryZ[i];

        const start_point = { x: currentX, y: 0, z: 0 };
        const end_point = { x: currentX, y: 0, z: totalZ };

        const startNodeId = ensureNode(start_point);
        const endNodeId = ensureNode(end_point);

        let type = "primaryBeam";

        if (startNodeId != endNodeId) {
          CreateNodeAndMember(
            globalMemberId++,
            startNodeId,
            endNodeId,
            start_point,
            end_point,
            mezzanineNodeDict,
            mezzMemberDict,
            type,
          );
        }
      }

      for (let i = 0; i < primaryZ.length - 1; i++) {
        const prevX = primaryZ[i];
        const currX = primaryZ[i + 1];

        let currentZ = 0;

        for (let j = 0; j < mezzZSpacing.length; j++) {
          currentZ += mezzZSpacing[j];

          const start_point = { x: prevX, y: 0, z: currentZ };
          const end_point = {
            x: currX,
            y: 0,
            z: currentZ,
          };

          const startNodeId = ensureNode(start_point);
          const endNodeId = ensureNode(end_point);

          let type = "secondaryBeam";

          if (startNodeId != endNodeId) {
            CreateNodeAndMember(
              globalMemberId++,
              startNodeId,
              endNodeId,
              start_point,
              end_point,
              mezzanineNodeDict,
              mezzMemberDict,
              type,
            );
          }
        }
      }
    }

    //-------Set Mezzanine data to Global Dict -----

    setMezzGlobalNodeDict(mezzanineNodeDict);
    setMezzGlobalColumnDict(mezzMemberDict);

    //#endregion Mezzanine Floor

    //#region  Braced bay (Bracing)

    //---------------------------- IMPORTANT --------------------------
    // if (bracedBayUIDict[0].bayNotext !== "") {
    //   for (const bay of bayNumberArr ?? []) {
    //     const z = bay - 1; //

    //     let index = z;

    //     currentZ = z_val_array[z];

    //     nextZ = z_val_array[z + 1];

    //     if (z < 0 || z >= z_val_array.length - 1) continue;

    //     //-----------for loop for---Creating Unit Dicts--

    //     let exists_bracing_unit = bracingUnitDict.some(
    //       (unit) => unit.bayNo === bay && unit.locationType === "Side",
    //     );

    //     for (let col = 0; col < columnUiDict.length; col++) {
    //       const isFirstFrame = col === 0;

    //       const isLastFrame = col === columnUiDict.length - 1;

    //       if (columnUiDict[col].type === "RIDGE/EAVE") continue;

    //       const s_locn = columnUiDict[col].startLocation;
    //       const e_locn = columnUiDict[col].endLocation;

    //       const start_point = { x: s_locn.x, y: s_locn.y, z: currentZ };
    //       const end_point = { x: e_locn.x, y: e_locn.y, z: currentZ };

    //       // const sp_locn = columnUiDict[z + 1].startLocation;
    //       // const ep_locn = columnUiDict[z + 1].endLocation;

    //       let x_val = 0;

    //       for (const spacing of x_dir_spacing_list) {
    //         x_val += spacing.value;
    //       }

    //       const s_point = {
    //         x: s_locn.x,
    //         y: s_locn.y,
    //         z: nextZ,
    //       };
    //       const e_point = {
    //         x: e_locn.x,
    //         y: e_locn.y,
    //         z: nextZ,
    //       };

    //       // let type = "sideBracedBay";

    //       //------------- Column Bracing ----

    //       const startNodeId = ensureNodeFor(start_point);
    //       const endNodeId = ensureNodeFor(e_point);

    //       const sNodeId = ensureNodeFor(s_point);
    //       const eNodeId = ensureNodeFor(end_point);

    //       const last_start_1 = {
    //         x: x_val,
    //         y: s_locn.y,
    //         z: currentZ,
    //       };
    //       const last_end_1 = {
    //         x: x_val,
    //         y: e_locn.y,
    //         z: currentZ,
    //       };

    //       const last_start_2 = {
    //         x: x_val,
    //         y: s_locn.y,
    //         z: nextZ,
    //       };
    //       const last_end_2 = {
    //         x: x_val,
    //         y: e_locn.y,
    //         z: nextZ,
    //       };

    //       const last_startId_1 = ensureNodeFor(last_start_1);
    //       const last_endId_1 = ensureNodeFor(last_end_2);

    //       const last_startId_2 = ensureNodeFor(last_start_2);
    //       const last_endId_2 = ensureNodeFor(last_end_1);

    //       if (bracedBayUIDict[0].sideBay === true) {
    //         // if (!isFirstFrame && !isLastFrame) continue;

    //         const id = globalUnitId + 1;

    //         if (isFirstFrame) {
    //           current_BracingUnits.push({
    //             // unitId: globalUnitId++,
    //             unitId: id,
    //             sp1: start_point,
    //             ep1: end_point,
    //             sp2: s_point,
    //             ep2: e_point,
    //             splitCount: 1,
    //             type: `${id}_${bay}_side_brace`,
    //             bayNo: bay,
    //             locationType: "Side",
    //           });

    //           // setBracingUnitDict((prev) => {
    //           //   // const id = prev.length + 1;
    //           //   return [
    //           //     ...prev,
    //           //     {
    //           //       unitId: id,
    //           //       sp1: start_point,
    //           //       ep1: end_point,
    //           //       sp2: s_point,
    //           //       ep2: e_point,
    //           //       splitCount: 1,
    //           //       type: `${id}_${bay}_side_brace`,
    //           //       bayNo: bay,
    //           //       locationType: "Side",
    //           //     },
    //           //   ];
    //           // });

    //           globalUnitId = globalUnitId + 1;

    //           CreateMember(
    //             globalMemberId++,
    //             startNodeId,
    //             endNodeId,
    //             start_point,
    //             e_point,
    //             memberDict,
    //             `${id}_${bay}_side_brace`,
    //           );

    //           CreateMember(
    //             globalMemberId++,
    //             sNodeId,
    //             eNodeId,
    //             s_point,
    //             end_point,
    //             memberDict,
    //             `${id}_${bay}_side_brace`,
    //           );
    //         }
    //         if (isLastFrame) {
    //           current_BracingUnits.push({
    //             // unitId: globalUnitId++,
    //             unitId: id,

    //             sp1: last_start_1,
    //             ep1: last_end_1,
    //             sp2: last_start_2,
    //             ep2: last_end_2,
    //             splitCount: 1,
    //             type: `${id}_${bay}_side_brace`,
    //             bayNo: bay,
    //             locationType: "Side",
    //           });

    //           console.log("Filtered bracings units.....", exists_bracing_unit);

    //           // setBracingUnitDict((prev) => {
    //           //   // const id = prev.length + 1;
    //           //   return [
    //           //     ...prev,
    //           //     {
    //           //       unitId: id,
    //           //       sp1: last_start_1,
    //           //       ep1: last_end_1,
    //           //       sp2: last_start_2,
    //           //       ep2: last_end_2,
    //           //       splitCount: 1,
    //           //       type: `${id}_${bay}_side_brace`,
    //           //       bayNo: bay,
    //           //       locationType: "Side",
    //           //     },
    //           //   ];
    //           // });

    //           globalUnitId = globalUnitId + 1;

    //           CreateMember(
    //             globalMemberId++,
    //             last_startId_1,
    //             last_endId_1,
    //             last_start_1,
    //             last_end_2,
    //             memberDict,
    //             `${id}_${bay}_side_brace`,
    //           );

    //           CreateMember(
    //             globalMemberId++,
    //             last_startId_2,
    //             last_endId_2,
    //             last_start_2,
    //             last_end_1,
    //             memberDict,
    //             `${id}_${bay}_side_brace`,
    //           );
    //         }
    //       }
    //     }

    //     console.log(
    //       "Local Bracings Unit Dict after Side creation---",
    //       newBracingUnits,
    //     );

    //     // for (let col = 0; col < columnUiDict.length; col++) {
    //     //   const isFirstFrame = col === 0;

    //     //   const isLastFrame = col === columnUiDict.length - 1;

    //     //   if (columnUiDict[col].type === "RIDGE/EAVE") continue;

    //     //   const s_locn = columnUiDict[col].startLocation;
    //     //   const e_locn = columnUiDict[col].endLocation;

    //     //   const start_point = { x: s_locn.x, y: s_locn.y, z: currentZ };
    //     //   const end_point = { x: e_locn.x, y: e_locn.y, z: currentZ };

    //     //   // const sp_locn = columnUiDict[z + 1].startLocation;
    //     //   // const ep_locn = columnUiDict[z + 1].endLocation;

    //     //   let x_val = 0;

    //     //   for (const spacing of x_dir_spacing_list) {
    //     //     x_val += spacing.value;
    //     //   }

    //     //   const s_point = {
    //     //     x: s_locn.x,
    //     //     y: s_locn.y,
    //     //     z: nextZ,
    //     //   };
    //     //   const e_point = {
    //     //     x: e_locn.x,
    //     //     y: e_locn.y,
    //     //     z: nextZ,
    //     //   };

    //     //   // let type = "sideBracedBay";

    //     //   //------------- Column Bracing ----

    //     //   const startNodeId = ensureNodeFor(start_point);
    //     //   const endNodeId = ensureNodeFor(e_point);

    //     //   const sNodeId = ensureNodeFor(s_point);
    //     //   const eNodeId = ensureNodeFor(end_point);

    //     //   const last_start_1 = {
    //     //     x: x_val,
    //     //     y: s_locn.y,
    //     //     z: currentZ,
    //     //   };
    //     //   const last_end_1 = {
    //     //     x: x_val,
    //     //     y: e_locn.y,
    //     //     z: currentZ,
    //     //   };

    //     //   const last_start_2 = {
    //     //     x: x_val,
    //     //     y: s_locn.y,
    //     //     z: nextZ,
    //     //   };
    //     //   const last_end_2 = {
    //     //     x: x_val,
    //     //     y: e_locn.y,
    //     //     z: nextZ,
    //     //   };

    //     //   const last_startId_1 = ensureNodeFor(last_start_1);
    //     //   const last_endId_1 = ensureNodeFor(last_end_2);

    //     //   const last_startId_2 = ensureNodeFor(last_start_2);
    //     //   const last_endId_2 = ensureNodeFor(last_end_1);

    //     //   if (bracedBayUIDict[0].sideBay === true) {
    //     //     // if (!isFirstFrame && !isLastFrame) continue;

    //     //     const id = globalUnitId + 1;

    //     //     if (isFirstFrame) {
    //     //       // newBracingUnits.push({
    //     //       //   unitId: id,
    //     //       //   sp1: start_point,
    //     //       //   ep1: end_point,
    //     //       //   sp2: s_point,
    //     //       //   ep2: e_point,
    //     //       //   splitCount: 1,
    //     //       //   type: `${id}_${bay}_side_brace`,
    //     //       //   bayNo: bay,
    //     //       //   locationType: "Side",
    //     //       // });

    //     //       globalUnitId = globalUnitId + 1;

    //     //       CreateMember(
    //     //         globalMemberId++,
    //     //         startNodeId,
    //     //         endNodeId,
    //     //         start_point,
    //     //         e_point,
    //     //         memberDict,
    //     //         `${id}_${bay}_side_brace`,
    //     //       );

    //     //       CreateMember(
    //     //         globalMemberId++,
    //     //         sNodeId,
    //     //         eNodeId,
    //     //         s_point,
    //     //         end_point,
    //     //         memberDict,
    //     //         `${id}_${bay}_side_brace`,
    //     //       );
    //     //     }
    //     //     if (isLastFrame) {
    //     //       // newBracingUnits.push({
    //     //       //   unitId: id,

    //     //       //   sp1: last_start_1,
    //     //       //   ep1: last_end_1,
    //     //       //   sp2: last_start_2,
    //     //       //   ep2: last_end_2,
    //     //       //   splitCount: 1,
    //     //       //   type: `${id}_${bay}_side_brace`,
    //     //       //   bayNo: bay,
    //     //       //   locationType: "Side",
    //     //       // });

    //     //       globalUnitId = globalUnitId + 1;

    //     //       CreateMember(
    //     //         globalMemberId++,
    //     //         last_startId_1,
    //     //         last_endId_1,
    //     //         last_start_1,
    //     //         last_end_2,
    //     //         memberDict,
    //     //         `${id}_${bay}_side_brace`,
    //     //       );

    //     //       CreateMember(
    //     //         globalMemberId++,
    //     //         last_startId_2,
    //     //         last_endId_2,
    //     //         last_start_2,
    //     //         last_end_1,
    //     //         memberDict,
    //     //         `${id}_${bay}_side_brace`,
    //     //       );
    //     //     }
    //     //   }
    //     // }

    //     // if (z < 0 || z >= localRafterUi.length) continue;

    //     for (const rafter of localRafterUi) {
    //       console.log(
    //         "Entered in Roof Bracings Uniit Dict Section............",
    //       );

    //       const start_r1 = rafter.startNode;
    //       const end_r1 = rafter.endNode;

    //       const start_node_r1 = nodeDict.find((node) => node.id === start_r1); // location from node dict
    //       const end_node_r1 = nodeDict.find((node) => node.id === end_r1);

    //       const r1_start_point = {
    //         x: start_node_r1.x,
    //         y: start_node_r1.y,
    //         z: currentZ,
    //       };
    //       const r1_end_point = {
    //         x: end_node_r1.x,
    //         y: end_node_r1.y,
    //         z: currentZ,
    //       };

    //       const r2_start_point = {
    //         // x: start_node_r2.x,
    //         x: start_node_r1.x,
    //         // y: start_node_r2.y,
    //         y: start_node_r1.y,
    //         // z: z_value_bay,
    //         z: nextZ,
    //       };
    //       // const r2_end_point = {
    //       //   x: end_node_r2.x,
    //       //   y: end_node_r2.y,
    //       //   z: z_value_bay,
    //       // };
    //       const r2_end_point = {
    //         x: end_node_r1.x,
    //         y: end_node_r1.y,
    //         z: nextZ,
    //       };

    //       const r1_startNodeId = ensureNodeFor(r1_start_point);
    //       const r1_endNodeId = ensureNodeFor(r2_end_point);

    //       const r2_startNodeId = ensureNodeFor(r2_start_point);
    //       const r2_endNodeId = ensureNodeFor(r1_end_point);

    //       if (bracedBayUIDict[0].roofBay === true) {
    //         //------------- Roof Bracing ----

    //         // if (!isFirstF && !isLastF) continue;

    //         let type = "roofBracedBay";

    //         const id = globalUnitId + 1;

    //         current_BracingUnits.push({
    //           // unitId: globalUnitId++,
    //           unitId: id,
    //           sp1: r1_start_point,
    //           ep1: r1_end_point,
    //           sp2: r2_start_point,
    //           ep2: r2_end_point,
    //           splitCount,
    //           type: `${id}_${bay}_roof_brace`,
    //           bayNo: bay,
    //           locationType: "Roof",
    //         });

    //         // setBracingUnitDict((prev) => {
    //         //   // const id = prev.length + 1;
    //         //   return [
    //         //     ...prev,
    //         //     {
    //         //       unitId: id,
    //         //       sp1: r1_start_point,
    //         //       ep1: r1_end_point,
    //         //       sp2: r2_start_point,
    //         //       ep2: r2_end_point,
    //         //       splitCount,
    //         //       type: `${id}_${bay}_roof_brace`,
    //         //       bayNo: bay,
    //         //       locationType: "Roof",
    //         //     },
    //         //   ];
    //         // });

    //         globalUnitId = globalUnitId + 1;

    //         CreateMember(
    //           globalMemberId++,
    //           r1_startNodeId,
    //           r1_endNodeId,
    //           r1_start_point,
    //           r2_end_point,
    //           memberDict,
    //           `${id}_${bay}_roof_brace`,
    //         );

    //         CreateMember(
    //           globalMemberId++,
    //           r2_startNodeId,
    //           r2_endNodeId,
    //           r2_start_point,
    //           r1_end_point,
    //           memberDict,
    //           `${id}_${bay}_roof_brace`,
    //         );
    //       }
    //     }

    //     console.log(
    //       "Local Bracings Unit Dict after Side creation---",
    //       rafter_bracing_unit,
    //     );
    //     // for (const rafter of localRafterUi) {
    //     //   console.log("Entered in Roof Bracings section..........");

    //     //   console.log(
    //     //     " Bracings unit dict placed after Roof Bracings...",
    //     //     bracingUnitDict,
    //     //   );

    //     //   const start_r1 = rafter.startNode;
    //     //   const end_r1 = rafter.endNode;

    //     //   const start_node_r1 = nodeDict.find((node) => node.id === start_r1); // location from node dict
    //     //   const end_node_r1 = nodeDict.find((node) => node.id === end_r1);

    //     //   const r1_start_point = {
    //     //     x: start_node_r1.x,
    //     //     y: start_node_r1.y,
    //     //     z: currentZ,
    //     //   };
    //     //   const r1_end_point = {
    //     //     x: end_node_r1.x,
    //     //     y: end_node_r1.y,
    //     //     z: currentZ,
    //     //   };

    //     //   const r2_start_point = {
    //     //     // x: start_node_r2.x,
    //     //     x: start_node_r1.x,
    //     //     // y: start_node_r2.y,
    //     //     y: start_node_r1.y,
    //     //     // z: z_value_bay,
    //     //     z: nextZ,
    //     //   };
    //     //   // const r2_end_point = {
    //     //   //   x: end_node_r2.x,
    //     //   //   y: end_node_r2.y,
    //     //   //   z: z_value_bay,
    //     //   // };
    //     //   const r2_end_point = {
    //     //     x: end_node_r1.x,
    //     //     y: end_node_r1.y,
    //     //     z: nextZ,
    //     //   };

    //     //   const r1_startNodeId = ensureNodeFor(r1_start_point);
    //     //   const r1_endNodeId = ensureNodeFor(r2_end_point);

    //     //   const r2_startNodeId = ensureNodeFor(r2_start_point);
    //     //   const r2_endNodeId = ensureNodeFor(r1_end_point);

    //     //   if (bracedBayUIDict[0].roofBay === true) {
    //     //     //------------- Roof Bracing ----

    //     //     // if (!isFirstF && !isLastF) continue;

    //     //     let type = "roofBracedBay";

    //     //     const id = globalUnitId + 1;

    //     //     CreateMember(
    //     //       globalMemberId++,
    //     //       r1_startNodeId,
    //     //       r1_endNodeId,
    //     //       r1_start_point,
    //     //       r2_end_point,
    //     //       memberDict,
    //     //       `${id}_${bay}_roof_brace`,
    //     //     );

    //     //     CreateMember(
    //     //       globalMemberId++,
    //     //       r2_startNodeId,
    //     //       r2_endNodeId,
    //     //       r2_start_point,
    //     //       r1_end_point,
    //     //       memberDict,
    //     //       `${id}_${bay}_roof_brace`,
    //     //     );
    //     //   }
    //     // }
    //   }

    //   // setBracingUnitDict((prev) => [
    //   //   ...prev,
    //   //   ...newBracingUnits,
    //   //   ...rafter_bracing_unit,
    //   // ]);
    //   setBracingUnitDict((prev) => [...prev, ...current_BracingUnits]);
    // }

    //#endregion

    //#region  End wall Columns ------

    let endWall_CurrZ = 0;
    let currentColm = 0;
    let colmArrayList = [];
    let prevRafterNode;
    let nextRafterNode;
    let prevRafter;
    let nextRafter;
    let endWallNodeId = globalNodeId;
    let endWallMemberId = globalMemberId;

    for (const n of nodeDict ?? []) {
      if (typeof n?.id === "number") {
        maxNodeId = Math.max(maxNodeId, n.id);
        nodeIdByKey.set(
          keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
          n.id,
        );
      }
    }

    console.log("endWallColumnsUIDict", endWallColumnsUIDict);

    if (endWallColumnsUIDict[0].endWallText !== "") {
      for (const col of endWallColumnsUIDict?.[0]?.endWallArrInput ?? []) {
        currentColm += col;

        colmArrayList.push(currentColm);
      }

      const rafterNodes = [];
      let uniqueNodes = [];

      for (const raf of localRafterUi) {
        const start = nodeDict?.find((n) => n.id === raf.startNode);
        const end = nodeDict?.find((n) => n.id === raf.endNode);

        if (!start || !end) continue;

        rafterNodes.push(
          {
            x: start.x,
            y: start.y,
            z: start.z,
          },
          { x: end.x, y: end.y, z: end.z },
        );

        uniqueNodes = [
          ...new Map(
            rafterNodes.map((n) => [`${n.x}-${n.y}-${n.z}`, n]),
          ).values(),
        ];

        if (!uniqueNodes.length > 0) {
          return null;
        }
      }

      for (let i = 0; i < gridZSpacing.length; i++) {
        endWall_CurrZ += gridZSpacing[i];

        const isFirstFrame = i === 0;
        const isLastFrame = i === gridZSpacing.length - 1;

        const endWallColmArray = endWallColumnsUIDict[0].endWallArrInput;

        //--- Column ui Iteration--

        // if (importClick) {
        //   let staad_rafter_nodes = [];
        //   let unique_rafterNodes = [];

        //   for (const r of staadMembers) {
        //     if (r.type === "RAFTER") {
        //       const start = staadNodes.find((n) => n.id === r.startLocation.id);
        //       const end = staadNodes.find((n) => n.id === r.endLocation.id);

        //

        //       staad_rafter_nodes.push(
        //         {
        //           x: start.x,
        //           y: start.y,
        //           z: start.z,
        //         },
        //         { x: end.x, y: end.y, z: end.z },
        //       );

        //       unique_rafterNodes = [
        //         ...new Map(
        //           rafterNodes.map((n) => [`${n.x}-${n.y}-${n.z}`, n]),
        //         ).values(),
        //       ];

        //       if (!unique_rafterNodes.length > 0) {
        //         return null;
        //       }
        //     }

        //     if (endWallColumnsUIDict[0].start && isFirstFrame) {
        //       let start_p = null;

        //       const first_node = staadNodes[0];

        //       const first_colmLocn = staadMembers?.[0].startLocation;

        //       // if (
        //       //   first_node.x === first_colmLocn.x &&
        //       //   first_node.y === first_colmLocn.y
        //       // ) {
        //       //   start_p = first_colmLocn;
        //       // } else {
        //       //   start_p = { x: staadNodes[0].x, y: 0, z: staadNodes[0].z };
        //       // }

        //       for (let col = 0; col < colmArrayList.length; col++) {
        //         // start_p = first_colmLocn.x + colmArrayList[col];
        //         start_p = first_node.x + colmArrayList[col];

        //         const start_point = {
        //           x: start_p,
        //           y: first_colmLocn.y,
        //           z: endWall_CurrZ,
        //         };

        //         const staad_rafters = staadMembers.filter(
        //           (member) => member.type === "RAFTER",
        //         );

        //         const rafters = findStaadRafters(staad_rafters, start_point);

        //         const raf1 = rafters.r1;
        //         const raf2 = rafters.r2;

        //         const end_p = getEndWallColumnEndPoint(raf1, raf2, start_point);

        //         if (!end_p) {
        //           console.log("Column's End point not computed..");

        //           continue;
        //         }

        //         const end_point = {
        //           x: start_p,
        //           y: end_p.y,
        //           z: endWall_CurrZ,
        //         };

        //         const startNode = ensureNodeForEndWall(start_point);
        //         const endNode = ensureNodeForEndWall(end_point);

        //         let type = "EndWallColumn";
        //         CreateNodeAndMember(
        //           endWallMemberId++,
        //           startNode,
        //           endNode,
        //           start_point,
        //           end_point,
        //           nodeDict,
        //           memberDict,
        //           type,
        //         );
        //       }
        //     }
        //   }
        // }

        if (endWallColumnsUIDict[0].start && isFirstFrame) {
          // if (!isFirstFrame) continue;

          const first_colmLocn = columnUiDict[0].startLocation;

          for (let col = 0; col < colmArrayList.length; col++) {
            const start_p = first_colmLocn.x + colmArrayList[col];

            // endWall Column's base Point...
            const start_point = {
              x: start_p,
              y: first_colmLocn.y,
              z: endWall_CurrZ,
            };

            const rafters = findRafterNodesSegment(uniqueNodes, start_point);

            if (!rafters) {
              alert("End Wall Spacings out of range.. ");
              continue;
            }

            // const rafter = rafters[col];

            const end_p = getEndWallColumnEndPoint(
              rafters.r1,
              rafters.r2,
              start_point,
            );

            if (!end_p) {
              console.log("Column's End point not computed..");

              continue;
            }

            const end_point = {
              x: start_p,
              y: end_p.y,
              z: endWall_CurrZ,
            };

            const startNode = ensureNodeForEndWall(start_point);
            const endNode = ensureNodeForEndWall(end_point);

            let type = "EndWallColumn";
            CreateNodeAndMember(
              endWallMemberId++,
              startNode,
              endNode,
              start_point,
              end_point,
              nodeDict,
              memberDict,
              type,
            );
          }
        }
        if (endWallColumnsUIDict[0].end === true && isLastFrame) {
          //   // if (!isLastFrame) continue;

          const first_colmLocn = columnUiDict[0].startLocation;

          for (let col = 0; col < colmArrayList.length; col++) {
            const start_p = first_colmLocn.x + colmArrayList[col];

            // endWall Column's base Point...
            const start_point = {
              x: start_p,
              y: first_colmLocn.y,
              z: endWall_CurrZ,
            };

            const rafters = findRafterNodesSegment(uniqueNodes, start_point);

            if (!rafters) {
              alert("End Wall Spacings out of range.. ");
              continue;
            }

            // const rafter = rafters[col];

            const end_p = getEndWallColumnEndPoint(
              rafters.r1,
              rafters.r2,
              start_point,
            );

            if (!end_p) {
              console.log("Column's End point not computed..");

              continue;
            }

            const end_point = {
              x: start_p,
              y: end_p.y,
              z: endWall_CurrZ,
            };

            const startNode = ensureNodeForEndWall(start_point);
            const endNode = ensureNodeForEndWall(end_point);

            let type = "EndWallColumn";

            CreateNodeAndMember(
              endWallMemberId++,
              startNode,
              endNode,
              start_point,
              end_point,
              nodeDict,
              memberDict,
              type,
            );
          }
        }

        //------------ End Wall Columns for Sttad Import
      }
    }

    //#endregion

    //#region   ---============== Bracings Unit Creation=================-----

    const col = createColumnUnitDict(
      columnUiDict,
      x_dir_spacing_list,
      gridZSpacing,
    );
    const rafter = createRafterUnitDict(localRafterUi, nodeDict, gridZSpacing);

    const lebngthOfColDict = col.length;
    const raf = renumberBracingUnitDict(rafter, lebngthOfColDict + 1);

    const merged_bracing_unitDict = [...col, ...raf];

    // #endregion End --------- Bracings Unit Creation
    //#region  Merge Node Dicts .....

    const lengthofNodeDict = nodeDict.length;
    let y = renumberArray(inodeDict, lengthofNodeDict + 1);
    let z = [...nodeDict, ...y];

    ////-------- Filter Nodes before Adding To Global Dict -----/////

    console.log(
      "Merged bracings Unit Dict--------------",
      merged_bracing_unitDict,
    );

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

    const deleteNodes = deletedData.data.data.map((node) => node.id);
    const deletedMembers = data.data.data.map((col) => col.id);

    const filtered = z.filter((node) => !deleteNodes.includes(node.id));

    const filteredMembers = memberDict.filter(
      (member) => !deletedMembers.includes(member.id),
    );

    const filteredBracingsMembers = bracingsMemberDict.filter(
      (member) => !deletedMembers.includes(member.id),
    );
    const filteredBracingsNodes = bracingsNodeDict.filter(
      (node) => !deleteNodes.includes(node.id),
    );

    if (onPhase) {
      setGlobalNodeDict((prev) => [...filtered]);
      setGlobalColumnDict((prev) => [...filteredMembers]);

      setBracingUnitDict((prev) => [...prev, ...merged_bracing_unitDict]);
    }

    //---- storing filtered data in Braced Bay Dicts...

    const filteredBracedBayMembers = bracedBayMemberDict.filter(
      (member) => !deletedMembers.includes(member.id),
    );

    //#region  React sends request to backend through Axios /////

    const parsedXInput = [xValues?.join(" ")]; //////to convert into the format mongoDb x & z Input requires
    const parsedZInput = [zValues?.join(" ")];

    const mezzXValues = parseGridInput(xInputMezz);
    const mezzZvalues = parseGridInput(zInputMezz);

    const parsedX = mezzXValues.join(" ");
    const parsedZ = mezzZvalues.join(" ");

    //------Store data to backend ------------///

    if (onMezzanine) {
      const xIp = await axios.post(`${webURL}/api/mezzXInput`, {
        mezzanineId: currentMezzanine,
        userToken: userId,
        xInput: parsedX,
        moduleName: "XYZ",
        moduleId: currentModule,
      });

      const zIp = await axios.post(`${webURL}/api/mezzZInput`, {
        mezzanineId: currentMezzanine,
        userToken: userId,
        zInput: parsedZ,
        moduleName: "XYZ",
        moduleId: currentModule,
      });

      //------ Mezzanine Combined Data ----

      const res = await axios.post(`${webURL}/api/mezzCombinedData`, {
        mezzanineId: currentMezzanine,
        userToken: userId,
        moduleName: "XYZ",
        moduleId: currentModule,
        memberDict: JSON.stringify(mezzMemberDict) || "",
        nodeDict: JSON.stringify(mezzanineNodeDict) || "",
        grids: JSON.stringify(grids) || "",
        origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
        rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
        subMezzanineId: 0, // made changes here
        phaseId: 0,
        type: sceneMode,
      });

      const mezz = await axios.post(
        `${webURL}/api/displayNodesAndMember/updateMezzanineIfExists`,
        {
          mezzanineId: currentMezzanine,
          userToken: userId,
          moduleName: "XYZ",
          moduleId: currentModule,
          memberDict: JSON.stringify(mezzMemberDict) || "",
          nodeDict: JSON.stringify(mezzanineNodeDict) || "",
          grids: JSON.stringify(grids) || "",
          origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
          rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
          phaseId: 0,
          subPhaseId: 0,
          type: sceneMode,
          subMezzanineId: 0, // made changes here
        },
      );
    }

    await axios.post(`${webURL}/api/xInput`, {
      phaseId: currentPhase,
      userToken: userId,
      // xInput: xInput,
      xInput: parsedXInput || [], //---parsed x input
      moduleName: "XYZ",
      moduleId: currentModule,
    });

    await axios.post(`${webURL}/api/zInput`, {
      phaseId: currentPhase,
      userToken: userId,
      // zInput: zInput,
      zInput: parsedZInput || [], //---parsed z input
      moduleName: "XYZ",
      moduleId: currentModule,
    });

    await axios.post(`${webURL}/api/nodes`, {
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      moduleId: currentModule,

      nodes: independentNodeUiDict || [],
    });

    const db_columns = await axios.post(`${webURL}/api/columns`, {
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      moduleId: currentModule,
      columns: columnUiDict || [],
    });

    console.log("XColumns backend data-----------", db_columns);

    await axios.post(`${webURL}/api/rafters`, {
      // phaseId: currentPhase,
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      moduleId: currentModule,
      rafters:
        localRafterUi.map((item) => ({
          id: item.id,
          startNode: item.startNode,
          startIsHeight: item.startIsHeight,
          endNode: item.endNode,
          endIsHeight: item.endIsHeight,
        })) || [],
    });

    await axios.post(`${webURL}/api/tieMembers`, {
      // phaseId: currentPhase,
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      moduleId: currentModule,

      tieMembers: tieMemberUiDict || [],
    });

    await axios.post(`${webURL}/api/xSpacing`, {
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      moduleId: currentModule,

      xSpacing:
        x_dir_spacing_list.map((item) => ({
          id: item.id,
          value: item.value,
        })) || [],
    });

    const mergedNodes = [...filtered, ...filteredBracingsNodes];

    const mergedMembers = [...filteredMembers, ...filteredBracingsMembers];

    await axios.post(`${webURL}/api/combinedNodeAndMember`, {
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      moduleId: currentModule,
      memberDict: JSON.stringify(mergedMembers) || "",
      nodeDict: JSON.stringify(mergedNodes) || "",
      // memberDict: JSON.stringify(filteredMembers) || "",
      // nodeDict: JSON.stringify(filtered) || "",
      grids: JSON.stringify(grids) || "",
      origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
      rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
      subPhaseId: 0,
      type: sceneMode,
      mezzanineId: 0,
      subMezzanineId: 0,
    });

    const displayedData = await axios.post(
      `${webURL}/api/displayNodesAndMember/updateIfExists`,
      {
        phaseId: currentPhase,
        userToken: userId,
        moduleName: "XYZ",
        moduleId: currentModule,
        memberDict: JSON.stringify(mergedMembers) || "",
        nodeDict: JSON.stringify(mergedNodes) || "",
        grids: JSON.stringify(grids) || "",
        origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
        rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
        type: sceneMode,
        // subMezzanineId: 0,
      },
    );

    await axios.post(`${webURL}/api/userModules`, {
      userToken: userId,
      moduleName: "XYZ",
      moduleCount: 1,
    });

    const parsedBraceInput = bracedBayUIDict[0].bayNo?.join(" ");

    const filteredBracings = bracedBayUIDict.filter(
      (item) =>
        Array.isArray(item.bayNo) &&
        item.bayNo.length > 0 &&
        (item.sideBay || item.roofBay),
    );

    const backend_bracings_data = await axios.post(
      `${webURL}/api/bracingsUnitDict`,
      {
        phaseId: currentPhase,
        userToken: userId,
        moduleId: currentModule,

        bracingsUnit:
          merged_bracing_unitDict.map((item) => ({
            unitId: item.unitId,
            bayNo: item.bayNo,
            splitCount: item.splitCount,
            sp1: item.sp1,
            ep1: item.ep1,
            sp2: item.sp2,
            ep2: item.ep2,
            locationType: item.locationType,
            structureType: item.structureType,
            frameNo: item.frameNo,
          })) || [],
      },
    );

    const endwall_backend_response = await axios.post(
      `${webURL}/api/endWallColumnInput/saveEndWallColumnsInput`,
      {
        phaseId: currentPhase,
        userToken: userId,
        moduleId: currentModule,

        endWallColumns:
          endWallColumnsUIDict?.[0]?.endWallArrInput?.length > 0
            ? endWallColumnsUIDict.map((item) => ({
                id: item.id,
                endWallArrInput: item.endWallArrInput,
                endWallText: item.endWallText,
                start: item.start,
                end: item.end, // recently added
              }))
            : [],
      },
    );

    console.log("EndWall Backend response----------", endwall_backend_response);

    //#endregion

    //#endregion
  };

  ///----------- function to find selcted bracings points --------
  const isPointOnMember = (point, member) => {
    return (
      (Math.abs(point.x - member.startLocation.x) < 0.001 ||
        Math.abs(point.x - member.endLocation.x) < 0.001) &&
      (Math.abs(point.z - member.startLocation.z) < 0.001 ||
        Math.abs(point.z - member.endLocation.z) < 0.001)
    );
  };
  function getNodeId(point) {
    const key = `${point.x},${point.y},${point.z}`;
    if (!mezzNodeMap.has(key)) {
      mezzNodeMap.set(key, globalNodeId++);
    }

    return mezzNodeMap.get(key);
  }

  return (
    <>
      <motion.div>
        {/* UPDATE MODEL BUTTON */}
        <div className="p-4 border-t border-gray-700">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.9 }}
            className="w-full bg-[#3D3D3D] text-white text-[14px] py-2 rounded-md flex justify-center items-center gap-2 hover:bg-[#4a4a4a] transition"
            onClick={OnRefreshButton}
          >
            <RotateCcw size={14} /> Update Model
          </motion.button>
        </div>
      </motion.div>
    </>
  );
}
