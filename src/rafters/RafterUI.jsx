import { useState } from "react";
import { Plus, Minus, ChevronDown, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { useProperty } from "../context/Property";
import {
  addNewRafter,
  nextIdFrom,
  renumberArray,
  DeleteRafter,
} from "../Functions";

export default function RafterUI() {
  const { localRafterUi,setLocalRafterUi } = useProperty([]);
  const { globalRafterDict, setGlobalRafterDict } = useProperty([]);
  const { x_dir_spacing_list, setXDirSpacingList } = useProperty([]);

  const addNewRafterToUI = () => {
    if (localRafterUi.length < x_dir_spacing_list.length - 1) {
      const id = nextIdFrom(localRafterUi);

      const newNode = {
        id,
        startIsHeight: false,
        startNode: 0,
        endIsHeight: false,
        endNode: 0,
      };
      const updatedNodes = [...localRafterUi, newNode];
      setLocalRafterUi(updatedNodes);
      setGlobalRafterDict(addNewRafter(globalRafterDict));
    }
  };

  /////////////////////////////////////////////////////////////
  const OnIsHieghtStartNodeClicked = (id, value) => {
    setLocalRafterUi((prevNodes) =>
      prevNodes.map((node) =>
        node.id === id ? { ...node, startIsHeight: Boolean(value) } : node,
      ),
    );
  };
  /////////////////////////////////////////////////////////////
  const OnIsHieghtEndNodeClicked = (id, value) => {
    // console.log(id, value);
    setLocalRafterUi((prevNodes) =>
      prevNodes.map((node) =>
        node.id === id ? { ...node, endIsHeight: Boolean(value) } : node,
      ),
    );
  };
  /////////////////////////////////////////////////////////////
  const OnStartInputValueChanged = (id, value) => {
    setLocalRafterUi((prevNodes) =>
      prevNodes.map((node) =>
        node.id === id ? { ...node, startNode: Number(value) } : node,
      ),
    );
  };
  /////////////////////////////////////////////////////////////
  const OnEndInputValueChanged = (id, value) => {
    // console.log(id, value);
    setLocalRafterUi((prevNodes) =>
      prevNodes.map((node) =>
        node.id === id ? { ...node, endNode: Number(value) } : node,
      ),
    );
  };
  /////////////////////////////////////////////////////////////

  const addItem = (list, setList) => setList([...list, { id: Date.now() }]);

  const removeItem = (id, list, setList) =>
    setList(list.filter((item) => item.id !== id));

  const toggleCheckbox = (id, list, setList, key) => {
    setList(
      list.map((item) =>
        item.id === id ? { ...item, [key]: !item[key] } : item,
      ),
    );
  };

  const itemAnim = {
    initial: { opacity: 0, scale: 0.9, y: -6 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.85, y: -6 },
    transition: { duration: 0.18, ease: "easeOut" },
  };

  return (
    <>
      {/* RAFTER SECTION */}
      <section className="border-t border-gray-700 pt-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">Rafter</h3>

          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.75 }}
            onClick={addNewRafterToUI}
          >
            <Plus size={16} />
          </motion.button>
        </div>

        <AnimatePresence>
          {localRafterUi.map((rafter) => (
            <motion.div
              key={rafter.id}
              {...itemAnim}
              className="bg-[#3E3E3E] p-2 rounded-lg mb-2 text-xs space-y-2"
            >
              {/* START */}
              <div className="flex justify-between items-center gap-2">
                <label className="w-10">Start</label>

                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div
                    className={`w-4 h-4 rounded-sm border cursor-pointer flex items-center justify-center shrink-0 ${
                      rafter.startIsHeight
                        ? "bg-[#A50000] border-[#A50000]"
                        : "border-[#CFAD00]"
                    }`}
                    onClick={() =>
                      OnIsHieghtStartNodeClicked(
                        rafter.id,
                        !rafter.startIsHeight,
                      )
                    }
                  >
                    {rafter.startChecked && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        stroke="white"
                        strokeWidth="3"
                        fill="none"
                        className="w-3 h-3"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder="Node"
                    className="bg-[#4E4E4E] px-2 py-1 flex-1 min-w-0 rounded-md text-xs"
                    value={rafter.startNode || ""}
                    onChange={(e) =>
                      OnStartInputValueChanged(rafter.id, e.target.value)
                    }
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.75 }}
                  onClick={() =>
                    removeItem(rafter.id, localRafterUi, setLocalRafterUi)
                  }
                >
                  <Minus size={14} />
                </motion.button>
              </div>

              {/* END */}
              <div className="flex justify-between items-center gap-2">
                <label className="w-10">End</label>

                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div
                    className={`w-4 h-4 rounded-sm border cursor-pointer flex items-center justify-center shrink-0 ${
                      rafter.endIsHeight
                        ? "bg-[#A50000] border-[#A50000]"
                        : "border-[#CFAD00]"
                    }`}
                    // onClick={() =>
                    //   toggleCheckbox(
                    //     rafter.id,
                    //     localRafterUi,
                    //     setLocalRafterUi,
                    //     "endChecked"
                    //   )
                    // }
                    onClick={() =>
                      OnIsHieghtEndNodeClicked(rafter.id, !rafter.endIsHeight)
                    }
                  >
                    {rafter.endChecked && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        stroke="white"
                        strokeWidth="3"
                        fill="none"
                        className="w-3 h-3"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>

                  <input
                    type="text"
                    placeholder="Height"
                    className="bg-[#4E4E4E] px-2 py-1 flex-1 min-w-0 rounded-md text-xs"
                    value={rafter.endNode || ""}
                    onChange={(e) =>
                      OnEndInputValueChanged(rafter.id, e.target.value)
                    }
                  />
                </div>

                <div className="w-[14px]"></div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>
    </>
  );
}
