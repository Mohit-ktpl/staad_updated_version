import React from "react";
import * as THREE from "three";
// import { time } from "three/src/nodes/TSL.js";

export function renumberArray(array, startValue) {
  return array.map((node, index) => ({
    ...node,
    id: index + startValue,
  }));
}
/////////////////////////////////////////
export function addNewNode(localArray) {
  const id = nextIdFrom(localArray);
  // console.log(id);
  const newNode = { id, x: 0, y: 0, z: 0 };

  // const updatedNodes = [...localArray, id,];
  // return renumberArray(updatedNodes);
  return [...localArray, newNode];
}
/////////////////////////////////////////
export function addNewRafterUI(localArray) {
  const id = nextIdFrom(localArray);
  console.log(id);
  const newNode = {
    id,
    startIsHeight: false,
    startNode: 0,
    endIsHeight: false,
    endNode: 0,
  };

  // const updatedNodes = [...localArray, id,];
  // return renumberArray(updatedNodes);
  return [...localArray, newNode];
}
/////////////////////////////////////////

export function deleteNode(localArray, nodeId) {
  const updatedNodes = localArray.filter((node) => node.id !== nodeId);
  // const renumberedNodes = updatedNodes.map((node, index) => ({
  //   ...node,
  //   id: index + 1,
  // }));
  // return renumberArray(renumberedNodes);
  return updatedNodes;
}
/////////////////////////////////////////

export function deleteNodeFromViewPort(localArray, nodeId) {
  const updatedNodes = localArray.filter((node) => node.id !== nodeId);

  return renumberArray(updatedNodes);
}
/////////////////////////////////////////

export function handleInputChangeForNodes(array, nodeId, field, value) {
  const updatedNodes = array.map((node) =>
    node.id == nodeId ? { ...node, [field]: value } : { node },
  );

  return updatedNodes;
}
/////////////////////////////////////////
// export function handleInputChangeForColumnForX(
//   array,
//   setLocalcolumnDict,

//   colId,
//   startX,
//   endX,
//   value
// ) {
//   const updatedNodes = array.map((col) =>
//     col.id == colId ? { ...col, [startX]: value, [endX]: value } : { col }
//   );
// setLocalcolumnDict(updatedNodes);
//   // return updatedNodes;
// }
/////////////////////////////////////////

export function addNewColumn(
  localColArray,
  localColNodeDict,
  setLocalColNodeDict,
) {
  let startId, endId;

  const baseId = nextIdFrom(localColNodeDict);
  startId = baseId;
  endId = baseId + 1;
  // const startNode = { id: startId, x: 0, y: 0, z: 0 };
  // console.log(startNode);
  // const endNode = { id: endId, x: 0, y: 0, z: 0 };
  // console.log(endNode);
  const endLocation = { x: 0, y: 0, z: 0 }; //---changed to ""--earlier ..it was..0
  const startLocation = { x: 0, y: 0, z: 0 };

  const newColId =
    localColArray.length === 0
      ? 1
      : Math.max(...localColArray.map((c) => c.id ?? 0)) + 1;

  const newColumn = {
    id: newColId,
    type: "COLUMN",
    // optional column-local fields (e.g., a displayed x/y for the column itself)
    x: "",
    y: "",
    startLocation: startLocation,
    endLocation: endLocation,

    // Most important: references to global nodes
    startNodeId: startId,
    endNodeId: endId,
  };
  // console.log(newColumn.startLocation.x)
  // setLocalColNodeDict((prev) => [
  //   ...prev,
  //   { id: startId, x: 0, y: 0, z: 0 },
  //   { id: endId, x: 0, y: 0, z: 0 },
  // ]);
  return [...localColArray, newColumn];
}

