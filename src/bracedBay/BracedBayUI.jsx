import { useEffect, useState } from "react";
import { Plus, Minus, ChevronDown, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { useProperty } from "../context/Property";
import { addNewBreastBay } from "../Functions";

export default function BracedBayUI() {
  const { bracedBayUIDict, setBracedBayUIDict } = useProperty([
    {
      id: 1,
      bayNotext: "",
      bayNo: [],
      sideBay: false,
      roofBay: false,
      splitCount: 0,
    },
  ]);

  const { bracedBay, setBracedBay } = useProperty({ enabled: false });
  const { bayNumber, setBayNumber } = useProperty([]);
  const { onBracedClicked, setOnBracedClicked } = useProperty(false);

  // const addNewBay = () => {
  //   setBreastBayUIDict(addNewBreastBay(breastBayUIDict));
  // };

  useEffect(() => {}, [bracedBay]);

  const handleInputChange = (id, value) => {
    setBracedBayUIDict((prev) => {
      return prev.map((bay) =>
        bay.id === id ? { ...bay, bayNo: value } : bay,
      );
    });
  };

  const OnIsSideBayClicked = (id, value) => {
    setBracedBayUIDict((prev) =>
      prev.map((bay) =>
        bay.id === id ? { ...bay, sideBay: Boolean(value) } : bay,
      ),
    );
  };

  const OnIsRoofBayClicked = (id, value) => {
    setBracedBayUIDict((prev) =>
      prev.map((bay) =>
        bay.id === id ? { ...bay, roofBay: Boolean(value) } : bay,
      ),
    );
  };

  const handleToggleBracedBay = (checked) => {
    // const checked = e.target.checked;

    setBracedBay((prev) => ({
      ...prev,
      enabled: checked,
    }));

    setOnBracedClicked(true);
  };

  const OnSplitCountValueChanged = (id, value) => {
    setBracedBayUIDict((prev) =>
      prev.map((bay) =>
        bay.id === id ? { ...bay, splitCount: Number(value) } : bay,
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
      <section className="border-t border-gray-700 pt-4 pr-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium pl-2">Bracing</h3>

          {/* <input
            type="checkbox"
            className="bg-[#4E4E4E] px-2 py-1 flex-1 min-w-0 rounded-md text-xs"
            checked={bracedBay.enabled}
            onChange={(e) => {
              handleToggleBracedBay(e.target.checked);
            }}
          /> */}

          {/* {bracedBay.enabled && ( */}
          <AnimatePresence>
            {bracedBayUIDict.map((bay) => (
              <motion.div
                key={bay.id}
                {...itemAnim}
                className="bg-[#3E3E3E] p-2 rounded-lg mb-2 text-xs space-y-2 text-gray-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    placeholder="Bay Node"
                    className="bg-[#4E4E4E] px-2 py-1 flex-1 min-w-0 rounded-md text-xs"
                    value={bay.bayNotext}
                    onChange={(e) => {
                      const values = e.target.value;

                      // const values = e.target.value.trim().split(/\s+/).map(Number);
                      setBracedBayUIDict((prev) => {
                        return prev.map((b) =>
                          b.id === bay.id
                            ? {
                                ...b,
                                bayNotext: values,
                                bayNo: values
                                  .trim()
                                  .split(/\s+/)
                                  .filter((b) => b !== "" && !isNaN(b))
                                  .map(Number),
                              }
                            : b,
                        );
                      });
                    }}
                    // onKeyDown={(e) => {
                    //   if (e.key === "Enter") {
                    //     setBracedBayUIDict((prev) => {
                    //       return prev.map((b) =>
                    //         b.id === bay.id ? { ...b, bayNotext: "" } : b,
                    //       );
                    //     });
                    //   }
                    // }}
                  />
                </div>

                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <label className="text-xs w-10"> Bay Type</label>
                </div>

                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <label className="text-xs w-10"> Side </label>

                  <div
                    className={`w-4 h-4 rounded-sm border cursor-pointer flex items-center justify-center shrink-0 ${
                      bay.sideBay
                        ? "bg-[#A50000] border-[#A50000]"
                        : "border-[#CFAD00]"
                    }`}
                    onClick={() => {
                      setOnBracedClicked(true);
                      OnIsSideBayClicked(bay.id, !bay.sideBay);
                    }}
                  >
                    {bay.sideBay && (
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
                  <label className="text-xs w-10"> Roof</label>

                  <div
                    className={`w-4 h-4 rounded-sm border cursor-pointer flex items-center justify-center shrink-0 ${
                      bay.roofBay
                        ? "bg-[#A50000] border-[#A50000]"
                        : "border-[#CFAD00]"
                    }`}
                    onClick={() => {
                      setOnBracedClicked(true);
                      OnIsRoofBayClicked(bay.id, !bay.roofBay);
                    }}
                  >
                    {bay.roofBay && (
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
                {/* <div>
                    <input
                      type="text"
                      placeholder="Split Count"
                      className="bg-[#4E4E4E] px-2 py-1 flex-1 min-w-0 rounded-md text-xs"
                      value={bay.splitCount || ""}
                      onChange={(e) =>
                        OnSplitCountValueChanged(bay.id, e.target.value)
                      }
                    />
                  </div> */}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>
    </>
    // <>
    //   <section className="border-t border-gray-700 pt-4">
    //     <div className="flex justify-between items-center mb-2">
    //       <h3 className="text-sm font-medium">Breast Bay</h3>

    //       <motion.button
    //         whileHover={{ scale: 1.15 }}
    //         whileTap={{ scale: 0.75 }}
    //         onClick={addNewBay}
    //       >
    //         <Plus size={16} />
    //       </motion.button>
    //     </div>

    //     <AnimatePresence>
    //       {breastBayUIDict.map((bay) => (
    //         <motion.div
    //           key={bay.id}
    //           {...itemAnim}
    //           className="bg-[#3E3E3E] p-2 rounded-lg mb-2 text-xs space-y-2 text-gray-300"
    //         >
    //           {/* TYPE */}
    //           <div className="flex items-center justify-between gap-2">
    //             <div className="flex items-center gap-2 flex-1">
    //               <label className="text-xs w-10">Type</label>

    //               <div className="relative flex-1">
    //                 <select
    //                   className="bg-[#656565] w-full px-2 py-1 rounded-md text-xs text-gray-200 pr-8 appearance-none"
    //                   value={bay.type}
    //                   onChange={(e) =>
    //                     handleInputChangeBayType(bay.id, e.target.value)
    //                   }
    //                 >
    //                   <option value="START">Start</option>
    //                   <option value="END">End</option>
    //                   <option value="BOTH">Both</option>
    //                 </select>

    //                 <ChevronDown
    //                   size={14}
    //                   className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"
    //                 />
    //               </div>
    //             </div>

    //             <motion.button
    //               whileHover={{ scale: 1.15 }}
    //               whileTap={{ scale: 0.75 }}
    //               onClick={() => removeBay(bay.id)}
    //             >
    //               <Minus size={14} />
    //             </motion.button>
    //           </div>

    //           {/* POINT */}
    //           <div className="flex items-center gap-2">
    //             <label className="text-xs w-10">Bay No</label>

    //             <div className="flex flex-1 items-center gap-2 pr-[22px]">
    //               <input
    //                 placeholder="bay No."
    //                 className="bg-[#4E4E4E] px-2 py-1 w-1/2 rounded-md text-center text-xs"
    //                 onChange={(e) => handleInputChange(bay.id, e.target.value)}
    //               />
    //             </div>
    //           </div>
    //         </motion.div>
    //       ))}
    //     </AnimatePresence>
    //   </section>
    // </>
  );
}
