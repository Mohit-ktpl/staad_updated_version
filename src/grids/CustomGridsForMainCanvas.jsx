import { Html } from "@react-three/drei";
import { useProperty } from "../context/Property";
import * as THREE from "three";
import { color } from "three/tsl";
import { useEffect, useState } from "react";
import Grids from "./DisplayGrids";
import GridsGeneration from "./GridsGeneration";

export default function CustomGridsForMainCanvas() {
  const { gridXSpacing, setGridXSpacing } = useProperty([]);
  const { gridZSpacing, setGridZSpacing } = useProperty([]);
  const { grids, setGrids } = useProperty([]);

  // const { xInput, setXInput } = useProperty("");
  // const { zInput, setZInput } = useProperty("");
  const [xInput, setXInput] = useState(
    "0 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10",
  );
  const [zInput, setZInput] = useState(
    "0 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10 10",
  );

  const OnPlaceGridsClicked = () => {
    const xValues = xInput.trim().split(/\s+/).map(Number);
    const zValues = zInput.trim().split(/\s+/).map(Number);

    setGridXSpacing(xValues);
    setGridZSpacing(zValues);

    const lines = GridsGeneration(xValues, zValues);

    setGrids(lines);
  };

  return (
    <>
      <section className="border-t border-gray-700 pt-4">
        <h3 className="text-sm font-medium mb-2">Canvas Grid Plane</h3>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs w-4">X</span>
            <input
              type="text"
              // placeholder="0 30800"
              placeholder="gridX"
              className="flex-1 bg-[#3D3D3D] text-xs px-2 py-1 rounded-md focus:outline-none"
              value={xInput}
              // value= {gridXSpacing}
              onChange={(e) => setXInput(e.target.value)}
              // onChange={(e) => setGridXSpacing(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs w-4">Z</span>
            <input
              type="text"
              // placeholder="0 7500 7500 8000 7500 7500"
              placeholder="gridZ"
              className="flex-1 bg-[#3D3D3D] text-xs px-2 py-1 rounded-md focus:outline-none"
              value={zInput}
              // value = {gridZSpacing}
              onChange={(e) => setZInput(e.target.value)}
              // onChange={(e) => setGridZSpacing(e.target.value)}
            />
          </div>
          <button
            className="w-full bg-[#256AFF] text-sm rounded-md py-2 hover:bg-blue-700 transition"
            onClick={OnPlaceGridsClicked}
          >
            Place the Grid
          </button>
        </div>
      </section>
    </>
  );
}
