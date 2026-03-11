import { useState } from "react";
import { Plus, Minus, ChevronDown, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { useProperty } from "../context/Property";
import { addNewTieMember, DeleteTie } from "../Functions";

export default function TieMemberUI() {
  const { tieMemberUiDict, setTieMemberUiDict } = useProperty([]);
  const { tieMembers, setTieMembers } = useProperty([]);

  const addNewTieMemberToUI = () => {
    setTieMemberUiDict(addNewTieMember(tieMemberUiDict));
  };

  const handleInputChange = (id, value) => {
    setTieMemberUiDict((prev) => {
      return prev.map((tie) =>
        tie.id === id ? { ...tie, nodeNo: Number(value) } : tie
      );
    });
  };

  const addItem = (list, setList) => setList([...list, { id: Date.now() }]);

  const removeItem = (id, list, setList) =>
    setList(list.filter((item) => item.id !== id));

  const itemAnim = {
    initial: { opacity: 0, scale: 0.9, y: -6 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.85, y: -6 },
    transition: { duration: 0.18, ease: "easeOut" },
  };

  return (
    <>
      <section className="border-t border-gray-700 pt-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">TIE Members</h3>

          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.75 }}
            onClick={addNewTieMemberToUI}
          >
            <Plus size={16} />
          </motion.button>
        </div>

        <AnimatePresence>
          {tieMemberUiDict.map((tie) => (
            <motion.div
              key={tie.id}
              {...itemAnim}
              className="bg-[#3D3D3D] p-2 rounded-lg mb-2 text-xs flex justify-between items-center"
            >
              <label>Node No.</label>

              <input
                type="text"
                placeholder="Node"
                className="bg-[#4E4E4E] px-2 py-1 rounded-md w-[65%] text-xs"
                value={tie.nodeNo || ""}
                onChange={(e) => handleInputChange(tie.id, e.target.value)}
              />

              <motion.button
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.75 }}
                onClick={() => {
                  setTieMemberUiDict(DeleteTie(tieMemberUiDict, tie.id));
                  setTieMembers(DeleteTie(tieMembers, tie.id));
                }}
              >
                <Minus size={14} />
              </motion.button>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>
    </>
  );
}
