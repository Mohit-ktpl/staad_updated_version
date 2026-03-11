import { useState, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  GizmoHelper,
  GizmoViewport,
  Html,
  OrthographicCamera,
  Grid,
  PerspectiveCamera,
} from "@react-three/drei";
import { useProperty } from "../../context/Property";
import { TransformControls } from "@react-three/drei";
import { state, modes } from "../../ccomponents/State";
// import { useNavigate } from "react-router-dom";

// import TopToolbar from "../../../layout/TopToolbar";
// import LeftPanel from "../../../layout/LeftPanel";
// import RightPanel from "../../../layout/RightPanel";
import CustomGrids from "../../grids/CustomGrids";
import Viewport from "../../Viewport";
import MainView from "../../ccomponents/HomeCanvasButton";
import ProjectCanvas from "../../ccomponents/ProjectCanvas";
import { useSnapshot } from "valtio";
import DisplayGrids from "../../grids/DisplayGrids";
import NodeGraphics from "../../graphics/NodeGraphics";
import MemberGraphics from "../../graphics/MemberGraphics";
import TransformPanel from "../../ccomponents/TransformPanel";
import axios from "axios";
import useMeasure from "react-use-measure";
import { Perf } from "r3f-perf";
import { useAuth } from "@clerk/clerk-react";
import { current } from "@reduxjs/toolkit";
import BracingsPanel from "../../ccomponents/BracingsPanel";

