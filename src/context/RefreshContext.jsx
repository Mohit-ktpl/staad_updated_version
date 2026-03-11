import { createContext, useContext, useState } from "react";
import { useProperty } from "./Property";
import {
  CreateNode,
  CreateNodeAndMember,
  CreateMember,
  renumberArray,
} from "../Functions";
import axios from "axios";

const RefreshContext = createContext({});
export const RefreshPropertyProvider = (props) => {
  ////////////////////////////////// grids function ///////

  const { gridXSpacing, setGridXSpacing } = useProperty([]);
  const { gridZSpacing, setGridZSpacing } = useProperty([]);
  const { grids, setGrids } = useProperty([]);

  const { xInput, setXInput } = useProperty("");
  const { zInput, setZInput } = useProperty("");

  ///////////////

  const { columnUiDict, setcolumnUiDict } = useProperty([]);
  const { localRafterUi, setLocalRafterUi } = useProperty([]);
  const { tieMemberUiDict, setTieMemberUiDict } = useProperty([]);
  const { x_dir_spacing_list, setXDirSpacingList } = useProperty([]);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { globalRafterDict, setGlobalRafterDict } = useProperty([]);
  const { independentNodeUiDict, setIndependentNodeUiDict } = useProperty([]);

  const { indepedentMemberUI, setIndependentMemberUI } = useProperty([]);
  const { indepedentMemberDict, setIndependentMemberDict } = useProperty([]);
  const { currentPhase, setCurrentPhase } = useProperty();

  const { clearColumns } = useProperty([]);
  const { clearNodes } = useProperty([]);
  const nodeDict = [];
  const inodeDict = [];
  const memberDict = [];

  let globalNodeId = 1;
  let globalMemberId = 1;
  let z_value = 0;
  let nodeCreationFlag = true;
  let nodeId = 1;

  ///////////// Grids Generation ////////////

  const GridsGeneration = (gridXSpacing, gridZSpacing) => {
    let gridExtensionX = 1;
    let gridExtensionZ = 1;
    let gridExtension = 1;
    let gridLength = 0;
    let gridWidth = 0;

    let gridXSpaceSum = parseFloat(gridXSpacing);
    let gridZSpaceSum = parseFloat(gridZSpacing);

    for (let thisZval of gridZSpacing) {
      gridLength += thisZval;
    }

    for (let thisZval of gridXSpacing) {
      gridWidth += thisZval;
    }

    const lines = [];

    for (let i = 0; i < gridXSpacing.length; i++) {
      gridXSpaceSum += gridXSpacing[i];

      lines.push({
        startPoint: [gridXSpaceSum, 0, -1 * gridExtensionX],

        endPoint: [gridXSpaceSum, 0, gridExtension + gridLength],

        color: "#949494",
      });
    }

    for (let i = 0; i < gridZSpacing.length; i++) {
      gridZSpaceSum += gridZSpacing[i];

      lines.push({
        startPoint: [-1 * gridExtensionZ, 0, gridZSpaceSum],
        endPoint: [gridExtension + gridWidth, 0, gridZSpaceSum],
        color: "#949494",
      });
    }

    return lines;
  };

  const OnPlaceGridsClicked = () => {
    const xValues = xInput.trim().split(/\s+/).map(Number);
    const zValues = zInput.trim().split(/\s+/).map(Number);

    setGridXSpacing(xValues);
    setGridZSpacing(zValues);

    const lines = GridsGeneration(xValues, zValues);

    setGrids(lines);
    // console.log("X Values", xValues);
    // console.log("Z Values", zValues);}
  };

  ////////////// Refresh button //////

  const OnRefreshButton = async () => {
    clearColumns();
    clearNodes();

    /// Col UI Map //////
    const colUiById = new Map((columnUiDict ?? []).map((c) => [c.id, c]));
    const nodeUIById = new Map(
      (independentNodeUiDict ?? []).map((c) => [c.id, c])
    );

    ///////////////////////
    // const keyFor = (p) => `${p.x}|${p.y}|${p.z}`;
    const ROUND = (v, p = 1e-6) => Math.round((Number(v) || 0) / p) * p;
    const keyFor = (p) => `${ROUND(p.x)}|${ROUND(p.y)}|${ROUND(p.z)}`;

    // Build a map of existing nodes so we can dedupe
    const nodeIdByKey = new Map();
    let maxNodeId = 0;
    for (const n of nodeDict ?? []) {
      if (typeof n?.id === "number") {
        maxNodeId = Math.max(maxNodeId, n.id);
        nodeIdByKey.set(
          keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
          n.id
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

    //#region  Z - Spacing Iteration ////
    let currZ = 0;
    // let independentNodeId = globalNodeDict.length + 1;

    //////////////////////////

    // console.log("X Spacing List", x_dir_spacing_list);

    for (let i = 0; i < gridZSpacing.length; i++) {
      z_value += gridZSpacing[i];
      let complete_x_val = 0;

      for (const col of columnUiDict) {
        const x_spacing = Number(
          x_dir_spacing_list.find((x) => x.id === col.id)?.value ?? 0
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
            type
          );
          //   CreateMember(globalMemberId++ , globalNodeId++ ,startNode ,endNode , nodeDict ,memberDict)
          //   CreateNode(globalNodeId++ ,end_point, nodeDict)
          //   CreateNode(globalNodeId++ ,endNode, nodeDict)
        } else {
          /////////////// Ridge/Eave Logic here....../////////
          CreateNode(globalNodeId++, end_point, nodeDict);
        }
      }

      //#region  rafter cases ////
      const rafterMap = new Map((localRafterUi ?? []).map((r) => [r.id, r]));
      //   console.log("rfater MAp" ,rafterMap)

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
                    n.id
                  );
                }
              }
              const startNodeId = ensureNodeFor(startLocation);
              const endNodeId = ensureNodeFor(endLocation);
              // const startNodeId = nodeDict.find((n) => n.id === startNodeFromUI)

              // console.log("Star Node Id" , startNodeId)
              // console.log("End Node Id" , endNodeId)

              CreateMember(
                globalMemberId++,
                startNodeId,
                endNodeId,
                startLocation,
                endLocation,
                memberDict,
                type
              );
              prev_rafter_x_val = endLocation.x;

              // console.log("Prev from Case I", prev_rafter_x_val);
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
          //// Fin Noe Id By Location ///////

          for (const n of nodeDict ?? []) {
            if (typeof n?.id === "number") {
              maxNodeId = Math.max(maxNodeId, n.id);
              nodeIdByKey.set(
                keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                n.id
              );
            }
          }
          const startNodeId = ensureNodeFor(startLocation);

          ///////// Add EndNode to Dict
          const endNodeId = CreateNode(globalNodeId++, endLocation, nodeDict);

          ////////// store Prev Rafter X Value /////
          // prev_rafter_x_val = startNode_x_value
          prev_rafter_x_val = endLocation.x;
          // console.log("Prev from Case II", prev_rafter_x_val);

          let type = "RAFTER";

          CreateMember(
            globalMemberId++,
            startNodeId,
            endNodeId,
            startLocation,
            endLocation,
            memberDict,
            type
          );
        }

        //#endregion

        //#region  Rafter Case III
        if (ui.startIsHeight && !ui.endIsHeight) {
          const endNode = nodeDict.find((node) => node.id === ui.endNode);
          // console.log("End Node" , endNode)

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
          // console.log("Prev from Case III", prev_rafter_x_val);

          //////// Find ednNode Id By location /////

          for (const n of nodeDict ?? []) {
            if (typeof n?.id === "number") {
              maxNodeId = Math.max(maxNodeId, n.id);
              nodeIdByKey.set(
                keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                n.id
              );
            }
          }
          const endNodeId = ensureNodeFor(endLocation);
          const startNodeId = CreateNode(
            globalNodeId++,
            startLocation,
            nodeDict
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
            type
          );
        }

        //#endregion

        //#region  Rafter Case IV

        if (ui.startIsHeight && ui.endIsHeight) {
          let startNode_x_value = prev_rafter_x_val;

          // console.log(prev_rafter_x_val);

          ///////// get next spacing x value if prev rafter xval === 0 ///////////
          if (prev_rafter_x_val === 0) {
            prev_rafter_x_val += x_dir_spacing_list[0].value;
            startNode_x_value = prev_rafter_x_val;
          }

          // console.log("Prev rafter X Value ", prev_rafter_x_val);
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
                n.id
              );
            }
          }
          sid = ensureNodeFor(startLocation);

          if (sid === -1) {
            sid = CreateNode(globalNodeId++, startLocation, nodeDict);
            // console.log(sid);
          }
          let eid;
          for (const n of nodeDict ?? []) {
            if (typeof n?.id === "number") {
              maxNodeId = Math.max(maxNodeId, n.id);
              nodeIdByKey.set(
                keyFor({ x: n.x ?? 0, y: n.y ?? 0, z: n.z ?? 0 }),
                n.id
              );
            }
          }
          eid = ensureNodeFor(endLocation);
          if (eid === -1) {
            eid = CreateNode(globalNodeId++, endLocation, nodeDict);
          }
          //   console.log(sid, eid);
          //   console.log(sid, eid);
          let type = "RAFTER";
          CreateMember(
            globalMemberId++,
            sid,
            eid,
            startLocation,
            endLocation,
            memberDict,
            type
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
            n.id
          );
        }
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
            //   console.log(newMembers.length);
            const nodeId = Number(tie.nodeNo); //
            // console.log(tie);

            /////////// First Frame Id ....////////
            if (isNaN(nodeId)) {
              console.warn("Invalid node ID:", tie);
              return;
            }
            const node = nodeMap.get(nodeId);

            /////////////
            // const index = `${endLocation.x},${endLocation.y},${endLocation.z}`;
            // const replicatedNode = replicatedNodeMap.get()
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
                    n.id
                  );
                }
              }

              const startNodeId = ensureNodeFor(startPoint);

              // console.log(
              //   locationToIdDict[
              //     `${startPoint.x},${startPoint.y},${startPoint.z}`
              //   ]
              // );
              const endPoint = {
                x: node?.x ?? null,
                y: node?.y ?? null,
                z: currZ + nextZ ?? 0,
              };

              // console.log(
              //   locationToIdDict[`${endPoint.x},${endPoint.y},${endPoint.z}`]
              // );
              // console.log(keyFor(endPoint));
              const endNodeId = ensureNodeFor(endPoint);
              // console.log(startPoint, endPoint);
              let type = "TIE";
              CreateMember(
                globalMemberId++,
                startNodeId,
                endNodeId,
                startPoint,
                endPoint,
                memberDict,
                type
              );
            }

            // console.log("Tie Members :", newMembers);

            // }
          }
        }
      }
    }

    //////////////// Independent node Creation ///////////

    for (const inode of independentNodeUiDict) {
      const startpoint = { x: inode.x, y: inode.y, z: inode.z };
      if (ensureNodeFor(startpoint) < 0) {
        console.log(CreateNode(globalNodeId++, startpoint, inodeDict));
      }
    }
    const lengthofNodeDict = nodeDict.length;
    let y = renumberArray(inodeDict, lengthofNodeDict + 1);
    let z = [...nodeDict, ...y];

    //#region Indendent member Creation

    const memberMap = new Map((indepedentMemberUI ?? []).map((m) => [m.id, m]));
    const memberCreationFlag = true;

    if (memberCreationFlag) {
      for (const member of indepedentMemberUI) {
        const memberUi = memberMap.get(member.id);
        console.log("Member Ui", memberUi);

        const startNode_m = nodeDict.find((n) => n.id === memberUi.startNode);
        const endNode_m = nodeDict.find((n) => n.id === memberUi.endNode);

        console.log("Start Node of Member", startNode_m);
        console.log("End Node of Member", endNode_m);
        let type = "IndependentMember";

        const startNodeId = startNode_m.id;
        const endNodeId = endNode_m.id;

        console.log("Start Node Id ", startNodeId);
        console.log("End Node Id ", endNodeId);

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
          type
        );
      }
    }

    //#endregion

    setGlobalNodeDict(z);

    const str = JSON.stringify(memberDict);
    // console.log("Str", str);

    setGlobalColumnDict(memberDict);

    //#region   React Request To Backend ....
    //////////// React sends request to backend through Axios /////

    await axios.post("http://localhost:5000/api/xInput", {
      phaseId: currentPhase,
      xInput: xInput || [],
    });
    await axios.post("http://localhost:5000/api/zInput", {
      phaseId: currentPhase,
      zInput: zInput || [],
    });

    await axios.post("http://localhost:5000/api/nodes", {
      phaseId: currentPhase,
      nodes: independentNodeUiDict || [],
    });

    await axios.post("http://localhost:5000/api/columns", {
      phaseId: currentPhase,
      columns: columnUiDict || [],
    });

    await axios.post("http://localhost:5000/api/rafters", {
      // phaseId: currentPhase,
      phaseId: currentPhase,
      rafters:
        localRafterUi.map((item) => ({
          id: item.id,
          startNode: item.startNode,
          startIsHeight: item.startIsHeight,
          endNode: item.endNode,
          endIsHeight: item.endIsHeight,
        })) || [],
    });

    await axios.post("http://localhost:5000/api/tieMembers", {
      // phaseId: currentPhase,
      phaseId: currentPhase,
      tieMembers: tieMemberUiDict || [],
    });

    await axios.post("http://localhost:5000/api/gridX", {
      phaseId: currentPhase,
      gridX: gridXSpacing || [],
    });
    await axios.post("http://localhost:5000/api/gridZ", {
      phaseId: currentPhase,
      gridZ: gridZSpacing || [],
    });
    await axios.post("http://localhost:5000/api/xSpacing", {
      phaseId: currentPhase,
      xSpacing:
        x_dir_spacing_list.map((item) => ({
          id: item.id,
          value: item.value,
        })) || [],
    });

    await axios.post("http://localhost:5000/api/combinedNodeAndMember", {
      phaseId: currentPhase,
      memberDict: JSON.stringify(memberDict) || "",
      nodeDict: JSON.stringify(z) || "",
      grids: JSON.stringify(grids) || "",
      origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
      rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
      subPhaseId: 0,
    });
    await axios.post(
      "http://localhost:5000/api/displayNodesAndMember/updateIfExists",
      {
        phaseId: currentPhase,
        memberDict: JSON.stringify(memberDict) || "",
        nodeDict: JSON.stringify(z) || "",
        grids: JSON.stringify(grids) || "",
        origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
        rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
      }
    );

    //#endregion

    ///// set dict to global dict..
    // setGlobalNodeDict((prev) => [nodeDict])
    // setGlobalColumnDict((prev) => [memberDict])

    //#endregion
  };

  return (
    <RefreshContext.Provider value={{ OnPlaceGridsClicked, OnRefreshButton }}>
      {props.children}
    </RefreshContext.Provider>
  );
};

export const useRefreshAndGrids = () => {
  const context = useContext(RefreshContext);
  return context;
};
