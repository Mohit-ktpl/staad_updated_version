
import React, { useCallback, useEffect, useState } from 'react'
import { Text } from "@react-three/drei"
import { useProperty } from "../context/Property";


export default function ColumnNodesGraphics()
{
//   const {showNodeGraphics , setShowNodeGraphics} = useProperty(false)
const [showColNodeGraphics , setShowColNodeGraphics] = useState(false)
const {nodeDict, setNodeDict} = useProperty([]);
const { localColNodeDict, setLocalColNodeDict } = useProperty([]);
  

 ////////////////// Node Graphics functionality /////////// 

 /////////// wrapping setShowNodeGraphics() in its own callbcak funcn.. /////////// 

 const handleShowNodeGraphics = useCallback(() =>
{
    setShowColNodeGraphics((prev) => !prev)

}, [setShowColNodeGraphics])


 const handleToggleNodeGraphics = () =>
    {
        
        setShowColNodeGraphics((prev) => !prev)


    }
    
useEffect(() =>
{
    // console.log("key is pressed..from Col Node Graphics")

    const handlerKey = (e) =>
    {
        if(e.shiftKey && (e.key === 'c' || e.key === 'C'))
        {
            // handleToggleNodeGraphics()
            handleShowNodeGraphics()

        }

    }
    window.addEventListener("keydown" ,handlerKey)

    return () => window.removeEventListener("keydown", handlerKey)

}, [nodeDict , handleShowNodeGraphics ])


    return(
        <>
        {
            showColNodeGraphics && 
            (
                localColNodeDict.filter((col)  => col.x && col.y && col.z).map((col) =>
                (
                    <Text
                    key={col.id}
                    position={[+col.x ,
                        +col.y + 0.5 ,
                        +col.z
                    ]} 
                    color= "black"
                    fontSize={0.3}
                    visible = {true}>

                    {col.id}
                    </Text>
                ))
               
            )

        }

        

        </>
    )

}