////////////// Independent Member Add Function /////////
export function addNewMember(localMemberArray) {
  // const newMemberId =
  //   localMemberArray.length === 0
  //     ? 1
  //     : Math.max(...localMemberArray.map((m) => m.id ?? 0)) + 1;

  // const startLocation = { x: 0, y: 0, z: 0 };
  // const endLocation = { x: 0, y: 0, z: 0 };

  // const newMember = {
  //   id: newMemberId,
  //   startNode: 0,
  //   endNode: 0,
  //   startLocation: startLocation,
  //   endLocation: endLocation,
  //   startNodeId: 0,
  //   endNodeId: 0,
  // };

  const id = nextIdFrom(localMemberArray);
  const newMember = {
    id,
    startNode: "",
    endNode: "",
  };

  return [...localMemberArray, newMember];
}
////////////////

//////////////Add Tie Member Function //////////////////
export function addNewTieMember(localTieArray) {
  const id = nextIdFrom(localTieArray);
  // console.log(id);
  const newNode = {
    id,
    nodeNo: "",
  };
  return [...localTieArray, newNode];
}
export function addNewBreastBay(localBayArray) {
  const id = nextIdFrom(localBayArray);
  // console.log(id);
  const newBayNumber = {
    id,
    bayNo: "",
    bayType: "",
  };
  return [...localBayArray, newBayNumber];
}
///////////////////////
function countTheObjects(arr) {
  return arr.filter(
    (item) => item && typeof item === "object" && !Array.isArray(item),
  ).length;
}
export function nextIdFrom(nodes) {
  if (!Array.isArray(nodes) || nodes.length === 0) return 1;
  // If you ever removed nodes, this still returns max+1 (no re-use)
  const max = nodes.reduce(
    (m, n) => (n && typeof n.id === "number" && n.id > m ? n.id : m),
    0,
  );
  return max + 1;
}

// const StartLocation = new THREE.Vector3(0, 0, 0);
// const updatedNodes1 = [...nodeDict, StartLocation];
// console.log(updatedNodes1);
// setNodeDict((prev) => renumberArray([...prev, StartLocation]));

// const EndLocation = new THREE.Vector3(0, 0, 0);
// const updatedNodes2 = [...nodeDict, EndLocation];

// setNodeDict((prev) => renumberArray([...prev, EndLocation]));

// const endlocationid = localColArray.length + 1;
// const startlocationid = localColArray.length + 2;
// const nodeLocations = {
//   sl: StartLocation,
//   el: EndLocation,
//   sid: startlocationid,
//   eid: endlocationid,
// };

// const updatedcolumn = [...localColArray, nodeLocations];
// // console.log(nodeDict.length);
// return renumberArray(updatedcolumn);
// return renumberArray(updatedcolumn);

