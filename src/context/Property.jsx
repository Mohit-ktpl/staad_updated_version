import { createContext, useContext, useState } from "react";
// import OnRefreshButton from "../RefreshButton";

const PropertyContext = createContext({});
export const PropertyProvider = (props) => {
  const [globalNodeDict, setGlobalNodeDict] = useState([]); ///global node
  const [nodeDictReplicated, setNodeDictReplicated] = useState([]);
  const [independentNodeUiDict, setIndependentNodeUiDict] = useState([]); /////////node ui dict
  const [columnUiDict, setcolumnUiDict] = useState([]); //////colm Ui
  const [globalColumnDict, setGlobalColumnDict] = useState([]); /// global column
  const [memberDictReplicated, setMemberDictReplicated] = useState([]);
  const [localColNodeDict, setLocalColNodeDict] = useState([]);

  const [localMemberDict, setLocalMemberDict] = useState([]);
  const [updatedNodeDict, setUpdatedNodeDict] = useState([]);
  const [newUpdatedNodeDict, setNewUpdatedDict] = useState([]);
  const [newLocalMemberDict, setNewLocalMemberDict] = useState([]);
  const [indepedentMemberUI, setIndependentMemberUI] = useState([]);
  const [indepedentMemberDict, setIndependentMemberDict] = useState([]);

  ///Rafter///
  const [globalRafterDict, setGlobalRafterDict] = useState([]);
  const [localRafterDictReplicated, setLocalRafterDictReplicated] = useState(
    [],
  );
  const [localRafterUi, setLocalRafterUi] = useState([]);
  const [rafterNodeDict, setRafterNodeDict] = useState([]);
  const [replicatedrafterNodeDict, setReplicatedRafterNodeDict] = useState([]);

  ///////////////Tie Member/////////
  const [tieMembers, setTieMembers] = useState([]);
  const [tieMemberUiDict, setTieMemberUiDict] = useState([]);

  let [gridXSpacing, setGridXSpacing] = useState([]);
  let [gridZSpacing, setGridZSpacing] = useState([]);
  const [grids, setGrids] = useState([]);
  //////////////////
  const [x_dir_spacing_list, setXDirSpacingList] = useState([]);

  const [showNodeGraphics, setShowNodeGraphics] = useState(false);
  const [showMemberGraphics, setShowMemberGraphics] = useState(false);
  const [updatedMap, setUpdatedMap] = useState({});

  const clearColumns = () => setGlobalColumnDict([]);
  const clearNodes = () => setGlobalNodeDict([]);

  ///////////////////MainScene
  const [onMainScene, setOnMainScene] = useState(false);

  ///////////////////instances
  const [instances, setInstances] = useState([]);
  const [phaseCount, setPhaseCount] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(1);
  const [phases, setPhases] = useState([{ phase: "Phase 1", id: 1 }]);

  const [xInput, setXInput] = useState("");
  const [zInput, setZInput] = useState("");
  //============//////////
  let [xValues, setXValues] = useState();
  let [zValues, setZValues] = useState();

  const [combinedData, setCombinedData] = useState([]);
  const [phaseId, setPhaseId] = useState();
  const [phaseView, setPhaseView] = useState(true);

  /////////////////////////////
  const [phaseIdForCTB, setPhaseIdForCTB] = useState("");
  const [subPhaseIdForCTB, setSubPhaseIdForCTB] = useState();
  const [deletedNodes, setDeletedNodes] = useState([]);
  const [deletedMembers, setDeletedMemebers] = useState([]);
  const [clearAllClicked, setClearAllClicked] = useState(false);
  const [createBtnClicked, setCreateBtnClicked] = useState(false);
  const [userModules, setUserModules] = useState([]);
  const [currentModule, setCurrentModule] = useState();
  const [staadNodes, setStaadNodes] = useState([]);
  const [staadMembers, setStaadMembers] = useState([]);
  const [webURL, setWebURL] = useState("http://localhost:5000");
  const [mezzanine, setMezzanine] = useState([]);
  const [currentMezzanine, setCurrentMezzanine] = useState(1);
  const [onMezzanine, setOnMezzanine] = useState(false);
  const [primaryDirection, setPrimaryDirection] = useState("X");
  const [xInputMezz, setXInputMezz] = useState("");
  const [zInputMezz, setZInputMezz] = useState("");
  const [mezzXSpacing, setMezzXSpacing] = useState([]);
  const [mezzZSpacing, setMezzZSpacing] = useState([]);
  const [mezzGlobalNodeDict, setMezzGlobalNodeDict] = useState([]);
  const [mezzGlobalColumnDict, setMezzGlobalColumnDict] = useState([]);
  const [onPhase, setOnPhase] = useState(false);
  const [sceneMode, setSceneMode] = useState(""); // "PHASE" || "MEZZANINE"
  const [mezzanineIdForCTB, setMezzanineIdForCTB] = useState("");
  const [importClick, setImportClick] = useState(false);
  const [selected, setSelected] = useState();
  const [bracedBayUIDict, setBracedBayUIDict] = useState([
    {
      id: 1,
      bayNotext: "",
      bayNo: [],
      sideBay: false,
      roofBay: false,
      splitCount: 0,
    },
  ]);
  const [bracedBay, setBracedBay] = useState({ enabled: false });
  const [bayNumber, setBayNumber] = useState([]);

  const [onBracedClicked, setOnBracedClicked] = useState(false);
  const [subMezzIdForCTB, setSubMezzIdforCTB] = useState();

  const [endWallColumnsUIDict, setEndWallColumnsDict] = useState([
    {
      id: 1,
      endWallText: "",
      endWallArrInput: [],
      start: false,
      end: false,
    },
  ]);
  const [showBracingsPanel, setShowBracingsPanel] = useState(false);
  const [selectedBracings, setSelectedBracings] = useState([
    { id: 1, type: "", start_point: 0, end_point: 0, bayNo: [] },
  ]);

  let [globalNodeId, setGlobalNodeId] = useState(1);
  let [globalMemberId, setglobalMemberId] = useState(1);

  const [bracingsMeta, setBracingsMeta] = useState([]);
  const [bracingsNodeDict, setBracingsNodeDict] = useState([]);
  const [bracingsMemberDict, setBracingsMemberDict] = useState([]);
  const [splittedBracingsDict, setSplittedBracingsDict] = useState([]);

  const [bracingUnitDict, setBracingUnitDict] = useState([]);
  const [tempBracingUnit, setTempBracingUnit] = useState([]);

  const [tempBraceUiDict, setTempBraceUiDict] = useState([]);
  const [tempBayNoArr, setTempBayNoArr] = useState([]); /// currently set to avoid reset
  const [bayNumberArr, setBayNumberArr] = useState([]); /// currently set
  const [splitCountDict, setSplitCountDict] = useState([]); /// currently set

  //////////////////////////////////

  return (
    <PropertyContext.Provider
      value={{
        phaseIdForCTB,
        setPhaseIdForCTB,
        subPhaseIdForCTB,
        setSubPhaseIdForCTB,
        globalNodeDict,
        setGlobalNodeDict,
        globalColumnDict,
        setGlobalColumnDict,
        columnUiDict,
        setcolumnUiDict,
        localMemberDict,
        setLocalMemberDict,
        updatedNodeDict,
        setUpdatedNodeDict,
        newUpdatedNodeDict,
        setNewUpdatedDict,
        newLocalMemberDict,
        setNewLocalMemberDict,
        localColNodeDict,
        setLocalColNodeDict,
        independentNodeUiDict,
        setIndependentNodeUiDict,
        globalRafterDict,
        setGlobalRafterDict,
        localRafterUi,
        setLocalRafterUi,
        tieMembers,
        setTieMembers,
        tieMemberUiDict,
        setTieMemberUiDict,
        gridXSpacing,
        setGridXSpacing,
        gridZSpacing,
        setGridZSpacing,
        grids,
        setGrids,
        x_dir_spacing_list,
        setXDirSpacingList,
        showNodeGraphics,
        setShowNodeGraphics,
        nodeDictReplicated,
        setNodeDictReplicated,
        memberDictReplicated,
        setMemberDictReplicated,
        localRafterDictReplicated,
        setLocalRafterDictReplicated,
        rafterNodeDict,
        setRafterNodeDict,
        replicatedrafterNodeDict,
        setReplicatedRafterNodeDict,
        showMemberGraphics,
        setShowMemberGraphics,
        indepedentMemberUI,
        setIndependentMemberUI,
        indepedentMemberDict,
        setIndependentMemberDict,
        clearColumns,
        clearNodes,
        onMainScene,
        setOnMainScene,
        instances,
        setInstances,
        phaseCount,
        setPhaseCount,
        currentPhase,
        setCurrentPhase,
        phases,
        setPhases,
        xInput,
        setXInput,
        zInput,
        setZInput,
        combinedData,
        setCombinedData,
        phaseId,
        setPhaseId,
        phaseView,
        setPhaseView,
        updatedMap,
        setUpdatedMap,
        deletedNodes,
        setDeletedNodes,
        deletedMembers,
        setDeletedMemebers,
        clearAllClicked,
        setClearAllClicked,
        createBtnClicked,
        setCreateBtnClicked,
        userModules,
        setUserModules,
        currentModule,
        setCurrentModule,
        staadNodes,
        setStaadNodes,
        staadMembers,
        setStaadMembers,
        webURL,
        setWebURL,
        mezzanine,
        setMezzanine,
        currentMezzanine,
        setCurrentMezzanine,
        xValues,
        setXValues,
        zValues,
        setZValues,
        onMezzanine,
        setOnMezzanine,
        primaryDirection,
        setPrimaryDirection,
        xInputMezz,
        setXInputMezz,
        zInputMezz,
        setZInputMezz,
        mezzXSpacing,
        setMezzXSpacing,
        mezzZSpacing,
        setMezzZSpacing,
        mezzGlobalNodeDict,
        setMezzGlobalNodeDict,
        mezzGlobalColumnDict,
        setMezzGlobalColumnDict,
        onPhase,
        setOnPhase,
        sceneMode,
        setSceneMode,
        mezzanineIdForCTB,
        setMezzanineIdForCTB,
        importClick,
        setImportClick,
        selected,
        setSelected,
        bracedBayUIDict,
        setBracedBayUIDict,
        bracedBay,
        setBracedBay,
        bayNumber,
        setBayNumber,

        onBracedClicked,
        setOnBracedClicked,
        subMezzIdForCTB,
        setSubMezzIdforCTB,
        endWallColumnsUIDict,
        setEndWallColumnsDict,
        showBracingsPanel,
        setShowBracingsPanel,
        selectedBracings,
        setSelectedBracings,
        globalNodeId,
        setGlobalNodeId,
        globalMemberId,
        setglobalMemberId,
        bracingsMeta,
        setBracingsMeta,
        bracingsNodeDict,
        setBracingsNodeDict,
        bracingsMemberDict,
        setBracingsMemberDict,
        splittedBracingsDict,
        setSplittedBracingsDict,
        bracingUnitDict,
        setBracingUnitDict,
        tempBracingUnit,
        setTempBracingUnit,
        tempBraceUiDict,
        setTempBraceUiDict,
        tempBayNoArr,
        setTempBayNoArr,
        bayNumberArr,
        setBayNumberArr,
        splitCountDict,
        setSplitCountDict,
      }}
    >
      {props.children}
    </PropertyContext.Provider>
  );
};

export const useProperty = () => {
  const context = useContext(PropertyContext);
  return context;
};
