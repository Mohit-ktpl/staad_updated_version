import { Html } from "@react-three/drei";
import { useProperty } from "../context/Property";
import * as THREE from "three";
import { color } from "three/tsl";
import { useEffect, useState } from "react";
import Grids from "./DisplayGrids";
import GridsGeneration from "./GridsGeneration";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { CreateMember, CreateNodeAndMember } from "../Functions";

export default function MezzanineGrids() {
  // const { gridXSpacing, setGridXSpacing } = useProperty([]);
  // const { gridZSpacing, setGridZSpacing } = useProperty([]);
  const { mezzXSpacing, setMezzXSpacing } = useProperty([]);
  const { mezzZSpacing, setMezzZSpacing } = useProperty([]);
  const { grids, setGrids } = useProperty([]);
  const { webURL, setWebURL } = useProperty();
  const { currentMezzanine, setCurrentMezzanine } = useProperty();
  const { currentModule, setCurrentModule } = useProperty();
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);

  const { xInputMezz, setXInputMezz } = useProperty("");
  const { zInputMezz, setZInputMezz } = useProperty("");

  const { primaryDirection, setPrimaryDirection } = useProperty("X");

  const { userId } = useAuth();

  let globalNodeId = 1;
  let globalMemberId = 1;
  let nodeDict = [];
  let memberDict = [];

  ///////// Parse Input --------

  const parseGridInput = (input) => {
    return input
      .trim()
      .split(/\s+/)
      .flatMap((inp) => {
        if (inp.includes("*")) {
          const [value, count] = inp.split("*").map(Number);

          if (Number.isNaN(value) || Number.isNaN(count)) return [];

          // ------- place the value * count in input -----
          return Array(count).fill(value);
        }

        const num = Number(inp);

        return Number.isNaN(num) ? [] : [num];
      });
  };

  const OnPlaceGridsClicked = async () => {
    console.log("Grids Placing from Mezzanine");

    const xValues = parseGridInput(xInputMezz);
    const zValues = parseGridInput(zInputMezz);

    setMezzXSpacing(xValues);
    setMezzZSpacing(zValues);

    console.log("X Values after parsed", xValues);
    console.log("Z Values after parsed", zValues);

    console.log("Raw input X", xInputMezz);
    console.log("Raw input Z", zInputMezz);

    const lines = GridsGeneration(xValues, zValues);

    const parsedX = xValues.join(" ");
    const parsedZ = zValues.join(" ");

    setGrids(lines);

    //------Store data to backend ------------///
    const xIp = await axios.post(`${webURL}/api/mezzXInput`, {
      mezzanineId: currentMezzanine,
      userToken: userId,
      xInput: parsedX,
      //   xInput: xValues, ///// parsed X Input
      moduleName: "XYZ",
      moduleId: currentModule,
    });

    const zIp = await axios.post(`${webURL}/api/mezzZInput`, {
      mezzanineId: currentMezzanine,
      userToken: userId,
      zInput: parsedZ,
      moduleName: "XYZ",
      moduleId: currentModule,
    });
  };

  //------------------------

  const storeInput = async ({ xValue, zValue }) => {
    console.log("Started storing input..");
    const xValues = parseGridInput(xValue ?? xInputMezz);
    const zValues = parseGridInput(zValue ?? zInputMezz);

    setMezzXSpacing(xValues);
    setMezzZSpacing(zValues);

    console.log("X Values after parsed", xValues);
    console.log("Z Values after parsed", zValues);

    console.log("Raw input X", xInputMezz);
    console.log("Raw input Z", zInputMezz);

    const parsedX = xValues.join(" ");
    const parsedZ = zValues.join(" ");

    //------Store data to backend ------------///
    const xIp = await axios.post(`${webURL}/api/mezzXInput`, {
      mezzanineId: currentMezzanine,
      userToken: userId,
      xInput: parsedX,
      //   xInput: xValues, ///// parsed X Input
      moduleName: "XYZ",
      moduleId: currentModule,
    });

    const zIp = await axios.post(`${webURL}/api/mezzZInput`, {
      mezzanineId: currentMezzanine,
      userToken: userId,
      zInput: parsedZ,
      //   zInput: zValues, // parsed Z Input
      moduleName: "XYZ",
      moduleId: currentModule,
    });

    console.log("Finished storing input..");
  };

  return (
    <>
      <section className="border-t border-gray-700 pt-4">
        <h3 className="text-sm font-medium mb-2">Mezzanine Grid Plane</h3>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs w-4">X</span>
            <input
              type="text"
              placeholder="gridX"
              className="flex-1 bg-[#3D3D3D] text-xs px-2 py-1 rounded-md focus:outline-none"
              value={xInputMezz}
              onChange={(e) => {
                setXInputMezz(e.target.value);
                // storeInput({ xValue: value });
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs w-4">Z</span>
            <input
              type="text"
              placeholder="gridZ"
              className="flex-1 bg-[#3D3D3D] text-xs px-2 py-1 rounded-md focus:outline-none"
              value={zInputMezz}
              onChange={(e) => {
                setZInputMezz(e.target.value);
                // storeInput({ zValue: value });
              }}
            />
          </div>
          {/* <button
            className="w-full bg-[#256AFF] text-sm rounded-md py-2 hover:bg-blue-700 transition"
            onClick={OnPlaceGridsClicked}
          >
            Place the Grid
          </button> */}

          <div className="flex items-center justify-between bg-[#2E2E2E] px-2 py-2 rounded-md">
            <span className="text-xs text-gray-300">
              Primary Beam Direction
            </span>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={primaryDirection === "X"}
                  onChange={() => setPrimaryDirection("X")}
                />
                X
              </label>
            </div>

            {/* // Z CheckBox */}
            <div>
              <label className="flex items-center gap-1 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={primaryDirection === "Z"}
                  onChange={() => setPrimaryDirection("Z")}
                />
                Z
              </label>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
