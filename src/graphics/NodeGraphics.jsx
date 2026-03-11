import React, { useCallback, useEffect, useState } from "react";
import { Text, Billboard, Center, Html } from "@react-three/drei";
import { useProperty } from "../context/Property";
import { cameraNear, cameraPosition } from "three/tsl";
import { deleteNode } from "../Functions";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

export default function NodeGraphics() {
  //   const {showNodeGraphics , setShowNodeGraphics} = useProperty(false)
  const [showNodeGraphics, setShowNodeGraphics] = useState(false);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { combinedData, setCombinedData } = useProperty([]);
  const { currentPhase, setCurrentPhase } = useProperty();
  const { deletedNodes, setDeletedNodes } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();

  ////////////////// Node Graphics functionality ///////////

  /////////// wrapping setShowNodeGraphics() in its own callbcak funcn.. ///////////

  const handleShowNodeGraphics = useCallback(() => {
    setShowNodeGraphics((prev) => !prev);
  }, [setShowNodeGraphics]);

  // console.log("Global  Node Dict from Graphics :" ,globalNodeDict)

  const handleToggleNodeGraphics = () => {
    // if(showNodeGraphics)
    // {
    //     setShowNodeGraphics(!showNodeGraphics)  /////////////// toggle to remove Node graphics

    // }
    // else{

    //     // nodeDict.filter((node) =>
    //     // {

    //     // })
    //     setShowNodeGraphics(showNodeGraphics)
    // }

    setShowNodeGraphics((prev) => !prev);
  };

  useEffect(() => {
    // console.log("key is pressed..")

    const handlerKey = (e) => {
      if (e.shiftKey && (e.key === "n" || e.key === "N")) {
        // handleToggleNodeGraphics()
        handleShowNodeGraphics();
      }
    };
    window.addEventListener("keydown", handlerKey);

    return () => window.removeEventListener("keydown", handlerKey);
  }, [globalNodeDict, handleShowNodeGraphics]);

  // console.log("Global Node Dict from Node Graphics :" ,globalNodeDict)

  /////// user Token ////
  const { userId } = useAuth();

  const deleteNode = async (localArray, nodeId) => {
    const nodeToDelete = localArray.find((node) => node.id === nodeId);

    console.log("Node", nodeToDelete.id);

    if (!nodeToDelete) return localArray;

    const res = await axios.post("http://localhost:5000/api/deleteNodes", {
      phaseId: currentPhase,
      userToken: userId,
      moduleId: currentModule,
      moduleName: "XYZ",
      id: nodeId,
      node: nodeToDelete,
    });

    const data = await axios.get("http://localhost:5000/api/deleteNodes", {
      params: {
        phaseId: currentPhase,
        userToken: userId,
        moduleId: currentModule,
      },
    });
    const deleteIds = data.data.data.map((node) => node.id);

    setDeletedNodes(deleteIds);

    const updatedNodes = localArray.filter((node) => node.id !== nodeId);

    console.log("deleted Nodes  Response from Node Graphics", res);

    return updatedNodes;
  };

  ////// delete funcn ....

  const handleDelete = async (nodeId) => {
    const updated = await deleteNode(globalNodeDict, nodeId);
    setGlobalNodeDict(updated);
  };

  return (
    <>
      {/* <div>
            <button 
            onClick={handleShowNodeGraphics}
            style={{
            marginTop: "10px",
            padding: "6px 10px",
            background: "#007bff",
            border: "1px solid #ccc",
            borderRadius: "4px",
            cursor: "pointer",
            color: "white",
            fontWeight: "bold",
            // width: "100%",
            marginLeft: "5px",
          }}>
            {showNodeGraphics ? "Hide Node Graphics " : "Show Node Graphics "}

            </button>
        </div> */}

      {showNodeGraphics &&
        (Array.isArray(globalNodeDict) ? globalNodeDict : [])
          .filter(
            (node) =>
              node &&
              node.x !== undefined &&
              node.y !== undefined &&
              node.z !== undefined,
          )
          .map((node) => (
            // <group key={node.id} position={[+node.x ,+node.y , +node.z]}>

            // <Billboard follow= {true} lockX = {true} lockY = {true} lockZ = {true} position={[0.3 , 1, 0.3]}>
            // <Billboard follow >
            <Html
              key={node.id}
              position={[+node.x, +node.y + 0.8, +node.z]}
              style={{ cursor: "default" }}
              //   color="#A15DC7"
              distanceFactor={25}
              fontSize={6}
              visible={true}
            >
              <div
                className="annotation"
                onClick={(e) => {
                  e.stopPropagation();
                  if (
                    window.confirm(
                      `Are you sure want to delete the Node ${node.id} ? `,
                    )
                  ) {
                    // setGlobalNodeDict(deleteNode(globalNodeDict, node.id));
                    handleDelete(node.id);
                  }
                }}
              >
                <span style={{ color: "#760FFC" }}> {node.id}</span>
              </div>
            </Html>
            //  </Billboard>
            //  </group>
          ))}
    </>
  );
}