/////////////////////////////////////////
export function addNewRafter(localArray) {
  const id = nextIdFrom(localArray);
  const newNode = {
    id,
    type: "RAFTER",
    startNode: 0,
    endNode: 0,
    startLocation: { x: 0, y: 0, z: 0 },
    endLocation: { x: 0, y: 0, z: 0 },
    // id,
    // type: "RAFTER",
    // startNode: uiValues.startNode ?? 0,
    // endNode: uiValues.endNode ?? 0,
    // startLocation: uiValues.startLocation ?? { x: 0, y: 0, z: 0 },
    // endLocation: uiValues.endLocation ?? { x: 0, y: 0, z: 0 },
    // startIsHeight: uiValues.startIsHeight ?? false,
    // endIsHeight: uiValues.endIsHeight ?? false,
  };

  // const updatedNodes = [...localArray, id,];
  // return renumberArray(updatedNodes);
  return [...localArray, newNode];
}
////////////////////// Call this when you click "Refresh Rafters " or when UI changes ///////////////////////
export function refreshRaftersFromUI({
  localRafterUi, // [{id, startIsHeight, startNode, endIsHeight, endNode}, ...]
  globalNodeDict,
  setGlobalRafterDict, // state setter for rafter dict
  x_dir_spacing_list,
  globalRafterDict,
  nodeDictReplicated,
  rafterNodeDict,
  replicatedrafterNodeDict,
}) {
  // Build fast lookups so we don’t .find() over and over
  const colByStartNode = new Map();
  const colByEndNode = new Map();

  // Build a quick lookup for UI rows by rafter id
  const uiById = new Map((localRafterUi ?? []).map((u) => [u.id, u])); ///creates new map..with key --> rafterId ..value: rafter Object
  const RafterHashMap = new Map((globalRafterDict ?? []).map((r) => [r.id, r]));

  // Now update rafter dict in one immutable pass
  let prevXVal = null;
  let prev_rafter_x_val = 0;
  let rafterNodeId = globalNodeDict.length + 1;
  let replicatedRafterId = rafterNodeDict.length + 1;

  setGlobalRafterDict((prev) =>
    (prev ?? []).map((rafter) => {
      const ui = uiById.get(rafter.id);

      if (!ui) return rafter;

      ///////////////////// Rafter Case I : ///////////

      if (!ui.startIsHeight && !ui.endIsHeight) {
        //node ids
        const startNodeFromUI = ui.startNode;
        const endNodeFromUI = ui.endNode;

        const startNode = globalNodeDict.find(
          (node) => node.id === startNodeFromUI,
        );
        const endNode = globalNodeDict.find(
          (node) => node.id === endNodeFromUI,
        );

        // const startNode = colByStartNode.get(startNodeFromUI)
        // const endNode = colByEndNode.get(endNodeFromUI)

        if (startNode && endNode) {
          if (startNode.z - endNode.z < 2) {
            const startLocation = {
              x: startNode.x,
              y: startNode.y,
              z: startNode.z,
            };
            const endLocation = { x: endNode.x, y: endNode.y, z: endNode.z };
            ////////// store Prev Rafter X Value /////
            prev_rafter_x_val = endLocation.x;

            return {
              ...rafter,
              startNodeId: startNode.id ?? rafter.startNodeId,
              endNodeId: endNode.id ?? rafter.endNodeId,
              startLocation: startLocation,
              endLocation: endLocation,
            };
          }
        }

        return rafter;
      }

      /////////////////// Rafter Case II ///////////////
      let x_value_comparer = 0;
      let startNodeId = 0;
      let endNodeId = 0;
      let startNode = 0;
      let endNode = 0;

      if (!ui.startIsHeight && ui.endIsHeight) {
        const startNode = globalNodeDict.find(
          (node) => node.id === ui.startNode,
        );
        const startLocation = startNode
          ? { x: startNode.x, y: startNode.y, z: startNode.z }
          : rafter.startLocation;

        let startNode_x_value = startNode.x || 0;
        // let x_value_end = startNode.x || 0

        /////////////.......................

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
          z: startNode.z,
        };

        ////////// creating map of RafterNodeDict ///////////
        const rafterMap = new Map(rafterNodeDict.map((r) => [r.id, r]));

        // const endNode = Array.from(rafterMap.values()).find(
        //   (rafter) =>
        //     rafter.endLocation.x === endLocation.x &&
        //     rafter.endLocation.y === endLocation.y &&
        //     rafter.endLocation.z === endLocation.z
        // );

        if (rafterNodeDict.includes(endLocation)) {
          endNodeId = endLocation.id;
          console.log("EndNode id from if condition :", endNodeId);
        } else {
          if (!rafterNodeDict.includes(endLocation)) {
            endNodeId = endLocation.id;
            endNode = { x: endLocation.x, y: endLocation.y, z: endLocation.z };
            console.log("End Node from Else part :", endNode);
            console.log("End Node id from Else part :", endNodeId);
            rafterNodeDict.push({ id: rafterNodeId++, endNode });
          }
        }
        console.log("Rafter Node Dict :", rafterNodeDict);
        console.log("Endnode :", endLocation);
        console.log("Endnode Id :", endNodeId);

        /////////// for Replicated rafters ////////
        // if (!replicatedrafterNodeDict.includes(endLocation))
        // {
        //   startNodeId = globalNodeDict.find((n) => n.id === )
        //   endNodeId = endLocation.id
        // }
        // else{

        // }

        ////////// store Prev Rafter X Value /////
        // prev_rafter_x_val = startNode_x_value
        prev_rafter_x_val = endLocation.x;

        return {
          ...rafter,
          startNodeId: startNode?.id ?? rafter.startNodeId,
          endNodeId: endNodeId,
          startLocation: startLocation,
          endLocation: endLocation,
        };
      }

      /////////////////////// Rafter Case III : ///////////

      if (ui.startIsHeight && !ui.endIsHeight) {
        const endNode = globalNodeDict.find((node) => node.id === ui.endNode);
        const endLocation = endNode
          ? { x: endNode.x, y: endNode.y, z: endNode.z }
          : rafter.endLocation;

        let endNode_x_value = endNode.x || 0;

        for (const spacing of x_dir_spacing_list) {
          x_value_comparer += spacing.value;

          if (Math.abs(endNode_x_value - x_value_comparer) < 0.02) {
            endNode_x_value = x_value_comparer - spacing.value;
          }
        }
        const startLocation = {
          x: endNode_x_value,
          y: Number(ui.startNode) || 0,
          z: endNode.z,
        };

        /////// store Prev Rafter X Value /////
        prev_rafter_x_val = endLocation.x;

        return {
          ...rafter,
          startNodeId: null,
          endNodeId: endNode?.id ?? rafter.endNodeId,
          startLocation: startLocation,
          endLocation: endLocation,
        };
      }

      ////////////////////////Rafter Case IV : ///////////////

      if (ui.startIsHeight && ui.endIsHeight) {
        let startNode_x_value = prev_rafter_x_val;
        ///////// get next spacing x value if prev rafter xval === 0 ///////////
        if (prev_rafter_x_val === 0) {
          prev_rafter_x_val += x_dir_spacing_list[0].value;
          startNode_x_value = prev_rafter_x_val;
        }

        // console.log("Prev rafter X Value ", prev_rafter_x_val);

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
          z: 0,
        };
        const endLocation = {
          x: startNode_x_value,
          y: Number(ui.endNode) || 0,
          z: 0,
        };
        prev_rafter_x_val = endLocation.x;

        return {
          ...rafter,
          startNodeId: null,
          endNodeId: null,
          startLocation: startLocation,
          endLocation: endLocation,
        };
      }

      return rafter;
    }),
  );
}

