import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useCursor } from "@react-three/drei";
import { useSnapshot } from "valtio";
import { state, modes } from "./State"; // we will create this next
import axios from "axios";
import { useProperty } from "../context/Property";
import { Instance, Instances } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useDispatch } from "react-redux";
import { setStructureTransForm } from "../slices/structureTransFormSlice";
import { useSelector } from "react-redux";
import { useStructureTransForm } from "./useStructureTransForm";

export default function Structure({
  dict,
  mDict,
  name,
  phaseId,
  subPhaseId,
  moduleId,
  mezzanineId,
  subMezzanineId,
  type,
  ...props
}) {
  const snap = useSnapshot(state);
  const [hovered, setHovered] = useState(false);

  const [isDraggingStructure, setIsDraggingStructure] = useState(false);
  const { combinedData, setCombinedData } = useProperty([]);
  const { phaseIdForCTB, setPhaseIdForCTB } = useProperty();
  const { subPhaseIdForCTB, setSubPhaseIdForCTB } = useProperty();
  const { phases, setPhases } = useProperty([]);
  const { webURL, setWebURL } = useProperty();
  const { mezzaineIdForCTB, setMezzanineIdForCTB } = useProperty("");
  const { sceneMode, setSceneMode } = useProperty(""); // "PHASE" || "MEZZANINE"
  const { subMezzIdForCTB, setSubMezzIdforCTB } = useProperty();

  const dispatch = useDispatch();

  useCursor(hovered);
  const ref = useRef();
  const geometry = (start, end) =>
    new THREE.BufferGeometry().setFromPoints([start, end]);

  const { SavePositionAndRotation, structureMap } = useStructureTransForm();

  //---------- Set scene mode for Phase & mezzanine distingush purpose -------
  const sceneModeOnClick = () => {
    if (type === "Phase") {
      setSceneMode("Phase");
    } else {
      setSceneMode("Mezzanine");
    }
  };

  //// Save posn & rotn click funcn---

  const savePositionARotation = () => {
    if (type === "Phase") {
      SavePositionAndRotation(
        phaseId,
        type,
        subPhaseId,
        ref.current.position,
        ref.current.rotation,
      );
    } else {
      SavePositionAndRotation(
        mezzanineId,
        type,
        subPhaseId,
        ref.current.position,
        ref.current.rotation,
      );
    }
  };

  return (
    <group
      ref={ref}
      name={name}
      {...props}
      dispose={null}
      onClick={(e) => {
        e.stopPropagation();
        state.current = name;
        // state.selectedObj = ref.current;
        setPhaseIdForCTB(phaseId);
        setSubPhaseIdForCTB(subPhaseId);
        setMezzanineIdForCTB(mezzanineId); // for mezzanine
        setSubMezzIdforCTB(subMezzanineId);
        sceneModeOnClick(); //// for mezzanine & Phase id setting...for Contextual ToolBar
        SavePositionAndRotation(
          phaseId,
          mezzanineId,
          type,
          subPhaseId,
          subMezzanineId,
          ref.current.position,
          ref.current.rotation,
        );
        // console.log("Name of structure", state.current);
      }}
      onPointerMissed={(e) => {
        e.type === "click" && (state.current = null);
      }}
      onContextMenu={(e) => {
        snap.current === name &&
          (e.stopPropagation(), (state.mode = (snap.mode + 1) % modes.length));
      }}
      onPointerOver={(e) => (e.stopPropagation(), setHovered(true))}
      onPointerOut={() => {
        setHovered(false);
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        console.log("Location", ref.current.position);
        console.log("Rotattion", ref.current.rotation);
        console.log("Name", snap.current);

        // dispatch(
        //   setStructureTransForm(
        //     phaseId,
        //     subPhaseId,
        //     ref.current.position,
        //     ref.current.rotation
        //   )
        // );

        SavePositionAndRotation(
          phaseId,
          mezzanineId,
          type,
          subPhaseId,
          subMezzanineId,
          ref.current.position,
          ref.current.rotation,
        );
      }}
    >
      {/* Nodes */}
      {/* {dict &&
        dict.map((node) => (
          <mesh key={node.id} position={[node.x, node.y, node.z]}>
            <sphereGeometry args={[0.32, 32, 32]} />
            <meshStandardMaterial
              color={snap.current === name ? "#ff6080" : "aqua"}
            />
          </mesh>
        ))} */}

      {/* Members */}
      {/* {mDict &&
        mDict.map((member) => (
          <group key={member.id}>
            <line geometry={geometry(member.startLocation, member.endLocation)}>
              {member.type === "COLUMN" && <lineBasicMaterial color="red" />}
              {member.type === "Rafter" && <lineBasicMaterial color="blue" />}
              {member.type === "TIE" && <lineBasicMaterial color="black" />}
            </line>
          </group>
        ))} */}

      {/* Nodes */}
      <>
        <Instances>
          <sphereGeometry args={[0.32, 32, 32]} />
          <meshStandardMaterial
            color={snap.current === name ? "#ff6080" : "aqua"}
          />
          {dict &&
            dict.map((node) => (
              <Instance key={node.id} position={[node.x, node.y, node.z]} />
            ))}
        </Instances>

        {/* Members */}

        {mDict &&
          mDict.map((member) => (
            <group key={member.id}>
              <line
                geometry={geometry(member.startLocation, member.endLocation)}
              >
                {member.type === "COLUMN" && <lineBasicMaterial color="red" />}
                {member.type === "Rafter" && <lineBasicMaterial color="blue" />}
                {member.type === "TIE" && <lineBasicMaterial color="black" />}
                {member.type === "sideBracedBay" && (
                  <lineBasicMaterial color="#e616db" />
                )}
                {member.type === "roofBracedBay" && (
                  <lineBasicMaterial color="#e616db" />
                )}
                {member.type === "EndWallColumn" && (
                  <lineBasicMaterial color="#c84180" />
                )}
                {member.type.includes("side") && (
                  <lineBasicMaterial color="#16e64a" />
                )}
                {member.type.includes("roof") && (
                  <lineBasicMaterial color="#c51869" />
                )}
              </line>
            </group>
          ))}
        {/* {bracingDict &&
          bracingDict.map((member) => (
            <group key={member.id}>
              <line
                geometry={geometry(member.startLocation, member.endLocation)}
              >
                {member.type === "sideBracedBay" && (
                  <lineBasicMaterial color="#640D5F" />
                )}
                {member.type === "roofBracedBay" && (
                  <lineBasicMaterial color="#f54295" />
                )}
              </line>
            </group>
          ))} */}
      </>
    </group>
  );
}
