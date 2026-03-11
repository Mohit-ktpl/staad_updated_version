import React, { useEffect } from "react";
import { useProperty } from "../context/Property";
// import { deleteNode } from "../Functions";
import { Instance, Instances } from "@react-three/drei";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

const DisplayNodes = () => {
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { currentPhase, setCurrentPhase } = useProperty();
  const { deletedNodes, setDeletedNodes } = useProperty([]);
  const { mezzGlobalNodeDict, setMezzGlobalNodeDict } = useProperty([]);
  const { globalBracedBayNodeDict, setGlobalBracedBayNodeDict } = useProperty(
    [],
  );
  const { bracingsNodeDict, setBracingsNodeDict } = useProperty([]);

  /////// user Token ////
  const { userId } = useAuth();

  const deleteNode = async (localArray, nodeId) => {
    const nodeToDelete = localArray.find((node) => node.id === nodeId);

    console.log("Node", nodeToDelete);

    if (!nodeToDelete) return localArray;

    const res = await axios.post("http://localhost:5000/api/deleteNodes", {
      phaseId: currentPhase,
      userToken: userId,
      moduleName: "XYZ",
      id: nodeId,
      node: nodeToDelete,
    });

    const data = await axios.get("http://localhost:5000/api/deleteNodes", {
      params: {
        phaseId: currentPhase,
        userToken: userId,
        moduleName: "XYZ",
      },
    });
    const fetchedIds = data.data.data.map((node) => node.id);
    setDeletedNodes(fetchedIds);

    const updatedNodes = localArray.filter((node) => node.id !== nodeId);

    console.log("deleted Nodes", res);

    return updatedNodes;
  };

  ////// delete funcn ....

  const handleDelete = async (nodeId) => {
    const updated = await deleteNode(globalNodeDict, nodeId);
    setGlobalNodeDict(updated);
  };

  const handleDeleteNode = (array, id) => {
    const nodes = array.filter((node) => node.id !== id);
    return nodes;
  };

  return (
    <>
      {globalNodeDict?.map((node, i) => (
        <mesh
          key={i}
          // key={`${node.id}`}
          position={[node.x, node.y, node.z]}
          onClick={() => {
            if (
              window.confirm(
                `Are you sure you want to delete the node ${node.id} ?`,
              )
            ) {
              setGlobalNodeDict(deleteNode(globalNodeDict, node.id));
              // handleDelete(node.id);
            }
          }}
        >
          <sphereGeometry args={[0.32, 32, 32]}></sphereGeometry>
          <meshStandardMaterial color="aqua"></meshStandardMaterial>
        </mesh>
      ))}

      {/* -----------Mezzanine Nodes -------- */}

      {mezzGlobalNodeDict?.map((mznode, i) => (
        <mesh
          key={i}
          // key={`${mznode.id}`}
          position={[mznode.x, mznode.y, mznode.z]}
          onClick={() => {
            if (
              window.confirm(
                `Are you sure you want to delete the node ${mznode.id} ?`,
              )
            ) {
              setMezzGlobalNodeDict(deleteNode(mezzGlobalNodeDict, mznode.id));
            }
          }}
        >
          <sphereGeometry args={[0.64, 64, 64]}></sphereGeometry>
          <meshStandardMaterial color="aqua"></meshStandardMaterial>
        </mesh>
      ))}

      {/* //-- Breast Bracing Node Dict ----- */}
      {bracingsNodeDict?.map((bNode, i) => (
        <mesh
          key={i}
          position={[bNode.x, bNode.y, bNode.z]}
          onClick={() => {
            if (
              window.confirm(
                `Are you sure you want to delete the node ${bNode.id} ?`,
              )
            ) {
              setBracingsNodeDict(handleDeleteNode(bracingsNodeDict, bNode.id));
            }
          }}
        >
          <sphereGeometry args={[0.32, 32, 32]}></sphereGeometry>
          <meshStandardMaterial color="aqua"></meshStandardMaterial>
        </mesh>
      ))}

      {/* ///Changes made here.... */}
      {/* <Instances>
        <sphereGeometry args={[0.32, 32, 32]}></sphereGeometry>
        <meshStandardMaterial color="aqua"></meshStandardMaterial>
        {globalNodeDict.map((node, i) => (
          <Instance
            key={i}
            position={[node.x, node.y, node.z]}
            onClick={() => {
              if (
                window.confirm(
                  `Are you sure you want to delete the node ${node.id} ?`
                )
              ) {
                // setIndependentNodeUiDict(deleteNode(globalNodeDict, node.id));
                setGlobalNodeDict(deleteNode(globalNodeDict, node.id));
                // handleDeleteNode(node.id)
                // console.log("Global  Node Dict after deletion of nodes :" ,globalNodeDict)
              }
            }}
          />
        ))}
      </Instances> */}
    </>
  );
};

export default DisplayNodes;

function countTheObjects(arr) {
  return arr.filter(
    (item) => item && typeof item === "object" && !Array.isArray(item),
  ).length;
}