// 🔹 Simple Box for Visualization
function Box() {
  return (
    <mesh rotation={[0.4, 0.2, 0]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#00adee" />
    </mesh>
  );
}

// 🔹 Simple Grid Helper
// function Grid() {
//   return <gridHelper args={[10, 20, "#000000", "#d0d0d0"]} />;
// }

// 🔹 Safe Gizmo Component (Prevents crash)
function SafeGizmo({ marginLeft = 280 }) {
  const { controls } = useThree();
  if (!controls) return null;

  return (
    <GizmoHelper alignment="bottom-left" margin={[marginLeft + 30, 80]}>
      <GizmoViewport
        axisColors={["#ff4040", "#00c853", "#2962ff"]}
        labelColor="black"
        hideNegativeAxes
      />
    </GizmoHelper>
  );
}

////////////////// Controls Function ///////////
function Controls() {
  // Get notified on changes to state
  const snap = useSnapshot(state);
  const scene = useThree((state) => state.scene);

  const { onMainScene, setOnMainScene } = useProperty();

  const selectedObj = snap.current ? scene.getObjectByName(snap.current) : null;

  if (selectedObj && !selectedObj.parent) {
    return null;
  }

  return (
    <>
      {/* As of drei@7.13 transform-controls can refer to the target by children, or the object prop */}
      {snap.current && selectedObj && (
        <TransformControls
          showY={true}
          showX={true}
          showZ={true}
          // object={scene.getObjectByName(snap.current)}
          object={selectedObj}
          mode={modes[snap.mode]}
          rotationSnap={10}
        />
      )}
      {/* makeDefault makes the controls known to r3f, now transform-controls can auto-disable them when active */}
      <OrbitControls
        // enabled={onMainScene}
        makeDefault
        minPolarAngle={0}
        // maxPolarAngle={Math.PI / 1.75}
        // target={[0, -10, 0]}
      />
    </>
  );
}
///////////////////////

const PerspectiveScene = () => {
  return (
    <>
      <PerspectiveCamera
        makeDefault
        // position={[15, 15, 15]}
        position={[0, 5, 10]}
        fov={50}
        near={0.33}
        far={20000}
      />
    </>
  );
};

export default function ProjectPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const { onMainScene, setOnMainScene } = useProperty();
  const { combinedData, setCombinedData } = useProperty([]);
  const [ref, bounds] = useMeasure();
  const ratio = bounds.height / bounds.width;
  const frustum = 800;
  const horizonal = ratio < 1 ? frustum / ratio : frustum;
  const vertical = ratio < 1 ? frustum : frustum * ratio;

  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { grids, setGrids } = useProperty([]);

  const { currentModule, setCurrentModule } = useProperty();
  const { webURL, setWebURL } = useProperty();
  const { mezzGlobalNodeDict, setMezzGlobalNodeDict } = useProperty([]);
  const { mezzGlobalColumnDict, setMezzGlobalColumnDict } = useProperty([]);
  const { onPhase, setOnPhase } = useProperty(false);
  const { onMezzanine, setOnMezzanine } = useProperty(false);
  const { currentPhase, setCurrentPhase } = useProperty();
  const { selected, setSelected } = useProperty();
  const { phases, setPhases } = useProperty([]);
  const { mezzanine, setMezzanine } = useProperty([]);
  const { setBracingsNodeDict } = useProperty([]);
  const { setBracingsMemberDict } = useProperty([]);
  const { showBracingsPanel, setShowBracingsPanel } = useProperty(false);
  const { staadNodes, setStaadNodes } = useProperty([]);
  const { staadMembers, setStaadMembers } = useProperty([]);

  useEffect(() => {
    const saved = localStorage.getItem("sidebar");
    if (saved) setIsSidebarOpen(saved === "true");
  }, []);

  useEffect(() => {
    localStorage.setItem("sidebar", isSidebarOpen);
  }, [isSidebarOpen]);

  //////// Token Id ////////
  const { userId } = useAuth();

  // useEffect(() => {
  //   setCombinedData([]);
  // }, [onMainScene]);
  useEffect(() => {
    (async () => {
      await axios.get(`${webURL}/api/phaseReplica/resetAllPhase`);
      const res = await axios.get(
        `${webURL}/api/phaseReplica/addfirstPhaseWithCountZero`,
        {
          params: { userToken: userId, moduleId: currentModule },
        },
      );
    })();
  }, []);

  //------ useEffect for clearing all no.of phases except phase 1

  useEffect(() => {
    (async () => {
      const phaseCount = await axios.get(
        `${webURL}/api/combinedNodeAndMember/getPhaseCount`,
        {
          params: {
            moduleId: currentModule,
          },
        },
      );
      const mezzCount = await axios.get(
        `${webURL}/api/mezzCombinedData/getMezzanineCount`,
        {
          params: {
            moduleId: currentModule,
          },
        },
      );

      const count = phaseCount.data.data;
      const mzCount = mezzCount.data.data;

      const fetchedPhases = Array.from({ length: count }, (_, i) => ({
        phase: `Phase ${i + 1}`,
        id: i + 1,
      }));

      const fetchedMezz = Array.from({ length: mzCount }, (_, i) => ({
        mezzanine: `Mezzanine ${i + 1} `,
        id: i + 1,
      }));

      setPhases(fetchedPhases);
      setMezzanine(fetchedMezz);
    })();
  }, []);

  function LabeledAxes() {
    return (
      <group position={[0, 0, 0]}>
        <axesHelper args={[0.6]} />
        <Html position={[0.6, 0, 0]} center>
          <div style={{ color: "red", fontSize: "15px", cursor: "default" }}>
            X
          </div>
        </Html>
        <Html position={[0, 0.6, 0]} center>
          <div style={{ color: "green", fontSize: "15px", cursor: "default" }}>
            Y
          </div>
        </Html>
        <Html position={[0, 0, 0.6]} center>
          <div style={{ color: "blue", fontSize: "15px", cursor: "default" }}>
            Z
          </div>
        </Html>
      </group>
    );
  }
  const aspect = window.innerWidth / window.innerHeight;
  const size = 10; // Example reference size

  //////////// changes made here .......///////////

  const phaseClick = async (phaseId) => {
    //#region  made changes here ..

    setOnPhase(true);

    setOnMezzanine(false);

    try {
      setGlobalNodeDict([]);
      setGlobalColumnDict([]);
      setMezzGlobalNodeDict([]);
      setMezzGlobalColumnDict([]);
      setBracingsNodeDict([]);
      setBracingsMemberDict([]);
      setStaadNodes([]);
      setStaadMembers([]);

      const combinedNodeAndMember = await axios.get(
        `${webURL}/api/combinedNodeAndMember`,
        {
          params: {
            phaseId: phaseId,
            userToken: userId,
            moduleId: currentModule,
          },
        },
      );
      const xyz = combinedNodeAndMember.data.data;

      console.log("Fetched data from phase switch--------", xyz);

      //---------fetch bracings nodes & Members data---------
      const bracings_NodesAndMembers = await axios.get(
        `${webURL}/api/combinedNodeAndMember/fetchBracingsNAM`,
        {
          params: {
            phaseId: phaseId,
            userToken: userId,
            moduleId: currentModule,
          },
        },
      );

      const fetchedData = xyz.find(
        (item) => String(item.phaseId) === String(phaseId),
      );

      const gridsData = JSON.parse(fetchedData?.grids || "[]");
      const nodesData = JSON.parse(fetchedData?.nodeDict || "[]");
      const memberData = JSON.parse(fetchedData?.memberDict || "[]");

      const fetched_Bracings_Data = bracings_NodesAndMembers.data.data;

      const bracingsMembers = JSON.parse(
        fetched_Bracings_Data.bracingsMemberDict || "[]",
      );
      const bracingsNodes = JSON.parse(
        fetched_Bracings_Data.bracingsNodeDict || "[]",
      );

      const deletedData = await axios.get(`${webURL}/api/deleteNodes`, {
        params: {
          phaseId: phaseId,
          userToken: userId,
          moduleId: currentModule,
        },
      });

      const data = await axios.get(`${webURL}/api/deleteMemebers`, {
        params: {
          phaseId: phaseId,
          userToken: userId,
          moduleId: currentModule,
        },
      });

      const deletedNodes = deletedData.data.data.map((node) => node.id);
      const deletedMembers = data.data.data.map((col) => col.id);

      const filteredNodes = nodesData.filter(
        (n) => !deletedNodes.includes(n.id),
      );

      let filteredMembers;

      filteredMembers = memberData.filter(
        (m) => !deletedMembers.includes(m.id),
      );

      setGlobalColumnDict(filteredMembers);
      setGlobalNodeDict(filteredNodes);
      setGrids(gridsData);

      setBracingsMemberDict(bracingsMembers);
      setBracingsNodeDict(bracingsNodes);

      //#endregion
    } catch (error) {
      console.error("Error fetching phase data:", error);
    }
  };
  useEffect(() => {
    phaseClick(1);
    setCurrentPhase(1);
    setSelected("Phase");
  }, []);

  ///////////////////////////

  return (
    <div
      style={{
        position: "absolute", // Break out of any flow issues
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
      }}
    >
      <div id="ui-root"></div>

      {/* 🧭 Left Panel */}
      {/* <LeftPanel
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      /> */}

      {/* 🎥 3D Canvas */}
      <div className="absolute inset-0">
        {/* ////Contextual Transorm Button  // */}

        {onMainScene && <TransformPanel />}
        {showBracingsPanel && onPhase && !onMainScene && <BracingsPanel />}

        {!onMainScene && (
          <Canvas
            camera={{ position: [15, 15, 15], fov: 60, near: 0.33, far: 800 }}
            // orthographic
            // camera={{
            //   left: (-aspect * size) / 2,
            //   right: (aspect * size) / 2,
            //   top: size / 2,
            //   bottom: -size / 2,
            //   position: [0, 15, 0],
            //   fov: 60,
            //   near: 0.1,
            //   far: 300,
            // }}
            style={{ background: "white" }}
          >
            <ambientLight intensity={0.6} />
            <directionalLight position={[4, 4, 4]} />

            {/* <Grid /> */}
            {/* <Box /> */}
            <Viewport />
            <NodeGraphics />
            <MemberGraphics />

            <OrbitControls makeDefault enableDamping={true} />

            <SafeGizmo marginLeft={300} />
          </Canvas>
        )}

        {
          ///////////////////////////////////////////////////
          <Canvas
            camera={{ position: [15, 15, 15], fov: 50, near: 0.33, far: 20000 }}
            // orthographic
            // camera={{
            //   position: [15, 15, 15],
            //   left: -window.innerWidth / 2,
            //   right: window.innerWidth / 2,
            //   top: window.innerHeight / 2,
            //   bottom: -window.innerHeight / 2,
            //   near: 0.1, // For Ortho, near can be negative to see objects "behind" the camera
            //   far: 1000,
            //   zoom: 50,
            // }}
          >
            {" "}
            <ambientLight intensity={0.3} />
            <directionalLight position={[3, 3, 3]}></directionalLight>
            <Perf position=" top-right" />
            <ProjectCanvas />
            {/* <DisplayGrids /> */}
            <Grid
              renderOrder={-1} // Ensures the grid is rendered behind other objects
              position={[0, -0.01, 0]} // Slightly below the origin
              infiniteGrid // Makes the grid appear infinite
              sectionSize={50} // Size of each major grid section
              sectionColor={"black"} // Color of major grid lines
              sectionThickness={0.7} // Thickness of major grid lines
              cellSize={5} // Size of each minor grid cell
              cellColor={"#302f2fff"} // Color of minor grid lines
              cellThickness={0.7} // Thickness of minor grid lines
              fadeDistance={5000} // Distance at which the grid starts to fade
              fadeStrength={2} // How strongly the grid fades out
            />
            {<Controls />}
          </Canvas>
        }
      </div>

      {/* 🧩 Top Toolbar */}
      {/* <TopToolbar /> */}
      {/* 🧩 Right Panel */}
      {/* <RightPanel /> */}
      {/* 💧 Watermark */}
      <div className="absolute bottom-[25px] right-[330px] text-[10px] text-gray-500 text-left leading-tight select-none">
        <div>Powered by Kosoku ❤️</div>
        <div>Engineered and developed in India 🇮🇳</div>
      </div>
    </div>
  );
}
