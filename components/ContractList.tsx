import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Building2, Wallet, ChevronRight, FileText, LayoutGrid, User, ArrowUpRight, Files, Clock } from 'lucide-react';
import { Contract, ContractStatus, VersionType } from '../types';
import { StatusBadge } from './StatusBadge';

// Mock Data: Includes multiple versions to demonstrate hierarchy
const MOCK_ALL_CONTRACTS: Contract[] = [
  // Project A: BVB - Type: MSA (v1 & v2)
  {
    id: 10001,
    project_name: 'BVB 欧洲收单项目',
    contract_name: '中介支付服务合作协议',
    contract_type: 'Master Service Agreement',
    version_no: 2,
    version_type: VersionType.Final,
    fund_plan_code: 'FP_EU_2025_001',
    business_entity: 'TechDesign SG Pte. Ltd.',
    counterparty_entity: 'BVB GmbH',
    status: ContractStatus.Active,
    poc: 'Alex Chen',
    effective_date: '2025-03-01',
    created_at: '2025-03-01 10:00:00',
    audit_rule_set_id: 101,
    region: 'EU'
  },
  {
    id: 10000,
    project_name: 'BVB 欧洲收单项目',
    contract_name: '中介支付服务合作协议',
    contract_type: 'Master Service Agreement',
    version_no: 1,
    version_type: VersionType.Draft,
    fund_plan_code: 'FP_EU_2025_001',
    business_entity: 'TechDesign SG Pte. Ltd.',
    counterparty_entity: 'BVB GmbH',
    status: ContractStatus.Superseded,
    poc: 'Alex Chen',
    created_at: '2025-02-15 10:00:00',
    region: 'EU'
  },
  // Project A: BVB - Type: DPA
  {
    id: 10003,
    project_name: 'BVB 欧洲收单项目',
    contract_name: '数据传输补充协议 (DPA)',
    contract_type: 'Data Processing Addendum',
    version_no: 1,
    version_type: VersionType.Final,
    fund_plan_code: 'FP_EU_2025_001',
    business_entity: 'TechDesign SG Pte. Ltd.',
    counterparty_entity: 'BVB GmbH',
    status: ContractStatus.Active,
    poc: 'Alex Chen',
    effective_date: '2025-03-01',
    created_at: '2025-02-28 11:00:00',
    region: 'EU'
  },
  // Project B: MoMo
  {
    id: 10002,
    project_name: 'MoMo 越南代付通道',
    contract_name: '主服务协议 - 代付业务 (Payout)',
    contract_type: 'Service Agreement',
    version_no: 3,
    version_type: VersionType.Final,
    fund_plan_code: 'FP_VN_MOMO_002',
    business_entity: 'TechDesign VN Co., Ltd',
    counterparty_entity: 'M_Service JSC',
    status: ContractStatus.Active,
    poc: 'Sarah Li',
    effective_date: '2024-11-15',
    created_at: '2024-11-01 14:30:00',
    region: 'VN'
  }
];

// Helper to group contracts by Project Name -> Contract Type
const groupContractsByProjectAndType = (contracts: Contract[]) => {
  const projectGroups: Record<string, { meta: Contract, types: Record<string, Contract[]> }> = {};

  contracts.forEach(c => {
    if (!projectGroups[c.project_name]) {
      projectGroups[c.project_name] = { meta: c, types: {} };
    }
    
    if (!projectGroups[c.project_name].types[c.contract_type]) {
      projectGroups[c.project_name].types[c.contract_type] = [];
    }
    projectGroups[c.project_name].types[c.contract_type].push(c);
  });

  return Object.values(projectGroups);
};