////////////////////Refresh Rafter Function //////////////////
function findNodeIdByPosition(localNodeArray, x, y, z) {
  // const endNodeId = localNodeArray.find((node) => node.x !== undefined  && node.y !== undefined && node.z !== undefined)

  const node = localNodeArray.find(
    (node) => node.x === x && node.y === y && node.z === z,
  );

  return node.id;
}

/////////////////////////////////////////////////////////
function findColumnByNode(localMemberDict, nodeId) {
  if (nodeId == null) return { col: null, side: null };

  for (const c of localMemberDict ?? []) {
    if (c.startNodeId === nodeId) return { col: c, side: "start" };
    if (c.endNodeId === nodeId) return { col: c, side: "end" };
  }
  return { col: null, side: null };
}
/////////////////////////////////////////////////////////
////////////////////Copy Frames per Z Spacing Function //////////////////
export function copyFramesPerZSpacing({
  localMemberDict,
  globalColumnDict,
  setGlobalColumnDict,
  globalNodeDict,
  setGlobalNodeDict,
  gridZSpacing,
}) {
  console.log("Entered in Copy Frames Function ...");
  console.log("Z Spacing ..", gridZSpacing);

  /////////// create temp arrays from dicts /////
  const localTempNodeArray = [...globalNodeDict];
  const localTempMemberArray = [...localMemberDict];

  console.log(localTempMemberArray);
  // console.log("Local member Dict before Z Spacing.....", localMemberDict);

  let CurrzValue = 0;

  ////////craete new temp arrays ////////
  const newLocalTempMembers = [];
  const newLocalTempNodes = [];

  /////////// Hash Maps /////////////
  const localMemberHashMap = new Map(
    (localTempMemberArray ?? []).map((m) => [m.id, m]),
  );

  const localNodeHashMap = new Map(
    (localTempNodeArray ?? []).map((n) => [n.id, n]),
  );
  ///////////////// Accessing Ids /////////////
  let currColumnId = Math.max(0, ...localTempMemberArray.map((c) => c.id ?? 0));
  // currColumnId += 1;

  let currNodeId = Math.max(0, ...localTempNodeArray.map((n) => n.id ?? 0));
  // currNodeId += 1;

  ///////////////For loop through Z - Spcaing //////////////

  for (let i = 0; i < gridZSpacing.length; i++) {
    CurrzValue += gridZSpacing[i];
    const nextZValue = gridZSpacing[i + 1];

    let currentNodes = [];
    for (const [id, col] of localMemberHashMap) {
      if (col?.type.trim() === "COLUMN") {
        // const startNode = ++currNodeId;
        // const endNode = startNode + 1;

        const startNode = ++currNodeId;
        const endNode = ++currNodeId;

        const startLocation = {
          x: col.startLocation.x,
          y: col.startLocation.y,
          z: CurrzValue,
        };
        const endLocation = {
          x: col.endLocation.x,
          y: col.endLocation.y,
          z: CurrzValue,
        };

        newLocalTempMembers.push({
          // id: currColumnId + 1,
          id: ++currColumnId,
          type: "COLUMN",
          startLocation: startLocation,
          endLocation: endLocation,
          // startNodeId: ++currNodeId,
          // endNodeId: currNodeId + 1,
          startNodeId: startNode,
          endNodeId: endNode,
        });

        newLocalTempNodes.push({
          // id: currNodeId + 1,
          id: startNode,
          x: col.startLocation.x,
          y: col.startLocation.y,
          z: CurrzValue,
        });
        newLocalTempNodes.push({
          // id: currNodeId + 1,
          id: endNode,
          x: col.endLocation.x,
          y: col.endLocation.y,
          z: CurrzValue,
        });
        // currColumnId += 1;
      }
    }
    ////////////// Ridge/Eave Logic here....////////////

    for (const [id, node] of localNodeHashMap) {
      newLocalTempNodes.push({
        // id: currNodeId,
        id: ++currNodeId,
        x: node.x,
        y: node.y,
        z: CurrzValue,
      });
    }
  }

  console.log(newLocalTempNodes);
  return { newLocalTempNodes, newLocalTempMembers };
  //////////////////// Create new reference of dict ..to trigger re-render........ ///////////////////

  // setNodeDict([...nodeDict]);
  // setMemberDict([...memberDict]);
  // const updatedNodes = [...newLocalTempNodes];
  // const updatedMembers = [...newLocalTempMembers];

  // setNodeDict();
  // setMemberDict();
}

