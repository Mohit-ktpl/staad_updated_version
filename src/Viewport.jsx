import React from "react";
import DisplayNodes from "./nodes/DisplayNodes";
// import DisplayColumns from "./columns/DisplayColumns"
import DisplayRafters from "./rafters/DisplayRafters";
import DisplayGrids from "./grids/DisplayGrids";
import NewDisplayColms from "./columns/NewDisplayColms";
import DisplayTieMembers from "./tieMember/DisplayTieMembers";

const Viewport = () => {
  return (
    <>
      <DisplayNodes />
      {/* <DisplayColumns /> */}
      {/* <DisplayRafters /> */}
      <DisplayGrids />
      <NewDisplayColms />
      {/* <DisplayTieMembers/> */}
    </>
  );
};

export default Viewport;
