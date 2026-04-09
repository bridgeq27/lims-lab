/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, 
  FlaskConical, 
  ClipboardList, 
  Settings, 
  Search, 
  Plus, 
  Filter, 
  ChevronRight, 
  ChevronLeft,
  ChevronDown,
  ArrowLeft, 
  Upload, 
  Image as ImageIcon, 
  Zap, 
  MoreHorizontal,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Layout,
  List,
  FileText,
  User,
  Clock,
  AlertCircle,
  Beaker,
  Droplets,
  Thermometer,
  PenTool,
  Undo2,
  Redo2,
  Trash2,
  Save,
  MinusCircle,
  X,
  FlaskRound,
  Layers,
  Table,
  CheckCircle2,
  XCircle,
  DollarSign,
  Loader2,
  Database,
  Edit3,
  Copy,
  BookOpen,
  GitMerge,
  Maximize,
  LocateFixed,
  Hand,
  Columns,
  LayoutList,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Project, Molecule, RouteNode, RouteEdge, PredictionResult, Experiment, SynthesisRoute, Requirement } from './types';

// --- Mock Data ---
const MOCK_PROJECTS: Project[] = [
  { 
    id: 'CS036', 
    name: '抗肿瘤新药 A-12', 
    status: '研发中', 
    targetCount: 120, 
    progress: 65, 
    priority: '高', 
    category: '商业', 
    businessType: 'FTE', 
    pm: '张三', 
    startDate: '2024-03-20',
    plannedEndDate: '2024-12-31'
  },
  { 
    id: 'AS042', 
    name: '代谢类药物 B-08', 
    status: '已立项', 
    targetCount: 45, 
    progress: 0, 
    priority: '中', 
    category: '内研', 
    businessType: 'FFS', 
    pm: '李四', 
    startDate: '2024-03-22',
    plannedEndDate: '2025-06-30'
  },
  { 
    id: 'CS038', 
    name: '神经系统药物 C-15', 
    status: '已完成', 
    targetCount: 8, 
    progress: 100, 
    priority: '低', 
    category: '商业', 
    businessType: 'FTE', 
    pm: '王五', 
    startDate: '2024-03-15',
    plannedEndDate: '2024-03-20',
    actualEndDate: '2024-03-20'
  },
];

const MOCK_MOLECULES: Molecule[] = [
  { 
    id: 'MOL-001', 
    name: '中间体 4a', 
    structure: 'https://picsum.photos/seed/mol1/100/100', 
    status: '成功', 
    bestYield: '78%', 
    loading: '100 mg', 
    expCount: 4, 
    price: '¥120',
    smiles: 'CC(C)C1=CC=C(C=C1)C(C)C(=O)O',
    formula: 'C13H18O2',
    mw: 206.28,
    category: '小分子',
    tags: ['中间体', '高纯度'],
    type: 'Int.',
    priority: '高',
    targetWeight: '500mg',
    targetPurity: '98%',
    deadline: '2024-04-15',
    assignee: '李明',
    updateTime: '2024-03-31 10:30'
  },
  { 
    id: 'MOL-002', 
    name: '目标分子 T-1', 
    structure: 'https://picsum.photos/seed/mol2/100/100', 
    status: '进行中', 
    bestYield: '45%', 
    loading: '50 mg', 
    expCount: 2, 
    price: '¥450',
    type: 'FP',
    priority: '中',
    targetWeight: '100mg',
    targetPurity: '99%',
    deadline: '2024-05-01',
    assignee: '王小二',
    updateTime: '2024-03-30 15:20'
  },
  { 
    id: 'MOL-003', 
    name: '起始原料 S-1', 
    structure: 'https://picsum.photos/seed/mol3/100/100', 
    status: '待分配', 
    expCount: 0,
    type: 'Int.',
    priority: '低'
  },
  { 
    id: 'MOL-004', 
    name: '起始原料 S-2', 
    structure: 'https://picsum.photos/seed/mol4/100/100', 
    status: '待分配', 
    expCount: 0,
    type: 'Int.',
    priority: '中'
  },
  { 
    id: 'MOL-005', 
    name: '起始原料 S-3', 
    structure: 'https://picsum.photos/seed/mol5/100/100', 
    status: '待分配', 
    expCount: 0,
    type: 'Int.',
    priority: '高'
  },
];

const MOCK_NODES: RouteNode[] = [
  { id: 'node-A', moleculeId: 'A', name: '原料 A', kind: 'starting', structure: 'https://picsum.photos/seed/a/100/100', status: '成功', yield: '-', loading: '2.0 g', expCount: 1, price: '¥120', x: 120, y: 140, stepNumber: 'Step 1' },
  { id: 'node-B', moleculeId: 'B', name: '中间体 B', kind: 'intermediate', structure: 'https://picsum.photos/seed/b/100/100', status: '成功', yield: '81%', loading: '1.2 g', expCount: 2, price: '¥260', x: 360, y: 140, stepNumber: 'Step 2' },
  { id: 'node-C', moleculeId: 'C', name: '中间体 C', kind: 'intermediate', structure: 'https://picsum.photos/seed/c/100/100', status: '成功', yield: '76%', loading: '820 mg', expCount: 2, price: '¥420', x: 620, y: 140, stepNumber: 'Step 3' },
  {
    id: 'node-D',
    moleculeId: 'D',
    name: '中间体 D',
    kind: 'intermediate',
    structure: 'https://picsum.photos/seed/d/100/100',
    status: '进行中',
    yield: '-',
    loading: '460 mg',
    expCount: 3,
    price: '¥860',
    x: 900,
    y: 140,
    stepNumber: 'Step 4',
    experiments: [
      { id: 'EXP-D-01', title: 'D 小试批次 01', yield: '58%', status: '成功', condition: 'Pd/XPhos, THF, 75°C' },
      { id: 'EXP-D-02', title: 'D 小试批次 02', yield: '72%', status: '成功', condition: 'Pd2(dba)3, K3PO4, 80°C', isBest: true },
      { id: 'EXP-D-03', title: 'D 条件优化 03', yield: '35%', status: '失败', condition: 'CuI, DMF, 110°C' }
    ]
  },
  { id: 'node-FP1', moleculeId: 'FP1', name: '终产物 FP1', kind: 'product', structure: 'https://picsum.photos/seed/fp1/100/100', status: '未开始', yield: '-', loading: '-', expCount: 0, price: '¥1800', x: 1180, y: 140, stepNumber: 'Step 5' },
  { id: 'node-L', moleculeId: 'L', name: '原料 L', kind: 'starting', structure: 'https://picsum.photos/seed/l/100/100', status: '成功', yield: '-', loading: '1.5 g', expCount: 1, price: '¥95', x: 120, y: 430, stepNumber: 'Step 1' },
  {
    id: 'node-E',
    moleculeId: 'E',
    name: '中间体 E',
    kind: 'intermediate',
    structure: 'https://picsum.photos/seed/e/100/100',
    status: '进行中',
    yield: '64%',
    loading: '510 mg',
    expCount: 2,
    price: '¥540',
    x: 500,
    y: 430,
    stepNumber: 'Step 2',
    targetProductId: 'node-FP2',
    experiments: [
      { id: 'EXP-E-01', title: 'E 小试 01', yield: '64%', status: '成功', condition: 'Boc2O, Et3N, DCM' },
      { id: 'EXP-E-02', title: 'E 验证 02', yield: '0%', status: '进行中', condition: '待补充' }
    ]
  },
  {
    id: 'node-FP2',
    moleculeId: 'FP2',
    name: '目标产物 FP2',
    kind: 'product',
    structure: 'https://picsum.photos/seed/fp2/100/100',
    status: '未开始',
    yield: '-',
    loading: '-',
    expCount: 0,
    price: '¥2600',
    x: 1180,
    y: 340,
    stepNumber: 'Final',
    isConvergence: true,
    convergenceProgress: {
      total: 2,
      completed: 1,
      branches: [
        { name: '片段 D', status: '成功', yield: '72%' },
        { name: '片段 E', status: '进行中', yield: '64%' }
      ]
    }
  },
];

const MOCK_EDGES: RouteEdge[] = [
  { id: 'edge-A-B', from: 'node-A', to: 'node-B', type: 'solid', color: '#10B981', label: 'A→B', successCount: 1, failCount: 0, bestYield: '81%', dosage: '2.0 g', priceRange: '¥200-400', experiments: [{ id: 'EXP-AB-01', title: 'A-B 小试', yield: '81%', dosage: '2.0 g', status: '成功', price: '¥320' }] },
  { id: 'edge-B-C', from: 'node-B', to: 'node-C', type: 'solid', color: '#10B981', label: 'B→C', successCount: 1, failCount: 0, bestYield: '76%', dosage: '1.2 g', priceRange: '¥300-500', experiments: [{ id: 'EXP-BC-01', title: 'B-C 小试', yield: '76%', dosage: '1.2 g', status: '成功', price: '¥410' }] },
  { id: 'edge-C-D', from: 'node-C', to: 'node-D', type: 'solid', color: '#F59E0B', label: 'C→D', successCount: 2, failCount: 1, bestYield: '72%', dosage: '820 mg', priceRange: '¥500-900', experiments: [{ id: 'EXP-CD-01', title: 'C-D 条件优化', yield: '72%', dosage: '820 mg', status: '成功', price: '¥630' }] },
  { id: 'edge-D-FP1', from: 'node-D', to: 'node-FP1', type: 'dashed', color: '#94A3B8', label: 'D→FP1', successCount: 0, failCount: 0, experiments: [] },
  { id: 'edge-L-E', from: 'node-L', to: 'node-E', type: 'solid', color: '#10B981', label: 'L→E', successCount: 1, failCount: 0, bestYield: '64%', dosage: '1.5 g', priceRange: '¥180-260', experiments: [{ id: 'EXP-LE-01', title: 'L-E 小试', yield: '64%', dosage: '1.5 g', status: '成功', price: '¥240' }] },
  { id: 'edge-E-FP2', from: 'node-E', to: 'node-FP2', type: 'solid', color: '#3B82F6', label: 'E→FP2', successCount: 0, failCount: 0, experiments: [{ id: 'EXP-EFP2-01', title: 'E-FP2 拼接验证', yield: '0%', dosage: '510 mg', status: '进行中', price: '¥780' }] },
  { id: 'edge-D-FP2', from: 'node-D', to: 'node-FP2', type: 'solid', color: '#3B82F6', label: 'D+E→FP2', successCount: 0, failCount: 0, experiments: [{ id: 'EXP-DFP2-01', title: 'D-E 汇聚拼接', yield: '0%', dosage: '460 mg', status: '进行中', price: '¥920' }] },
];

const MOCK_EXPERIMENTS: Experiment[] = [
  {
    id: 'EXP-001',
    name: 'Step1_条件筛选',
    stepNumber: 'Step 1',
    purpose: '验证起始原料稳定性',
    reactants: ['S-1', 'Reagent A'],
    catalyst: 'Pd(PPh3)4',
    solvent: 'THF',
    temperature: '80',
    time: '4',
    yield: 85,
    loading: '500mg',
    status: '成功',
    isBest: true,
    createTime: '2024-03-20 10:00',
    updateTime: '2024-03-20 14:00',
    type: 'manual'
  }
];

const MOCK_ROUTES: SynthesisRoute[] = [
  { id: 'R01', structure: 'https://picsum.photos/seed/r1/150/80', steps: 5, source: '文献导入', type: '策略', category: '小试' },
  { id: 'R02', structure: 'https://picsum.photos/seed/r2/150/80', steps: 3, source: '实验沉淀', type: '实际', category: '条件优化' },
];

const MOCK_REQUIREMENTS: Requirement[] = [
  { id: 'REQ-01', routeId: 'R01', type: '目标产物', priority: '高', weight: '100mg', purity: '99%', dueDate: '2024-05-01', deliverables: '固体', qcType: ['HNMR', 'LCMS'], method: 'Method A' },
];

const MOCK_PREDICTIONS: PredictionResult[] = [
  {
    id: 'PRED-01',
    name: '目标分子 T-1 (AI 预测)',
    structure: 'https://picsum.photos/seed/pred1/100/100',
    confidence: 0.92,
    yield_predicted: '85-90%',
    properties: {
      mw: 342.45,
      logp: 2.34,
      tpsa: 65.4
    }
  },
  {
    id: 'PRED-02',
    name: '类似物 T-1b',
    structure: 'https://picsum.photos/seed/pred2/100/100',
    confidence: 0.78,
    yield_predicted: '60-70%',
    properties: {
      mw: 356.48,
      logp: 2.56,
      tpsa: 65.4
    }
  }
];

// --- Components ---

