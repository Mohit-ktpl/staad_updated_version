import { useEffect, useState } from "react";
import { useProperty } from "../context/Property";

import * as THREE from "three";
import { Line } from "@react-three/drei";

export default function DisplayGrids() {
  //     const { gridXSpacing, setGridXSpacing } = useProperty([]);
  //     const { gridZSpacing, setGridZSpacing } = useProperty([]);

  const { grids, setGrids } = useProperty([]);

  //     const {showGrids , setShowGrids} = useProperty(false)

  //     // const {OnPlaceGridsClicked , setOnPlaceGridsClicked} = useProperty([])

  //     useEffect(() =>
  //     {

  //     let gridExtension = 1
  //     let gridLength = 0
  //     let gridWidth = 0

  //    let gridXSpaceSum = parseInt(gridXSpacing)
  //    let gridZSpaceSum = parseInt(gridZSpacing)

  //    for(let thisXval of gridXSpacing)
  //    {
  //     gridLength += thisXval ;

  //    }

  //     for(let thisZval of gridZSpacing)
  //    {
  //     gridWidth += thisZval ;

  //    }

  //     const lines = []

  //    for(let i =0 ; i<gridXSpacing.length ;i++)
  //    {
  //      gridXSpaceSum += gridXSpacing[i]

  //     const startPoint = new THREE.Vector3(gridXSpaceSum ,0 , -1 * gridExtension)
  //     const endPoint = new THREE.Vector3( gridXSpaceSum ,0 , gridExtension + gridLength  )

  //     // const points = [startPoint,endPoint]
  //     // const geometry = new THREE.BufferGeometry().setFromPoints(points)

  //     // const lineMaterial = new THREE.LineBasicMaterial({color : "red"})

  //     // const gridXline = new THREE.Line(geometry , lineMaterial)

  //     // const scene = new THREE.Scene()
  //     // scene.add(gridXline)

  //     lines.push({
  //         startPoint : [gridXSpaceSum ,0 , -1 * gridExtension] ,
  //         endPoint: [gridXSpaceSum ,0 , gridExtension + gridLength ],
  //         color: "red"
  //     })

  //     console.log("Line is getting drawn..")

  //    }

  //    for(let i =0 ; i<gridZSpacing.length ;i++)
  //    {
  //      gridZSpaceSum += gridZSpacing[i]

  //     const startPoint = new THREE.Vector3(-1 * gridExtension ,0 ,gridZSpaceSum)
  //     const endPoint = new THREE.Vector3(  gridExtension + gridWidth ,0 , gridZSpaceSum  )

  //     // const points = [startPoint,endPoint]
  //     // const geometry = new THREE.BufferGeometry().setFromPoints(points)

  //     // const lineMaterial = new THREE.LineBasicMaterial({color : "red"})

  //     // const gridXline = new THREE.Line(geometry , lineMaterial)

  //     // const scene = new THREE.Scene()
  //     // scene.add(gridXline)

  //     lines.push({
  //         startPoint : [-1 * gridExtension ,0 ,gridZSpaceSum] ,
  //         endPoint : [gridExtension + gridWidth ,0 , gridZSpaceSum  ],
  //         color: "red"
  //     })

  //     console.log("Line is getting drawn..")
  //    }

  //     setGrids(lines)

  //  console.log("XSpacing:" , gridXSpaceSum)
  //  console.log("ZSpacing:" , gridZSpaceSum)

  //     } , [gridXSpacing, gridZSpacing ,setGrids])

  if (!grids || grids.length === 0) return null;
  return (
    <>
      {grids &&
        grids.map((line, index) => (
          <Line
            key={index}
            points={[line.startPoint, line.endPoint]}
            color={line.color}
            // color={line.color}
            lineWidth={1}
            dashed={true}
            dashSize={2}
            gapSize={1}
            dashScale={5}
          />
        ))}
    </>
  );
}

///////////////// /////
