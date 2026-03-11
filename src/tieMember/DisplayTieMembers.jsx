import React from "react";
import { useProperty } from "../context/Property";
import * as THREE from "three";
import { DeleteTie } from "../Functions";

export default function DisplayTieMembers() {
    
    const { tieMembers ,setTieMembers} = useProperty([]);
    const {gridZSpacing , setGridZSpacing} = useProperty([])
  const { tieMemberUiDict ,  setTieMemberUiDict} = useProperty([]) ;


    
//    console.log("Tie Members :" ,tieMembers)

 /////////// delete Tie Member //////////////
   const handleDeleteTie = (TieId) => {
    const updatedTieMembers = tieMembers.filter((tie) => tie.id !== TieId);
    //  const renumbered = updatedTieMembers.map((tie, index) => ({
    //   ...tie,
    //   id: index + 1,
    // }));
    setTieMembers(updatedTieMembers);
    // setTieMemberUiDict(updatedTieMembers)
  };

    return(
        <>
            {/* {tieMembers.map((tie) => (
                <group key={tie.id}>
                    <line
                    geometry = {[tie.startLocation , tie.endLocation]}>

                    </line>
                    
                </group>
            ))} */}

            {tieMembers.map((tie ,i) => 
            {
                const points =  [new THREE.Vector3(tie.startLocation.x ,tie.startLocation.y ,tie.startLocation.z) ,
                    new THREE.Vector3(tie.endLocation.x , tie.endLocation.y , tie.endLocation.z)

            ]

            const geometry = new THREE.BufferGeometry().setFromPoints(points)

            return(
               
                <line 
                geometry = {geometry} 
                // onClick={() => 
                // {
                //     if(window.confirm (`Are you sure want to delete Tie Member ${tie.id} ? `))
                //     {
                //         // handleDeleteTie(tie.id)
                //         setTieMembers(DeleteTie(tieMembers ,tie.id))
                //         // setTieMemberUiDict(DeleteTie(tieMemberUiDict ,tie.id))
                //     }
                // }
                // }
                >
                    <lineBasicMaterial color= "blue">
                    </lineBasicMaterial>

                </line>

            )
            })}
        </>
    )
}