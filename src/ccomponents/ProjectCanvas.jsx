import React, { Suspense, useEffect } from "react";
import { useProperty } from "../context/Property";
import Structure from "./Structure";
import { OrbitControls } from "@react-three/drei";
import CustomGrids from "../grids/CustomGrids";
import TransformPanel from "./TransformPanel";
import { Html, Instances, Instance } from "@react-three/drei";

const ProjectCanvas = () => {
  const { combinedData, setCombinedData } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();
  const { phaseIdForCTB, setPhaseIdForCTB } = useProperty();

  useEffect(() => {
    console.log(combinedData);
  }, [combinedData]);

  return (
    <>
      <Suspense fallback={null}>
        {combinedData?.map((data, i) => {
          const structureKey =
            data.type === "Phase"
              ? `PHASE-${String(data.phaseId)}-${String(data.subPhaseId)}`
              : `MEZZ-${String(data.mezzanineId)}-${String(data.subMezzanineId)}`;

          return (
            <Structure
              name={structureKey}
              key={i}
              // key={`${data.type}-${data.phaseId || data.mezzanineId}-${data.subPhaseId}`}
              // name={String(`${data.phaseId}-${data.subPhaseId}-${data.type}`)}
              position={[
                JSON.parse(data.origin).x,
                JSON.parse(data.origin).y,
                JSON.parse(data.origin).z,
              ]}
              rotation={[
                JSON.parse(data.rotation).x,
                JSON.parse(data.rotation).y,
                JSON.parse(data.rotation).z,
              ]}
              dict={JSON.parse(data.nodeDict)}
              mDict={JSON.parse(data.memberDict)}
              scale={1}
              phaseId={data.phaseId}
              mezzanineId={data.mezzanineId}
              subPhaseId={data.subPhaseId}
              moduleId={data.moduleId}
              type={data.type}
              subMezzanineId={data.subMezzanineId}
            />
          );
        })}
      </Suspense>
    </>
  );
};

export default ProjectCanvas;
