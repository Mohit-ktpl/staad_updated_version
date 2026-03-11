import React, { useCallback, useEffect, useState } from "react";
import { Html, Text } from "@react-three/drei";
import { useProperty } from "../context/Property";
import { DeleteColumn } from "../Functions";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

export default function MemberGraphics() {
  const { showMemberGraphics, setShowMemberGraphics } = useProperty(false);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { currentPhase } = useProperty();
  const { deletedMembers, setDeletedMemebers } = useProperty([]);
  const { currentModule } = useProperty();
  const { globalBracedBayMemberDict, setGlobalBracedBayMemberDict } =
    useProperty([]);

  const handleShowMemberGraphics = useCallback(() => {
    setShowMemberGraphics((prev) => !prev);
  }, [setShowMemberGraphics]);

  //----- User Token ----///

  const { userId } = useAuth();

  /////////////////////////// useEffect ////////////

  useEffect(() => {
    const handlerKey = (e) => {
      if (e.shiftKey && (e.key === "m" || e.key === "M")) {
        // handleToggleMemberGraphics()
        handleShowMemberGraphics();
      }
    };
    window.addEventListener("keydown", handlerKey);

    return () => window.removeEventListener("keydown", handlerKey);
  }, [globalColumnDict, handleShowMemberGraphics]);

  //////////// Delete Column Functionality ////////

  const DeleteColumn = async (localColArray, columnId) => {
    const memberToDelete = localColArray.find((col) => col.id === columnId);
    const { type } = memberToDelete;

    console.log("Member to be deleted", memberToDelete);
    console.log("TYpe to be deleted : ", type);
    console.log("TYpe  of Type to be deleted : ", typeof type);

    if (!memberToDelete) return localColArray;

    const res = await axios.post("http://localhost:5000/api/deleteMemebers", {
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      id: columnId,
      moduleId: currentModule,
      member: JSON.stringify(memberToDelete),
      type: type,
    });

    console.log("Response from Deleted Members", res);

    const data = await axios.get("http://localhost:5000/api/deleteMemebers", {
      params: {
        phaseId: currentPhase,
        userToken: userId,
        moduleId: currentModule,
      },
    });

    const fetchedMembers = data.data.data.map((col) => ({
      id: col.id,
      type: col.type,
    }));
    setDeletedMemebers(fetchedMembers);

    console.log("Fetched column ids", fetchedMembers);

    const updatedMembers = localColArray.filter(
      (column) => column.id !== columnId,
    );

    return updatedMembers;
  };

  const handleDeleteColumn = async (colId) => {
    const updated = await DeleteColumn(globalColumnDict, colId);
    setGlobalColumnDict(updated);
  };

  const deleteBracedBayMember = async (bayId) => {
    const updated = await DeleteColumn(globalBracedBayMemberDict, bayId);
    setGlobalBracedBayMemberDict(updated);
  };

  return (
    <>
      {showMemberGraphics &&
        (
          Array.isArray(globalColumnDict) &&
          globalColumnDict.filter(
            (column) =>
              column.startLocation.x !== undefined &&
              column.startLocation.y !== undefined &&
              column.startLocation.z !== undefined &&
              column.endLocation.x !== undefined &&
              column.endLocation.y !== undefined &&
              column.endLocation.z !== undefined,
          )
        ).map((column) =>
          //         {
          //             const midX = (x: column.startLocation.x + column.endLocation.x  ) /2
          //                 <Text
          //                  key={column.id}
          //                     position={  x: column.startLocation.x + column.endLocation.x /2 ,y: member.startLocation.y + member.endLocation.y /2 ,
          //                         z: member.startLocation.z + member.endLocation.z /2 ]
          //                     }
          //                     color= "black"
          //                     fontSize={0.3}
          //                     visible = {true}>

          //                     {column.id}

          //                 </Text>
          // }
          //             )

          //         )
          //         }
          {
            const midX = (column.startLocation.x + column.endLocation.x) / 2;
            const midY = (column.startLocation.y + column.endLocation.y) / 2;
            const midZ = (column.startLocation.z + column.endLocation.z) / 2;

            return (
              <Html
                key={column.id}
                style={{ cursor: "default" }}
                position={[midX + 0.1, midY + 0.7, midZ + 0.1]}
                color="black"
                distanceFactor={25}
                fontSize={20}
                visible={true}
              >
                <div
                  className="annotation"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      window.confirm(
                        `Are you sure want to delete the Column ${column.id} ? `,
                      )
                    ) {
                      // setGlobalColumnDict(
                      //   DeleteColumn(globalColumnDict, column.id)
                      // );

                      handleDeleteColumn(column.id);
                    }
                  }}
                >
                  <span style={{ color: "#0C83F0" }}>{column.id}</span>
                </div>
              </Html>
            );
          },
        )}

      {/*--------------Braced bracing Graphics */}

      {/* {showMemberGraphics &&
        (
          Array.isArray(globalBracedBayMemberDict) &&
          globalBracedBayMemberDict.filter(
            (bay) =>
              bay.startLocation.x !== undefined &&
              bay.startLocation.y !== undefined &&
              bay.startLocation.z !== undefined &&
              bay.endLocation.x !== undefined &&
              bay.endLocation.y !== undefined &&
              bay.endLocation.z !== undefined,
          )
        ).map((bay) => {
          const midX = (bay.startLocation.x + bay.endLocation.x) / 2;
          const midY = (bay.startLocation.y + bay.endLocation.y) / 2;
          const midZ = (bay.startLocation.z + bay.endLocation.z) / 2;

          return (
            <Html
              key={bay.id}
              style={{ cursor: "default" }}
              position={[midX + 0.1, midY + 0.7, midZ + 0.7]}
              // position={
              //   bay.type === "sideBracedBay"
              //     ? [midX + 0.5, midY + 0.7, midZ + 0.1]
              //     : [midX + 1.2, midY + 0.3, midZ + 0.7]
              // }
              color="black"
              distanceFactor={25}
              fontSize={20}
              visible={true}
            >
              <div
                className="annotation"
                onClick={(e) => {
                  e.stopPropagation();
                  if (
                    window.confirm(
                      `Are you sure want to delete the Braced Member ${bay.id} ? `,
                    )
                  ) {
                    deleteBracedBayMember(bay.id);
                  }
                }}
              >
                <span style={{ color: "#0C83F0" }}>{bay.id}</span>
              </div>
            </Html>
          );
        })} */}
    </>
  );
}
