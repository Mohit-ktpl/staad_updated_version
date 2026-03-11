import React from "react";
import { useEffect, useState } from "react";
import { useProperty } from "../context/Property";

import * as THREE from "three";
// import GetParsedDistanceList from '../kskHelper/GetParsedDistanceList';

const GridsGeneration = (gridXSpacing, gridZSpacing) => {
  // const { gridXSpacing, setGridXSpacing } = useProperty([]);
  // const { gridZSpacing, setGridZSpacing } = useProperty([]);

  // const {grids , setGrids} = useProperty([])
  // const {showGrids , setShowGrids} = useProperty(false)

  // let [gridXArray , setGridXArray] = useState([])
  // let [gridZArray , setGridZArray] = useState([])

  let gridExtensionX = 1;
  let gridExtensionZ = 1;
  let gridExtension = 1;
  let gridLength = 0;
  let gridWidth = 0;

  let gridXSpaceSum = parseFloat(gridXSpacing);
  let gridZSpaceSum = parseFloat(gridZSpacing);

  ///////////////   ///////////////
  //  gridXArray = GetParsedDistanceList(gridXSpacing)
  //  gridZArray = GetParsedDistanceList(gridZSpacing)

  for (let thisZval of gridZSpacing) {
    gridLength += thisZval;
  }

  for (let thisZval of gridXSpacing) {
    gridWidth += thisZval;
  }

  const lines = [];

  for (let i = 0; i < gridXSpacing.length; i++) {
    gridXSpaceSum += gridXSpacing[i];

    // const startPoint = new THREE.Vector3(gridXSpaceSum ,0 , -1 * gridExtension)
    // const endPoint = new THREE.Vector3( gridXSpaceSum ,0 , gridExtension + gridLength  )

    lines.push({
      startPoint: [gridXSpaceSum, 0, -1 * gridExtensionX],
      // startPoint : [gridXSpaceSum - gridExtension ,0 , -0.01 * gridExtensionX] ,

      endPoint: [gridXSpaceSum, 0, gridExtension + gridLength],
      // endPoint: [gridXSpaceSum - gridExtension ,0 , gridExtension + gridLength ],

      color: "#949494",
    });
  }

  for (let i = 0; i < gridZSpacing.length; i++) {
    gridZSpaceSum += gridZSpacing[i];

    // const startPoint = new THREE.Vector3(-1 * gridExtension ,0 ,gridZSpaceSum)
    // const endPoint = new THREE.Vector3(  gridExtension + gridWidth ,0 , gridZSpaceSum  )

    lines.push({
      startPoint: [-1 * gridExtensionZ, 0, gridZSpaceSum],
      endPoint: [gridExtension + gridWidth, 0, gridZSpaceSum],
      color: "#949494",
    });
  }

  // setGrids(lines)

  //  console.log("XSpacing:" , gridXSpaceSum)
  //  console.log("ZSpacing:" , gridZSpaceSum)

  return lines;

  // return(
  //     <>
  //     {
  //         grids.map((line,index) =>
  //         {
  //             return(
  //                  <line key={index}
  //                 points= {[line.startPoint , line.endPoint]}
  //                 color={line.color}>

  //                 </line>

  //             )

  //         })
  //     }

  //     </>
  // )
};

export default GridsGeneration;
