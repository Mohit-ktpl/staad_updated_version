import { createSlice, ReducerType } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";

const initialState = {
  structureTransFormMap: {},
};

///////// afer the slice creation..redux toolkit internally generates...
// {
//     type:"phaseTransForm/setPhaseTarnsform",
//     payload:{...}
// }

export const structureTransFormSlice = createSlice({
  initialState,
  name: "structureTransform",
  reducers: {
    // setStructureTransForm: (state, action) => {
    //   const { phaseId, subPhaseId, position, rotation } = action.payload;

    //   const key = `${phaseId} - ${subPhaseId}`;
    //   state.structureTransFormMap[key] = {
    //     phaseId,
    //     subPhaseId,
    //     position: { x: position.x, y: position.y, z: position.z },
    //     rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
    //   };
    // },
    setStructureTransForm: (state, action) => {
      const {
        phaseId,
        mezzanineId,
        type,
        subPhaseId,
        subMezzanineId,
        position,
        rotation,
      } = action.payload;

      const key =
        type === "Phase"
          ? `${phaseId} - ${subPhaseId}`
          : `${mezzanineId} - ${subMezzanineId}`;

      state.structureTransFormMap[key] = {
        phaseId,
        mezzanineId,
        type,
        subPhaseId,
        subMezzanineId,
        position: { x: position.x, y: position.y, z: position.z },
        rotation: { x: rotation.x, y: rotation.y, z: rotation.z },
      };
    },

    deleteStructure: (state, action) => {
      const { phaseId, mezzanineId, type, subPhaseId, subMezzanineId } =
        action.payload;
      // const { phaseId, subPhaseId } = action.payload;

      // const key = `${phaseId} - ${subPhaseId}`;
      const key =
        type === "Phase"
          ? `${phaseId} - ${subPhaseId}`
          : `${mezzanineId} - ${subMezzanineId}`;

      delete state.structureTransFormMap[key];
    },
  },

  ////////////
});
// const state = store.getState();  can do this only in main/index.js
// console.log("Structure map after", state.structureTransFormMap);

export const { setStructureTransForm, deleteStructure } =
  structureTransFormSlice.actions;
// export default structureTransFormSlice.reducer;
export const structureTransFormReducer = structureTransFormSlice.reducer;

//////////// this is both :  setStructureTransForm
// ----A Reducer
// .. ---action creator
