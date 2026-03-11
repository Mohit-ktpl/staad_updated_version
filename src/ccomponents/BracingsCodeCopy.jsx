import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, transform, frame } from "framer-motion";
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
import { b, col } from "framer-motion/client";
import { CreateNode, CreateNodeAndMember } from "../Functions";

export default function BracingsPanel() {
  const [open, setOpen] = useState(false);

  const [splitCount, setSplitCount] = useState("");
  const { selectedBracings, setSelectedBracings } = useProperty([
    { id: 1, type: "", start_point: 0, end_point: 0, bayNo: [] },
  ]);
  const { columnUiDict } = useProperty([]);
  const { localRafterUi } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  let { globalNodeId, setGlobalNodeId } = useProperty(1);
  let { globalMemberId, setglobalMemberId } = useProperty(1);
  const { globalBracedBayNodeDict, setGlobalBracedBayNodeDict } = useProperty(
    [],
  );
  const { globalBracedBayMemberDict, setGlobalBracedBayMemberDict } =
    useProperty([]);
  const { webURL } = useProperty();
  const { currentModule } = useProperty();
  const { currentPhase } = useProperty();
  const { sceneMode } = useProperty("PHASE"); // "PHASE" || "MEZZANINE"
  const { grids, setGrids } = useProperty([]);

  const isClickDrag = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Detect click vs drag
  const handleMouseDown = (e) => {
    isClickDrag.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    const dx = Math.abs(e.clientX - dragStart.current.x);
    const dy = Math.abs(e.clientY - dragStart.current.y);
    if (dx > 4 || dy > 4) isClickDrag.current = true;
  };

  const handleClick = () => {
    if (!isClickDrag.current) {
      setOpen((prev) => !prev);
    }
  };

  const { userId } = useAuth();

  console.log("setSelectedBracings from Bracings Panel...", selectedBracings);

  // split Count Function ------

  console.log("Global member dict length ", globalColumnDict.length);

  //   let nodeId = globalNodeDict.length + 1;
  let nodeId = Math.max(0, ...globalNodeDict.map((m) => m.id || 0)) + 1;
  //   let memberId = globalColumnDict.length + 1;
  let memberId = Math.max(0, ...globalColumnDict.map((m) => m.id || 0)) + 1;

  console.log("Member Id", memberId);
  console.log("Node Id", nodeId);

  const nodeDict = [];
  const memberDict = [];

  const splitOnClickedBracings = async () => {
    const ROUND = (v, p = 1e-6) => Math.round((Number(v) || 0) / p) * p;
    const keyFor = (p) => `${ROUND(p.x)}|${ROUND(p.y)}|${ROUND(p.z)}`;

    //  map of existing nodes
    const nodeIdByKey = new Map();

    let maxNodeId = 0;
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

    if (splitCount) {
      if (selectedBracings.type === "sideBracedBay") {
        // const deletedBracings = globalColumnDict.filter(
        //   (col) => col.id !== selectedBracings.id,
        // );

        setGlobalColumnDict((prev) =>
          prev.filter(
            (member) =>
              !(
                ["SIDEBRACEDBAY"].includes(member.type?.toUpperCase()) &&
                (isPointOnMember(selectedBracings.start_point, member) ||
                  isPointOnMember(selectedBracings.end_point, member))
              ),
          ),
        );

        const start_point = selectedBracings.start_point;
        const end_point = selectedBracings.end_point;

        // console.log("Start Point", start_point);
        // console.log("End point ", end_point);

        // const columnHeight = end_point.y - start_point.y;

        const connectedMembers = globalColumnDict.filter(
          (member) =>
            member.type === "COLUMN" &&
            (isPointOnMember(selectedBracings.start_point, member) ||
              isPointOnMember(selectedBracings.end_point, member)),
        );

        if (connectedMembers.length < 2) {
          console.log("Columns not found");

          return;
        }

        const col1 = connectedMembers[0];
        const col2 = connectedMembers[1];

        // console.log("Col 1 ", col1);
        // console.log("Col 2", col2);

        const columnHeight = col1.endLocation.y - col1.startLocation.y;

        // console.log("Column Height", columnHeight);

        const brace_seg_length = columnHeight / splitCount;

        const col1Points = [];
        const col2Points = [];

        ///---------splitted mid points of columns
        for (let i = 0; i <= splitCount; i++) {
          col1Points.push({
            x: col1.startLocation.x,
            y: col1.startLocation.y + brace_seg_length * i,
            z: col1.startLocation.z,
          });

          col2Points.push({
            x: col2.startLocation.x,
            y: col2.startLocation.y + brace_seg_length * i,
            z: col2.startLocation.z,
          });
        }

        console.log("Column 1 Points", col1Points);

        // const filteredBracings = globalColumnDict.filter((col) => {
        //   return (
        //     ["COLUMN", "RAFTER"].includes(col.type?.toUpperCase()) &&
        //     (isPointOnMember(selectedBracings.start_point, col) ||
        //       isPointOnMember(selectedBracings.end_point, col))
        //   );
        // });

        const col1_mid = {
          x: col1.startLocation.x,
          y: col1.startLocation.y + brace_seg_length,
          z: col1.startLocation.z,
        };

        const col2_mid = {
          x: col2.startLocation.x,
          y: col2.startLocation.y + brace_seg_length,
          z: col2.startLocation.z,
        };

        // const brace1_startNodeId = ensureNodeFor(col1.startLocation);
        // const brace1_endNodeId = CreateNode(nodeId++, col2_mid, nodeDict);

        // const brace2_startNodeId = ensureNodeFor(col2.startLocation);
        // const brace2_endNodeId = CreateNode(nodeId++, col1_mid, nodeDict);

        // const nextBrace_startNodeId = ensureNodeFor(col1_mid);
        // const nextBrace_endNodeId = ensureNodeFor(col2.endLocation);

        // const nextBrace2_startNodeId = ensureNodeFor(col2_mid);
        // const nextBrace2_endNodeId = ensureNodeFor(col1.endLocation);

        for (let i = 0; i < splitCount; i++) {
          const bracings1_start = col1Points[i];
          const bracings1_end = col2Points[i + 1];

          const bracings2_start = col2Points[i];
          const bracings2_end = col1Points[i + 1];

          // console.log("Bracings 1 end points..", bracings1_end);
          // console.log("Bracings 2 end points..", bracings2_end);

          const bracings1_startNodeId = ensureNodeFor(bracings1_start);
          //   const bracings1_endNodeId = ensureNodeFor(bracings1_end);
          const bracings1_endNodeId = CreateNode(
            nodeId++,
            bracings1_end,
            nodeDict,
          );

          const bracings2_startNodeId = ensureNodeFor(bracings2_start);
          // const bracings2_endNodeId = ensureNodeFor(bracings2_end);
          const bracings2_endNodeId = CreateNode(
            nodeId++,
            bracings2_end,
            nodeDict,
          );

          let type = "splitSideBracedBay";

          CreateNodeAndMember(
            memberId++,
            bracings1_startNodeId,
            bracings1_endNodeId,
            bracings1_start,
            bracings1_end,
            nodeDict,
            memberDict,
            type,
          );

          CreateNodeAndMember(
            memberId++,
            bracings2_startNodeId,
            bracings2_endNodeId,
            bracings2_start,
            bracings2_end,
            nodeDict,
            memberDict,
            type,
          );
        }

        setGlobalNodeDict((prev) => [...prev, ...nodeDict]);
        setGlobalColumnDict((prev) => [...prev, ...memberDict]);
      }

      /////---------------- Splitted roof Bracings ......

      let frame1;
      let frame2;

      if (selectedBracings.type === "roofBracedBay") {
        const connectedRafters = globalColumnDict.filter(
          (member) =>
            member?.type.toUpperCase() === "RAFTER" &&
            (isPointOnMember(selectedBracings.start_point, member) ||
              isPointOnMember(selectedBracings.end_point, member)),
        );

        console.log("Rafters found ", connectedRafters);

        if (connectedRafters.length < 2) {
          console.log("Rafters not found");

          return;
        }

        const raf1 = connectedRafters[0];
        const raf2 = connectedRafters[connectedRafters.length - 1];

        setGlobalColumnDict((prev) =>
          prev.filter(
            (member) =>
              !(
                ["ROOFBRACEDBAY"].includes(member.type?.toUpperCase()) &&
                (isPointOnMember(selectedBracings.start_point, member) ||
                  isPointOnMember(raf2.startLocation, member))
              ),
          ),
        );

        console.log("Rafter 2", raf2);

        const rafterHeight = Math.abs(
          raf1.endLocation.y - raf1.startLocation.y,
        );

        console.log("Rafter Height", rafterHeight);

        const brace_seg_length = rafterHeight / splitCount;

        let rafter1Points;
        let rafter2Points;

        function splitLine(start, end, splitCount) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const dz = end.z - start.z;

          const length = Math.sqrt(dx * dx + dy * dy + dz * dz);

          const ux = dx / length;
          const uy = dy / length;
          const uz = dz / length;

          const segmentLength = length / splitCount;

          const pts = [];

          for (let i = 0; i <= splitCount; i++) {
            pts.push({
              x: start.x + ux * segmentLength * i,
              y: start.y + uy * segmentLength * i,
              z: start.z + uz * segmentLength * i,
            });
          }

          return pts;
        }

        //------------for finding Rafter Nodes of per Frame ..

        frame1 = globalColumnDict.filter(
          (col) =>
            col.type === "Rafter" &&
            (col.startLocation.z === selectedBracings.start_point.z ||
              col.endLocation.z === selectedBracings.start_point.z),
        );

        frame2 = globalColumnDict.filter(
          (col) =>
            col.type === "Rafter" &&
            (col.startLocation.z === selectedBracings.end_point.z ||
              col.endLocation.z === selectedBracings.end_point.z),
        );

        const rafter1 = frame1.find(
          (raf) =>
            // raf === selectedBracings.start_point ||
            // raf === selectedBracings.end_point,
            isPointOnMember(selectedBracings.start_point, raf) ||
            isPointOnMember(selectedBracings.end_point, raf),
        );
        const rafter2 = frame2.find(
          (raf) =>
            isPointOnMember(selectedBracings.start_point, raf) ||
            isPointOnMember(selectedBracings.end_point, raf),
        );

        ///---------splitted mid points of rafters
        // const t = brace_seg_length * i;

        // const r1 = frame1[i];
        // const r2 = frame2[i];

        rafter1Points = splitLine(
          // selectedBracings.start_point,
          rafter1.startLocation,
          rafter1.endLocation,
          splitCount,
        );

        rafter2Points = splitLine(
          // selectedBracings.end_point,
          rafter2.startLocation,
          rafter2.endLocation,
          splitCount,
        );

        console.log("Rfater 1 points ", rafter1Points);
        console.log("Rafter 2 points ", rafter2Points);

        for (let i = 0; i < splitCount; i++) {
          const bracings1_start = rafter1Points[i];
          const bracings1_end = rafter2Points[i + 1];

          const bracings2_start = rafter2Points[i];
          const bracings2_end = rafter1Points[i + 1];

          console.log("Bracings 1 end points..", bracings1_end);
          console.log("Bracings 2 end points..", bracings2_end);

          const bracings1_startNodeId = CreateNode(
            nodeId++,
            bracings1_start,
            nodeDict,
          );
          const bracings1_endNodeId = CreateNode(
            nodeId++,
            bracings1_end,
            nodeDict,
          );

          // const bracings2_startNodeId = ensureNodeFor(brace2_start);
          const bracings2_startNodeId = CreateNode(
            nodeId++,
            bracings2_start,
            nodeDict,
          );
          const bracings2_endNodeId = CreateNode(
            nodeId++,
            bracings2_end,
            nodeDict,
          );

          let type = "splitSideBracedBay";

          CreateNodeAndMember(
            memberId++,
            bracings1_startNodeId,
            bracings1_endNodeId,
            bracings1_start,
            bracings1_end,
            nodeDict,
            memberDict,
            type,
          );

          CreateNodeAndMember(
            memberId++,
            bracings2_startNodeId,
            bracings2_endNodeId,
            bracings2_start,
            bracings2_end,
            nodeDict,
            memberDict,
            type,
          );
        }

        setGlobalNodeDict((prev) => [...prev, ...nodeDict]);
        setGlobalColumnDict((prev) => [...prev, ...memberDict]);

        // const currentHeight = brace_seg_length * i;

        // const t = currentHeight / rafterHeight;
      }
    }
  };

  console.log("node dict of Splited Bracings ", globalNodeDict);
  console.log("Member dict of Splited Bracings ", globalColumnDict);

  const isPointOnMember = (point, member) => {
    return (
      (Math.abs(point.x - member.startLocation.x) < 0.001 ||
        Math.abs(point.x - member.endLocation.x) < 0.001) &&
      (Math.abs(point.z - member.startLocation.z) < 0.001 ||
        Math.abs(point.z - member.endLocation.z) < 0.001)
    );
  };

  return (
    <>
      {/* DRAG WRAPPER */}
      <motion.div
        className="fixed z-[9999]"
        style={{ top: 100, left: 450 }}
        drag
        dragMomentum={false}
        dragElastic={0}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
      >
        {/* ICON BUTTON */}
        <motion.div
          onClick={handleClick}
          whileTap={{ scale: 0.9 }}
          className="
            w-7 h-7 rounded-full shadow-lg cursor-pointer 
            flex items-center justify-center select-none bg-white/10 
            backdrop-blur-md relative
          "
        >
          <motion.img
            src="/icons/contextual icon.png"
            alt=""
            className="w-7 h-7 pointer-events-none"
            draggable="false"
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          />
        </motion.div>

        {/* PANEL */}
        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.7, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute left-1/2"
              style={{ top: "48px", transform: "translateX(-50%)" }}
            >
              {/* Arrow */}
              {/* Arrow */}
              <div
                className="w-4 h-4 absolute -top-2 bg-[#3E3E3E]"
                style={{
                  transform: "translateX(-50%) rotate(45deg)",
                }}
              />

              {/* Panel */}
              <div
                style={{ transform: "translateX(-50%)" }}
                className="
                  w-[220px] bg-[#3E3E3E] text-white p-4 rounded-xl shadow-xl 
                  select-none backdrop-blur-lg
                "
              >
                {/* Bracing Info */}
                <div className="mb-3 bg-[#2E2E2E] p-2 rounded-md text-[10px] flex justify-between">
                  {/* <span className="font-semibold">Bracing ID</span> */}
                  <span className="font-semibold">{`${selectedBracings.type}`}</span>
                  <span className="opacity-70">{`${selectedBracings.id}`}</span>
                </div>

                {/* Split Section */}
                <div className="space-y-3">
                  <div className="grid grid-cols-2 items-center gap-2 text-[11px]">
                    <div className="opacity-80">Split Count</div>
                    <input
                      className="
                        bg-[#4a4a4a]
                        px-2 py-1
                        rounded
                        text-center
                        outline-none
                        focus:ring-1
                        focus:ring-blue-500
                      "
                      onChange={(e) => {
                        setSplitCount(e.target.value);
                      }}
                      value={splitCount}
                    />
                  </div>

                  <button
                    className="
                      w-full
                      bg-[#256AFF]
                      hover:bg-blue-700
                      px-2 py-1.5
                      rounded-md
                      text-xs
                      transition
                    "
                    onClick={() => {
                      splitOnClickedBracings();
                    }}
                  >
                    Split
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

// function splitLine(start, end, count) {
//   const dx = (end.x - start.x) / count;
//   const dy = (end.y - start.y) / count;
//   const dz = (end.z - start.z) / count;

//   const pts = [];

//   for (let i = 0; i <= count; i++) {
//     pts.push({
//       x: start.x + dx * i,
//       y: start.y + dy * i,
//       z: start.z + dz * i,
//     });
//   }

//   return pts;
// }

//  function splitParallelRafters(r1Start, r1End, z1, z2, count) {
//    const r1Pts = [];
//    const r2Pts = [];

//    const dx = (r1End.x - r1Start.x) / count;
//    const dy = (r1End.y - r1Start.y) / count;

//    for (let i = 0; i <= count; i++) {
//      const x = r1Start.x + dx * i;
//      const y = r1Start.y + dy * i;

//      r1Pts.push({ x, y, z: z1 });
//      r2Pts.push({ x, y, z: z2 });
//    }

//    return { r1Pts, r2Pts };
//  }

if (selectedBracings.type === "roofBracedBay") {
  if (!splitCount || splitCount < 1) return;

  const nodeDict = [];
  const memberDict = [];

  // ---------- Find rafters connected to clicked bracing ----------
  const connectedRafters = globalColumnDict.filter(
    (member) =>
      member?.type?.toUpperCase() === "RAFTER" &&
      (isPointOnMember(selectedBracings.start_point, member) ||
        isPointOnMember(selectedBracings.end_point, member)),
  );

  if (connectedRafters.length < 2) {
    console.log("Rafters not found");
    return;
  }

  // ---------- Sort rafters by frame Z position ----------
  const sortedRafters = [...connectedRafters].sort(
    (a, b) => a.startLocation.z - b.startLocation.z,
  );

  const raf1 = sortedRafters[0];
  const raf2 = sortedRafters[sortedRafters.length - 1];

  // ---------- Remove  bracing ----------
  // setGlobalColumnDict(prev =>
  //   prev.filter(member =>
  //     !(
  //       member.type?.toUpperCase() === "ROOFBRACEDBAY" ||
  //       member.type?.toUpperCase() === "SPLITROOFBRACING"
  //     )
  //   )
  // );
  setGlobalColumnDict((prev) =>
    prev.filter((member) => {
      if (
        !["ROOFBRACEDBAY", "SPLITROOFBRACING"].includes(
          member.type?.toUpperCase(),
        )
      )
        return true;

      const touchesSelected =
        isPointOnMember(selectedBracings.start_point, member) ||
        isPointOnMember(selectedBracings.end_point, member);

      return !touchesSelected;
    }),
  );

  // ---------- Split rafter
  const splitRafter = (member, count) => {
    const pts = [];
    const s = member.startLocation;
    const e = member.endLocation;

    for (let i = 0; i <= count; i++) {
      const t = i / count;

      pts.push({
        x: s.x + (e.x - s.x) * t,
        y: s.y + (e.y - s.y) * t,
        z: s.z + (e.z - s.z) * t,
      });
    }

    return pts;
  };

  const raf1Pts = splitRafter(raf1, splitCount);
  const raf2Pts = splitRafter(raf2, splitCount);

  // ---------- Create split cross bracing ----------
  for (let i = 0; i < splitCount; i++) {
    const A1 = raf1Pts[i];
    const A2 = raf1Pts[i + 1];

    const B1 = raf2Pts[i];
    const B2 = raf2Pts[i + 1];

    const n1 = ensureNodeFor(A1);
    const n2 = ensureNodeFor(B2);

    CreateNodeAndMember(
      memberId++,
      n1,
      n2,
      A1,
      B2,
      nodeDict,
      memberDict,
      "splitRoofBracedBay",
    );

    const n3 = ensureNodeFor(B1);
    const n4 = ensureNodeFor(A2);

    CreateNodeAndMember(
      memberId++,
      n3,
      n4,
      B1,
      A2,
      nodeDict,
      memberDict,
      "splitRoofBracedBay",
    );
  }

  setGlobalNodeDict((prev) => [...prev, ...nodeDict]);
  setGlobalColumnDict((prev) => [...prev, ...memberDict]);
}

/// earlier used---

function splitLine(start, end, splitCount) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dz = end.z - start.z;

  const length = Math.sqrt(dx * dx + dy * dy + dz * dz);

  const ux = dx / length;
  const uy = dy / length;
  const uz = dz / length;

  const segmentLength = length / splitCount;

  const pts = [];

  for (let i = 0; i <= splitCount; i++) {
    pts.push({
      x: start.x + ux * segmentLength * i,
      y: start.y + uy * segmentLength * i,
      z: start.z + uz * segmentLength * i,
    });
  }

  return pts;
}

//------------for finding Rafter Nodes of per Frame ..

frame1 = globalColumnDict.filter(
  (col) =>
    col.type === "Rafter" &&
    (col.startLocation.z === selectedBracings.start_point.z ||
      col.endLocation.z === selectedBracings.start_point.z),
);

frame2 = globalColumnDict.filter(
  (col) =>
    col.type === "Rafter" &&
    (col.startLocation.z === selectedBracings.end_point.z ||
      col.endLocation.z === selectedBracings.end_point.z),
);

const metaData = bracingsMeta.find((b) => b.bracingId === selectedBracings.id);

const rafter1 = frame1.find(
  (raf) =>
    // raf.startNodeId === metaData.rafterStartNode &&
    // raf.startLocation.z === metaData.frameZ1,
    isPointOnMember(selectedBracings.start_point, raf) ||
    isPointOnMember(selectedBracings.end_point, raf),
);
const rafter2 = frame2.find(
  (raf) =>
    // raf.startNodeId === metaData.rafterStartNode &&
    // raf.startLocation.z === metaData.frameZ2,
    isPointOnMember(selectedBracings.start_point, raf) ||
    isPointOnMember(selectedBracings.end_point, raf),
);

// console.log("Rafter 1", rafter1);
// console.log("Rafter 2", rafter2);

rafter1Points = splitRafter(raf1, splitCount);

rafter2Points = splitRafter(raf2, splitCount);

console.log("Rfater 1 points ", rafter1Points);
console.log("Rafter 2 points ", rafter2Points);
