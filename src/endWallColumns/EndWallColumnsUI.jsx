import { useEffect, useState } from "react";
import { Plus, Minus, ChevronDown, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { useProperty } from "../context/Property";

export default function EndWallColumnsUI() {
  const { endWallColumnsUIDict, setEndWallColumnsDict } = useProperty([
    { id: 1, endWallText: "", endWallArrInput: [], start: false, end: false },
  ]);

  const handleInputChange = (id, value) => {
    setEndWallColumnsDict((prev) => {
      return prev.map((col) =>
        col.id === id ? { ...col, endWallArrInput: value } : col,
      );
    });
  };

  const OnIsStartColumnClicked = (id, value) => {
    setEndWallColumnsDict((prev) =>
      prev.map((col) =>
        col.id === id ? { ...col, start: Boolean(value) } : col,
      ),
    );
  };

  const OnIsEndColumnClicked = (id, value) => {
    setEndWallColumnsDict((prev) =>
      prev.map((col) =>
        col.id === id ? { ...col, end: Boolean(value) } : col,
      ),
    );
  };

  //   const handleToggleBracedBay = (checked) => {
  //     setBracedBay((prev) => ({
  //       ...prev,
  //       enabled: checked,
  //     }));

  //     setEndWallColumnsDict(true);
  //   };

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
          <h3 className="text-sm font-medium">EndWall Columns</h3>

          {
            <AnimatePresence>
              {endWallColumnsUIDict.map((col) => (
                <motion.div
                  key={col.id}
                  {...itemAnim}
                  className="bg-[#3E3E3E] p-2 rounded-lg mb-2 text-xs space-y-2 text-gray-300"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      placeholder="input"
                      className="bg-[#4E4E4E] px-2 py-1 flex-1 min-w-0 rounded-md text-xs"
                      value={col.endWallText}
                      onChange={(e) => {
                        const values = e.target.value;

                        // const values = e.target.value.trim().split(/\s+/).map(Number);
                        setEndWallColumnsDict((prev) => {
                          return prev.map((c) =>
                            c.id === col.id
                              ? {
                                  ...c,
                                  endWallText: values,
                                  endWallArrInput: values
                                    .trim()
                                    .split(/\s+/)
                                    .map(Number),
                                }
                              : c,
                          );
                        });
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <label className="text-xs w-10"> End Wall</label>
                  </div>

                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <label className="text-xs w-10"> Start </label>

                    <div
                      className={`w-4 h-4 rounded-sm border cursor-pointer flex items-center justify-center shrink-0 ${
                        col.start
                          ? "bg-[#A50000] border-[#A50000]"
                          : "border-[#CFAD00]"
                      }`}
                      onClick={() => {
                        OnIsStartColumnClicked(col.id, !col.start);
                      }}
                    >
                      {col.start && (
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
                  </div>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <label className="text-xs w-10"> End</label>

                    <div
                      className={`w-4 h-4 rounded-sm border cursor-pointer flex items-center justify-center shrink-0 ${
                        col.end
                          ? "bg-[#A50000] border-[#A50000]"
                          : "border-[#CFAD00]"
                      }`}
                      onClick={() => {
                        OnIsEndColumnClicked(col.id, !col.end);
                      }}
                    >
                      {col.end && (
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
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          }
        </div>
      </section>
    </>
  );
}
