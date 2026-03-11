import {
  Home,
  LayoutGrid,
  List,
  ChevronDown,
  Search,
  Download,
  Plus,
} from "lucide-react";
import { useState } from "react";
import ImportOverlay from "../../../components/ImportOverlay";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { useProperty } from "../../../context/Property";

export default function MenuBar() {
  const navigate = useNavigate();

  //---- User Token --
  const { userId } = useAuth();

  const [showImportModal, setShowImportModal] = useState(false);
  const { globalNodeDict, setGlobalNodeDict } = useProperty([]);
  const { globalColumnDict, setGlobalColumnDict } = useProperty([]);
  const { grids, setGrids } = useProperty([]);
  const { currentPhase, setCurrentPhase } = useProperty();

  const [showCreateModule, setshowCreateModule] = useState([]);
  const { createBtnClicked, setCreateBtnClicked } = useProperty(false);
  const { phases, setPhases } = useProperty([]);
  const { userModules, setUserModules } = useProperty([]);
  const { currentModule, setCurrentModule } = useProperty();
  const { staadNodes, setStaadNodes } = useProperty([]);
  const { staadMembers, setStaadMembers } = useProperty([]);
  const { webURL, setWebURL } = useProperty();

  function handleFileImport(file) {
    console.log("File Imported:", file.name, file);
    alert(`File "${file.name}" imported successfully!`);
  }

  //#region File Import

  const parseStaadFile = (inputFile) => {
    console.log("Parsing STAAD file...");

    const lines = String(inputFile)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l !== ""); //// empty entries

    const nodes = [];
    const members = [];
    const nodeMap = {};

    let type = null;
    let parsedMembers;

    for (let line of lines) {
      if (line.startsWith("*")) continue;

      if (line.startsWith("JOINT COORDINATES")) {
        console.log("Entered in Joint Part");
        type = "NODES";
        continue;
      }

      if (line.startsWith("MEMBER INCIDENCES")) {
        type = "MEMBERS";
        continue;
      }

      // Stop parsing
      if (
        line.startsWith("START") ||
        line.startsWith("SUPPORTS") ||
        line.startsWith("LOAD") ||
        line.startsWith("FINISH")
      ) {
        type = null;
        continue;
      }

      // -----------------  Nodes -----------------
      if (type === "NODES") {
        const nodesEntries = line.split(";");

        for (const node of nodesEntries) {
          const nodesData = node.trim();

          if (!nodesData) continue;

          const parts = nodesData.split(/\s+/).map(Number);

          if (parts.length === 4 && !parts.some(isNaN)) {
            const [id, x, y, z] = parts; ///// ......parts = line.split(/\s+/).map(Number)

            nodes.push({ id, x, y, z });

            nodeMap[id] = { id, x, y, z };
          }
        }
      }

      // ----------------- MEMBERS ----------------
      if (type === "MEMBERS") {
        const memberEntries = line.split(";");
        for (const member of memberEntries) {
          const memberData = member.trim();

          if (!member) continue;

          const parts = memberData.split(/\s+/).map(Number);

          if (parts.length === 3 && !parts.some(isNaN)) {
            const [id, start, end] = parts; ///// ......parts = line.split(/\s+/).map(Number)

            members.push({ id, start, end });
          }
        }
      }
    }

    // ----------------- Parsed MEMBER  -----------------
    parsedMembers = members.map((m) => {
      const startNode = nodeMap[m.start];
      const endNode = nodeMap[m.end];

      if (!startNode || !endNode) return null;

      return {
        id: m.id,
        type: setTypeOfMember(startNode, endNode),
        startLocation: startNode,
        endLocation: endNode,
      };
    });

    setGlobalNodeDict(nodes);
    setGlobalColumnDict(parsedMembers);

    console.log("Members:", parsedMembers);

    return { nodes, members: parsedMembers };
  };

  const setTypeOfMember = (start, end) => {
    if (start.x === end.x && start.z === end.z) return "COLUMN";

    if (start.y === end.y) return "TIE";
    else return "RAFTER";
  };

  ////------ STAAD Parsing ----
  const handleOnFileSelection = async (file) => {
    console.log("Entered in Import File Function....");
    setGlobalNodeDict([]);
    setGlobalColumnDict([]);
    setGrids([]);
    // setXInput("");
    // setZInput("");

    try {
      const fileText = await file.text();
      const parsedStaadData = parseStaadFile(fileText);

      console.log("Phase Id", currentPhase);

      ///----------- store data in backend ----------
      const nodes = parsedStaadData.nodes;
      const members = parsedStaadData.members;

      console.log("Nodes", nodes);
      console.log("Members", members);

      console.log("Grids", grids);

      const response = await axios.post(`${webURL}/api/combinedNodeAndMember`, {
        phaseId: currentPhase,
        userToken: userId,
        moduleName: "XYZ",
        // moduleId: `${userId}-${currentPhase}`,
        moduleId: currentModule,
        memberDict: JSON.stringify(members) || "",
        nodeDict: JSON.stringify(nodes) || "",
        grids: JSON.stringify(grids) || "",
        origin: JSON.stringify({ x: 0, y: 0, z: 0 }),
        rotation: JSON.stringify({ x: 0, y: 0, z: 0 }) || "",
        subPhaseId: 0,
      });

      console.log("Response", response);

      ///----------Set Staad Nodes & Members  -----
      setStaadNodes(nodes);
      setStaadMembers(members);

      navigate("/project");
    } catch (err) {
      console.error("File read error:", err);
    }
  };

  //#endregion

  const addUserModule = () => {
    const currentModuleId = userModules.length + 1;
    setUserModules((m) => [
      ...m,
      {
        userToken: userId,
        // id: m.length + 1,
        moduleId: currentModuleId,
        moduleName: "XYZ",
      },
    ]);

    setCurrentModule(currentModule);

    //----------- Store Modules in Backend -----
    const storeModuleInBackend = async () => {
      try {
        const response = await axios.post(`${webURL}/api/modules`, {
          userToken: userId,
          // id: userModules.length + 1,
          moduleId: currentModuleId,
          moduleName: "XYZ",
        });

        console.log(
          "Module  Response & Current Module id:",
          currentModule,
          response,
        );
      } catch (error) {
        console.error("Error creating module:", error);
      }
    };

    storeModuleInBackend();

    console.log(" Current Module id *******------------", currentModuleId);
  };

  // ---- Fetch User Modules from backend ----

  const fetchUserModules = async () => {
    const moduleId = userModules.length + 1;
    console.log("Module------------", moduleId);

    const res = await axios.get(`${webURL}/api/modules`, {
      params: {
        userToken: userId,
      },
    });

    // const res = await axios.get("http://localhost:5000/api/modules", {
    //   params: {
    //     userToken: userId,
    //     moduleName: "XYZ",
    //     moduleId: moduleId,
    //   },
    // });

    setUserModules(res.data.data);

    console.log("Fetched Response from Home Btn", res.data.data);
  };

  // console.log("Current Module from User Module", userModules);
  // console.log("Current Module Id", currentModule);

  return (
    <div className="w-full flex items-center justify-between px-6 py-4">
      {/* LEFT SECTION */}
      <div className="flex items-center gap-3">
        {/* Home */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#477BB9] text-white">
          <Home
            size={18}
            onClick={() => {
              fetchUserModules();
            }}
          />
          <span className="font-medium">Home</span>
        </div>

        {/* View toggle */}
        <div className="flex rounded-lg bg-[#2F2F2F] overflow-hidden">
          <button className="p-3 hover:bg-[#3A3A3A]">
            <LayoutGrid size={18} className="text-white" />
          </button>
          <button className="p-3 hover:bg-[#3A3A3A]">
            <List size={18} className="text-white" />
          </button>
        </div>

        {/* Sort by */}
        <button className="flex items-center gap-2 px-4 py-3 rounded-lg bg-[#2F2F2F] text-white hover:bg-[#3A3A3A]">
          <span>Sort by</span>
          <ChevronDown size={16} />
        </button>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search"
            className="w-[420px] pl-10 pr-4 py-3 rounded-lg bg-[#2F2F2F] text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#3B82F6]"
          />
        </div>

        {/* Import */}
        <button
          className="flex items-center gap-2 px-4 py-3 rounded-lg border border-gray-400 text-white hover:bg-[#2F2F2F]"
          onClick={() => setShowImportModal(true)}
        >
          <Download size={18} />
          <span>Import</span>
        </button>

        {/* Create */}
        <button
          className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[#256AFF] text-white hover:bg-[#1D4ED8]"
          onClick={() => {
            setCurrentModule(currentModule);
            addUserModule();
            console.log("Module id on Create btn", currentModule);
          }}
        >
          <Plus size={18} />
          <span>Create</span>
        </button>
      </div>

      <AnimatePresence>
        {showImportModal && (
          <ImportOverlay
            onClose={() => setShowImportModal(false)}
            // onFileSelected={handleFileImport}
            onFileSelected={handleOnFileSelection}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