/////////////////Refresh tie member Function //////////////////

export function refreshTieMembersFromUI({
  tieMemberUiDict,
  globalNodeDict,
  nodeDictReplicated,
  gridZSpacing,
  setTieMembers,
}) {
  // console.log("Creating tie members per Z spacing...");

  const newMembers = [];
  let tieMemberId = 1;
  /////////////////////////////Node HAsh /////////////
  const nodeMap = new Map(globalNodeDict.map((n) => [n.id, n]));
  const replicatedNodeMap = new Map(nodeDictReplicated.map((n) => [n.id, n]));

  // console.log("Node HashMAp :", nodeMap);

  let currZ = 0;
  ////////////// Loop through spacing ///////////////////
  let tieId = 1;

  for (let k = 0; k < gridZSpacing.length; k++) {
    console.log("Tie Length", newMembers.length);

    currZ += gridZSpacing[k];
    const currZVal = currZ;
    const nextZ = gridZSpacing[k + 1];
    const endZ = currZ + nextZ;

    let endNodeId = null;
    let startNodeId = null;
    let endNode = null;
    let currNode = null;
    let startNode = null;

    if (k + 1 < gridZSpacing.length) {
      tieMemberUiDict.forEach((tie, i) => {
        console.log(newMembers.length);
        const nodeId = Number(tie.nodeNo); //
        console.log(tie);

        /////////// First Frame Id ....////////
        if (isNaN(nodeId)) {
          console.warn("Invalid node ID:", tie);
          return;
        }
        const node = nodeMap.get(nodeId);

        /////////////
        // const index = `${endLocation.x},${endLocation.y},${endLocation.z}`;
        // const replicatedNode = replicatedNodeMap.get()

        const startPoint = { x: node.x, y: node.y, z: currZVal };
        const endPoint = { x: node.x, y: node.y, z: currZVal + nextZ };

        if (k === 0) {
          startNodeId = node.id;
          // currNode = endNodeId;
          // startNodeId = currNode;
          endNode = Array.from(replicatedNodeMap.values()).find(
            (n) =>
              n.x === endPoint.x && n.y === endPoint.y && n.z === endPoint.z,
          );
          endNodeId = endNode.id;
          currNode = endNodeId;

          // console.log("StartNode from 1st Frame", startNodeId);
          // console.log("EndNode from 1st Frame", endNodeId);
        } else {
          // startNodeId = currNode;
          // console.log("Start Node from Else Part", startNodeId);
          startNode = Array.from(replicatedNodeMap.values()).find(
            (n) =>
              n.x === startPoint.x &&
              n.y === startPoint.y &&
              n.z === startPoint.z,
          );
          endNode = Array.from(replicatedNodeMap.values()).find(
            (n) =>
              n.x === endPoint.x && n.y === endPoint.y && n.z === endPoint.z,
          );

          endNodeId = endNode.id;
          startNodeId = startNode.id;
          // currNode = endNodeId;
          // startNodeId = currNode;
          // startNodeId = gridZSpacing[k + 1].currNodeId;

          // console.log("EndNode id from Tie Member", endNodeId);
        }

        // if (node) {

        // const s_point = { x: node.x, y: node.y, z: currZVal };
        const s_point = startPoint;
        // const e_point = { x: node.x, y: node.y, z: currZVal + nextZ };
        const e_point = endPoint;
        const newTIEMember = {
          // id: tieId++,
          id: newMembers.length + 1,
          type: "TIE",
          startLocation: s_point,
          endLocation: e_point,
          // startNodeId: nodeId,
          startNodeId: startNodeId,
          endNodeId: endNodeId,
        };

        newMembers.push(newTIEMember);
        // console.log("Tie Members :", newMembers);

        // }
      });
    }

    // currZ += gridZSpacing[k];
  }
  // setGlobalColumnDict((prev) => [...prev, ...newMembers]);

  setTieMembers((prev) => [...prev, ...newMembers]);

  // for (const [id, node] of nodeMap) {
  //   if (typeof id === "number") {
  //     const s_point = {
  //       x: node.x,
  //       y: node.y,
  //       z: currZ,
  //     };
  //     const e_point = {
  //       x: node.x,
  //       y: node.y,
  //       z: currZ + nextZ,
  //     };

  //     const newTIEMember = {
  //       id: nextIdFrom(globalNodeDict),
  //       type: "TIE",
  //       startLocation: s_point,
  //       endLocation: e_point,
  //       startNodeId: id,
  //       endNodeId: null,
  //     };

  //     newMembers.push(newTIEMember);
  //   }
  // }
}
/////////////////////////////////////////////////////////
///////////// Add Independent Member Function ///////
export function addIndependentMember() {}

