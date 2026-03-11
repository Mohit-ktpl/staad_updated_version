import { useProperty } from "../../context/Property";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { i } from "framer-motion/client";

const projects = Array.from({ length: 12 });

export default function UserModules() {
  const { userModules } = useProperty([]);
  const { setCurrentModule } = useProperty();
  const { setGlobalNodeDict } = useProperty([]);
  const { setGlobalColumnDict } = useProperty([]);
  const { setCombinedData } = useProperty([]);
  const { phases, setPhases } = useProperty([]);
  const { bracedBay, setBracedBay } = useProperty({ enabled: false });

  const navigate = useNavigate();
  const { userId } = useAuth();

  const time = new Date();

  const clearPrevData = () => {
    setGlobalColumnDict([]);
    setGlobalNodeDict([]);
    setCombinedData([]);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 max-h-130 overflow-y-scroll">
      {userModules.map((module, index) => (
        <div
          key={index}
          className=" rounded-xl p-4 hover:bg-[#343434] hover:cursor-pointer transition"
          onClick={() => {
            setCurrentModule(module.moduleId);
            navigate(`/project/${module.moduleId}`);
            setBracedBay({ enabled: false });
            clearPrevData();
            // console.log("Phase after click", module);
          }}
        >
          {/* Thumbnail */}
          <div className="h-[185px]  bg-white rounded-lg mb-2" />

          {/* Title */}
          <h3 className="text-sm font-medium">
            KTPL – Staad Model {`Module ${module.moduleId}`}
          </h3>

          {/* Meta */}
          <p className="text-xs text-gray-400 mt-1">
            {new Date().toLocaleTimeString()}
          </p>

          {/* <button
            onClick={() => {
              setCurrentPhase(phase.id);
              console.log("Phase id", phase.id);
            }}
          ></button> */}
        </div>
      ))}
    </div>
  );
}