// --- Create Experiment Modal ---
function CreateExperimentModal({ onClose, context, onSuccess }: { onClose: () => void, context: { edgeId?: string, nodeId?: string } | null, onSuccess: (exp: any) => void }) {
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState(() => {
    const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const stepNum = context?.edgeId?.split('-')[1] || '3';
    return {
      name: `Step ${stepNum} (Catalyst) A_条件筛选_${dateStr}`,
      purpose: '条件筛选与优化',
      reactants: context?.edgeId ? ['原料 A', '原料 B'] : ['未知原料'],
      catalyst: '',
      solvent: 'THF',
      temperature: '80',
      time: '4',
      dosage: '100',
      unit: 'mg'
    };
  });

  const handleSubmit = () => {
    setIsSuccess(true);
    const newExp = {
      id: formData.name,
      title: formData.name,
      step: context?.edgeId || 'Step 3',
      yield: '0%',
      amount: `${formData.dosage} ${formData.unit}`,
      status: '进行中',
      price: '¥200-500',
      success: true
    };
    onSuccess(newExp);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] relative"
      >
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-8"
          >
            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-6">
              <CheckCircle2 size={40} />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">实验创建成功！</h3>
            <p className="text-slate-500">正在为您跳转到实验详情页面...</p>
          </motion.div>
        )}

        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-xl font-bold text-slate-800">新建实验 (New Experiment)</h3>
            <p className="text-xs text-slate-400 mt-1">为步骤 {context?.edgeId || '未知'} 设计新的合成方案</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-400 transition-all"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Basic Info */}
          <section className="space-y-4">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <ClipboardList size={16} className="text-indigo-500" />
              基础信息
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">实验名称</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">实验目的</label>
                <input 
                  type="text" 
                  value={formData.purpose}
                  onChange={e => setFormData({...formData, purpose: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all" 
                />
              </div>
            </div>
          </section>

          {/* Reactants & Reagents */}
          <section className="space-y-4">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Beaker size={16} className="text-indigo-500" />
              物料清单 (BOM)
            </h4>
            <div className="space-y-3">
              {formData.reactants.map((r, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[10px] font-bold text-indigo-600">{i+1}</div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-slate-700">{r}</p>
                    <p className="text-[10px] text-slate-400">角色: 反应物 | 纯度: 98%</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" defaultValue="1.0" className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none" />
                    <span className="text-[10px] font-bold text-slate-400">eq.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" value={formData.dosage} className="w-20 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs outline-none" readOnly />
                    <span className="text-[10px] font-bold text-slate-400">{formData.unit}</span>
                  </div>
                </div>
              ))}
              <button className="w-full py-3 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-xs font-bold hover:border-indigo-300 hover:text-indigo-500 transition-all flex items-center justify-center gap-2">
                <Plus size={14} />
                添加试剂/溶剂
              </button>
            </div>
          </section>

          {/* Conditions */}
          <section className="space-y-4">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Thermometer size={16} className="text-indigo-500" />
              反应条件
            </h4>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">温度 (°C)</label>
                <input type="text" value={formData.temperature} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">时间 (h)</label>
                <input type="text" value={formData.time} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">溶剂</label>
                <input type="text" value={formData.solvent} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">催化剂</label>
                <input type="text" placeholder="可选" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all" />
              </div>
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-white transition-all">取消</button>
          <button onClick={handleSubmit} className="px-8 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">确认创建</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const MoleculeStructure = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={cn("w-full h-full", className)}>
    <path 
      d="M 20,50 L 40,30 L 60,30 L 80,50 L 60,70 L 40,70 Z M 40,30 L 40,10 M 60,30 L 60,10 M 80,50 L 95,50 M 60,70 L 60,90 M 40,70 L 40,90 M 20,50 L 5,50" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    />
    <circle cx="40" cy="10" r="3" fill="currentColor" />
    <circle cx="60" cy="10" r="3" fill="currentColor" />
    <circle cx="95" cy="50" r="3" fill="currentColor" />
    <circle cx="60" cy="90" r="3" fill="currentColor" />
    <circle cx="40" cy="90" r="3" fill="currentColor" />
    <circle cx="5" cy="50" r="3" fill="currentColor" />
  </svg>
);

const StatusTag = ({ status }: { status: string }) => {
  const colors: Record<string, string> = {
    '已立项': 'bg-blue-100 text-blue-700 border-blue-200',
    '研发中': 'bg-orange-100 text-orange-700 border-orange-200',
    '已完成': 'bg-green-100 text-green-700 border-green-200',
    '待分配': 'bg-gray-100 text-gray-600 border-gray-200',
    '未开始': 'bg-slate-100 text-slate-600 border-slate-200',
    '进行中': 'bg-amber-100 text-amber-700 border-amber-200',
    '成功': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    '失败': 'bg-rose-100 text-rose-700 border-rose-200',
  };
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-xs font-medium border", colors[status] || "bg-gray-100 text-gray-600")}>
      {status}
    </span>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'tasks' | 'settings'>('tasks');
  const [subTab, setSubTab] = useState<'pm' | 'design'>('pm');
  const [currentPage, setCurrentPage] = useState<'p1' | 'p2' | 'p3' | 'p5' | 'p6'>('p1');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedMolecule, setSelectedMolecule] = useState<Molecule | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showCreateExperimentModal, setShowCreateExperimentModal] = useState(false);
  const [experimentContext, setExperimentContext] = useState<any>(null);

  const [nodes, setNodes] = useState<RouteNode[]>(MOCK_NODES);
  const [edges, setEdges] = useState<RouteEdge[]>(MOCK_EDGES);
  const [viewMode, setViewMode] = useState<'canvas' | 'split' | 'list'>('canvas');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Navigation handlers
  const goToP2 = (project: Project) => {
    setSelectedProject(project);
    setCurrentPage('p2');
  };

  const goToP3 = (mol: Molecule) => {
    setSelectedMolecule(mol);
    setCurrentPage('p3');
  };

  const goToP5 = () => {
    setCurrentPage('p5');
    setSubTab('design');
  };

  const goToP6 = (edgeId?: string) => {
    if (edgeId) setSelectedEdgeId(edgeId);
    setCurrentPage('p6');
  };

  return (
    <div className="flex h-screen bg-[#F8F9FB] text-slate-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        "bg-white border-r border-slate-200 flex flex-col shrink-0 transition-all duration-300 relative",
        isSidebarCollapsed ? "w-20" : "w-64"
      )}>
        <div className={cn("p-6 flex items-center gap-3", isSidebarCollapsed && "justify-center px-0")}>
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0">L</div>
          {!isSidebarCollapsed && <h1 className="font-bold text-lg tracking-tight whitespace-nowrap">LIMS 智能系统</h1>}
        </div>

        <button 
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-indigo-600 shadow-sm z-10 transition-all"
        >
          {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        <nav className="flex-1 px-4 space-y-1">
          <button 
            onClick={() => setActiveTab('tasks')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
              isSidebarCollapsed && "justify-center",
              activeTab === 'tasks' ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            )}
            title={isSidebarCollapsed ? "任务 (Tasks)" : ""}
          >
            <ClipboardList size={20} className="shrink-0" />
            {!isSidebarCollapsed && <span className="font-medium">任务 (Tasks)</span>}
          </button>
          
          {activeTab === 'tasks' && !isSidebarCollapsed && (
            <div className="ml-9 space-y-1 mt-1">
              <button 
                onClick={() => { setSubTab('pm'); setCurrentPage('p1'); }}
                className={cn(
                  "w-full text-left px-3 py-1.5 text-sm rounded-md transition-colors",
                  subTab === 'pm' ? "text-indigo-600 font-semibold" : "text-slate-500 hover:text-slate-700"
                )}
              >
                项目管理 (PM)
              </button>
              <button 
                onClick={() => { setSubTab('design'); setCurrentPage('p5'); }}
                className={cn(
                  "w-full text-left px-3 py-1.5 text-sm rounded-md transition-colors",
                  subTab === 'design' ? "text-indigo-600 font-semibold" : "text-slate-500 hover:text-slate-700"
                )}
              >
                路线设计 (Design)
              </button>
            </div>
          )}

          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mt-4",
              isSidebarCollapsed && "justify-center",
              activeTab === 'settings' ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            )}
            title={isSidebarCollapsed ? "设置" : ""}
          >
            <Settings size={20} className="shrink-0" />
            {!isSidebarCollapsed && <span className="font-medium">设置</span>}
          </button>
        </nav>

        <div className={cn("p-4 border-t border-slate-100", isSidebarCollapsed && "px-2")}>
          <div className={cn("flex items-center gap-3 px-2 py-2 rounded-lg bg-slate-50", isSidebarCollapsed && "justify-center")}>
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs shrink-0">李</div>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">李明</p>
                <p className="text-xs text-slate-500 truncate">高级化学家</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <AnimatePresence mode="wait">
          {currentPage === 'p1' && <ProjectList key="p1" onProjectClick={goToP2} />}
          {currentPage === 'p2' && selectedProject && (
            <ProjectDetails 
              key="p2" 
              project={selectedProject} 
              onBack={() => setCurrentPage('p1')} 
              onMoleculeClick={goToP3} 
            />
          )}
          {currentPage === 'p3' && selectedMolecule && (
            <MoleculeDetails 
              key="p3" 
              molecule={selectedMolecule} 
              onBack={() => setCurrentPage('p2')} 
              onViewRoute={goToP5} 
            />
          )}
          {currentPage === 'p5' && (
            <RouteCanvas 
              key="p5" 
              onBack={() => setCurrentPage('p3')} 
              onEdgeClick={(id) => {
                setExperimentContext(null);
                goToP6(id);
              }} 
              onCreateExperiment={(edgeId) => {
                setExperimentContext({ edgeId });
                goToP6(edgeId);
              }}
              nodes={nodes}
              setNodes={setNodes}
              edges={edges}
              setEdges={setEdges}
              viewMode={viewMode}
              setViewMode={setViewMode}
              selectedNodeId={selectedNodeId}
              setSelectedNodeId={setSelectedNodeId}
              selectedEdgeId={selectedEdgeId}
              setSelectedEdgeId={setSelectedEdgeId}
            />
          )}
          {currentPage === 'p6' && (
            <ExperimentDesign 
              key={experimentContext ? `p6-new-${experimentContext.edgeId}` : `p6-view-${selectedEdgeId}`} 
              onBack={() => {
                setExperimentContext(null);
                setCurrentPage('p5');
              }} 
              selectedEdgeId={selectedEdgeId} 
              isCreating={!!experimentContext}
              edges={edges}
              onAddExperiment={() => {
                // Logic to add experiment to edges
                if (selectedEdgeId) {
                  const newExp = {
                    id: `EXP-${Date.now()}`,
                    title: `New Experiment ${new Date().toLocaleDateString()}`,
                    status: '进行中',
                    yield: '-',
                    dosage: '100 mg',
                  };
                  setEdges(prev => prev.map(e => 
                    e.id === selectedEdgeId 
                      ? { ...e, experiments: [...(e.experiments || []), newExp] }
                      : e
                  ));
                }
              }}
            />
          )}
        </AnimatePresence>

        {/* Global Modals */}
        <AnimatePresence>
          {showCreateExperimentModal && (
            <CreateExperimentModal 
              onClose={() => setShowCreateExperimentModal(false)} 
              context={experimentContext}
              onSuccess={(newExp) => {
                if (experimentContext?.edgeId) {
                  setEdges(prev => prev.map(edge => 
                    edge.id === experimentContext.edgeId 
                      ? { ...edge, experiments: [...(edge.experiments || []), newExp] } 
                      : edge
                  ));
                }
              }}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- P1: Project List ---
function ProjectList({ onProjectClick }: { onProjectClick: (p: Project) => void, key?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex-1 flex flex-col p-8 space-y-6 overflow-hidden"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">项目管理 (Project Management)</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">
          <Plus size={18} />
          新建项目
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4 shadow-sm">
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 flex-1">
          <Search size={18} className="text-slate-400" />
          <input type="text" placeholder="搜索项目名称 / 代码..." className="bg-transparent text-sm outline-none w-full" />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
            <Clock size={16} className="text-slate-400" />
            <input type="date" className="bg-transparent text-xs outline-none" />
            <span className="text-slate-300">-</span>
            <input type="date" className="bg-transparent text-xs outline-none" />
          </div>
          <select className="bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 text-xs font-bold outline-none">
            <option>所有状态</option>
            <option>已立项</option>
            <option>研发中</option>
            <option>已完成</option>
          </select>
          <button className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 border border-transparent hover:border-slate-200 transition-all"><Filter size={18} /></button>
          <button className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all">重置</button>
          <button className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md">搜索</button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 w-12"><input type="checkbox" className="rounded border-slate-300" /></th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">项目 ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">项目名称</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">状态</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">目标化合物</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">完成进度</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">优先级</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">类别</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">业务类型</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">PM</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">起始日期</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">计划结束日期</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_PROJECTS.map((project) => (
                <tr key={project.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300" /></td>
                  <td className="px-6 py-4 font-bold text-indigo-600 cursor-pointer hover:underline" onClick={() => onProjectClick(project)}>{project.id}</td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{project.name}</td>
                  <td className="px-6 py-4"><StatusTag status={project.status} /></td>
                  <td className="px-6 py-4 font-medium text-slate-700">{project.targetCount} 个</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${project.progress}%` }}
                          className="h-full bg-indigo-500 rounded-full"
                        />
                      </div>
                      <span className="text-xs font-bold text-slate-500">{project.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                      project.priority === '高' ? "bg-rose-100 text-rose-700" : project.priority === '中' ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
                    )}>
                      {project.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{project.category}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{project.businessType || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">{project.pm[0]}</div>
                      <span className="text-sm text-slate-700">{project.pm}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">{project.startDate}</td>
                  <td className="px-6 py-4 text-xs text-slate-500">{project.plannedEndDate}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                      <MoreHorizontal size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <p className="text-xs text-slate-400">显示 1 到 {MOCK_PROJECTS.length}，共 {MOCK_PROJECTS.length} 条记录</p>
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded border border-slate-200 text-slate-400 hover:bg-white disabled:opacity-50" disabled>上一页</button>
            <button className="w-8 h-8 rounded bg-indigo-600 text-white text-xs font-bold shadow-sm">1</button>
            <button className="p-1.5 rounded border border-slate-200 text-slate-400 hover:bg-white disabled:opacity-50" disabled>下一页</button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// --- P2: Project Details ---
function ProjectDetails({ project, onBack, onMoleculeClick }: { project: Project, onBack: () => void, onMoleculeClick: (m: Molecule) => void, key?: string }) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState('compounds');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedMolecules, setSelectedMolecules] = useState<string[]>([]);

  const toggleMoleculeSelection = (id: string) => {
    setSelectedMolecules(prev => 
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    );
  };

  const canAssign = selectedMolecules.length > 0 && selectedMolecules.every(id => {
    const mol = MOCK_MOLECULES.find(m => m.id === id);
    return mol?.status === '待分配';
  });

  const stats = [
    { label: '总计', count: 120, color: 'bg-slate-50 text-slate-600 border border-slate-100' },
    { label: '待分配', count: MOCK_MOLECULES.filter(m => m.status === '待分配').length, color: 'bg-rose-50 text-rose-600 border border-rose-100' },
    { label: '设计中', count: 12, color: 'bg-amber-50 text-amber-600 border border-amber-100' },
    { label: '合成中', count: 45, color: 'bg-indigo-50 text-indigo-600 border border-indigo-100' },
    { label: '质检中', count: 8, color: 'bg-emerald-50 text-emerald-600 border border-emerald-100' },
    { label: '已完成', count: 156, color: 'bg-slate-50 text-slate-600 border border-slate-100' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col p-8 space-y-6 overflow-hidden"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all"><ArrowLeft size={20} /></button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight">{project.id}</h2>
              <StatusTag status={project.status} />
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
              <Clock size={12} />
              创建时间: 2024-03-20 10:30:15
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="bg-white text-slate-600 px-4 py-2 rounded-xl text-sm font-bold border border-slate-200 hover:bg-slate-50 transition-all">导出报告</button>
          <button className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">编辑项目</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">项目进度</p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-800">{project.progress}%</span>
            <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 rotate-45" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">目标分子</p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-800">{project.targetCount}</span>
            <span className="text-xs font-bold text-slate-400 mb-1">个</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">优先级</p>
          <div className="flex items-center gap-2 mt-2">
            <div className={cn("w-3 h-3 rounded-full", project.priority === '高' ? "bg-rose-500" : project.priority === '中' ? "bg-amber-500" : "bg-slate-400")} />
            <span className="text-lg font-bold text-slate-700">{project.priority}</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PM</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">{project.pm[0]}</div>
            <span className="text-sm font-bold text-slate-700">{project.pm}</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-2 col-span-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">时间周期</p>
          <div className="flex items-center justify-between mt-2">
            <div>
              <p className="text-[10px] text-slate-400">起始</p>
              <p className="text-sm font-bold text-slate-700">{project.startDate}</p>
            </div>
            <div className="w-8 h-[1px] bg-slate-200" />
            <div>
              <p className="text-[10px] text-slate-400">计划结束</p>
              <p className="text-sm font-bold text-slate-700">{project.plannedEndDate}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8 border-b border-slate-200">
        {['通用信息', '化合物', '质检', '交付', '报告', '成员'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab === '化合物' ? 'compounds' : tab)}
            className={cn(
              "px-1 py-4 text-sm font-bold transition-all relative",
              (activeTab === 'compounds' && tab === '化合物') || activeTab === tab ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
            )}
          >
            {tab}
            {((activeTab === 'compounds' && tab === '化合物') || activeTab === tab) && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
            )}
          </button>
        ))}
      </div>

      {activeTab === 'compounds' && (
        <>
          <div className="grid grid-cols-6 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-800">{stat.count}</span>
                <span className={cn("text-[10px] font-bold uppercase mt-1 px-2 py-0.5 rounded-full", stat.color)}>{stat.label}</span>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all">添加目标化合物</button>
              <button className="bg-slate-50 text-slate-600 px-3 py-2 rounded-xl border border-slate-100 text-xs font-bold hover:bg-slate-100 transition-all">批量添加</button>
              <button className="bg-slate-50 text-slate-600 px-3 py-2 rounded-xl border border-slate-100 text-xs font-bold hover:bg-slate-100 transition-all">批量编辑</button>
              <button className="bg-slate-50 text-slate-600 px-3 py-2 rounded-xl border border-slate-100 text-xs font-bold hover:bg-slate-100 transition-all">批次分配</button>
              <button className="bg-slate-50 text-slate-600 px-3 py-2 rounded-xl border border-slate-100 text-xs font-bold hover:bg-slate-100 transition-all">批量编辑路线</button>
              <button 
                onClick={() => setShowAssignModal(true)}
                disabled={!canAssign}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                  canAssign 
                    ? "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-200" 
                    : "bg-slate-50 text-slate-300 border border-slate-100 cursor-not-allowed"
                )}
              >
                分配成员 {selectedMolecules.length > 0 && `(${selectedMolecules.length})`}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                <Search size={16} className="text-slate-400" />
                <input type="text" placeholder="搜索化合物 ID..." className="bg-transparent text-xs outline-none w-32" />
              </div>
              <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={cn("p-1.5 rounded-lg transition-all", viewMode === 'grid' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400")}
                >
                  <Layout size={16} />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={cn("p-1.5 rounded-lg transition-all", viewMode === 'list' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-400")}
                >
                  <ClipboardList size={16} />
                </button>
              </div>
              <button className="p-2 hover:bg-slate-50 rounded-xl text-slate-400"><Filter size={18} /></button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0">
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-8 gap-4 pb-8">
                {MOCK_MOLECULES.map((mol) => (
                  <div 
                    key={mol.id} 
                    className={cn(
                      "bg-white rounded-2xl border p-3 shadow-sm hover:shadow-md transition-all cursor-pointer group relative",
                      selectedMolecules.includes(mol.id) ? "border-indigo-500 ring-2 ring-indigo-50" : "border-slate-200 hover:border-indigo-300"
                    )}
                  >
                    <div 
                      className="absolute top-2 left-2 z-10"
                      onClick={(e) => { e.stopPropagation(); toggleMoleculeSelection(mol.id); }}
                    >
                      <input 
                        type="checkbox" 
                        checked={selectedMolecules.includes(mol.id)}
                        onChange={() => {}}
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </div>
                    {mol.status === '待分配' && (
                      <div className="absolute top-2 right-2 z-10">
                        <span className="flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                        </span>
                      </div>
                    )}
                    <div onClick={() => onMoleculeClick(mol)}>
                      <div className="aspect-square bg-slate-50 rounded-xl border border-slate-100 mb-3 flex items-center justify-center overflow-hidden p-4 text-indigo-600">
                        <MoleculeStructure />
                      </div>
                      <p className="text-xs font-bold text-indigo-600 truncate mb-1">{mol.id}</p>
                      <StatusTag status={mol.status} />
                    </div>
                  </div>
                ))}
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-slate-100 p-3 shadow-sm opacity-40">
                    <div className="aspect-square bg-slate-50 rounded-xl mb-3" />
                    <div className="h-3 bg-slate-100 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-slate-100 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-8">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">化合物 ID</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">状态</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">阶段</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">类型</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">优先级</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">目标重量</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">分配人</th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MOCK_MOLECULES.map((mol) => (
                      <tr key={mol.id} className={cn("hover:bg-slate-50/50 transition-colors group", selectedMolecules.includes(mol.id) && "bg-indigo-50/30")}>
                        <td className="px-6 py-4">
                          <input 
                            type="checkbox" 
                            checked={selectedMolecules.includes(mol.id)}
                            onChange={() => toggleMoleculeSelection(mol.id)}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="px-6 py-4 font-bold text-indigo-600 cursor-pointer" onClick={() => onMoleculeClick(mol)}>{mol.id}</td>
                        <td className="px-6 py-4"><StatusTag status={mol.status} /></td>
                        <td className="px-6 py-4 text-sm text-slate-600">{mol.stage || 'R&D'}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{mol.type || 'Int.'}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                            mol.priority === '高' ? "bg-rose-100 text-rose-700" : mol.priority === '中' ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"
                          )}>
                            {mol.priority || '低'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{mol.targetWeight || '-'}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">{(mol.assignee || 'U')[0]}</div>
                            <span className="text-sm text-slate-700">{mol.assignee || '未分配'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                            <MoreHorizontal size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Assign Member Modal */}
      <AnimatePresence>
        {showAssignModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAssignModal(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] bg-white rounded-3xl shadow-2xl z-[70] flex flex-col overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-xl font-bold">分配成员</h3>
                <button onClick={() => setShowAssignModal(false)} className="p-2 hover:bg-slate-200 rounded-xl transition-all"><Plus className="rotate-45" size={24} /></button>
              </div>
              
              <div className="flex h-[500px]">
                {/* Left: Molecules */}
                <div className="flex-1 border-r border-slate-100 flex flex-col">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/30">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-3">待分配化合物 ({MOCK_MOLECULES.filter(m => m.status === '待分配').length})</p>
                    <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 focus-within:border-indigo-300 transition-all">
                      <Search size={14} className="text-slate-400" />
                      <input type="text" placeholder="搜索化合物 ID..." className="bg-transparent text-xs outline-none w-full" />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {MOCK_MOLECULES.filter(m => m.status === '待分配').map(mol => (
                      <div key={mol.id} className="flex items-center gap-3 p-3 rounded-2xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-all group">
                        <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" defaultChecked={selectedMolecules.includes(mol.id)} />
                        <div className="w-10 h-10 bg-white rounded-lg border border-slate-100 flex items-center justify-center overflow-hidden group-hover:border-indigo-200 p-1 text-indigo-600">
                          <MoleculeStructure />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800">{mol.id}</p>
                          <p className="text-[10px] text-slate-400">优先级: {mol.priority || '中'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Members */}
                <div className="w-72 flex flex-col bg-slate-50/30">
                  <div className="p-4 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase">项目成员</p>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {['李明', '张三', '王小二', '赵六'].map(name => (
                      <div key={name} className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 cursor-pointer transition-all group">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">{name[0]}</div>
                        <span className="text-sm font-semibold text-slate-700 flex-1">{name}</span>
                        <div className="w-5 h-5 rounded-full border-2 border-slate-200 group-hover:border-indigo-500 transition-all" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50">
                <button onClick={() => setShowAssignModal(false)} className="px-6 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-200 transition-all">取消</button>
                <button onClick={() => setShowAssignModal(false)} className="px-8 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">确认分配</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --- P3: Molecule Details ---
function MoleculeDetails({ molecule, onBack, onViewRoute }: { molecule: Molecule, onBack: () => void, onViewRoute: () => void, key?: string }) {
  const [showImportMenu, setShowImportMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('routes');
  const [routes, setRoutes] = useState<SynthesisRoute[]>(molecule.status === '待分配' ? [] : MOCK_ROUTES);
  const [showRetrosynthesisDrawer, setShowRetrosynthesisDrawer] = useState(false);
  const [selectedRetroRoutes, setSelectedRetroRoutes] = useState<string[]>([]);
  const [selectedRouteCategory, setSelectedRouteCategory] = useState<SynthesisRoute['category']>('小试');

  const handleImportRoute = (type: string) => {
    const routeType: '实际' | '策略' = type === '逆合成推荐' ? '策略' : '实际';
    const newRoute: SynthesisRoute = {
      id: `R0${routes.length + 1}`,
      structure: 'structure-new',
      steps: Math.floor(Math.random() * 5) + 3,
      source: routeType,
      type: routeType,
      category: selectedRouteCategory,
    };
    setRoutes([...routes, newRoute]);
    if (type === '上传 CDXML' || type === '文献图片 OCSR') {
      alert(`${type} 成功！已更新合成路线。`);
    }
    setShowImportMenu(false);
  };

  const handleRetroImport = () => {
    const imported = selectedRetroRoutes.map((id, idx) => ({
      id: `R-AI-${routes.length + idx + 1}`,
      structure: 'structure-ai',
      steps: id === 'retro-1' ? 4 : id === 'retro-2' ? 6 : 5,
      source: 'AI 预测',
      type: '策略' as const,
      category: selectedRouteCategory,
    }));
    setRoutes([...routes, ...imported]);
    setShowRetrosynthesisDrawer(false);
    setSelectedRetroRoutes([]);
  };

  const duplicateRouteCard = (route: SynthesisRoute) => {
    setRoutes((prev) => [
      ...prev,
      {
        ...route,
        id: `${route.id}-COPY-${prev.length + 1}`,
        source: `${route.source} / 复制`,
      },
    ]);
  };

  const deleteRouteCard = (routeId: string) => {
    setRoutes((prev) => prev.filter((route) => route.id !== routeId));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex-1 flex flex-col p-8 space-y-6 overflow-hidden relative"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all"><ArrowLeft size={20} /></button>
          <h2 className="text-2xl font-bold tracking-tight">{molecule.id} 详情</h2>
        </div>
        <button 
          onClick={onViewRoute}
          className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <FlaskConical size={18} />
          查看实验设计
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col items-center justify-center aspect-square">
          <div className="w-full h-full bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center overflow-hidden p-8 text-indigo-600">
            <MoleculeStructure />
          </div>
        </div>
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">化合物 ID</p>
              <p className="text-lg font-bold text-slate-800">{molecule.id}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">名称</p>
              <p className="text-lg font-bold text-slate-800">{molecule.name || '-'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">SMILES</p>
              <p className="text-sm font-mono bg-slate-50 p-3 rounded-xl border border-slate-100 text-slate-600 break-all">{molecule.smiles || 'CC(C)C1=CC=C(C=C1)C(C)C(=O)O'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">分子式</p>
              <p className="text-sm font-bold text-slate-700">{molecule.formula || 'C13H18O2'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">分子量</p>
              <p className="text-sm font-bold text-slate-700">{molecule.mw || '206.28'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">类别</p>
              <p className="text-sm font-bold text-slate-700">{molecule.category || '小分子'}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">标签</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {(molecule.tags || ['中间体', '高纯度']).map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold uppercase">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center gap-8">
            {['合成路线', '需求列表', '实验列表'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab === '合成路线' ? 'routes' : tab === '需求列表' ? 'requirements' : 'experiments')}
                className={cn(
                  "px-1 py-4 text-sm font-bold transition-all relative",
                  (activeTab === 'routes' && tab === '合成路线') || (activeTab === 'requirements' && tab === '需求列表') || (activeTab === 'experiments' && tab === '实验列表') ? "text-indigo-600" : "text-slate-400 hover:text-slate-600"
                )}
              >
                {tab}
                {((activeTab === 'routes' && tab === '合成路线') || (activeTab === 'requirements' && tab === '需求列表') || (activeTab === 'experiments' && tab === '实验列表')) && (
                  <motion.div layoutId="activeTabP3" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
                )}
              </button>
            ))}
          </div>
          {activeTab === 'routes' && (
            <div className="relative flex items-center gap-3">
              <select
                value={selectedRouteCategory}
                onChange={(e) => setSelectedRouteCategory(e.target.value as SynthesisRoute['category'])}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 outline-none"
              >
                {['小试', '条件优化', '放大', '中试', '验证'].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              <button 
                onClick={() => setShowImportMenu(!showImportMenu)}
                className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-all flex items-center gap-2"
              >
                <Plus size={14} />
                添加合成路线
              </button>
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">类型: {selectedRouteCategory}</span>
              <AnimatePresence>
                {showImportMenu && (
                  <>
                    <div className="fixed inset-0 z-[80]" onClick={() => setShowImportMenu(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-[90]"
                    >
                      <button 
                        onClick={() => handleImportRoute('上传 CDXML')}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 text-left transition-all"
                      >
                        <Upload size={16} className="text-indigo-500" />
                        <div>
                          <p className="text-xs font-bold text-slate-700">上传 CDXML</p>
                          <p className="text-[10px] text-slate-400">从 ChemDraw 文件导入</p>
                        </div>
                      </button>
                      <button 
                        onClick={() => { setShowImportMenu(false); setShowRetrosynthesisDrawer(true); }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 text-left transition-all"
                      >
                        <Zap size={16} className="text-amber-500" />
                        <div>
                          <p className="text-xs font-bold text-slate-700">逆合成推荐</p>
                          <p className="text-[10px] text-slate-400">AI 智能生成合成路径</p>
                        </div>
                      </button>
                      <button 
                        onClick={() => handleImportRoute('文献图片 OCSR')}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 text-left transition-all"
                      >
                        <ImageIcon size={16} className="text-blue-500" />
                        <div>
                          <p className="text-xs font-bold text-slate-700">文献图片 OCSR</p>
                          <p className="text-[10px] text-slate-400">识别图片中的化学结构</p>
                        </div>
                      </button>
                      <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 text-left transition-all">
                        <PenTool size={16} className="text-emerald-500" />
                        <div>
                          <p className="text-xs font-bold text-slate-700">手动绘制</p>
                          <p className="text-[10px] text-slate-400">使用编辑器绘制路线</p>
                        </div>
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'routes' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {routes.length === 0 ? (
                <div className="col-span-2 flex flex-col items-center justify-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 mb-4 shadow-sm">
                    <FlaskConical size={32} />
                  </div>
                  <p className="text-slate-500 font-bold">暂无合成路线</p>
                  <p className="text-slate-400 text-xs mt-1">请点击右上角“添加合成路线”开始设计</p>
                </div>
              ) : (
                routes.map(route => (
                  <div key={route.id} className="bg-slate-50/50 rounded-2xl border border-slate-200 p-4 flex gap-4 hover:border-indigo-300 transition-all group cursor-pointer">
                    <div className="w-32 h-24 bg-white rounded-xl border border-slate-100 flex items-center justify-center overflow-hidden p-2 text-indigo-600">
                      <MoleculeStructure />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-indigo-600">{route.id}</span>
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full",
                            route.type === '策略' ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"
                          )}>
                            {route.type}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            {route.category}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mb-1">反应步数: <span className="font-bold text-slate-700">{route.steps} 步</span></p>
                      <p className="text-xs text-slate-500">来源: <span className="font-bold text-slate-700">{route.source}</span></p>
                    </div>
                    <div className="flex flex-col justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button className="p-2 bg-white rounded-lg border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200"><Maximize2 size={16} /></button>
                      <button
                        onClick={() => duplicateRouteCard(route)}
                        className="p-2 bg-white rounded-lg border border-slate-200 text-slate-400 hover:text-indigo-600 hover:border-indigo-200"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        onClick={() => deleteRouteCard(route.id)}
                        className="p-2 bg-white rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200"
                      >
                        <Plus className="rotate-45" size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'requirements' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">路线 ID</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">类型</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">优先级</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">目标重量</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">目标纯度</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">截止日期</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">交付物</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">QC 类型</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {MOCK_REQUIREMENTS.map(req => (
                    <tr key={req.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="px-4 py-4 text-xs font-bold text-indigo-600">{req.routeId}</td>
                      <td className="px-4 py-4 text-xs text-slate-600">{req.type}</td>
                      <td className="px-4 py-4">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                          req.priority === '高' ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"
                        )}>
                          {req.priority}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">{req.weight}</td>
                      <td className="px-4 py-4 text-xs text-slate-600">{req.purity}</td>
                      <td className="px-4 py-4 text-xs text-slate-500">{req.dueDate}</td>
                      <td className="px-4 py-4 text-xs text-slate-600">{req.deliverables}</td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1">
                          {req.qcType.map(qc => (
                            <span key={qc} className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold">{qc}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'experiments' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">反应 ID</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">反应条件</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">收率</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">投料量</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">状态</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">更新时间</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {MOCK_EXPERIMENTS.map(exp => (
                    <tr key={exp.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="px-4 py-4 text-xs font-bold text-indigo-600">{exp.id}</td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        {exp.catalyst}, {exp.solvent}, {exp.temperature}°C, {exp.time}h
                      </td>
                      <td className="px-4 py-4 text-xs font-bold text-emerald-600">{exp.yield}%</td>
                      <td className="px-4 py-4 text-xs text-slate-600">{exp.loading}</td>
                      <td className="px-4 py-4"><StatusTag status={exp.status} /></td>
                      <td className="px-4 py-4 text-xs text-slate-400">{exp.updateTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Retrosynthesis Drawer */}
      <AnimatePresence>
        {showRetrosynthesisDrawer && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRetrosynthesisDrawer(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 h-full w-[500px] bg-white shadow-2xl z-[110] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                    <Zap size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">逆合成推荐</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">AI 智能路径生成</p>
                  </div>
                </div>
                <button onClick={() => setShowRetrosynthesisDrawer(false)} className="p-2 hover:bg-slate-200 rounded-xl transition-all"><X size={24} /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                  <p className="text-xs text-indigo-700 font-bold mb-1">推荐引擎: RetroAI v1.2</p>
                  <p className="text-xs text-indigo-600 leading-relaxed">已为您生成 3 条高置信度合成路径，点击勾选并点击“导入”即可添加到路线列表。</p>
                </div>

                <div className="space-y-4">
                  {[
                    { id: 'retro-1', steps: 4, confidence: 0.95, complexity: '低' },
                    { id: 'retro-2', steps: 6, confidence: 0.82, complexity: '中' },
                    { id: 'retro-3', steps: 5, confidence: 0.88, complexity: '低' },
                  ].map((route) => (
                    <div 
                      key={route.id}
                      onClick={() => setSelectedRetroRoutes(prev => 
                        prev.includes(route.id) ? prev.filter(id => id !== route.id) : [...prev, route.id]
                      )}
                      className={cn(
                        "p-4 rounded-2xl border transition-all cursor-pointer group relative",
                        selectedRetroRoutes.includes(route.id) ? "border-indigo-500 bg-indigo-50/30 ring-2 ring-indigo-50" : "border-slate-100 bg-slate-50/50 hover:border-indigo-300"
                      )}
                    >
                      <div className="absolute top-4 right-4">
                        <input 
                          type="checkbox" 
                          checked={selectedRetroRoutes.includes(route.id)}
                          onChange={() => {}}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="flex gap-4">
                        <div className="w-24 h-20 bg-white rounded-xl border border-slate-100 flex items-center justify-center p-2 text-indigo-600">
                          <MoleculeStructure />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-bold text-slate-800">路径 {route.id.split('-')[1]}</span>
                            <span className={cn(
                              "text-[10px] font-bold px-1.5 py-0.5 rounded",
                              route.confidence > 0.9 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                            )}>
                              置信度 {Math.round(route.confidence * 100)}%
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                            <p className="text-[10px] text-slate-400">步数: <span className="text-slate-700 font-bold">{route.steps} 步</span></p>
                            <p className="text-[10px] text-slate-400">复杂度: <span className="text-slate-700 font-bold">{route.complexity}</span></p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center gap-3">
                <button onClick={() => setShowRetrosynthesisDrawer(false)} className="flex-1 py-3 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-200 transition-all">取消</button>
                <button 
                  onClick={handleRetroImport}
                  disabled={selectedRetroRoutes.length === 0}
                  className={cn(
                    "flex-1 py-3 rounded-2xl text-sm font-bold shadow-lg transition-all",
                    selectedRetroRoutes.length > 0 
                      ? "bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700" 
                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                  )}
                >
                  导入选中路线 ({selectedRetroRoutes.length})
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --- P5: Route Canvas ---
type ViewType = 'canvas' | 'split' | 'list';

function RouteCanvas({ onBack, onEdgeClick, onCreateExperiment, nodes, setNodes, edges, setEdges, viewMode, setViewMode, selectedNodeId, setSelectedNodeId, selectedEdgeId, setSelectedEdgeId }: { onBack: () => void, onEdgeClick: (id: string) => void, onCreateExperiment: (edgeId: string) => void, nodes: RouteNode[], setNodes: React.Dispatch<React.SetStateAction<RouteNode[]>>, edges: RouteEdge[], setEdges: React.Dispatch<React.SetStateAction<RouteEdge[]>>, viewMode: ViewType, setViewMode: (mode: ViewType) => void, selectedNodeId: string | null, setSelectedNodeId: (id: string | null) => void, selectedEdgeId: string | null, setSelectedEdgeId: (id: string | null) => void, key?: string }) {
  const [zoom, setZoom] = useState(1);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [isPredicting, setIsPredicting] = useState(false);
  const [showPredictionPanel, setShowPredictionPanel] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, nodeId: string } | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [history, setHistory] = useState<{nodes: RouteNode[], edges: RouteEdge[]}[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [hoveredIconId, setHoveredIconId] = useState<string | null>(null);
  const [isOverviewCollapsed, setIsOverviewCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [copiedNodeId, setCopiedNodeId] = useState<string | null>(null);

  // Constants for node size
  const NODE_W = 144; // w-36
  const NODE_H = 140;
  const activeNode = nodes.find((node) => node.id === selectedNodeId) || null;
  const edgeDetails = useMemo(() => {
    return edges.map((edge) => {
      const relatedNode = nodes.find((node) => node.id === edge.to);
      return {
        ...edge,
        routeType: edge.type === 'dashed' ? '验证' : edge.bestYield ? '条件优化' : '小试',
        relatedNodeName: relatedNode?.name || relatedNode?.moleculeId || edge.to,
      };
    });
  }, [edges, nodes]);

  const onEdgeClickLocal = (edgeId: string) => {
    setSelectedEdgeId(edgeId);
    onEdgeClick(edgeId);
  };

  const handleDragEnd = (nodeId: string, info: any) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    const dropX = node.x;
    const dropY = node.y;

    let droppedOnEdgeId: string | null = null;
    
    edges.forEach(edge => {
      const from = nodes.find(n => n.id === edge.from);
      const to = nodes.find(n => n.id === edge.to);
      if (from && to) {
        const startX = from.x + NODE_W;
        const startY = from.y + NODE_H / 2;
        const endX = to.x;
        const endY = to.y + NODE_H / 2;
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        
        const dist = Math.sqrt(Math.pow(dropX + NODE_W/2 - midX, 2) + Math.pow(dropY + NODE_H/2 - midY, 2));
        if (dist < 60 && edge.from !== nodeId && edge.to !== nodeId) {
          droppedOnEdgeId = edge.id;
        }
      }
    });

    if (droppedOnEdgeId) {
      const targetEdge = edges.find(e => e.id === droppedOnEdgeId)!;
      if (confirm(`是否将 [化合物 ${node.moleculeId}] 作为反应物添加到该步骤？`)) {
        const newEdge: RouteEdge = {
          id: `edge-parallel-${Date.now()}`,
          from: nodeId,
          to: targetEdge.to,
          type: 'solid',
          color: '#3B82F6',
          experiments: []
        };
        const updatedEdges = [...edges, newEdge];
        updateCanvas(nodes, updatedEdges);
        return;
      }
    }

    saveToHistory(nodes, edges);
  };

  const saveToHistory = (newNodes: RouteNode[], newEdges: RouteEdge[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ nodes: [...newNodes], edges: [...newEdges] });
    if (newHistory.length > 20) newHistory.shift();
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  useEffect(() => {
    if (history.length === 0) {
      saveToHistory(nodes, edges);
    }
  }, []);

  const updateCanvas = (newNodes: RouteNode[], newEdges: RouteEdge[]) => {
    setNodes(newNodes);
    setEdges(newEdges);
    saveToHistory(newNodes, newEdges);
  };

  const deleteNodeById = (nodeId: string) => {
    const nextNodes = nodes.filter((node) => node.id !== nodeId);
    const nextEdges = edges.filter((edge) => edge.from !== nodeId && edge.to !== nodeId);
    updateCanvas(nextNodes, nextEdges);
    setSelectedNodeId(selectedNodeId === nodeId ? null : selectedNodeId);
    setSelectedNodes((prev) => prev.filter((id) => id !== nodeId));
    if (copiedNodeId === nodeId) setCopiedNodeId(null);
  };

  const deleteEdgeById = (edgeId: string) => {
    const nextEdges = edges.filter((edge) => edge.id !== edgeId);
    updateCanvas(nodes, nextEdges);
    setSelectedEdgeId(selectedEdgeId === edgeId ? null : selectedEdgeId);
    setHoveredIconId(null);
  };

  const markBestExperiment = (nodeId: string, experimentId: string) => {
    const nextNodes = nodes.map((node) => {
      if (node.id !== nodeId) return node;
      const experiments = (node.experiments || []).map((exp) => ({
        ...exp,
        isBest: exp.id === experimentId,
      }));
      const bestExperiment = experiments.find((exp) => exp.id === experimentId);
      return {
        ...node,
        experiments,
        yield: bestExperiment?.yield || node.yield,
      };
    });
    updateCanvas(nextNodes, edges);
  };

  const createBranchFromNode = (nodeId: string) => {
    const sourceNode = nodes.find((node) => node.id === nodeId);
    if (!sourceNode) return;
    const branchIndex = nodes.filter((node) => node.moleculeId.startsWith(sourceNode.moleculeId)).length + 1;
    const newNodeId = `node-${sourceNode.moleculeId}-${branchIndex}`;
    const newMoleculeId = `${sourceNode.moleculeId}${branchIndex}`;
    const targetProductId = sourceNode.targetProductId || 'node-FP2';
    const newNode: RouteNode = {
      ...sourceNode,
      id: newNodeId,
      moleculeId: newMoleculeId,
      name: `${sourceNode.name || sourceNode.moleculeId} 分支 ${branchIndex}`,
      x: sourceNode.x,
      y: sourceNode.y + 180,
      status: '未开始',
      yield: '-',
      loading: '-',
      expCount: 1,
      targetProductId,
      experiments: [
        {
          id: `EXP-${newMoleculeId}-01`,
          title: `${newMoleculeId} 新分支实验`,
          yield: '0%',
          status: '进行中',
          condition: '待填写条件',
        },
      ],
    };
    const newEdge: RouteEdge = {
      id: `edge-${newNodeId}-${targetProductId}`,
      from: newNodeId,
      to: targetProductId,
      type: 'dashed',
      color: '#94A3B8',
      label: `${newMoleculeId}→FP2`,
      experiments: [
        { id: `EXP-${newMoleculeId}-FP2`, title: `${newMoleculeId}-FP2 拼接`, yield: '0%', dosage: '待填写', status: '进行中', price: '¥0' }
      ],
    };
    const nextNodes = [...nodes, newNode].map((node) => {
      if (node.id !== targetProductId || !node.convergenceProgress) return node;
      return {
        ...node,
        convergenceProgress: {
          ...node.convergenceProgress,
          total: node.convergenceProgress.total + 1,
          branches: [...node.convergenceProgress.branches, { name: newMoleculeId, status: '进行中' }],
        },
      };
    });
    updateCanvas(nextNodes, [...edges, newEdge]);
    setSelectedNodeId(newNodeId);
    setSelectedNodes([newNodeId]);
  };

  const mergeCopiedNodeToTarget = (targetNodeId: string) => {
    if (!copiedNodeId || copiedNodeId === targetNodeId) return;
    const edgeExists = edges.some((edge) => edge.from === copiedNodeId && edge.to === targetNodeId);
    if (edgeExists) {
      setContextMenu(null);
      return;
    }
    const nextEdges = [
      ...edges,
      {
        id: `edge-merge-${copiedNodeId}-${targetNodeId}-${Date.now()}`,
        from: copiedNodeId,
        to: targetNodeId,
        type: 'dashed' as const,
        color: '#94A3B8',
        label: '关联合并',
        experiments: [],
      },
    ];
    updateCanvas(nodes, nextEdges);
    setContextMenu(null);
  };

  const duplicateRouteFromNode = (startNodeId: string) => {
    const connectedNodeIds = new Set<string>([startNodeId]);
    let changed = true;
    while (changed) {
      changed = false;
      edges.forEach((edge) => {
        if (connectedNodeIds.has(edge.from) || connectedNodeIds.has(edge.to)) {
          if (!connectedNodeIds.has(edge.from)) {
            connectedNodeIds.add(edge.from);
            changed = true;
          }
          if (!connectedNodeIds.has(edge.to)) {
            connectedNodeIds.add(edge.to);
            changed = true;
          }
        }
      });
    }
    const nodeMap = new Map<string, string>();
    const clonedNodes = nodes
      .filter((node) => connectedNodeIds.has(node.id))
      .map((node, idx) => {
        const newId = `${node.id}-copy-${Date.now()}-${idx}`;
        nodeMap.set(node.id, newId);
        return {
          ...node,
          id: newId,
          moleculeId: `${node.moleculeId}-副本`,
          name: `${node.name || node.moleculeId} 副本`,
          x: node.x + 120,
          y: node.y + 120,
        };
      });
    const clonedEdges = edges
      .filter((edge) => connectedNodeIds.has(edge.from) && connectedNodeIds.has(edge.to))
      .map((edge, idx) => ({
        ...edge,
        id: `${edge.id}-copy-${Date.now()}-${idx}`,
        from: nodeMap.get(edge.from)!,
        to: nodeMap.get(edge.to)!,
      }));
    updateCanvas([...nodes, ...clonedNodes], [...edges, ...clonedEdges]);
  };

  const toggleNodeSelection = (id: string) => {
    setSelectedNodes(prev => 
      prev.includes(id) ? prev.filter(n => n !== id) : [...prev, id]
    );
  };

  const getHighlightedEdges = () => {
    if (selectedNodes.length === 0) return [];
    const highlighted: string[] = [];
    const traverse = (nodeId: string) => {
      edges.forEach(edge => {
        if (edge.to === nodeId) {
          highlighted.push(edge.id);
          traverse(edge.from);
        }
      });
    };
    selectedNodes.forEach(id => traverse(id));
    return highlighted;
  };

  const highlightedEdges = getHighlightedEdges();
  
  const undo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setNodes(prev.nodes);
      setEdges(prev.edges);
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setNodes(next.nodes);
      setEdges(next.edges);
      setHistoryIndex(historyIndex + 1);
    }
  };

  const clearCanvas = () => {
    if (confirm('确定要清空画布吗？')) {
      updateCanvas([], []);
    }
  };

  const handlePredict = () => {
    setIsPredicting(true);
    setTimeout(() => {
      setIsPredicting(false);
      setShowPredictionPanel(true);
    }, 1500);
  };

  const addFromLibrary = (mol: any) => {
    const newNode: RouteNode = {
      id: `node-${nodes.length + 1}`,
      moleculeId: mol.id,
      structure: mol.structure || '',
      status: '未开始',
      yield: '-',
      loading: '-',
      expCount: 0,
      price: mol.price,
      x: 100,
      y: 100
    };
    const updatedNodes = [...nodes, newNode];
    updateCanvas(updatedNodes, edges);
    setShowLibrary(false);
  };

  const acceptPrediction = (pred: PredictionResult) => {
    const newNodeId = `node-${nodes.length + 1}`;
    const lastSelectedNodeId = selectedNodes[selectedNodes.length - 1];
    const lastSelectedNode = nodes.find(n => n.id === lastSelectedNodeId);
    
    if (!lastSelectedNode) return;

    const newNode: RouteNode = {
      id: newNodeId,
      moleculeId: 'P-NEW',
      structure: pred.structure,
      status: '未开始',
      yield: '-',
      loading: '-',
      expCount: 0,
      price: '¥0',
      x: lastSelectedNode.x + 400,
      y: lastSelectedNode.y
    };

    const newEdges: RouteEdge[] = selectedNodes.map((nodeId, idx) => ({
      id: `edge-new-${edges.length + idx}`,
      from: nodeId,
      to: newNodeId,
      type: 'dashed',
      color: 'gray'
    }));

    const updatedNodes = [...nodes, newNode];
    const updatedEdges = [...edges, ...newEdges];
    updateCanvas(updatedNodes, updatedEdges);
    setShowPredictionPanel(false);
    setSelectedNodes([]);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col h-full bg-[#F1F3F7] relative overflow-hidden"
    >
      {/* Canvas Header */}
      <header className="fixed top-0 left-0 right-0 h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-all">
            <ArrowLeft size={24} />
          </button>
          <div className="h-8 w-px bg-slate-200 mx-2" />
          <div>
            <h2 className="font-black text-lg text-slate-800 tracking-tight">FP2 聚合路线实验设计</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">CS036 / Canvas Route Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* View Switcher */}
          <div className="bg-slate-100 p-1 rounded-2xl border border-slate-200 flex items-center gap-1">
            <button 
              onClick={() => setViewMode('canvas')}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                viewMode === 'canvas' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Layout size={14} />
              画布
            </button>
            <button 
              onClick={() => setViewMode('split')}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                viewMode === 'split' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Columns size={14} />
              分屏
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                viewMode === 'list' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <LayoutList size={14} />
              列表
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                setSearchQuery('');
                setShowLibrary(true);
              }}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl shadow-lg shadow-indigo-100 text-sm font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 active:scale-95"
            >
              <Plus size={18} />
              添加化合物
            </button>
            <button 
              className="bg-white text-slate-600 px-6 py-2.5 rounded-2xl border border-slate-200 text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-2 active:scale-95"
            >
              <FileText size={18} />
              生成报告
            </button>
          </div>
        </div>
      </header>

      {/* Left Floating Toolbar */}
      {viewMode !== 'list' && (
        <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-40">
          <div className="bg-white p-1.5 rounded-2xl shadow-xl border border-slate-200 flex flex-col gap-1">
            <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors" title="放大"><ZoomIn size={20} /></button>
            <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors" title="缩小"><ZoomOut size={20} /></button>
            <div className="h-px bg-slate-100 mx-2 my-1" />
            <button 
              onClick={() => setIsDraggingCanvas(!isDraggingCanvas)}
              className={cn(
                "p-2.5 rounded-xl transition-colors",
                isDraggingCanvas ? "bg-indigo-50 text-indigo-600" : "hover:bg-slate-50 text-slate-600"
              )}
              title="拖拽画布"
            >
              <Hand size={20} />
            </button>
            <button onClick={() => setZoom(1)} className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors" title="定位当前位置"><LocateFixed size={20} /></button>
            <div className="h-px bg-slate-100 mx-2 my-1" />
            <button onClick={undo} className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors" title="上一步"><Undo2 size={20} /></button>
            <button onClick={redo} className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors" title="下一步"><Redo2 size={20} /></button>
          </div>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden relative pt-20">
        {viewMode === 'list' ? (
          <div className="flex-1 p-8 overflow-y-auto bg-white">
            <div className="max-w-[1600px] mx-auto space-y-6">
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: '汇聚路线', value: 'FP2', tone: 'indigo' },
                  { label: '节点总数', value: `${nodes.length}`, tone: 'slate' },
                  { label: '实验步骤', value: `${edges.length}`, tone: 'emerald' },
                  { label: '进行中实验', value: `${edgeDetails.filter((edge) => edge.experiments?.some((exp) => exp.status === '进行中')).length}`, tone: 'amber' },
                ].map((item) => (
                  <div key={item.label} className="rounded-3xl border border-slate-200 bg-slate-50/60 p-5 shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                    <p className="mt-3 text-3xl font-black text-slate-800">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-[28px] border border-slate-200 overflow-hidden shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-6 py-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-800">路线列表视图</h3>
                    <p className="text-xs text-slate-400 mt-1">默认按汇聚目标 FP2 展示每一步的状态、类型、最佳实验与产出</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <Clock size={14} />
                    最近更新 2026-04-08 10:30
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1320px] text-left">
                    <thead className="bg-white">
                      <tr className="border-b border-slate-100">
                        {['路线', '步骤', '节点', '类型', '状态', '最佳实验', '收率', '投料', '价格', '备注'].map((header) => (
                          <th key={header} className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {nodes.map((node, idx) => {
                        const bestExp = node.experiments?.find((exp) => exp.isBest) || node.experiments?.[0];
                        const incomingCount = edges.filter((edge) => edge.to === node.id).length;
                        return (
                          <tr key={node.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-6 py-4 text-xs font-bold text-indigo-600">{node.id.includes('FP') ? '汇聚终点' : incomingCount > 1 ? '聚合支路' : '线性支路'}</td>
                            <td className="px-6 py-4 text-xs font-bold text-slate-700">{node.stepNumber || `Step ${idx + 1}`}</td>
                            <td className="px-6 py-4">
                              <div>
                                <p className="text-sm font-bold text-slate-800">{node.moleculeId}</p>
                                <p className="text-xs text-slate-400">{node.name || '未命名节点'}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "rounded-full px-2.5 py-1 text-[10px] font-black",
                                node.kind === 'product' ? "bg-violet-100 text-violet-700" : node.kind === 'intermediate' ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-700"
                              )}>
                                {node.kind === 'product' ? '目标产物' : node.kind === 'intermediate' ? '中间体' : '起始原料'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "text-xs font-bold",
                                node.status === '成功' ? "text-emerald-600" : node.status === '进行中' ? "text-amber-600" : "text-slate-500"
                              )}>
                                {node.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-600">{bestExp?.title || '-'}</td>
                            <td className="px-6 py-4 text-xs font-bold text-emerald-600">{bestExp?.yield || node.yield}</td>
                            <td className="px-6 py-4 text-xs text-slate-600">{node.loading}</td>
                            <td className="px-6 py-4 text-xs text-slate-600">{node.price}</td>
                            <td className="px-6 py-4 text-xs text-slate-400">{node.isConvergence ? '系统自动识别为汇聚点' : bestExp?.condition || '-'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Canvas Area */}
            <div className={cn(
              "relative overflow-hidden transition-all duration-500 w-full",
              isDraggingCanvas ? "cursor-grab active:cursor-grabbing" : "cursor-default"
            )}>
              <div 
                className="absolute inset-0 transition-transform duration-200 ease-out origin-center"
                style={{ transform: `scale(${zoom})` }}
              >
          {/* Grid Background */}
          <div className="absolute inset-0" style={{ 
            backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)', 
            backgroundSize: '30px 30px' 
          }} />

          {/* Edges/Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            {edges.map(edge => {
              const from = nodes.find(n => n.id === edge.from);
              const to = nodes.find(n => n.id === edge.to);
              if (!from || !to) return null;
              
              const startX = from.x + NODE_W;
              const startY = from.y + NODE_H / 2;
              const endX = to.x;
              const endY = to.y + NODE_H / 2;
              
              const midX = (startX + endX) / 2;
              const cp1x = midX + 40;
              const cp2x = midX - 40;
              
              const path = `M ${startX} ${startY} C ${cp1x} ${startY}, ${cp2x} ${endY}, ${endX} ${endY}`;
              
              // Calculate midpoint for icon (t=0.5)
              const iconX = 0.125 * startX + 0.375 * cp1x + 0.375 * cp2x + 0.125 * endX;
              const iconY = 0.125 * startY + 0.375 * startY + 0.375 * endY + 0.125 * endY;
              
              const isHighlighted = highlightedEdges.includes(edge.id);
              
              // Color Logic
              const hasSuccess = edge.experiments?.some(exp => exp.status === '成功');
              const allFailed = edge.experiments && edge.experiments.length > 0 && edge.experiments.every(exp => exp.status === '失败');
              const edgeColor = hasSuccess ? '#10B981' : (allFailed ? '#F43F5E' : '#94A3B8');
              const isDashed = !hasSuccess && !allFailed;

              return (
                <g 
                  key={edge.id} 
                  className="pointer-events-auto cursor-pointer group" 
                >
                  <path 
                    d={path} 
                    fill="none" 
                    stroke={isHighlighted ? '#6366F1' : edgeColor} 
                    strokeWidth={isHighlighted ? "5" : "3"}
                    strokeDasharray={isDashed && !isHighlighted ? '8,8' : 'none'}
                    className="transition-all group-hover:stroke-indigo-500 group-hover:stroke-[5px]"
                    onClick={() => onEdgeClickLocal(edge.id)}
                  />
                  
                  {/* Arrowhead */}
                  <path 
                    d={`M ${endX - 10} ${endY - 5} L ${endX} ${endY} L ${endX - 10} ${endY + 5}`}
                    fill="none"
                    stroke={isHighlighted ? '#6366F1' : edgeColor}
                    strokeWidth={isHighlighted ? "5" : "3"}
                    className="group-hover:stroke-indigo-500"
                  />

                  {/* Experiment Icon on Edge */}
                  <g 
                    transform={`translate(${iconX - 18}, ${iconY - 18})`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIconId(edge.id)}
                  >
                    <circle 
                      cx="18" cy="18" r="18" 
                      fill="white" 
                      stroke={edgeColor}
                      strokeWidth="2"
                      className="shadow-lg transition-all group-hover:scale-110"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdgeClickLocal(edge.id);
                      }}
                    />
                    <g transform="translate(9, 9)" onClick={(e) => {
                        e.stopPropagation();
                        onEdgeClickLocal(edge.id);
                      }}>
                      <FlaskConical size={18} className={cn(
                        hasSuccess ? 'text-emerald-500' : allFailed ? 'text-rose-500' : 'text-slate-400'
                      )} />
                    </g>
                    {/* Experiment Count Badge */}
                    {edge.experiments && edge.experiments.length > 0 && (
                      <g transform="translate(26, 0)">
                        <circle cx="6" cy="6" r="8" fill="#F43F5E" />
                        <text x="6" y="9" textAnchor="middle" fontSize="8" fontWeight="bold" fill="white">{edge.experiments.length}</text>
                      </g>
                    )}
                    
                    {/* Explicit Add Experiment Button */}
                    <g 
                      transform="translate(10, 32)"
                      className="opacity-0 group-hover:opacity-100 transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCreateExperiment(edge.id);
                      }}
                    >
                      <rect x="0" y="0" width="16" height="16" rx="4" fill="#6366F1" />
                      <text x="8" y="12" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">+</text>
                    </g>
                  </g>
                </g>
              );
            })}
          </svg>

          {/* Nodes */}
          {nodes.map(node => (
            <motion.div 
              key={node.id} 
              className="absolute" 
              style={{ left: node.x, top: node.y, zIndex: hoveredNode === node.id ? 50 : 10 }}
              drag
              dragMomentum={false}
              onDrag={(_, info) => {
                setNodes(prev => prev.map(n => 
                  n.id === node.id ? { ...n, x: n.x + info.delta.x, y: n.y + info.delta.y } : n
                ));
              }}
              onDragEnd={(_, info) => handleDragEnd(node.id, info)}
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedNodeId(node.id);
                  toggleNodeSelection(node.id);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ x: e.clientX, y: e.clientY, nodeId: node.id });
                }}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                className={cn(
                  "bg-white rounded-xl border-2 shadow-lg w-36 overflow-hidden group transition-all cursor-pointer relative",
                  selectedNodes.includes(node.id) || selectedNodeId === node.id ? "border-indigo-600 ring-4 ring-indigo-100" : "border-slate-200 hover:border-indigo-400"
                )}
              >
                {/* Status Indicator */}
                <div className="absolute top-2 left-2 flex items-center gap-1 z-10">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    node.status === '成功' ? "bg-emerald-500" : node.status === '进行中' ? "bg-amber-500" : "bg-slate-300"
                  )} />
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">{node.moleculeId}</span>
                </div>
                
                <div className="absolute top-2 right-2 z-10">
                  <div className="flex items-center gap-1">
                    <span className={cn(
                      "text-[7px] font-bold px-1 py-0.5 rounded uppercase",
                      node.kind === 'starting' ? "bg-slate-100 text-slate-500" :
                      node.kind === 'intermediate' ? "bg-indigo-100 text-indigo-600" : "bg-purple-100 text-purple-600"
                    )}>
                      {node.kind === 'starting' ? '原料' : node.kind === 'intermediate' ? '中间体' : '产物'}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNodeById(node.id);
                      }}
                      className="rounded-md bg-white/90 p-1 text-slate-400 shadow-sm transition-all hover:bg-rose-50 hover:text-rose-600"
                      title="删除节点"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </div>

                <div className="p-2 pt-6 flex flex-col items-center">
                  <div className="w-full aspect-square bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform p-2 text-indigo-600 relative overflow-hidden">
                    <MoleculeStructure />
                  </div>
                  
                  <div className="w-full space-y-2">
                    <div className="px-1">
                      <p className="truncate text-center text-[10px] font-black text-slate-700">{node.name || node.moleculeId}</p>
                    </div>

                    {/* Compact Data Row */}
                    <div className="flex items-center justify-between px-1.5 py-1 bg-slate-50/80 rounded-lg border border-slate-100">
                      <div className="flex flex-col items-center">
                        <span className="text-[7px] text-slate-400 uppercase font-bold">收率</span>
                        <span className="text-[9px] font-bold text-emerald-600">{node.yield}</span>
                      </div>
                      <div className="w-px h-3 bg-slate-200" />
                      <div className="flex flex-col items-center">
                        <span className="text-[7px] text-slate-400 uppercase font-bold">投料</span>
                        <span className="text-[9px] font-bold text-slate-600">{node.loading}</span>
                      </div>
                      <div className="w-px h-3 bg-slate-200" />
                      <div className="flex flex-col items-center">
                        <span className="text-[7px] text-slate-400 uppercase font-bold">价格</span>
                        <span className="text-[9px] font-bold text-slate-600">{node.price}</span>
                      </div>
                    </div>

                    {/* Convergence Progress */}
                    {node.isConvergence && node.convergenceProgress && (
                      <div className="w-full px-1">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-[7px] font-bold text-indigo-600">汇聚进度</span>
                          <span className="text-[7px] font-bold text-indigo-600">{node.convergenceProgress.completed}/{node.convergenceProgress.total}</span>
                        </div>
                        <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-indigo-600 transition-all duration-500"
                            style={{ width: `${(node.convergenceProgress.completed / node.convergenceProgress.total) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Molecule Tooltip */}
              <AnimatePresence>
                {hoveredNode === node.id && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-40 bg-slate-900 text-white p-2.5 rounded-xl shadow-2xl z-[60] pointer-events-none"
                  >
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px]"><span className="text-slate-400">分子量</span><span>342.45</span></div>
                      <div className="flex justify-between text-[9px]"><span className="text-slate-400">LogP</span><span>2.34</span></div>
                      <div className="flex justify-between text-[9px]"><span className="text-slate-400">TPSA</span><span>65.4</span></div>
                      <div className="flex justify-between text-[9px]"><span className="text-slate-400">H-Bond Donors</span><span>2</span></div>
                    </div>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45 -mt-1" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}

          {/* Edge Hover Card Layer */}
          <AnimatePresence>
            {hoveredIconId && edges.find(e => e.id === hoveredIconId) && (() => {
              const edge = edges.find(e => e.id === hoveredIconId)!;
              const from = nodes.find(n => n.id === edge.from);
              const to = nodes.find(n => n.id === edge.to);
              if (!from || !to) return null;
              
              const startX = from.x + NODE_W;
              const startY = from.y + NODE_H / 2;
              const endX = to.x;
              const endY = to.y + NODE_H / 2;
              
              const midX = (startX + endX) / 2;
              const cp1x = midX + 40;
              const cp2x = midX - 40;
              
              const iconX = 0.125 * startX + 0.375 * cp1x + 0.375 * cp2x + 0.125 * endX;
              const iconY = 0.125 * startY + 0.375 * startY + 0.375 * endY + 0.125 * endY;

              return (
                <div 
                  className="absolute z-[1000]"
                  style={{ left: iconX, top: iconY }}
                  onMouseLeave={() => setHoveredIconId(null)}
                >
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, x: '-50%', y: '-50%' }}
                    animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
                    exit={{ opacity: 0, scale: 0.95, x: '-50%', y: '-50%' }}
                    className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden w-[220px] pointer-events-auto"
                  >
                    <div className="p-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-700">关联实验</h4>
                        <p className="text-[10px] text-slate-400">{edge.label || `${edge.from}→${edge.to}`}</p>
                      </div>
                      <button onClick={() => setHoveredIconId(null)} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
                    </div>
                    <div className="p-2 max-h-[150px] overflow-y-auto space-y-1.5">
                      {edge.experiments && edge.experiments.length > 0 ? (
                        edge.experiments.map(exp => (
                          <div 
                            key={exp.id} 
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdgeClickLocal(edge.id);
                            }}
                            className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between group/item hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer"
                          >
                            <div>
                              <p className="text-[10px] font-black text-slate-700 truncate w-32">
                                {exp.title || `Step ${edge.id.split('-')[1] || '3'} (Catalyst) A_条件筛选`}
                              </p>
                              <p className="text-[8px] font-bold text-slate-400 mt-0.5">收率: {exp.yield} | 投料: {exp.dosage}</p>
                            </div>
                            <span className={cn(
                              "text-[8px] font-black px-1.5 py-0.5 rounded-lg",
                              exp.status === '成功' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                            )}>
                              {exp.status}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="py-6 text-center">
                          <p className="text-[10px] text-slate-400 italic font-bold">暂无关联实验</p>
                        </div>
                      )}
                    </div>
                    <div className="p-2 bg-slate-50 border-t border-slate-100 flex flex-col gap-2">
                      <button 
                        onClick={() => onEdgeClickLocal(edge.id)}
                        className="w-full py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95"
                      >
                        <List size={14} />
                        查看实验列表
                      </button>
                      <button 
                        onClick={() => onCreateExperiment(edge.id)}
                        className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-95"
                      >
                        <Plus size={14} />
                        创建实验
                      </button>
                      <button
                        onClick={() => deleteEdgeById(edge.id)}
                        className="w-full py-2 bg-white border border-rose-200 text-rose-600 rounded-xl text-[10px] font-bold flex items-center justify-center gap-2 hover:bg-rose-50 transition-all active:scale-95"
                      >
                        <Trash2 size={14} />
                        删除路线
                      </button>
                    </div>
                  </motion.div>
                </div>
              );
            })()}
          </AnimatePresence>
        </div>
      </div>

        <AnimatePresence>
          {activeNode && (
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className={cn(
                "absolute right-0 top-0 bottom-0 z-[55] w-[360px] border-l border-slate-200 bg-white shadow-2xl",
                viewMode === 'split' ? "mr-80" : ""
              )}
            >
              <div className="flex h-full flex-col pt-20">
                <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">中间体详情</p>
                    <h3 className="mt-2 text-lg font-black text-slate-800">{activeNode.moleculeId}</h3>
                    <p className="text-xs text-slate-400">{activeNode.name || '未命名化合物'}</p>
                  </div>
                  <button onClick={() => setSelectedNodeId(null)} className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600">
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-5 overflow-y-auto px-6 py-6">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">当前批次</p>
                    <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl bg-white p-3">
                        <p className="text-[10px] text-slate-400">状态</p>
                        <p className="mt-1 text-xs font-bold text-slate-700">{activeNode.status}</p>
                      </div>
                      <div className="rounded-xl bg-white p-3">
                        <p className="text-[10px] text-slate-400">收率</p>
                        <p className="mt-1 text-xs font-bold text-emerald-600">{activeNode.yield}</p>
                      </div>
                      <div className="rounded-xl bg-white p-3">
                        <p className="text-[10px] text-slate-400">投料</p>
                        <p className="mt-1 text-xs font-bold text-slate-700">{activeNode.loading}</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200">
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="text-sm font-black text-slate-800">合成实验列表</p>
                      <p className="mt-1 text-xs text-slate-400">点击“最佳实验”可将该实验收率回填到节点卡片</p>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {(activeNode.experiments || []).length > 0 ? (
                        (activeNode.experiments || []).map((experiment) => (
                          <div key={experiment.id} className="space-y-3 px-4 py-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-bold text-slate-800">{experiment.title}</p>
                                <p className="mt-1 text-xs text-slate-400">{experiment.condition || '待补充条件'}</p>
                              </div>
                              <span className={cn(
                                "rounded-full px-2 py-1 text-[10px] font-black",
                                experiment.status === '成功' ? "bg-emerald-100 text-emerald-700" :
                                experiment.status === '失败' ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"
                              )}>
                                {experiment.status}
                              </span>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                              <div>
                                <p className="text-[10px] uppercase tracking-[0.15em] text-slate-400">实验收率</p>
                                <p className="text-sm font-black text-emerald-600">{experiment.yield}</p>
                              </div>
                              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-600">
                                <input
                                  type="checkbox"
                                  checked={!!experiment.isBest}
                                  onChange={() => markBestExperiment(activeNode.id, experiment.id)}
                                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                最佳实验
                              </label>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-8 text-center text-xs text-slate-400">当前节点还没有关联实验</div>
                      )}
                    </div>
                  </div>

                  {activeNode.moleculeId === 'E' && (
                    <button
                      onClick={() => createBranchFromNode(activeNode.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-black text-white shadow-lg shadow-indigo-100 transition-all hover:bg-indigo-700"
                    >
                      <GitMerge size={16} />
                      创建新分支 E2 并连接到 FP2
                    </button>
                  )}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Split View Panel */}
        <AnimatePresence>
          {viewMode === 'split' && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: isOverviewCollapsed ? 'calc(100% - 40px)' : 0 }}
              exit={{ x: '100%' }}
              className="absolute right-0 top-0 bottom-0 w-80 bg-white border-l border-slate-100 z-[60] flex flex-col shadow-2xl"
            >
              {/* Collapse Toggle */}
              <button 
                onClick={() => setIsOverviewCollapsed(!isOverviewCollapsed)}
                className="absolute left-0 top-1/2 -translate-x-full bg-white border border-slate-200 p-1.5 rounded-l-xl shadow-md text-slate-400 hover:text-indigo-600 transition-all"
              >
                {isOverviewCollapsed ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>
              
              {/* Header inside panel to match main header height */}
              <div className="h-20 border-b border-slate-100 flex items-center px-8 shrink-0 bg-slate-50/50">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">项目概览</h3>
              </div>

              <div className="flex-1 overflow-y-auto p-8 pt-6 space-y-10">
                {/* Stats */}
                <section className="space-y-6">
                  <h3 className="text-sm font-bold text-slate-800">统计信息</h3>
                  <div className="space-y-3">
                    {[
                      { label: '总节点', value: 6 },
                      { label: '已完成', value: 3 },
                      { label: '进行中', value: 1 },
                      { label: '未开始', value: 2 },
                      { label: '失败', value: 0 },
                      { label: '总实验', value: 5 },
                    ].map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">{item.label}</span>
                        <span className="font-bold text-slate-800">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recent Activity */}
                <section className="space-y-6">
                  <h3 className="text-sm font-bold text-slate-800">最近活动</h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Step2_条件筛选_01', status: 'success', date: '2026-03-26' },
                      { name: 'Step1_放大_01', status: 'error', date: '2026-03-25' },
                      { name: 'Step1_条件筛选_03', status: 'success', date: '2026-03-22' },
                      { name: 'Step1_条件筛选_02', status: 'success', date: '2026-03-23' },
                    ].map((activity, idx) => (
                      <div key={idx} className="flex items-center justify-between group cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-2 h-2 rounded-full",
                            activity.status === 'success' ? "bg-emerald-500" : 
                            activity.status === 'error' ? "bg-rose-500" : "bg-amber-500"
                          )} />
                          <span className="text-xs text-slate-600 group-hover:text-indigo-600 transition-colors">{activity.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">{activity.date}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    )}
  </div>


      {/* Canvas Toolbar & Guidance */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4 z-30 w-full max-w-2xl px-6">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-slate-900/90 backdrop-blur-md text-white px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-6 border border-white/10 w-full"
        >
          <div className="flex items-center gap-4 shrink-0">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Zap size={20} className="text-white animate-pulse" />
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-indigo-300 uppercase tracking-widest text-[10px]">操作指引 (Guidance)</p>
              <p className="text-slate-300 leading-relaxed text-[10px]">
                <span className="text-white font-bold">平行实验：</span> 拖拽节点到连线上即可触发。<br />
                <span className="text-white font-bold">聚合路线：</span> 连接多个前置节点到同一个目标节点。
                {copiedNodeId && <><br /><span className="text-white font-bold">已复制节点：</span> {copiedNodeId}，右键其它卡片可执行“关联合并”。</>}
              </p>
            </div>
          </div>
          
          <div className="w-px h-10 bg-white/10" />
          
          <div className="flex items-center gap-2 flex-1 justify-around">
            <button 
              onClick={() => {
                const newNodeId = `M${nodes.length + 1}`;
                setNodes([...nodes, { id: newNodeId, moleculeId: newNodeId, x: 400, y: 300, yield: '0%', loading: '0 mg', status: '未开始' }]);
              }}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="p-2 rounded-xl bg-white/5 group-hover:bg-indigo-500 transition-all">
                <Plus size={16} />
              </div>
              <span className="text-[8px] font-bold text-slate-400 group-hover:text-white uppercase">添加节点</span>
            </button>
            
            <button 
              onClick={() => alert('提示：拖动节点到连线上可触发平行实验')}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="p-2 rounded-xl bg-white/5 group-hover:bg-indigo-500 transition-all">
                <Zap size={16} />
              </div>
              <span className="text-[8px] font-bold text-slate-400 group-hover:text-white uppercase">平行实验</span>
            </button>

            <button 
              onClick={() => alert('提示：连接多个前置节点到同一目标可触发聚合路线')}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="p-2 rounded-xl bg-white/5 group-hover:bg-indigo-500 transition-all">
                <GitMerge size={16} />
              </div>
              <span className="text-[8px] font-bold text-slate-400 group-hover:text-white uppercase">聚合路线</span>
            </button>
          </div>
        </motion.div>

        <div className="flex items-center gap-4">
          <div className="bg-white p-1.5 rounded-2xl shadow-xl border border-slate-200 flex items-center gap-1">
            <button onClick={undo} className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 transition-all"><Undo2 size={18} /></button>
            <button onClick={redo} className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 transition-all"><Redo2 size={18} /></button>
            <div className="w-px h-6 bg-slate-100 mx-1" />
            <button onClick={clearCanvas} className="p-2.5 hover:bg-rose-50 rounded-xl text-slate-400 hover:text-rose-600 transition-all"><Trash2 size={18} /></button>
          </div>
        </div>
      </div>

      {/* Prediction Results Panel */}
      <AnimatePresence>
        {showPredictionPanel && (
          <div className="absolute top-24 right-8 w-80 z-20">
            <motion.div 
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
            >
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                <h3 className="font-bold text-sm">预测结果</h3>
                <button onClick={() => setShowPredictionPanel(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
              </div>
              <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                {MOCK_PREDICTIONS.map(pred => (
                  <div key={pred.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:border-indigo-300 transition-all group">
                    <div className="aspect-video bg-white rounded-xl border border-slate-100 flex items-center justify-center mb-3 p-4 text-indigo-600">
                      <MoleculeStructure />
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-slate-800">{pred.name}</span>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">置信度 {Math.round(pred.confidence * 100)}%</span>
                    </div>
                    <button 
                      onClick={() => acceptPrediction(pred)}
                      className="w-full py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all"
                    >
                      采用此路径
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Molecule Library Overlay */}
      <AnimatePresence>
        {showLibrary && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-12 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[40px] shadow-2xl w-full max-w-5xl h-full flex flex-col overflow-hidden border border-slate-200"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-100">
                    <Database size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-800">添加化合物</h3>
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">搜索并添加新的化合物节点</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="搜索分子、CAS、名称..." 
                      className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm outline-none w-80 focus:border-indigo-500 transition-all shadow-sm"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <button onClick={() => setShowLibrary(false)} className="p-3 hover:bg-slate-200 rounded-2xl transition-all"><X size={24} /></button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8">
                {searchQuery ? (
                  <div className="grid grid-cols-4 gap-6">
                    {MOCK_MOLECULES.filter(m => 
                      m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      m.id.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map(mol => (
                      <div key={mol.id} className="group p-6 rounded-[32px] border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-100/50 transition-all cursor-pointer relative overflow-hidden">
                        <div className="aspect-square bg-white rounded-2xl border border-slate-100 flex items-center justify-center mb-6 p-6 text-indigo-600 group-hover:scale-105 transition-transform shadow-sm">
                          <MoleculeStructure />
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800">{mol.id}</span>
                            <span className="text-[10px] font-bold text-slate-400">{mol.price}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-1">{mol.name}</p>
                        </div>
                        <button 
                          onClick={() => addFromLibrary(mol)}
                          className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <span className="bg-white text-indigo-600 px-6 py-2.5 rounded-xl text-sm font-bold shadow-xl">添加到画布</span>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4">
                    <Search size={64} strokeWidth={1} />
                    <p className="text-sm font-bold uppercase tracking-widest">请输入搜索内容查找化合物</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setContextMenu(null)} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed z-50 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 w-48 overflow-hidden"
              style={{ left: contextMenu.x, top: contextMenu.y }}
            >
              <button className="w-full px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors">
                <Edit3 size={16} /> 编辑分子
              </button>
              <button
                onClick={() => {
                  setCopiedNodeId(contextMenu.nodeId);
                  setContextMenu(null);
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
              >
                <Copy size={16} /> 复制节点
              </button>
              <button
                onClick={() => {
                  duplicateRouteFromNode(contextMenu.nodeId);
                  setContextMenu(null);
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
              >
                <Layers size={16} /> 复制路线
              </button>
              {copiedNodeId && copiedNodeId !== contextMenu.nodeId && (
                <button
                  onClick={() => mergeCopiedNodeToTarget(contextMenu.nodeId)}
                  className="w-full px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                >
                  <GitMerge size={16} /> 关联合并
                </button>
              )}
              {nodes.find((node) => node.id === contextMenu.nodeId)?.moleculeId === 'E' && (
                <button
                  onClick={() => {
                    createBranchFromNode(contextMenu.nodeId);
                    setContextMenu(null);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                >
                  <Plus size={16} /> 创建新分支
                </button>
              )}
              <div className="h-px bg-slate-100 my-1" />
              <button 
                onClick={() => {
                  deleteNodeById(contextMenu.nodeId);
                  setContextMenu(null);
                }}
                className="w-full px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-3 transition-colors"
              >
                <Trash2 size={16} /> 删除节点
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --- P6: Experiment Design ---
function ExperimentDesign({ onBack, selectedEdgeId, isCreating, edges, onAddExperiment }: { onBack: () => void, selectedEdgeId: string | null, isCreating: boolean, edges: RouteEdge[], onAddExperiment: () => void, key?: string }) {
  const [activeTab, setActiveTab] = useState<'conditions' | 'design'>('conditions');
  const [showAIRec, setShowAIRec] = useState(false);
  const [showAIQuickRec, setShowAIQuickRec] = useState(false);
  const [isAIExpanded, setIsAIExpanded] = useState(true);
  const [expType, setExpType] = useState<'manual' | 'automated'>('manual');
  const [designType, setDesignType] = useState<'single' | 'orthogonal'>('single');
  const [selectedVariables, setSelectedVariables] = useState<string[]>(['catalyst', 'solvent', 'temp', 'time']);
  const [variableValues, setVariableValues] = useState<Record<string, string[]>>(
    isCreating ? {
      catalyst: [],
      solvent: [],
      base: [],
      temp: [],
      time: [],
      reagent: [],
      ligand: [],
      solution: [],
      speed: [],
      pressure: []
    } : {
      catalyst: ['Pd(PPh3)4'],
      solvent: ['THF'],
      temp: ['80°C'],
      time: ['4h'],
      base: ['K2CO3'],
      reagent: [],
      ligand: [],
      solution: [],
      speed: [],
      pressure: []
    }
  );
  const [procedureSteps, setProcedureSteps] = useState<string[]>([]);
  const [expPurpose, setExpPurpose] = useState('条件筛选');
  const [selectedOrthogonalRows, setSelectedOrthogonalRows] = useState<number[]>([]);
  const [selectedOrthogonalCols, setSelectedOrthogonalCols] = useState<string[]>([]);
  const [expTitle, setExpTitle] = useState('');

  useEffect(() => {
    const edge = edges.find(e => e.id === selectedEdgeId);
    const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
    if (edge) {
      const stepNum = edge.id.split('-')[1] || '3';
      const variable = edge.experiments?.[0]?.variable || 'Catalyst';
      setExpTitle(`Step ${stepNum} (${variable}) A_${expPurpose}_${dateStr}`);
    } else {
      setExpTitle(`Step 3 (Catalyst) A_${expPurpose}_${dateStr}`);
    }
  }, [selectedEdgeId, expPurpose, edges]);

  const variables = [
    { id: 'catalyst', label: '催化剂', icon: <FlaskConical size={14} /> },
    { id: 'solvent', label: '溶剂', icon: <Droplets size={14} /> },
    { id: 'base', label: '碱', icon: <FlaskRound size={14} /> },
    { id: 'temp', label: '温度', icon: <Thermometer size={14} /> },
    { id: 'time', label: '时间', icon: <Clock size={14} /> },
    { id: 'reagent', label: '试剂', icon: <Beaker size={14} /> },
    { id: 'ligand', label: '配体', icon: <Layers size={14} /> },
    { id: 'solution', label: '溶液', icon: <Droplets size={14} /> },
    { id: 'speed', label: '转速', icon: <GitMerge size={14} /> },
    { id: 'pressure', label: '压力', icon: <Thermometer size={14} /> }
  ];

  const aiQuickRecs = [
    { id: 1, name: '高收率组合 A', catalyst: 'Pd(dppf)Cl2', solvent: 'Dioxane', base: 'Cs2CO3', temp: '100°C', confidence: 0.92 },
    { id: 2, name: '温和条件组合 B', catalyst: 'Pd(OAc)2', solvent: 'MeCN', base: 'Et3N', temp: '室温', confidence: 0.85 },
    { id: 3, name: '快速反应组合 C', catalyst: 'Pd2(dba)3', solvent: 'DMF', base: 'K3PO4', temp: '120°C', confidence: 0.78 }
  ];

  const currentExperiments = isCreating ? [] : [
    { id: 'EXP-001', title: 'Step 3 (Catalyst) A_条件筛选_20250401', status: '成功', yield: '72%', amount: '100 mg', price: '¥120/g', step: 'Step 3' },
    { id: 'EXP-002', title: 'Step 3 (Catalyst) B_条件筛选_20250401', status: '成功', yield: '65%', amount: '100 mg', price: '¥120/g', step: 'Step 3' },
    { id: 'EXP-003', title: 'Step 3 (Catalyst) C_条件筛选_20250401', status: '失败', yield: '0%', amount: '100 mg', price: '¥120/g', step: 'Step 3' },
    { id: 'EXP-004', title: 'Step 3 (Catalyst) D_条件筛选_20250401', status: '进行中', yield: '-', amount: '100 mg', price: '¥120/g', step: 'Step 3' }
  ];

  const applyTemplate = (type: string) => {
    const templates: Record<string, string[]> = {
      suzuki: [
        '向反应瓶中加入 4-溴吡啶 (150 mg, 0.95 mmol) 和 苯硼酸 (139 mg, 1.14 mmol)。',
        '加入 Pd(PPh3)4 (55 mg, 0.05 mmol) 和 K2CO3 (394 mg, 2.85 mmol)。',
        '加入脱气 THF (10 mL)，在氮气保护下加热至 80°C 搅拌 4 小时。',
        '反应结束后冷却至室温，过滤，滤液减压浓缩。',
        '残余物通过柱层析纯化（石油醚/乙酸乙酯 = 10:1）。'
      ],
      heck: [
        '加入芳基卤代物、烯烃、催化剂和碱。',
        '加入溶剂，在惰性气体保护下加热。',
        '搅拌反应直至原料耗尽。',
        '后处理并纯化产物。'
      ],
      buchwald: [
        '手套箱内加入芳基卤代物、胺、催化剂、配体和碱。',
        '加入无水溶剂。',
        '密封反应瓶，移出手套箱。',
        '在设定温度下搅拌反应。'
      ]
    };
    setProcedureSteps(templates[type] || []);
  };

  const toggleVariable = (id: string) => {
    setSelectedVariables(prev => 
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );
  };

  const removeValue = (vId: string, idx: number) => {
    setVariableValues(prev => ({
      ...prev,
      [vId]: prev[vId].filter((_, i) => i !== idx)
    }));
  };

  const adoptRecommendation = (rec: any) => {
    setVariableValues(prev => ({
      ...prev,
      catalyst: [rec.catalyst],
      solvent: [rec.solvent],
      temp: [rec.temperature],
      base: [rec.base],
      time: [rec.time]
    }));
    setShowAIQuickRec(false);
  };

  const orthogonalRows = designType === 'orthogonal' 
    ? (selectedVariables.length > 0 
        ? selectedVariables.reduce((acc, v) => acc * (variableValues[v]?.length || 1), 1)
        : 0)
    : (selectedVariables.length > 0
        ? 1 + selectedVariables.reduce((acc, v) => acc + Math.max(0, (variableValues[v]?.length || 1) - 1), 0)
        : 0);

  const getOrthogonalValue = (rowIndex: number, varId: string) => {
    const varIndex = selectedVariables.indexOf(varId);
    if (varIndex === -1) return '-';
    
    if (designType === 'orthogonal') {
      let divisor = 1;
      for (let i = varIndex + 1; i < selectedVariables.length; i++) {
        divisor *= (variableValues[selectedVariables[i]]?.length || 1);
      }
      
      const values = variableValues[varId] || [];
      const valIndex = Math.floor(rowIndex / divisor) % (values.length || 1);
      return values[valIndex] || '-';
    } else {
      // Single Factor Design
      // Row 0 is baseline (first value of every variable)
      if (rowIndex === 0) return variableValues[varId]?.[0] || '-';
      
      // Other rows: find which variable is being varied
      let currentRow = 1;
      for (const vId of selectedVariables) {
        const values = variableValues[vId] || [];
        const numVariations = Math.max(0, values.length - 1);
        
        if (rowIndex >= currentRow && rowIndex < currentRow + numVariations) {
          if (vId === varId) {
            return values[rowIndex - currentRow + 1] || '-';
          } else {
            return variableValues[varId]?.[0] || '-';
          }
        }
        currentRow += numVariations;
      }
      return '-';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-50 bg-slate-50 flex flex-col overflow-hidden"
    >
      {/* Fixed Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm z-50 shrink-0 sticky top-0">
        <div className="px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={onBack} className="p-2.5 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600 transition-all">
              <ArrowLeft size={24} />
            </button>
            <div className="h-10 w-px bg-slate-100" />
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-xl font-black text-slate-800 tracking-tight">{expTitle}</h2>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-lg uppercase tracking-widest">进行中</span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">实验设计与条件优化</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button 
                onClick={() => setActiveTab('conditions')}
                className={cn(
                  "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                  activeTab === 'conditions' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                )}
              >
                <Settings size={14} /> 条件优化
              </button>
              <button 
                onClick={() => setActiveTab('design')}
                className={cn(
                  "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                  activeTab === 'design' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                )}
              >
                <Layout size={14} /> 实验设计
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        {/* Reaction Overview Area - Now Scrollable */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left: Reaction Visualization */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-4 shadow-sm flex items-center justify-center min-h-[140px]">
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center p-3 shadow-sm">
                  <MoleculeStructure className="text-indigo-500" />
                </div>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Reactant A</span>
              </div>
              <Plus size={16} className="text-slate-300" />
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center p-3 shadow-sm">
                  <Droplets className="text-blue-500" />
                </div>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Reactant B</span>
              </div>
              <div className="mx-2 flex flex-col items-center">
                <div className="text-slate-400 font-bold mb-0.5 text-sm">→</div>
                <span className="text-[7px] text-slate-300 font-bold uppercase tracking-tighter">Catalyst/Solvent</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-16 h-16 bg-white rounded-2xl border border-indigo-100 flex items-center justify-center p-4 shadow-sm relative">
                  <FlaskRound className="text-indigo-600" />
                  <div className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full shadow-sm">Target</div>
                </div>
                <span className="text-[9px] font-bold text-indigo-600 uppercase">Product</span>
              </div>
            </div>
          </div>

          {/* Right: Key Metrics Cards */}
          <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm space-y-4">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">关键指标</h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <p className="text-[9px] font-bold text-emerald-600 uppercase mb-0.5">最佳收率</p>
                <p className="text-xl font-black text-emerald-700">72%</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100">
                <p className="text-[9px] font-bold text-indigo-600 uppercase mb-0.5">实验总数</p>
                <p className="text-xl font-black text-indigo-700">4次</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100">
                <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">成功率</p>
                <p className="text-xl font-black text-slate-700">25%</p>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'conditions' && (
            <motion.div 
              key="conditions"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              {showAIQuickRec && (
                <section className="bg-indigo-50/50 rounded-3xl border border-indigo-100 p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-indigo-600">
                      <Zap size={18} />
                      <h3 className="font-bold text-sm">AI 推荐组 (SynthAI v2.4)</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setIsAIExpanded(!isAIExpanded)}
                        className="p-1.5 hover:bg-indigo-100 rounded-lg text-indigo-600 transition-all"
                      >
                        {isAIExpanded ? <ChevronDown size={16} className="rotate-180" /> : <ChevronDown size={16} />}
                      </button>
                      <button onClick={() => setShowAIQuickRec(false)} className="p-1.5 hover:bg-indigo-100 rounded-lg text-indigo-400 transition-all">
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {isAIExpanded && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          {aiQuickRecs.map(rec => (
                            <div key={rec.id} className="bg-white rounded-2xl border border-indigo-100 p-4 shadow-sm hover:shadow-md transition-all group relative">
                              <div className="absolute top-3 right-3 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded">
                                {Math.round(rec.confidence * 100)}% 置信度
                              </div>
                              <h4 className="text-xs font-bold text-slate-800 mb-3">{rec.name}</h4>
                              <div className="space-y-1.5 mb-4">
                                <div className="flex justify-between text-[10px]">
                                  <span className="text-slate-400">催化剂</span>
                                  <span className="text-slate-700 font-medium">{rec.catalyst}</span>
                                </div>
                                <div className="flex justify-between text-[10px]">
                                  <span className="text-slate-400">溶剂</span>
                                  <span className="text-slate-700 font-medium">{rec.solvent}</span>
                                </div>
                                <div className="flex justify-between text-[10px]">
                                  <span className="text-slate-400">碱</span>
                                  <span className="text-slate-700 font-medium">{rec.base}</span>
                                </div>
                                <div className="flex justify-between text-[10px]">
                                  <span className="text-slate-400">温度</span>
                                  <span className="text-slate-700 font-medium">{rec.temp}</span>
                                </div>
                              </div>
                              <button 
                                onClick={() => adoptRecommendation({
                                  catalyst: rec.catalyst,
                                  solvent: rec.solvent,
                                  base: rec.base,
                                  temperature: rec.temp,
                                  time: '12h'
                                })}
                                className="w-full py-2 rounded-xl bg-indigo-50 text-indigo-600 text-[10px] font-bold hover:bg-indigo-600 hover:text-white transition-all"
                              >
                                采纳此组合
                              </button>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>
              )}

              <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col gap-6 mb-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Filter size={18} className="text-indigo-500" />
                      变量配置
                    </h3>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setShowAIQuickRec(!showAIQuickRec)}
                        className={cn(
                          "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all active:scale-95",
                          showAIQuickRec 
                            ? "bg-indigo-50 text-indigo-600 border border-indigo-200" 
                            : "bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50"
                        )}
                      >
                        <Zap size={14} />
                        AI 条件推荐
                      </button>
                      <button 
                        className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-2xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-95"
                      >
                        <Save size={14} />
                        保存条件
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200 self-start">
                    {variables.map(v => (
                      <button
                        key={v.id}
                        onClick={() => toggleVariable(v.id)}
                        className={cn(
                          "flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all",
                          selectedVariables.includes(v.id) 
                            ? "bg-white text-indigo-600 shadow-sm border border-slate-200" 
                            : "text-slate-400 hover:text-slate-600"
                        )}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
                  {selectedVariables.map(vId => {
                    const v = variables.find(x => x.id === vId);
                    return (
                      <div key={vId} className="bg-slate-50/50 rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-indigo-200 transition-all group relative">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2 text-indigo-600">
                            <div className="w-6 h-6 rounded-lg bg-indigo-50 flex items-center justify-center">
                              {v?.icon}
                            </div>
                            <span className="font-bold text-xs">{v?.label}</span>
                          </div>
                          <button onClick={() => toggleVariable(vId)} className="text-slate-300 hover:text-red-400 transition-colors">
                            <X size={12} />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {variableValues[vId]?.map((val, idx) => (
                            <div key={idx} className="flex items-center gap-1 bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-600 group/item shadow-sm">
                              {val}
                              <button onClick={() => removeValue(vId, idx)} className="text-slate-300 hover:text-red-400 opacity-0 group-hover/item:opacity-100 transition-all ml-1">
                                <MinusCircle size={10} />
                              </button>
                            </div>
                          ))}
                          <div className="relative group/add">
                            <button 
                              className="px-2.5 py-1 rounded-lg border border-dashed border-slate-300 text-slate-400 text-[10px] font-bold hover:border-indigo-300 hover:text-indigo-500 transition-all"
                            >
                              + 添加
                            </button>
                            <input 
                              type="text"
                              className="absolute inset-0 w-full opacity-0 cursor-pointer focus:opacity-100 focus:relative focus:w-24 bg-white border border-indigo-300 rounded-lg px-2 py-1 text-[10px] outline-none transition-all shadow-sm"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  const val = (e.target as HTMLInputElement).value;
                                  if (val) {
                                    setVariableValues(prev => ({
                                      ...prev,
                                      [vId]: [...(prev[vId] || []), val]
                                    }));
                                    (e.target as HTMLInputElement).value = '';
                                  }
                                }
                              }}
                              placeholder="回车确认"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Table size={18} className="text-indigo-500" />
                      {designType === 'orthogonal' ? `正交表预览 (L${orthogonalRows})` : `单因素实验表预览 (${orthogonalRows}组)`}
                    </h3>
                    <button className="text-indigo-600 text-xs font-bold hover:underline">导出正交表</button>
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-6 py-4 font-bold text-slate-400 uppercase text-[10px] w-20">
                            <div className="flex items-center gap-3">
                              <input 
                                type="checkbox" 
                                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedOrthogonalRows(Array.from({ length: orthogonalRows }, (_, i) => i));
                                  } else {
                                    setSelectedOrthogonalRows([]);
                                  }
                                }}
                              />
                              No.
                            </div>
                          </th>
                          {selectedVariables.map(v => (
                            <th key={v} className="px-6 py-4 font-bold text-slate-400 uppercase text-[10px]">
                              <div className="flex items-center gap-3">
                                <input 
                                  type="checkbox" 
                                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                  checked={selectedOrthogonalCols.includes(v)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedOrthogonalCols(prev => [...prev, v]);
                                    } else {
                                      setSelectedOrthogonalCols(prev => prev.filter(c => c !== v));
                                    }
                                  }}
                                />
                                {variables.find(x => x.id === v)?.label}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {Array.from({ length: orthogonalRows }).map((_, i) => (
                          <tr key={i} className={cn("hover:bg-slate-50/50 transition-colors", selectedOrthogonalRows.includes(i) && "bg-indigo-50/30")}>
                            <td className="px-6 py-4 font-mono text-xs text-slate-400">
                              <div className="flex items-center gap-3">
                                <input 
                                  type="checkbox" 
                                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                  checked={selectedOrthogonalRows.includes(i)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedOrthogonalRows(prev => [...prev, i]);
                                    } else {
                                      setSelectedOrthogonalRows(prev => prev.filter(r => r !== i));
                                    }
                                  }}
                                />
                                {i + 1}
                              </div>
                            </td>
                            {selectedVariables.map(v => (
                              <td key={v} className="px-6 py-4 text-slate-600 font-medium">
                                {getOrthogonalValue(i, v)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'design' && (
            <motion.div 
              key="design"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-sm">
                    <button 
                      onClick={() => setExpType('manual')}
                      className={cn(
                        "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                        expType === 'manual' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                      )}
                    >
                      人工实验
                    </button>
                    <button 
                      onClick={() => setExpType('automated')}
                      className={cn(
                        "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                        expType === 'automated' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                      )}
                    >
                      自动化实验
                    </button>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-sm ml-4">
                    <button 
                      onClick={() => setDesignType('single')}
                      className={cn(
                        "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                        designType === 'single' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                      )}
                    >
                      单因素
                    </button>
                    <button 
                      onClick={() => setDesignType('orthogonal')}
                      className={cn(
                        "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                        designType === 'orthogonal' ? "bg-white text-indigo-600 shadow-md" : "text-slate-500 hover:text-slate-700"
                      )}
                    >
                      正交设计
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">实验目的:</span>
                    <select 
                      value={expPurpose}
                      onChange={(e) => setExpPurpose(e.target.value)}
                      className="text-xs font-bold text-slate-700 outline-none bg-transparent"
                    >
                      <option value="条件筛选">条件筛选</option>
                      <option value="放大">放大</option>
                      <option value="重复">重复</option>
                      <option value="小试">小试</option>
                      <option value="验证">验证</option>
                    </select>
                  </div>
                  {isCreating && (
                    <button 
                      onClick={onAddExperiment}
                      className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
                    >
                      <Plus size={14} />
                      创建实验
                    </button>
                  )}
                </div>
              </div>

              {/* Material Table */}
              <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <ClipboardList size={18} className="text-indigo-500" />
                    物料需求确认与库存校验 (Feature 7)
                  </h3>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-bold hover:bg-emerald-100 transition-all flex items-center gap-1">
                      <Database size={12} /> 一键校验库存
                    </button>
                    <button className="text-indigo-600 text-sm font-bold hover:underline">+ 添加物料</button>
                  </div>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-slate-100">
                  <table className="w-full text-left text-sm min-w-[800px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">物料角色</th>
                        <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">名称</th>
                        <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">重量/体积</th>
                        <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">库存状态</th>
                        <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">纯度</th>
                        {expType === 'automated' && (
                          <>
                            <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">分析方法</th>
                            <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">母液体积</th>
                            <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">进料量</th>
                            <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">托盘位置</th>
                          </>
                        )}
                        <th className="px-4 py-3 font-bold text-slate-400 uppercase text-[10px]">产率</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(isCreating ? [] : [
                        { role: 'SM', name: '4-Bromopyridine', amount: '150 mg', stock: '充足', stockColor: 'text-emerald-600', purity: '98%', method: 'HPLC', motherVol: '5 mL', feed: '10 mg', pos: 'A-04', yield: '85%', color: 'bg-indigo-100 text-indigo-700' },
                        { role: 'Reagent', name: variableValues.catalyst[0] || 'Pd(PPh3)4', amount: '15 mg', stock: '紧缺', stockColor: 'text-amber-600', purity: '99%', method: 'GC', motherVol: '2 mL', feed: '2 mg', pos: 'B-12', yield: '92%', color: 'bg-amber-100 text-amber-700' },
                        { role: 'Base', name: variableValues.base[0] || 'K2CO3', amount: '200 mg', stock: '充足', stockColor: 'text-emerald-600', purity: '99.5%', method: 'Titration', motherVol: '10 mL', feed: '50 mg', pos: 'C-01', yield: '78%', color: 'bg-emerald-100 text-emerald-700' },
                        { role: 'Solvent', name: variableValues.solvent[0] || 'THF', amount: '10 mL', stock: '无货', stockColor: 'text-rose-600', purity: 'AR', method: '-', motherVol: '-', feed: '-', pos: 'D-05', yield: '-', color: 'bg-slate-100 text-slate-700' },
                      ]).map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-4 py-4"><span className={cn(item.color, "px-2 py-0.5 rounded text-[10px] font-bold")}>{item.role}</span></td>
                          <td className="px-4 py-4 font-medium text-slate-700">{item.name}</td>
                          <td className="px-4 py-4">
                            <input type="text" defaultValue={item.amount} className="w-20 bg-transparent border-b border-transparent group-hover:border-slate-200 focus:border-indigo-500 outline-none transition-all text-sm font-semibold" />
                          </td>
                          <td className="px-4 py-4">
                            <div className={cn("flex items-center gap-1 text-[10px] font-bold", item.stockColor)}>
                              <div className={cn("w-1 h-1 rounded-full", item.stockColor.replace('text', 'bg'))} />
                              {item.stock}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-slate-600">{item.purity}</td>
                          {expType === 'automated' && (
                            <>
                              <td className="px-4 py-4 text-slate-600">{item.method}</td>
                              <td className="px-4 py-4 text-slate-600">{item.motherVol}</td>
                              <td className="px-4 py-4 text-slate-600">{item.feed}</td>
                              <td className="px-4 py-4 text-slate-400 font-mono text-xs">{item.pos}</td>
                            </>
                          )}
                          <td className="px-4 py-4 text-emerald-600 font-bold">{item.yield}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Procedure & Reference */}
              <div className="flex flex-col gap-8">
                {expType === 'manual' && (
                  <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm w-full">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <FileText size={18} className="text-indigo-500" />
                        实验步骤 (Procedure)
                      </h3>
                      <select 
                        className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 outline-none focus:border-indigo-500"
                        onChange={(e) => applyTemplate(e.target.value)}
                      >
                        <option value="">选择模板</option>
                        <option value="suzuki">Suzuki 偶联反应</option>
                        <option value="heck">Heck 反应</option>
                        <option value="buchwald">Buchwald 偶联</option>
                      </select>
                    </div>
                    
                    <div className="space-y-4">
                      {procedureSteps.length > 0 ? (
                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                          {procedureSteps.map((step, i) => (
                            <div key={i} className="flex items-start gap-4">
                              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i+1}</div>
                              <div className="flex-1">
                                <textarea 
                                  value={step} 
                                  onChange={(e) => {
                                    const newSteps = [...procedureSteps];
                                    newSteps[i] = e.target.value;
                                    setProcedureSteps(newSteps);
                                  }}
                                  className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none resize-none focus:bg-white focus:p-2 rounded transition-all"
                                  rows={1}
                                  onInput={(e) => {
                                    const target = e.target as HTMLTextAreaElement;
                                    target.style.height = 'auto';
                                    target.style.height = target.scrollHeight + 'px';
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-12 border-2 border-dashed border-slate-100 rounded-3xl flex flex-col items-center justify-center text-slate-400">
                          <FileText size={40} className="mb-4 opacity-20" />
                          <p className="text-sm">请选择上方模板以填充实验步骤</p>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm w-full">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <BookOpen size={18} className="text-indigo-500" />
                      Reference & Report Config (Feature 8)
                    </h3>
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700 transition-all flex items-center gap-1 shadow-md">
                        <Save size={12} /> 生成实验报告
                      </button>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">期刊 (Journal)</label>
                        <input type="text" placeholder="J. Am. Chem. Soc." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all font-medium" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">年份 (Year)</label>
                        <input type="text" placeholder="2024" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all font-medium" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">卷期页码</label>
                        <input type="text" placeholder="146, 12, 4567" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all font-medium" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">报告语言</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500 transition-all font-medium">
                          <option>中文</option>
                          <option>English</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">备注 (Remarks)</label>
                      <textarea placeholder="关键反应条件：无水无氧环境..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 transition-all h-24 resize-none font-medium" />
                    </div>
                  </div>
                </section>
              </div>
            </motion.div>
          )}

          {activeTab === 'list' && (
            <motion.div 
              key="list"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              {/* Feature 6: Orthogonal Analysis Chart */}
              <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <LayoutDashboard size={18} className="text-indigo-500" />
                    正交分析与趋势预测 (Feature 6)
                  </h3>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-bold hover:bg-indigo-100 transition-all">
                      执行极差分析
                    </button>
                    <button className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-bold hover:bg-indigo-100 transition-all">
                      AI 趋势预测
                    </button>
                  </div>
                </div>
                <div className="h-64 w-full bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 p-6 flex items-end justify-around gap-4">
                    {[65, 82, 45, 92, 78, 55, 88].map((val, i) => (
                      <div key={i} className="flex flex-col items-center gap-2 w-full max-w-[40px]">
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: `${val}%` }}
                          className={cn(
                            "w-full rounded-t-lg shadow-lg transition-all",
                            val > 80 ? "bg-emerald-500" : val > 60 ? "bg-indigo-500" : "bg-amber-500"
                          )}
                        />
                        <span className="text-[8px] font-bold text-slate-400 uppercase">V-{i+1}</span>
                      </div>
                    ))}
                  </div>
                  <div className="absolute top-4 right-4 flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-[8px] font-bold text-slate-500">
                      <div className="w-2 h-2 rounded-full bg-emerald-500" /> 高置信度
                    </div>
                    <div className="flex items-center gap-2 text-[8px] font-bold text-slate-500">
                      <div className="w-2 h-2 rounded-full bg-indigo-500" /> 中置信度
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <List size={18} className="text-indigo-500" />
                    历史实验记录
                  </h3>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50">导出数据</button>
                    {isCreating && (
                      <button onClick={onAddExperiment} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-sm">新建实验</button>
                    )}
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-slate-100">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-3 font-bold text-slate-400 uppercase text-[10px]">实验编号</th>
                        <th className="px-6 py-3 font-bold text-slate-400 uppercase text-[10px]">关联步骤</th>
                        <th className="px-6 py-3 font-bold text-slate-400 uppercase text-[10px]">收率 (Yield)</th>
                        <th className="px-6 py-3 font-bold text-slate-400 uppercase text-[10px]">投料量</th>
                        <th className="px-6 py-3 font-bold text-slate-400 uppercase text-[10px]">状态</th>
                        <th className="px-6 py-3 font-bold text-slate-400 uppercase text-[10px]">价格区间</th>
                        <th className="px-6 py-3 font-bold text-slate-400 uppercase text-[10px]">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {currentExperiments.length > 0 ? currentExperiments.map((exp: any) => (
                        <tr key={exp.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs font-bold text-indigo-600">{exp.id}</td>
                          <td className="px-6 py-4 text-[10px] font-bold text-slate-400">{exp.step}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className={cn("h-full rounded-full", exp.success ? "bg-emerald-500" : "bg-red-500")} style={{ width: exp.yield }} />
                              </div>
                              <span className="font-bold text-slate-700">{exp.yield}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-600">{exp.amount}</td>
                          <td className="px-6 py-4">
                            <div className={cn(
                              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold",
                              exp.status === '成功' ? "bg-emerald-100 text-emerald-700" : exp.status === '进行中' ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                            )}>
                              {exp.status === '成功' ? <CheckCircle2 size={10} /> : exp.status === '进行中' ? <Clock size={10} /> : <XCircle size={10} />}
                              {exp.status}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-slate-500 flex items-center gap-1">
                            <DollarSign size={12} className="text-slate-300" />
                            {exp.price}
                          </td>
                          <td className="px-6 py-4">
                            <button className="text-indigo-600 font-bold hover:underline">详情</button>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic">暂无实验记录</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Condition Recommendation Drawer */}
      <AnimatePresence>
        {showAIRec && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAIRec(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 h-full w-[500px] bg-white shadow-2xl z-[110] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                    <Zap size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">AI 条件推荐</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">SynthAI v2.4 Condition Predictor</p>
                  </div>
                </div>
                <button onClick={() => setShowAIRec(false)} className="p-2 hover:bg-slate-200 rounded-xl transition-all"><X size={24} /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                  <p className="text-xs text-indigo-700 font-bold mb-1">推荐策略: 产率优先 (Yield Optimized)</p>
                  <p className="text-xs text-indigo-600 leading-relaxed">基于类似反应（N=4,210）的深度学习模型，预测该 Suzuki 偶联反应在以下条件下可获得最佳收率。</p>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">推荐条件组合</h4>
                  {[
                    { label: '催化剂 (Catalyst)', value: 'Pd(dppf)Cl2', confidence: '92%', icon: <FlaskConical size={14} />, catalyst: 'Pd(dppf)Cl2', base: 'K2CO3', solvent: 'Dioxane/H2O', temperature: '90°C', time: '12h' },
                    { label: '碱 (Base)', value: 'K2CO3 (2.0 eq)', confidence: '88%', icon: <Beaker size={14} /> },
                    { label: '溶剂 (Solvent)', value: '1,4-Dioxane / H2O (4:1)', confidence: '85%', icon: <Droplets size={14} /> },
                    { label: '温度 (Temp)', value: '90°C', confidence: '95%', icon: <Thermometer size={14} /> },
                    { label: '时间 (Time)', value: '12h', confidence: '80%', icon: <Clock size={14} /> },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 hover:border-indigo-200 transition-all group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors">
                          {item.icon}
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{item.label}</p>
                          <p className="text-sm font-bold text-slate-700">{item.value}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-emerald-500">{item.confidence}</p>
                        <p className="text-[8px] text-slate-300 uppercase">置信度</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">备选方案</h4>
                  <div 
                    onClick={() => adoptRecommendation({ catalyst: 'Pd(OAc)2', base: 'K3PO4', solvent: 'EtOH/H2O', temperature: 'RT', time: '24h' })}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:border-indigo-300 cursor-pointer transition-all"
                  >
                    <p className="text-xs font-bold text-slate-700 mb-2">方案 B: 绿色化学路径</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">使用乙醇/水体系，Pd(OAc)2 催化，常温反应。预估产率 65-70%。</p>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center gap-3">
                <button className="flex-1 py-3 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">保存为草稿</button>
                <button 
                  onClick={() => adoptRecommendation({ catalyst: 'Pd(dppf)Cl2', base: 'K2CO3', solvent: 'Dioxane/H2O', temperature: '90°C', time: '12h' })}
                  className="flex-1 py-3 rounded-2xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                >
                  采纳推荐条件
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