function getNextColumnX(localMemberDict, currentCol) {
  if (!Array.isArray(localMemberDict) || !currentCol) return 0;

  const idx = localMemberDict.findIndex((c) => c.id === currentCol.id);
  // const next = idx >= 0 ? localMemberDict[idx + 1] : null;  ///// earlier ..used to find next column..

  if (idx < 0) return 0;

  for (let i = idx + 1; i < localMemberDict.length; i++) {
    const col = localMemberDict[i];
    ///////////////// can also compare by start Location.....compare nextX === currX  //////
    // const nextX = col.startLocation?.x ?? 0
    const isRidgeEaveSpacing =
      currentCol.startLocation?.x - col.startLocation?.x === 0;

    if (isRidgeEaveSpacing) {
      continue;
    }

    return (
      col.startLocation?.x ??
      col.endLocation?.x ??
      currentCol.startLocation?.x ??
      currentCol.endLocation?.x ??
      0
    );
  }

  console.log("Index of Current Col :", idx);

  return (
    // next?.startLocation?.x ??    /// earlier...used to find locations of next colms..
    // next?.endLocation?.x ??
    currentCol?.endLocation?.x ?? currentCol?.startLocation?.x ?? 0
  );
}
/////////////////////////////////////////////////////////

function getPointFromColumns(nodeId, localMemberDict) {
  const { col, side } = findColumnByNode(localMemberDict, nodeId);
  if (!col) return { nodeId: null, location: null };

  if (side === "start") {
    return { nodeId: col.startNodeId, location: col.startLocation };
  } else if (side === "end") {
    return { nodeId: col.endNodeId, location: col.endLocation };
  }
  return { nodeId: null, location: null };
}

