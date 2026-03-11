export function createColumnUnitDict(
  columnUiDict,
  x_dir_spacing_list,
  gridZSpacing,
) {
  const temp_column_unit_dict = [];

  let unitId = 1;

  // calculate cumulative X positions
  const xPositions = [];
  let x_val = 0;

  let isFirstFrame;
  let isLastFrame;
  for (const col of columnUiDict) {
    const spacing = Number(
      x_dir_spacing_list.find((x) => x.id === col.id)?.value ?? 0,
    );

    x_val += spacing;
    xPositions.push(x_val);
  }

  // number of bays
  const bayCount = gridZSpacing.length - 1;

  for (let bay = 1; bay <= bayCount; bay++) {
    const z1 = gridZSpacing.slice(0, bay).reduce((a, b) => a + b, 0);
    const z2 = gridZSpacing.slice(0, bay + 1).reduce((a, b) => a + b, 0);

    let frameNo = 1;

    for (let i = 0; i < columnUiDict.length; i++) {
      isFirstFrame = i === 0;
      isLastFrame = i === columnUiDict.length - 1;

      if (isFirstFrame || isLastFrame) {
        const col = columnUiDict[i];

        const x = xPositions[i];

        const startY = col.startLocation.y;
        const endY = col.endLocation.y;

        const sp1 = { x: x, y: startY, z: z1 };
        const ep1 = { x: x, y: endY, z: z1 };

        const sp2 = { x: x, y: startY, z: z2 };
        const ep2 = { x: x, y: endY, z: z2 };

        temp_column_unit_dict.push({
          unitId: unitId++,
          sp1,
          ep1,
          sp2,
          ep2,
          bayNo: bay,
          frameNo: frameNo++,
          structureType: 1,
          locationType: "side",
          splitCount: 1,
        });
      }
    }
  }

  return temp_column_unit_dict;
}

export function createRafterUnitDict(
  localRafterUiDict,
  nodeDict,
  gridZSpacing,
) {
  const temp_rafter_unit_dict = [];

  let unitId = 1;

  const bayCount = gridZSpacing.length - 1;

  for (let bay = 1; bay <= bayCount; bay++) {
    const z1 = gridZSpacing.slice(0, bay).reduce((a, b) => a + b, 0);
    const z2 = gridZSpacing.slice(0, bay + 1).reduce((a, b) => a + b, 0);

    let frameNo = 1;

    for (const rafter of localRafterUiDict) {
      const startNode = nodeDict.find((n) => n.id === rafter.startNode);
      const endNode = nodeDict.find((n) => n.id === rafter.endNode);

      if (!startNode || !endNode) continue;

      const sp1 = { x: startNode.x, y: startNode.y, z: z1 };
      const ep1 = { x: endNode.x, y: endNode.y, z: z1 };

      const sp2 = { x: startNode.x, y: startNode.y, z: z2 };
      const ep2 = { x: endNode.x, y: endNode.y, z: z2 };

      temp_rafter_unit_dict.push({
        unitId: unitId++,
        sp1,
        ep1,
        sp2,
        ep2,
        bayNo: bay,
        frameNo: frameNo++,
        structureType: 1,
        locationType: "roof",
        splitCount: 1,
      });
    }
  }

  return temp_rafter_unit_dict;
}

export function renumberBracingUnitDict(array, startValue) {
  return array.map((node, index) => ({
    ...node,
    unitId: index + startValue,
  }));
}
