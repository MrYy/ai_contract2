import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Save, Copy, FileText, Info, AlertTriangle 
} from 'lucide-react';
import { AuditRuleSet, RuleSetStatus, RuleSetType } from '../types';

// Mock Fetching Logic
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
    content: `[SETTLEMENT-001]
Dimension: 结算周期
Risk Level: High
Prompt: Check the settlement cycle clause. If the settlement period is longer than T+1 (e.g. T+2, T+30, Monthly), flag it as HIGH risk.

[LIABILITY-001]
Dimension: 责任上限
Risk Level: High
Prompt: Locate the 'Limitation of Liability' clause. Determine if there is a monetary cap (e.g. 'not exceed fees paid'). If liability is uncapped or unlimited, return HIGH risk.

[RECON-JP-001]
Dimension: 对账要求 (JP)
Risk Level: Medium
Scope: JP
Prompt: Since this is a JP contract, verify if 'Daily Reconciliation' is explicitly mentioned. If only 'Monthly' is provided, flag as MEDIUM risk.`
  }
];

export const RuleSetDetail: React.FC = () => {
  const { versionId } = useParams();
  const navigate = useNavigate();
  
  // State for Form
  const [formData, setFormData] = useState<AuditRuleSet | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Simulate Fetch
    if (versionId === 'new') {
        setFormData({
            id: Date.now(),
            rule_set_version: `v${new Date().toISOString().split('T')[0]}_new`,
            name: "",
            description: "",
            status: RuleSetStatus.Draft,
            rule_type: RuleSetType.Contract,
            created_by: "CurrentUser",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            content: ""
        });
        setIsEditing(true);
    } else {
        const found = MOCK_RULE_SETS.find(r => r.rule_set_version === versionId);
        if (found) {
            setFormData({ ...found }); // Clone
        }
    }
  }, [versionId]);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API Call
    setTimeout(() => {
        setIsSaving(false);
        setIsEditing(false);
        alert("规则集保存成功");
        if (versionId === 'new') {
            navigate('/rules');
        }
    }, 800);
  };

  if (!formData) return <div className="p-8 text-center text-neutral-500">加载中...</div>;

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0 bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
        <div className="flex items-center gap-4">
          <Link to="/rules" className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-neutral-900">
                {versionId === 'new' ? '创建新规则集' : formData.name}
              </h1>
              {versionId !== 'new' && (
                  <span className="bg-neutral-100 text-neutral-600 border border-neutral-200 text-xs font-mono font-medium px-2 py-0.5 rounded-full">
                    {formData.rule_set_version}
                  </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-3">
            {isEditing ? (
                <>
                    <button 
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 border border-neutral-200 rounded-lg text-sm font-medium hover:bg-neutral-50 text-neutral-600"
                    >
                        取消
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-black shadow-sm flex items-center gap-2"
                    >
                        {isSaving ? '保存中...' : <><Save className="w-4 h-4"/> 保存变更</>}
                    </button>
                </>
            ) : (
                <button 
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 shadow-sm"
                >
                    编辑内容
                </button>
            )}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
        
        {/* Left Column: Metadata Form */}
        <div className="col-span-4 flex flex-col bg-white border border-neutral-200 rounded-xl shadow-sm p-6 space-y-6 overflow-y-auto">
            <h3 className="font-bold text-neutral-900 flex items-center gap-2">
                <Info className="w-4 h-4 text-primary-600" />
                基本信息
            </h3>
            
            <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">规则集版本号 (Version ID)</label>
                <input 
                    type="text" 
                    value={formData.rule_set_version}
                    disabled={versionId !== 'new'} // Only editable on create
                    onChange={e => setFormData({...formData, rule_set_version: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-neutral-50 focus:bg-white focus:ring-2 focus:ring-primary-100 outline-none disabled:text-neutral-500"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">规则集名称</label>
                <input 
                    type="text" 
                    value={formData.name}
                    disabled={!isEditing}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-100 outline-none disabled:bg-neutral-50"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">规则类型</label>
                <select 
                    value={formData.rule_type}
                    disabled={!isEditing}
                    onChange={e => setFormData({...formData, rule_type: e.target.value as RuleSetType})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-100 outline-none disabled:bg-neutral-50"
                >
                    <option value={RuleSetType.Contract}>合同审核规则 (Contract)</option>
                    <option value={RuleSetType.BDQ}>BDQ 审核规则 (BDQ)</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">状态</label>
                <select 
                    value={formData.status}
                    disabled={!isEditing}
                    onChange={e => setFormData({...formData, status: e.target.value as RuleSetStatus})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-100 outline-none disabled:bg-neutral-50"
                >
                    <option value={RuleSetStatus.Active}>生效中 (Active)</option>
                    <option value={RuleSetStatus.Draft}>草稿 (Draft)</option>
                    <option value={RuleSetStatus.Deprecated}>已归档 (Inactive)</option>
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">描述说明</label>
                <textarea 
                    rows={4}
                    value={formData.description}
                    disabled={!isEditing}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-100 outline-none disabled:bg-neutral-50 resize-none"
                />
            </div>
            
            <div className="pt-4 border-t border-neutral-100 text-xs text-neutral-400">
                <p>Created by: {formData.created_by}</p>
                <p>Last updated: {new Date(formData.updated_at).toLocaleString()}</p>
            </div>
        </div>

        {/* Right Column: Large Text Content */}
        <div className="col-span-8 flex flex-col bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
             <div className="bg-neutral-50 px-4 py-3 border-b border-neutral-200 flex justify-between items-center">
                 <div className="flex items-center gap-2 font-medium text-sm text-neutral-700">
                    <FileText className="w-4 h-4" />
                    规则集内容配置 (Raw Content)
                 </div>
                 <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                    请直接粘贴 Excel 或 Prompt 文本，AI 将读取此内容进行判别。
                 </div>
             </div>
             
             <textarea 
                value={formData.content || ''}
                onChange={e => setFormData({...formData, content: e.target.value})}
                disabled={!isEditing}
                placeholder="[规则编码] 规则名称... (请在此处粘贴规则详情)"
                className="flex-1 w-full p-6 font-mono text-sm leading-relaxed outline-none resize-none focus:bg-primary-50/10 disabled:bg-neutral-50/50"
             />
        </div>

      </div>
    </div>
  );
};