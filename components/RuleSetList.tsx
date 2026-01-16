import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Plus, FileCode, Clock, ChevronRight, Copy, FileText, ScrollText } from 'lucide-react';
import { AuditRuleSet, RuleSetStatus, RuleSetType } from '../types';

const MOCK_RULE_SETS: AuditRuleSet[] = [
  {
    id: 101,
    rule_set_version: "2025-03-01_v2",
    name: "资金合同审核标准规则集 (2025 Q1)",
    description: "新增针对日本区 (JP) 结算周期的特殊校验逻辑，优化了责任条款的 Prompt。",
    status: RuleSetStatus.Active,
    rule_type: RuleSetType.Contract,
    created_by: "Admin",
    created_at: "2025-03-01T10:00:00Z",
    updated_at: "2025-03-01T10:00:00Z",
    content: "1. 结算周期必须优于 T+1...\n2. 责任上限必须明确..."
  },
  {
    id: 102,
    rule_set_version: "2025-02-15_v1",
    name: "资金合同审核标准规则集 (2025 Initial)",
    description: "初始版本，涵盖基础五大维度。",
    status: RuleSetStatus.Deprecated,
    rule_type: RuleSetType.Contract,
    created_by: "Admin",
    created_at: "2025-02-15T09:00:00Z",
    updated_at: "2025-02-28T18:00:00Z",
    content: "Initial content..."
  },
  {
    id: 103,
    rule_set_version: "2025-03-10_v3_draft",
    name: "Draft: 包含汇率对冲条款测试",
    description: "测试版，正在调试对冲相关的 Prompt 约束。",
    status: RuleSetStatus.Draft,
    rule_type: RuleSetType.Contract,
    created_by: "User_Risk_Ops",
    created_at: "2025-03-05T14:30:00Z",
    updated_at: "2025-03-05T15:00:00Z",
    content: "Draft content..."
  },
  {
    id: 104,
    rule_set_version: "BDQ_2025_v1",
    name: "BDQ 标准审核规则 (Global)",
    description: "用于 BDQ 文件的自动审查，重点关注主体一致性与税务信息。",
    status: RuleSetStatus.Active,
    rule_type: RuleSetType.BDQ,
    created_by: "Admin",
    created_at: "2025-01-20T11:00:00Z",
    updated_at: "2025-01-20T11:00:00Z",
    content: "BDQ Rules..."
  }
];

export const RuleSetList: React.FC = () => {
  const [activeTab, setActiveTab] = useState<RuleSetType>(RuleSetType.Contract);

  const filteredRules = MOCK_RULE_SETS.filter(r => r.rule_type === activeTab);

  const getStatusColor = (status: RuleSetStatus | string) => {
    switch (status) {
      case RuleSetStatus.Active: 
      case RuleSetStatus.Published:
        return "bg-green-50 text-green-700 border-green-200";
      case RuleSetStatus.Draft: return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case RuleSetStatus.Deprecated: return "bg-neutral-100 text-neutral-500 border-neutral-200";
      default: return "bg-neutral-100 text-neutral-600";
    }
  };

  const getStatusLabel = (status: RuleSetStatus | string) => {
    switch (status) {
      case RuleSetStatus.Active:
      case RuleSetStatus.Published:
        return "生效中 (Active)";
      case RuleSetStatus.Draft: return "草稿 (Draft)";
      case RuleSetStatus.Deprecated: return "已归档 (Archived)";
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">审核规则管理</h1>
          <p className="text-neutral-500 mt-1 text-sm">定义和管理 AI 审核的核心指令集与判定逻辑。</p>
        </div>
        <Link to="/rules/new" className="flex items-center gap-2 bg-neutral-900 hover:bg-black text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
          <Plus className="w-4 h-4" />
          创建新版本
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-neutral-200">
        <div className="flex gap-6">
            <button 
                onClick={() => setActiveTab(RuleSetType.Contract)}
                className={`pb-3 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
                    activeTab === RuleSetType.Contract 
                    ? 'border-primary-600 text-primary-600' 
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
            >
                <FileText className="w-4 h-4" />
                合同审核规则
            </button>
            <button 
                onClick={() => setActiveTab(RuleSetType.BDQ)}
                className={`pb-3 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
                    activeTab === RuleSetType.BDQ 
                    ? 'border-primary-600 text-primary-600' 
                    : 'border-transparent text-neutral-500 hover:text-neutral-700'
                }`}
            >
                <ScrollText className="w-4 h-4" />
                BDQ 审核规则
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredRules.length > 0 ? (
            filteredRules.map((set) => (
            <div key={set.id} className="bg-white border border-neutral-200 rounded-xl p-6 hover:shadow-md transition-shadow relative group">
                <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${activeTab === RuleSetType.Contract ? 'bg-primary-50 text-primary-600' : 'bg-purple-50 text-purple-600'}`}>
                        {activeTab === RuleSetType.Contract ? <ShieldCheck className="w-6 h-6" /> : <ScrollText className="w-6 h-6" />}
                    </div>
                    <div>
                    <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-neutral-900">{set.name}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(set.status)}`}>
                        {getStatusLabel(set.status)}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-neutral-500 font-mono">
                        <span className="flex items-center gap-1 bg-neutral-100 px-2 py-1 rounded">
                            <FileCode className="w-3 h-3" />
                            {set.rule_set_version}
                        </span>
                        <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Updated: {new Date(set.updated_at).toLocaleDateString()}
                        </span>
                        <span>By: {set.created_by}</span>
                    </div>
                    <p className="mt-3 text-sm text-neutral-600 max-w-2xl">
                        {set.description}
                    </p>
                    </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                    <Link 
                    to={`/rules/${set.rule_set_version}`}
                    className={`flex items-center gap-2 font-medium text-sm px-3 py-1.5 rounded-lg transition-colors ${
                        activeTab === RuleSetType.Contract 
                        ? 'text-primary-600 hover:bg-primary-50' 
                        : 'text-purple-600 hover:bg-purple-50'
                    }`}
                    >
                    查看/编辑规则内容
                    <ChevronRight className="w-4 h-4" />
                    </Link>
                    <button className="text-xs text-neutral-400 hover:text-neutral-600 flex items-center gap-1">
                        <Copy className="w-3 h-3" /> 复制版本
                    </button>
                </div>
                </div>
            </div>
            ))
        ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-neutral-200 border-dashed">
                <p className="text-neutral-500 text-sm">暂无此类规则集，请点击右上角创建。</p>
            </div>
        )}
      </div>
    </div>
  );
};