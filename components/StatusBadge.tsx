import React from 'react';
import { ContractStatus, ReviewStatus, RiskLevel } from '../types';

interface StatusBadgeProps {
  status: ContractStatus | ReviewStatus | RiskLevel | string;
  type?: 'contract' | 'review' | 'risk';
}

const STATUS_MAP: Record<string, string> = {
  // Contract Status
  [ContractStatus.Draft]: '草稿',
  [ContractStatus.Active]: '生效中',
  [ContractStatus.Superseded]: '已失效',
  [ContractStatus.Archived]: '归档',
  
  // Review Status
  [ReviewStatus.Pending]: '待审核',
  [ReviewStatus.Processing]: '审核中',
  [ReviewStatus.Reviewed]: '已审核',
  [ReviewStatus.Approved]: '已批准',
  [ReviewStatus.Failed]: '审核失败',

  // Risk Level
  [RiskLevel.High]: '高风险',
  [RiskLevel.Medium]: '中风险',
  [RiskLevel.Low]: '低风险',
  [RiskLevel.None]: '无风险',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'contract' }) => {
  let colorClass = 'bg-gray-100 text-gray-700 border-gray-200';

  if (type === 'risk') {
    switch (status) {
      case RiskLevel.High:
        colorClass = 'bg-red-50 text-red-600 border-red-200';
        break;
      case RiskLevel.Medium:
        colorClass = 'bg-orange-50 text-orange-600 border-orange-200';
        break;
      case RiskLevel.Low:
        colorClass = 'bg-green-50 text-green-600 border-green-200';
        break;
      case RiskLevel.None:
        colorClass = 'bg-gray-50 text-gray-500 border-gray-200';
        break;
    }
  } else if (type === 'review') {
    switch (status) {
      case ReviewStatus.Approved:
        colorClass = 'bg-green-50 text-green-600 border-green-200';
        break;
      case ReviewStatus.Processing:
        colorClass = 'bg-primary-50 text-primary-600 border-primary-200 animate-pulse';
        break;
      case ReviewStatus.Pending:
        colorClass = 'bg-yellow-50 text-yellow-600 border-yellow-200';
        break;
      case ReviewStatus.Reviewed:
        colorClass = 'bg-blue-50 text-blue-600 border-blue-200';
        break;
      case ReviewStatus.Failed:
        colorClass = 'bg-red-50 text-red-600 border-red-200';
        break;
    }
  } else {
    // Contract Status
    switch (status) {
      case ContractStatus.Active:
        colorClass = 'bg-green-50 text-green-600 border-green-200';
        break;
      case ContractStatus.Draft:
        colorClass = 'bg-gray-100 text-gray-600 border-gray-200';
        break;
    }
  }

  const label = STATUS_MAP[status] || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}>
      {label}
    </span>
  );
};