/////////////////// X Co-oord from Prev Column..... ////////////

function getPrevColumnX(localMemberDict, currentCol) {
  if (!Array.isArray(localMemberDict) || !currentCol) return 0;

  const index = localMemberDict.findIndex((c) => c.id === currentCol.id);

  // const prev = index >= 0 ? localMemberDict[index - 1] : null

  ////////////// Updated logic for skipping prev column if its Ridge/Eave  ////////////

  for (let i = index - 1; i < localMemberDict.length; i++) {
    const col = localMemberDict[i];

    const isRidgeEaveSpacing =
      currentCol.startLocation.x - col.startLocation.x === 0;

    if (isRidgeEaveSpacing) {
      continue;
    }

    return (
      col.startLocation?.x ??
      col.endLocation?.x ??
      currentCol.startLocation?.x ??
      currentCol.endLocation?.x ??
      0
    );
  }

  return (
    // prev?.startLocation?.x ??  ////// earlier used to find prev colm only..
    // prev?.endLocation?.x ??
    currentCol?.endLocation?.x ?? currentCol?.startLocation?.x ?? 0
  );
}

////////////// Node By Column Id ///

function getNodeByColumnId(columnUiDict, rafterId) {
  //  for(const col of localcolumnDict ?? [])
  //  {
  //     if(col.startNodeId === rafterId)
  //     {
  //       currentCol = col

  //       nextCol =

  //     }

  //  }

  const colIndex = columnUiDict.findIndex((c) => c.id === rafterId);

  //  console.log("Current Column Id for :" , curr)
  const currentCol = columnUiDict[colIndex];
  const nextCol = columnUiDict[colIndex + 1];

  return (
    // next?.startLocation?.x ??
    // next?.endLocation?.x ??
    0
  );
}
/////////////////////////////

/////// funcn for finding Column type ///////

export function getColumnType(columnUiDict, columnId) {
  const currCol = columnUiDict.find((col) => (col.id = columnId));
  const currColType = currCol.type;

  return currColType;
}

////// Delete Column /////
export function DeleteColumn(localColArray, columnId) {
  const updatedNodes = localColArray.filter((column) => column.id !== columnId);

  return updatedNodes;

  // console.log("Column Deleted..")
}

