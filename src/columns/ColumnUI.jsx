import { useState } from "react";
import { Plus, Minus, ChevronDown, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { useProperty } from "../context/Property";
import { addNewColumn } from "../Functions";

export default function ColumnUI() {
  const { columnUiDict, setcolumnUiDict } = useProperty([]);
  const { localColNodeDict, setLocalColNodeDict } = useProperty([]);
  const { x_dir_spacing_list, setXDirSpacingList } = useProperty([]);

  const addNewColumnToUI = () => {
    const updated = addNewColumn(
      columnUiDict,
      localColNodeDict,
      setLocalColNodeDict,
    );
    setcolumnUiDict(updated);
  };

  const handleInputChangeForColumnX = (id, value) => {
    const num = Number(value);

    // if (!/^\d*\.?\d*$/.test(value)) return;

    setXDirSpacingList((prev) => {
      const inputIndex = prev.findIndex((xInput) => xInput.id === id);

      if (inputIndex !== -1) {
        const updatedInput = [...prev];
        // updatedInput[inputIndex] = [...prev , Number(value)]
        updatedInput[inputIndex] = {
          ...updatedInput[inputIndex],
          value: num,
          // type: id.type,
        };

        return updatedInput;
      }
      // return [...prev , Number(value)]
      return [...prev, { id: id, value: num }];
    });

    //////////////////////////////////////////////////

    const colNow = columnUiDict.find((c) => c.id === id);
    // const columnType = colNow?.type.toUpperCase().Trim() ; ////// column type
    const startNodeId = colNow?.startNodeId;
    const endNodeId = colNow?.endNodeId;

    setcolumnUiDict((prev) => {
      const prevCol = prev.find((c) => c.id === id - 1);
      const prevX = prevCol?.startLocation?.x ?? 0;

      const nextX = num + prevX;
      // const nextX = prevCol?.startLocation?.x ? + num : num

      return prev.map((col) =>
        col.id === id
          ? {
              ...col,
              startLocation: {
                ...(col.startLocation ?? { x: 0, y: 0, z: 0 }),
                x: nextX,
              },
              endLocation: {
                ...(col.endLocation ?? { x: 0, y: 0, z: 0 }),
                x: nextX,
              },
            }
          : col,
      );
    });
  };
  ////////////////////////////////////////////

  //////////////////////////////////////////////////
  const handleInputChangeForColumnY = (id, value) => {
    const num = Number(value);
    const colNow = columnUiDict.find((c) => c.id === id);
    const endNodeId = colNow?.endNodeId;

    setcolumnUiDict((prev) =>
      prev.map((col) =>
        col.id === id
          ? {
              ...col,

              endLocation: {
                ...(col.endLocation ?? { x: 0, y: 0, z: 0 }),
                y: num,
              },
            }
          : col,
      ),
    );
  };
  ////////////////////////////////////////////

  const HandleInputChangeColumnType = (id, value) => {
    setcolumnUiDict((prev) =>
      prev.map((col) =>
        col.id === id
          ? {
              ...col,
              type: value,
            }
          : col,
      ),
    );
  };

  const addItem = (list, setList) => setList([...list, { id: Date.now() }]);

  const removeItem = (id, list, setList) => {
    setList(list.filter((item) => item.id !== id));
  };

  const removeColumn = (id) => {
    setcolumnUiDict((prev) => prev.filter((col) => col.id !== id));

    setXDirSpacingList((prev) =>
      prev.filter((x) => Number(x.id) !== Number(id)),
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
      <section className="border-t border-gray-700 pt-4">
        <div className="flex justify-between items-center mb-2 text-white">
          <h3 className="text-sm font-medium">Column</h3>

          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.75 }}
            // onClick={() => addItem(columnUiDict, setcolumnUiDict)}
            onClick={addNewColumnToUI}
          >
            <Plus size={16} />
          </motion.button>
        </div>

        <AnimatePresence>
          {columnUiDict.map((column) => (
            <motion.div
              key={column.id}
              {...itemAnim}
              className="bg-[#3E3E3E] p-2 rounded-lg mb-2 text-xs space-y-2 text-gray-300"
            >
              {/* TYPE */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1">
                  <label className="text-xs w-10">Type</label>

                  <div className="relative flex-1">
                    <select
                      className="bg-[#656565] w-full px-2 py-1 rounded-md text-xs text-gray-200 pr-8 appearance-none"
                      value={column.type}
                      // value= {updatedColumns[index].type}
                      onChange={(e) =>
                        HandleInputChangeColumnType(column.id, e.target.value)
                      }
                    >
                      <option value="COLUMN">Column</option>
                      <option value="RIDGE/EAVE">Ridge/Eave</option>
                    </select>

                    <ChevronDown
                      size={14}
                      className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"
                    />
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.75 }}
                  // onClick={() =>
                  //   removeItem(
                  //     column.id,
                  //     columnUiDict,
                  //     setcolumnUiDict
                  //   )
                  // }
                  onClick={() => removeColumn(column.id)}
                >
                  <Minus size={14} />
                </motion.button>
              </div>

              {/* POINT */}
              <div className="flex items-center gap-2">
                <label className="text-xs w-10">Point</label>

                <div className="flex flex-1 items-center gap-2 pr-[22px]">
                  <input
                    inputMode="decimal"
                    placeholder="X"
                    className="bg-[#4E4E4E] px-2 py-1 w-1/2 rounded-md text-center text-xs"
                    value={
                      x_dir_spacing_list?.find(
                        (x) => Number(x.id) === Number(column.id),
                      )?.value ?? ""
                    }
                    // value={column.startLocation?.x || ""}
                    onChange={(e) =>
                      handleInputChangeForColumnX(column.id, e.target.value)
                    }
                  />
                  <input
                    inputMode="decimal"
                    placeholder="Y"
                    className="bg-[#4E4E4E] px-2 py-1 w-1/2 rounded-md text-center text-xs"
                    value={column.endLocation?.y || ""}
                    // value={updatedColumns[index].endLocation?.y || 0}
                    onChange={(e) =>
                      handleInputChangeForColumnY(column.id, e.target.value)
                    }
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </section>
    </>
  );
}
