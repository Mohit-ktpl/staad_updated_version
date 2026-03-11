import React from "react";
import { useProperty } from "../context/Property";
import * as THREE from "three";
import { DeleteRafter } from "../Functions";

const DisplayRafters = () => {
  const {  globalRafterDict,  setGlobalRafterDict } = useProperty([]);
  const { localRafterDictReplicated, setLocalRafterDictReplicated } = useProperty([])
  const {localRafterUi, setLocalRafterUi} = useProperty([]);


    // Delete row 
  const handleDeleteRafter = (rafterId) => {

    const updatedRafters = globalRafterDict.filter((rafter) => rafter.id !== rafterId);
    // const renumberedRafters = updatedRafters.map((rafter, index) => ({
    //   ...rafter,
    //   id: index + 1,
    // }));

    setGlobalRafterDict(updatedRafters);
    setLocalRafterUi(updatedRafters)
  };

  const geometry = (start, end) => {
    return new THREE.BufferGeometry().setFromPoints([start, end]);
  };

  return (
    <>
      {globalRafterDict.map((rafter) => {
        return (
          <group key={`${rafter.id}`} 
           onClick={() => 
                {
                  if(window.confirm(`Are you sure want to delete the rafter ${rafter.id} ? `))
                  {
                    // handleDeleteRafter(rafter.id)
                    setGlobalRafterDict(DeleteRafter(globalRafterDict, rafter.id))
                  }
                }
                }
                >
            <>
              <line
                geometry={geometry(rafter.startLocation, rafter.endLocation)}

               
              >
                <lineBasicMaterial color="blue" />
              </line>
               
            </>
          </group>
        );
      })}
      {localRafterDictReplicated.map((rafter) => {
        return (
          <group key={`${rafter.id}`} 
           onClick={() => 
                {
                  if(window.confirm(`Are you sure want to delete the rafter ${rafter.id} ? `))
                  {
                    // handleDeleteRafter(rafter.id)
                    setLocalRafterDictReplicated(DeleteRafter(localRafterDictReplicated, rafter.id))


                  }
                }
                }
                >
            <>
              <line
                geometry={geometry(rafter.startLocation, rafter.endLocation)}

                
              >
                <lineBasicMaterial color="blue" />
              </line>
                
            </>
          </group>
        );
      })}
    </>
  );
};

export default DisplayRafters;
