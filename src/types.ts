export type ProjectStatus = '已立项' | '研发中' | '已完成';
export type MoleculeStatus = '待分配' | '未开始' | '进行中' | '正在纯化' | '质检中' | '已完成' | '交付中' | '已交付' | '成功' | '失败';
export type Priority = '高' | '中' | '低';

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  targetCount: number;
  progress: number;
  priority: Priority;
  category: string;
  businessType: string;
  pm: string;
  startDate: string;
  plannedEndDate: string;
  actualEndDate?: string;
}

export interface Molecule {
  id: string;
  name: string;
  structure: string;
  status: MoleculeStatus;
  bestYield?: string;
  loading?: string;
  expCount: number;
  price?: string;
  smiles?: string;
  formula?: string;
  mw?: number;
  category?: string;
  tags?: string[];
  requirementId?: string;
  stage?: string;
  type?: 'FP' | 'Int.';
  priority?: Priority;
  targetWeight?: string;
  targetPurity?: string;
  deadline?: string;
  assignee?: string;
  updateTime?: string;
}

export interface RouteNode {
  id: string;
  moleculeId: string;
  name?: string;
  kind?: 'starting' | 'intermediate' | 'product';
  structure: string;
  status: MoleculeStatus;
  yield: string;
  loading: string;
  expCount: number;
  price: string;
  x: number;
  y: number;
  stepNumber?: string;
  isConvergence?: boolean;
  targetProductId?: string;
  experiments?: {
    id: string;
    title: string;
    yield: string;
    status: '成功' | '失败' | '进行中';
    condition?: string;
    isBest?: boolean;
  }[];
  convergenceProgress?: {
    total: number;
    completed: number;
    branches: { name: string; status: string; yield?: string }[];
  };
}

export interface RouteEdge {
  id: string;
  from: string;
  to: string;
  type: 'solid' | 'dashed';
  color: string;
  label?: string;
  bestYield?: string;
  expCount?: number;
  successCount?: number;
  failCount?: number;
  priceRange?: string;
  dosage?: string;
  experiments?: {
    id: string;
    title?: string;
    yield: string;
    dosage: string;
    status: '成功' | '失败' | '进行中';
    price: string;
    variable?: string;
  }[];
  optimizationVariables?: OptimizationVariable[];
  orthogonalTable?: OrthogonalTable;
  aiRecommendations?: ConditionRecommendation[];
}

export interface OptimizationVariable {
  id: string;
  name: string;
  type: 'catalyst' | 'solvent' | 'reagent' | 'base' | 'ligand' | 'solution' | 'time' | 'temperature' | 'rotation' | 'pressure' | 'other';
  unit: string;
  values: string[];
  isSelected?: boolean;
}

export interface OrthogonalTable {
  factors: string[];
  levels: number;
  runs: any[][];
}

export interface ConditionRecommendation {
  id: string;
  catalyst: string;
  solvent: string;
  base: string;
  temperature: string;
  time: string;
  confidence: number;
  isSelected?: boolean;
}

export interface MaterialRequirement {
  id: string;
  no: string;
  role: string;
  compound: string;
  weightTq: string;
  weightPercent: string;
  purityPercent: string;
  status: string;
  solvent: string;
  molarAmount: string;
  density: string;
  con: string;
  feedingType: string;
  remarks: string;
}

export interface Experiment {
  id: string;
  name: string;
  stepNumber: string;
  purpose: string;
  reactants: string[];
  catalyst?: string;
  solvent?: string;
  base?: string;
  temperature?: string;
  time?: string;
  yield?: number;
  loading?: string;
  status: '进行中' | '成功' | '失败';
  isBest?: boolean;
  createTime: string;
  updateTime: string;
  type: 'manual' | 'automated';
  designType?: 'single' | 'orthogonal' | 'doe';
  procedure?: string;
  reference?: string;
  variables?: {
    name: string;
    value: string;
    unit: string;
  }[];
  automationConfig?: {
    platform: string;
    protocol: string;
    parameters: Record<string, any>;
    analysisMethod?: string;
    motherLiquorVolume?: string;
    feedAmount?: string;
    trayPosition?: string;
    dataBackfill?: string;
  };
  materialRequirements?: MaterialRequirement[];
  manualProcedure?: {
    type: string;
    category: string;
    steps: string[];
  }[];
}

export interface PredictionResult {
  id: string;
  structure: string;
  name: string;
  confidence: number;
  yield_predicted: string;
  properties: {
    mw: number;
    logp: number;
    tpsa: number;
  };
}

export interface SynthesisRoute {
  id: string;
  structure: string;
  steps: number;
  source: string;
  type: '实际' | '策略';
  category: '小试' | '条件优化' | '放大' | '中试' | '验证';
}

export interface Requirement {
  id: string;
  routeId: string;
  type: string;
  priority: Priority;
  weight: string;
  purity: string;
  dueDate: string;
  deliverables: string;
  qcType: string[];
  method: string;
}
