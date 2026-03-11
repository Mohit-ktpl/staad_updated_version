import { useEffect, useState } from "react";
import { useProperty } from "../context/Property";

import * as THREE from "three";
import { Line } from "@react-three/drei";

export default function DisplayGridsMainCanvas() {
  const { grids, setGrids } = useProperty([]);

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
