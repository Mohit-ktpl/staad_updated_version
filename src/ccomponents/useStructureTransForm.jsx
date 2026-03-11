import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { setStructureTransForm } from "../slices/structureTransFormSlice";
import { useEffect } from "react";

export const useStructureTransForm = () => {
  const dispatch = useDispatch();

  const structureMap = useSelector(
    (state) => state.structure.structureTransFormMap,
  );

  useEffect(() => {
    // console.log("Structure map from USEEFfct", structureMap);
  }, [structureMap]);

  // const SavePositionAndRotation = (phaseId, subPhaseId, position, rotation) => {
  //   dispatch(
  //     setStructureTransForm({
  //       phaseId,
  //       subPhaseId,
  //       position: { x: position.x, y: position.y, z: position.z },
  //       rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
  //     }),
  //   );
  // };
  const SavePositionAndRotation = (
    phaseId,
    mezzanineId,
    type,
    subPhaseId,
    subMezzanineId,
    position,
    rotation,
  ) => {
    dispatch(
      setStructureTransForm({
        phaseId,
        mezzanineId,
        type,
        subPhaseId,
        subMezzanineId,
        position: { x: position.x, y: position.y, z: position.z },
        rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
      }),
    );
  };

  // console.log("Structure map", structureMap);

  return {
    SavePositionAndRotation,
    structureMap,
  };
};
