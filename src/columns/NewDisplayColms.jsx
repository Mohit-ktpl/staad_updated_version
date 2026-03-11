import React, { useRef } from "react";
import { useProperty } from "../context/Property";
import * as THREE from "three";
import { MeshLineGeometry, MeshLineMaterial, raycast } from "meshline";
import { DeleteColumn } from "../Functions";
import BracingsPanel from "../ccomponents/BracingsPanel";
import { frame } from "framer-motion";
import { useMemo, memo } from "react";
import { Segments, Segment } from "@react-three/drei";

const NewDisplayColms = () => {
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { mezzGlobalColumnDict, setMezzGlobalColumnDict } = useProperty([]);

  const { globalBracedBayMemberDict, setGlobalBracedBayMemberDict } =
    useProperty([]);
  const { showBracingsPanel, setShowBracingsPanel } = useProperty(false);
  const { selectedBracings, setSelectedBracings } = useProperty([
    {
      id: 1,
      type: "",
      start_point: 0,
      end_point: 0,
      bayNo: [],
      unitId: null,
      frameNumber: null,
    },
  ]);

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
  const { bracingsMemberDict, setBracingsMemberDict } = useProperty([]);
  const { currentPhase } = useProperty();

  ///////// Delete Column Functionality ////
  const columnRef = useRef();

  const handleDeleteColumn = (colId) => {
    const updatedColumns = globalColumnDict.filter((col) => col.id !== colId);
    setGlobalColumnDict(updatedColumns);
    // setcolumnUiDict(updatedColumns)
  };

  const geometry = (start_point, end_point) => {
    return new THREE.BufferGeometry().setFromPoints([start_point, end_point]);
  };

  const bayNumber = bracedBayUIDict[0].bayNo;

  bracingsMemberDict.forEach((col) => {
    if (
      !col.startLocation ||
      !col.endLocation ||
      isNaN(col.startLocation.x) ||
      isNaN(col.startLocation.y) ||
      isNaN(col.startLocation.z) ||
      isNaN(col.endLocation.x) ||
      isNaN(col.endLocation.y) ||
      isNaN(col.endLocation.z)
    ) {
      console.error("Invalid geometry ------", col);
    }
  });
  globalColumnDict.forEach((col) => {
    if (
      !col.startLocation ||
      !col.endLocation ||
      isNaN(col.startLocation.x) ||
      isNaN(col.startLocation.y) ||
      isNaN(col.startLocation.z) ||
      isNaN(col.endLocation.x) ||
      isNaN(col.endLocation.y) ||
      isNaN(col.endLocation.z)
    ) {
      console.error("Invalid geometry ------", col);
    }
  });

  return (
    <>
      {globalColumnDict.map((column) => {
        return (
          <group
            key={`${column.id} - ${column.type}`}
            onClick={(e) => {
              e.stopPropagation();
              if (
                window.confirm(
                  `Are you sure want to delete the Column ${column.id} ? `,
                )
              ) {
                setGlobalColumnDict(DeleteColumn(globalColumnDict, column.id));
              }
            }}
            onContextMenu={(e) => {
              e.stopPropagation();

              // if (
              //   column.type.toUpperCase() === "SIDEBRACEDBAY" ||
              //   column.type.toUpperCase() === "ROOFBRACEDBAY" ||
              //   column.type.toUpperCase() === "SPLITTEDROOFBRACE" ||
              //   column.type.toUpperCase() === "SPLITTEDSIDEBRACE"
              // )

              const [unitId, bayNo, ...rest] = column.type.split("_");

              if (
                column.type.toLowerCase().endsWith("_side_brace") ||
                column.type.toLowerCase().endsWith("_roof_brace") ||
                column.type.toLowerCase().endsWith("_roof_splitted_brace") ||
                column.type.toLowerCase().endsWith("_side_splitted_brace")
              ) {
                setShowBracingsPanel(true);
                setSelectedBracings({
                  id: column.id,
                  type: column.type,
                  start_point: column.startLocation,
                  end_point: column.endLocation,
                  bayNo: bayNumber,
                  unitId: unitId,
                });
              }
            }}
          >
            <line geometry={geometry(column.startLocation, column.endLocation)}>
              {column.type.toUpperCase() === "COLUMN" && (
                <lineBasicMaterial color="red" />
              )}
              {column.type.toUpperCase() === "RAFTER" && (
                <lineBasicMaterial color="blue" />
              )}
              {column.type.toUpperCase() === "TIE" && (
                <lineBasicMaterial color="black" />
              )}
              {column.type.toUpperCase() === "INDEPENDENTMEMBER" && (
                <lineBasicMaterial color="#ff3dd5" />
              )}
              {column.type.toUpperCase() === "STAADMEMBERREPLICACOLUMN" && (
                <lineBasicMaterial color="#420b36" />
              )}
              {column.type.toUpperCase() === "STAADMEMBERREPLICARAFTER" && (
                <lineBasicMaterial color="#3308f1" />
              )}
              {column.type.toUpperCase() === "STAADMEMBERREPLICATIE" && (
                <lineBasicMaterial color="#f71f1f" />
              )}
              {column.type.toUpperCase() === "PRIMARYBEAM" && (
                <lineBasicMaterial color="#1a10a8" />
              )}
              {column.type.toUpperCase() === "SECONDARYBEAM" && (
                <lineBasicMaterial color="#10a81d" />
              )}
              {column.type.toUpperCase() === "ENDWALLCOLUMN" && (
                <lineBasicMaterial color="#e616db" />
              )}
              {column.type.toLowerCase().endsWith("_side_brace") && (
                <lineBasicMaterial color="#e616db" />
              )}
              {column.type.toLowerCase().endsWith("_roof_brace") && (
                <lineBasicMaterial color="#e616db" />
              )}
              {column.type.toLowerCase().endsWith("_side_splitted_brace") && (
                <lineBasicMaterial color="#e616db" />
              )}
              {column.type.toLowerCase().endsWith("_roof_splitted_brace") && (
                <lineBasicMaterial color="#e616db" />
              )}
            </line>
          </group>
        );
      })}

      {/* --------Mezzanine Members ----- */}
      {mezzGlobalColumnDict.map((mezz) => {
        return (
          <group
            key={`${mezz.id}`}
            onClick={(e) => {
              e.stopPropagation();
              if (
                window.confirm(
                  `Are you sure want to delete the Column ${mezz.id} ? `,
                )
              ) {
                setMezzGlobalColumnDict(
                  DeleteColumn(mezzGlobalColumnDict, mezz.id),
                );
              }
            }}
          >
            <line geometry={geometry(mezz.startLocation, mezz.endLocation)}>
              {mezz.type.toUpperCase() === "PRIMARYBEAM" && (
                <lineBasicMaterial color="#1a10a8" />
              )}
              {mezz.type.toUpperCase() === "SECONDARYBEAM" && (
                <lineBasicMaterial color="#10a81d" />
              )}
            </line>
          </group>
        );
      })}

      {/* //-------Braced Bracing Members */}

      {bracingsMemberDict?.map((bay) => {
        return (
          <group
            key={`${bay.id}-${bay.type}`}
            onClick={(e) => {
              e.stopPropagation();
              if (
                window.confirm(
                  `Are you sure want to delete the Braced bay ${bay.id} ? `,
                )
              ) {
                setBracingsMemberDict(DeleteColumn(bracingsMemberDict, bay.id));
              }
            }}
            onContextMenu={(e) => {
              e.stopPropagation();

              const [unitId, bayNo, frameNumber, ...rest] = bay.type.split("_");

              console.log("Unit Id..", unitId);
              console.log("Unit Id..", unitId);

              if (
                bay.type.toLowerCase().includes("side") ||
                bay.type.toLowerCase().includes("roof")
              ) {
                setShowBracingsPanel(true);

                setSelectedBracings({
                  id: bay.id,
                  type: bay.type,
                  start_point: bay.startLocation,
                  end_point: bay.endLocation,
                  bayNo: bayNo,
                  unitId: unitId,
                  frameNumber: frameNumber,
                });
              }
            }}
          >
            <line geometry={geometry(bay.startLocation, bay.endLocation)}>
              {bay.type.includes("side") && (
                <lineBasicMaterial color="#10a81d" />
              )}
              {bay.type.includes("roof") && (
                <lineBasicMaterial color="#e616db" />
              )}
            </line>
          </group>
        );
      })}
    </>
  );
};

export default NewDisplayColms;
