// import {
//   SignedIn,
//   SignedOut,
//   SignInButton,
//   UserButton,
// } from "@clerk/clerk-react";

// export default function App() {
//   return (
//     <header>
//       <SignedOut>
//         <SignInButton />
//       </SignedOut>
//       <SignedIn>
//         <UserButton />
//       </SignedIn>
//     </header>
//   );
// }

import React from "react";
import { Canvas } from "@react-three/fiber";
import AppRouter from "./app/router";
import MainView from "./ccomponents/HomeCanvasButton";
import { useProperty } from "./context/Property";

export default function App() {
  const { onMainScene, setOnMainScene } = useProperty();

  return (
    <>
      <AppRouter />

      {/* {onMainScene && (
        <Canvas
          camera={{ position: [15, 15, 15], fov: 60, near: 0.33, far: 300 }}
        >
          {" "}
          <ambientLight intensity={0.3} />
          <directionalLight position={[3, 3, 3]}></directionalLight>
          <MainView />
        </Canvas>
      )} */}
    </>
  );
}
