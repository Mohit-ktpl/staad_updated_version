import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useProperty } from "../context/Property";
import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

export default function DeletedEntitiesPanel() {
  const { deletedNodes, setDeletedNodes } = useProperty([]);
  const { currentPhase, setCurrentPhase } = useProperty();
  const { deletedMembers, setDeletedMemebers } = useProperty([]);
  const { clearAllClicked, setClearAllClicked } = useProperty(false);
  const { currentModule, setCurrentModule } = useProperty();
  const { webURL, setWebURL } = useProperty();

  ///------ user token ---///
  const { userId } = useAuth();

  const onRestoreMember = (id) => {
    setDeletedMemebers((prev) => prev.filter((m) => m.id !== id));
  };

  const onRestoreNode = (id) =>
    setDeletedNodes((prev) => prev.filter((n) => n.id !== id));

  const onClearAll = async (phaseId, moduleId) => {
    setDeletedMemebers([]);
    setDeletedNodes([]);

    //---- delete data from backend---

    const node = await axios.delete(
      `${webURL}/api/deleteNodes/deleteNodesByPhaseId`,
      {
        params: {
          // phaseId: currentPhase,
          phaseId: phaseId,
          userToken: userId,
          // moduleId: currentModule,
          moduleId: moduleId,
        },
      },
    );
    const members = await axios.delete(
      `${webURL}/api/deleteMemebers/deleteMembersByPhaseId`,
      {
        params: {
          // phaseId: currentPhase,
          phaseId: phaseId,
          userToken: userId,
          // moduleId: currentModule,
          moduleId: moduleId,
        },
      },
    );

    console.log("Deleted nodes from backend..", node);
    console.log("Deleted Members from backend..", members);
  };

  // console.log("Fetched data from Delted File", currentPhase, deletedNodes);

  return (
    <div className="border-t border-gray-700">
      <div className="mt-1 text-white p-3">
        {/* SECTION TITLE */}
        <h3 className="text-[14px] font-regular mb-3">Deleted Entities</h3>
        <hr className="border-gray-700 mb-3" />

        {/* PHASE HEADER */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-[15px] font-medium">{`Phase - ${currentPhase}`}</span>

          {/* {phases.map((phase) => (
            <button key={phase.id} onClick={() => setSelectedPhase(phase)}>
              {phase.phase}
            </button>
          ))} */}

          <button
            onClick={() => {
              onClearAll(currentPhase, currentModule);
              setClearAllClicked(true);
            }}
            className="text-[12px] text-red-400 border border-red-400 px-3 py-[3px] rounded-md hover:bg-red-500/20 transition"
          >
            Clear All
          </button>
        </div>

        <div className="max-h-[200px] overflow-y-auto scrollbar-hide pr-1 space-y-4">
          {/* MEMBERS BLOCK */}
          <div className="bg-[#3A3A3A] rounded-xl p-4">
            <h4 className="text-sm mb-2">Members</h4>

            {/* Header */}
            <div className="grid grid-cols-3 text-xs text-gray-300 border-b border-gray-600 pb-1 mb-2">
              <span>Id</span>
              <span>Type</span>
              <span>Restore</span>
            </div>

            {/* Row container — scroll only inside rows */}
            <div className="max-h-[80px] overflow-y-auto scrollbar-hide space-y-2">
              <AnimatePresence>
                {deletedMembers.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">
                    No deleted members
                  </p>
                ) : (
                  deletedMembers.map((m) => (
                    <motion.div
                      key={m.id}
                      // key={`Member-${m.id}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="grid grid-cols-3 text-sm text-gray-200 py-1 border-b border-gray-700"
                    >
                      <span>{m.id}</span>
                      <span>{m.type}</span>

                      <button
                        onClick={() => {
                          onRestoreMember(m.id);
                          console.log("M - Id", m.id);
                        }}
                        className="text-[11px] ml-auto flex items-center gap-1 px-2 py-[3px] rounded-md hover:bg-gray-600 transition"
                      >
                        <RotateCcw size={12} />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* NODES BLOCK */}
          <div className="bg-[#3A3A3A] rounded-xl p-4">
            <h4 className="text-sm mb-2">Node</h4>

            {/* Header */}
            <div className="grid grid-cols-2 text-xs text-gray-300 border-b border-gray-600 pb-1 mb-2">
              <span>Id</span>
              <span className="text-right pr-3">Restore</span>
            </div>

            {/* Row container — scroll only rows */}
            <div className="max-h-[80px] overflow-y-auto no-scrollbar space-y-2 text-[#ffffff]">
              <AnimatePresence>
                {deletedNodes.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">
                    No deleted nodes
                  </p>
                ) : (
                  deletedNodes.map((id) => (
                    <motion.div
                      key={id}
                      // key={`Node-${id}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="grid grid-cols-2 text-sm text-gray-200 py-1 border-b border-gray-700"
                    >
                      <span>{id}</span>

                      <button
                        onClick={() => onRestoreNode(id)}
                        className="text-[11px] ml-auto flex items-center gap-1 px-2 py-[3px] rounded-[3px] hover:bg-gray-600 transition"
                      >
                        <RotateCcw size={12} />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        {/* END FIXED HEIGHT WRAPPER */}
      </div>
    </div>
  );
}
