import React, { useState, useEffect } from "react";
import { useProperty } from "../context/Property";
import { addNewNode, deleteNode, renumberArray } from "../Functions";

const NodesUI = () => {
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { independentNodeUiDict, setIndependentNodeUiDict } = useProperty([]);

  const { updatedNodeDict, setUpdatedNodeDict } = useProperty([]);
  const { currentPhase, setCurrentPhase } = useProperty();

  const addNodeToUi = () => {
    setIndependentNodeUiDict(addNewNode(independentNodeUiDict));
  };

  const handleInputChange = (id, field, value) => {
    console.log(id);

    setIndependentNodeUiDict((prevNodes) =>
      prevNodes.map((node) =>
        node.id === id ? { ...node, [field]: Number(value) } : node
      )
    );
  };

  ///////// Delete Node Functionality ////////

  return (
    <div
      style={{
        // width: "350px", // 290px earlier
        // height: "180px",
        background: "#1e1e2f",
        color: "white",
        padding: "15px",
        // borderRadius: "8px",
        overflowY: "auto",
      }}
    >
      {/* <h2 style={{ margin: "0 0 10px 0" }}>Nodes</h2> */}

      <fieldset style={{ border: "1px solid #ccc", padding: "5px" }}>
        <legend style={{ fontWeight: "bold" }}> Nodes</legend>

        {independentNodeUiDict.map((node, i) => (
          <div
            key={node.id}
            // key={`${currentPhase}-${node.id}`}
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "10px",
            }}
          >
            <span style={{ width: "30px" }}>{i + 1}</span>

            <input
              type="number"
              placeholder="x"
              // value={node.x ?? ""}
              onChange={(e) => {
                const newValue = e.target.value;
                // flushSync(() => {
                //   handleInputChange(node.id, "x", newValue);
                // });
                handleInputChange(node.id, "x", newValue);
                // console.log(e.target.value);
              }}
              style={inputStyle}
            />

            <input
              type="number"
              placeholder="y"
              // value={node.y}
              onChange={(e) => {
                handleInputChange(node.id, "y", e.target.value);
              }}
              style={inputStyle}
            />

            <input
              type="number"
              placeholder="z"
              // value={node.z}
              onChange={(e) => {
                handleInputChange(node.id, "z", e.target.value);
              }}
              style={inputStyle}
            />

            <button
              // onClick={() => {
              //   if (
              //     window.confirm(
              //       `Are you sure you want to delete the node ${node.id} ?`
              //     )
              //   ) {
              //     // setIndependentNodeUiDict(deleteNode(independentNodeUiDict, node.id));
              //     setGlobalNodeDict(deleteNode(globalNodeDict, node.id));
              //   }
              // }}
              onClick={() => {
                if (
                  window.confirm(
                    `Are you sure want to delete the independent node ${node.id} ?`
                  )
                ) {
                  setIndependentNodeUiDict(
                    deleteNode(independentNodeUiDict, node.id)
                  );
                  // setGlobalNodeDict(deleteNode(globalNodeDict, node.id));

                  // handleDeleteNode( node.id)
                }
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "red",
                style: { inputStyle },
              }}
            >
              ✖
            </button>
          </div>
        ))}

        <button
          onClick={
            addNodeToUi

            //   () => {
            //   addNodeToUi();
            //   console.log(localNodeDict);

            //   setLocalNodeDict(addNewNode(localNodeDict));
            //   setNodeDict(localNodeDict);
            // }
          }
          style={{
            marginTop: "10px",
            padding: "8px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            // width: "100%",
            marginLeft: "5px",
          }}
        >
          +Add Node
        </button>
        {/* <div>
        <button
          style={{
            marginTop: "10px",
            padding: "8px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            // width: "100%",
            marginLeft: "5px",
          }}
          onClick={OnRefreshButtonClicked}
        >
          Refresh Button{"for Nodes "}
        </button>
      </div>  */}
      </fieldset>
    </div>
  );
};
export default NodesUI;

const inputStyle = {
  width: "80px",
  padding: "5px",
  borderRadius: "4px",
  border: "1px solid #555",
  background: "#2a2a3d",
  color: "white",
};

const selectStyle = {
  ...inputStyle,
  width: "100px",
};