////// Delete RAfter /////
export function DeleteRafter(localRafterArray, rafterId) {
  const updatedNodes = localRafterArray.filter(
    (rafter) => rafter.id !== rafterId,
  );

  return updatedNodes;

  // console.log("Column Deleted..")
}
////// Delete RAfter /////
export function DeleteTie(localTieArray, tieId) {
  const updatedNodes = localTieArray.filter((tie) => tie.id !== tieId);

  return updatedNodes;

  // console.log("Column Deleted..")
}
////////////////////////////.......GlobalFunctions for Columns & Nodes ...............//////////////////////////

//#region Create Node Function ///////
export function CreateNode(nodeId, point, localNodeArray) {
  const existingNode = localNodeArray.find(
    (n) => n.x === point.x && n.y === point.y && n.z === point.z,
  );

  if (existingNode) {
    const existingNodeId = existingNode.id;
    return existingNodeId;
  }
  // if (!localNodeArray.includes(nodeId)) {
  //   localNodeArray.add(nodeId);
  // }
  const newNode = {
    id: nodeId,
    x: point.x,
    y: point.y,
    z: point.z,
  };

  /// add to dict ///////////////////

  localNodeArray.push(newNode);

  return nodeId;

  // function call to AddNode ///
}

//#endregion

//#region Create Member Function ///////

export function CreateNodeAndMember(
  globalMemberId,
  startId,
  endId,
  s_point,
  e_point,
  localNodeArray,
  localMemberArray,
  type,
) {
  /// create..nodes
  const startNode = CreateNode(startId, s_point, localNodeArray);
  const endNode = CreateNode(endId, e_point, localNodeArray);

  // const startNodeId = localNodeArray.find((n) => n.id === startNode.id);
  // const endNodeId = localNodeArray.find((n) => n.id === endNode.id);
  const startNodeId = startNode.id;

  /// check if exists or not...
  const existingMember = localMemberArray.find(
    (m) => m.startNodeId === startNode && m.endNodeId === endNode,
  );

  if (existingMember) {
    const existingMemberId = existingMember.id;
    return existingMemberId;
  }
  const newMember = {
    type,
    id: globalMemberId,
    startNodeId: startNode,
    endNodeId: endNode,
    startLocation: s_point,
    endLocation: e_point,
  };
  /// add to dict ///////////////////

  localMemberArray.push(newMember);

  // return globalMemberId;
}

export function CreateMember(
  globalMemberId,
  startNode,
  endNode,
  startLocation,
  endLocation,
  memberDict,
  type,
) {
  // if(localMemberArray.includes(startId || endId))
  // {

  // }
  const newMember = {
    type,
    id: globalMemberId,
    startNodeId: startNode,
    endNodeId: endNode,
    startLocation: startLocation,
    endLocation: endLocation,
  };

  memberDict.push(newMember);
}

//#endregion

////////////////// Changes made here. ......../////////////

////// Create Hash MAp of Replicated Node Dict /////////

// const replicatedNodeHash = new Map(
//   (nodeDictReplicated ?? []).map((n) => [n.id, n])
// );

// const endNode = replicatedNodeHash.has(
//   (node) => node.x && node.y && node.z
// );
// console.log("EndNode Found :", endNode);

// if (endNode) {
//   return endNode.id;
//   console.log("EndNode id", endNode.id);
// }
////////////////////////////....................///////////

// const endNode = (globalNodeDict ?? []).find(
//   (node) =>
//     node.x === endLocation.x &&
//     node.y === endLocation.y &&
//     node.z === endLocation.z
// );
// const endNodeId = endNode ? endNode.id : null;
// if (endNode) {
//   return endNode.id;
// }
// console.log(" EndNode Found:", endNode.id);

/////...........//////////
// const nodeMap = new Map(
//   (nodeDictReplicated ?? []).map((n) => [`${n.x},${n.y},${n.z}`, n])
// );

// const index = `${endLocation.x},${endLocation.y},${endLocation.z}`;
// const endNode = nodeMap.get(index);

// const endNodeId = endNode ? endNode.id : null;
// console.log("EndNodeId:", endNodeId);

////////////////...........////////