export const ContractList: React.FC = () => {
  const projects = groupContractsByProjectAndType(MOCK_ALL_CONTRACTS);

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">项目合同管理</h1>
          <p className="text-sm text-neutral-500 mt-1">以项目为维度，管理其下属的多种类型协议（MSA, SOW, DPA 等）及其历史版本。</p>
        </div>
        <div className="flex items-center gap-3">
           <Link 
            to="/contracts/new"
            className="flex items-center gap-2 bg-neutral-900 hover:bg-black text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            新建项目/合同
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {projects.map((group, idx) => {
          const { meta, types } = group;
          // Sort types by name for consistency
          const sortedTypeKeys = Object.keys(types).sort();

          return (
            <div key={idx} className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow group/card">
              {/* Project Header */}
              <div className="bg-neutral-50/50 px-6 py-4 border-b border-neutral-100 flex items-start justify-between">
                <div className="flex gap-4">
                    <div className="w-10 h-10 bg-white border border-neutral-200 rounded-lg flex items-center justify-center text-primary-600 shrink-0 shadow-sm">
                        <LayoutGrid className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-lg font-bold text-neutral-900">{meta.project_name}</h2>
                            {meta.fund_plan_code && (
                                <span className="flex items-center gap-1 text-xs font-mono text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                                    <Wallet className="w-3 h-3" />
                                    {meta.fund_plan_code}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-6 mt-2 text-sm text-neutral-500">
                            <div className="flex items-center gap-1.5" title="我方实体">
                                <Building2 className="w-3.5 h-3.5 text-blue-500" />
                                <span className="text-xs truncate max-w-[150px]">{meta.business_entity}</span>
                            </div>
                            <span className="text-neutral-300">|</span>
                            <div className="flex items-center gap-1.5" title="交易对手">
                                <Building2 className="w-3.5 h-3.5 text-orange-500" />
                                <span className="text-xs truncate max-w-[150px]">{meta.counterparty_entity}</span>
                            </div>
                            <span className="text-neutral-300">|</span>
                            <div className="flex items-center gap-1.5" title="负责人">
                                <User className="w-3.5 h-3.5" />
                                <span className="text-xs">{meta.poc}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-xs text-neutral-400 bg-white px-3 py-1.5 rounded-full border border-neutral-100 shadow-sm">
                        共 {sortedTypeKeys.length} 类协议
                    </div>
                    <Link 
                        to={`/contracts/${meta.id}`} 
                        className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors px-3 py-1.5 bg-white hover:bg-primary-50 rounded-lg border border-primary-100 hover:border-primary-200 shadow-sm"
                    >
                        查看项目详情 <ArrowUpRight className="w-3 h-3" />
                    </Link>
                </div>
              </div>

              {/* Contracts Types List */}
              <div className="divide-y divide-neutral-50">
                {sortedTypeKeys.map(typeKey => {
                    const versions = types[typeKey].sort((a, b) => b.version_no - a.version_no);
                    const latestVersion = versions[0];
                    const versionCount = versions.length;

                    return (
                        <div key={latestVersion.id} className="px-6 py-4 flex items-center justify-between hover:bg-neutral-50 transition-colors group">
                            <div className="flex items-center gap-4 flex-1">
                                <div className="p-2 bg-neutral-100 text-neutral-500 rounded-lg group-hover:bg-white group-hover:text-primary-600 group-hover:shadow-sm transition-all">
                                    <Files className="w-4 h-4" />
                                </div>
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-semibold text-neutral-900">{latestVersion.contract_type}</span>
                                        {versionCount > 1 && (
                                            <span className="text-[10px] bg-neutral-100 text-neutral-500 px-1.5 rounded-full flex items-center gap-1 border border-neutral-200">
                                                <Clock className="w-2.5 h-2.5" />
                                                {versionCount} 个版本
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-neutral-400 mt-1">{latestVersion.contract_name}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-6">
                                {/* Latest Version Info */}
                                <div className="flex items-center gap-2 mr-4">
                                    <span className="text-xs font-mono text-neutral-400">最新: v{latestVersion.version_no}</span>
                                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                                        latestVersion.version_type === VersionType.Final ? 'bg-green-50 text-green-700 border-green-100' :
                                        latestVersion.version_type === VersionType.Draft ? 'bg-yellow-50 text-yellow-700 border-yellow-100' :
                                        'bg-neutral-50 text-neutral-600 border-neutral-100'
                                    }`}>
                                        {latestVersion.version_type}
                                    </span>
                                </div>

                                <div className="w-24 flex justify-end">
                                    <StatusBadge status={latestVersion.status} />
                                </div>
                                
                            </div>
                        </div>
                    );
                })}
              </div>
              
              {/* Project Footer Action */}
              <div className="bg-neutral-50/50 px-6 py-2 border-t border-neutral-100 flex justify-end">
                  <button className="text-xs font-medium text-neutral-500 hover:text-primary-600 flex items-center gap-1 py-1 transition-colors">
                      <Plus className="w-3 h-3" /> 添加补充协议 / SOW
                  </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};