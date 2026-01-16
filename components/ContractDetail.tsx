import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Sparkles, AlertTriangle, CheckCircle2, History, 
  ChevronRight, FileText, Globe, AlertOctagon, Clock, ShieldAlert,
  ChevronDown, ChevronUp, FileCheck, X, UserCheck, Wallet, Calendar, User, Link as LinkIcon,
  ListTree, Languages, FileSearch, Building2, LayoutGrid, FileStack, FolderOpen, Folder, Lightbulb, Eye,
  ChevronLeft
} from 'lucide-react';
import { Contract, Review, ReviewFinding, RiskLevel, ReviewStatus, ContractClause, VersionType, AuditRuleSet, RuleSetStatus, RuleSetType } from '../types';
import { StatusBadge } from './StatusBadge';
import { reviewService } from '../services/reviewService';

// --- MOCK DATA POOL ---
const MOCK_CONTRACTS_POOL: Contract[] = [
    // Project A: Type MSA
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
        region: 'EU',
        status: 'active',
        poc: 'Alex Chen',
        effective_date: '2025-03-01',
        estimate_date: '2025-02-28',
        created_at: '2025-03-01 10:00:00',
        bdq_file_url: 'https://feishu.cn/docs/bdq-123',
        translation_status: 'completed'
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
        region: 'EU',
        status: 'superseded',
        poc: 'Alex Chen',
        created_at: '2025-02-15 10:00:00',
        translation_status: 'completed'
    },
    // Project A: Type DPA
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
        region: 'EU',
        status: 'active',
        poc: 'Alex Chen',
        effective_date: '2025-03-01',
        created_at: '2025-02-28 11:00:00',
        translation_status: 'failed' // Mock failed
    },
    // Project B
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
        region: 'VN',
        status: 'active',
        poc: 'Sarah Li',
        effective_date: '2024-11-15',
        created_at: '2024-11-01 14:30:00',
        translation_status: 'processing'
    }
];

const MOCK_RULE_SETS: AuditRuleSet[] = [
    {
      id: 101,
      rule_set_version: "2025-03-01_v2",
      name: "资金合同审核标准规则集 (2025 Q1)",
      description: "标准资金类合同审核，含日本区特殊逻辑。",
      status: RuleSetStatus.Active,
      rule_type: RuleSetType.Contract,
      created_by: "Admin",
      created_at: "",
      updated_at: "",
      content: "Rules Content Mock..."
    }
];

// Mock Clauses - Extended for Pagination Demo
const generateMockClauses = (prefix: string, count: number): ContractClause[] => {
    return Array.from({ length: count }).map((_, i) => ({
        id: i + 1,
        clause_no: `${prefix}.${i + 1}`,
        clause_title: i === 0 ? "Definitions" : i === 4 ? "Settlement" : `Clause Section ${i + 1}`,
        clause_type: "general",
        content: `Content for clause ${prefix}.${i + 1}. This is a standard clause text to demonstrate the layout.`,
        content_zh: `条款 ${prefix}.${i + 1} 的中文内容。这是为了演示布局的标准条款文本。`,
        content_en: `Content for clause ${prefix}.${i + 1}.`,
        page_no: Math.floor(i / 5) + 1
    }));
};

const MOCK_CLAUSES_MSA: ContractClause[] = [
  { 
    id: 1, 
    clause_no: "5.1", 
    clause_title: "结算基础 (Settlement Basis)", 
    clause_type: "settlement", 
    content: "Settlement shall be based on monthly reconciliation. Party A shall provide a settlement report within 5 business days after the end of each month.", 
    content_zh: "结算应基于每月对账进行。甲方应在每月结束后5个工作日内提供结算报告。",
    content_en: "Settlement shall be based on monthly reconciliation. Party A shall provide a settlement report within 5 business days after the end of each month.",
    page_no: 3 
  },
  { 
    id: 2, 
    clause_no: "5.2", 
    clause_title: "发票与付款 (Invoicing)", 
    clause_type: "invoice", 
    content: "Unless strictly required by local tax authorities, invoicing is not required for settlement. Payment shall be made within 30 days (Net 30).",
    content_zh: "除非当地税务机关严格要求，否则结算不需要发票。付款应在30天内完成（Net 30）。",
    content_en: "Unless strictly required by local tax authorities, invoicing is not required for settlement. Payment shall be made within 30 days (Net 30).",
    page_no: 3 
  },
  { 
    id: 3, 
    clause_no: "6.1", 
    clause_title: "责任限制 (Limitation of Liability)", 
    clause_type: "liability", 
    content: "Limitation of Liability: The total liability of either party shall not exceed the total fees paid in the preceding 3 months.", 
    content_zh: "责任限制：任何一方的总责任不得超过前3个月支付的总费用。",
    content_en: "Limitation of Liability: The total liability of either party shall not exceed the total fees paid in the preceding 3 months.",
    page_no: 4 
  },
  ...generateMockClauses("GEN", 15) // Add more clauses to test pagination
];

const MOCK_CLAUSES_DPA: ContractClause[] = [
  { 
    id: 101, 
    clause_no: "2.1", 
    clause_title: "数据跨境传输 (Cross-border Transfer)", 
    clause_type: "compliance", 
    content: "Both parties agree to comply with GDPR Article 46 regarding standard contractual clauses for cross-border data transfer.", 
    content_zh: "双方同意遵守 GDPR 第46条关于数据跨境传输的标准合同条款。",
    content_en: "Both parties agree to comply with GDPR Article 46 regarding standard contractual clauses for cross-border data transfer.",
    page_no: 1 
  },
  { 
    id: 102, 
    clause_no: "3.4", 
    clause_title: "数据保留 (Retention)", 
    clause_type: "compliance", 
    content: "Data shall be retained for 5 years after termination of service to meet AML regulatory requirements.", 
    content_zh: "数据应在服务终止后保留5年，以满足反洗钱监管要求。",
    content_en: "Data shall be retained for 5 years after termination of service to meet AML regulatory requirements.",
    page_no: 2 
  }
];

// Mock Vietnamese Contract Clauses (Project B)
const MOCK_CLAUSES_VN: ContractClause[] = [
  { 
    id: 201, 
    clause_no: "4.1", 
    clause_title: "Thanh toán (Settlement)", 
    clause_type: "settlement", 
    content: "Việc thanh toán sẽ dựa trên đối chiếu hàng tháng. Bên A sẽ cung cấp báo cáo quyết toán trong vòng 5 ngày làm việc sau khi kết thúc mỗi tháng.", 
    content_zh: "结算应基于每月对账进行。甲方应在每月结束后5个工作日内提供结算报告。",
    content_en: "Settlement shall be based on monthly reconciliation. Party A shall provide a settlement report within 5 business days after the end of each month.",
    page_no: 5 
  },
  { 
    id: 202, 
    clause_no: "7.2", 
    clause_title: "Giới hạn trách nhiệm (Liability)", 
    clause_type: "liability", 
    content: "Tổng trách nhiệm của mỗi bên sẽ không vượt quá tổng chi phí đã thanh toán trong 3 tháng trước đó.", 
    content_zh: "任一方的总责任不得超过前3个月支付的总费用。",
    content_en: "The total liability of either party shall not exceed the total fees paid in the preceding 3 months.",
    page_no: 8
  },
  { 
    id: 203, 
    clause_no: "10.1", 
    clause_title: "Chấm dứt (Termination)", 
    clause_type: "term", 
    content: "Hợp đồng này có thể bị chấm dứt bởi bất kỳ bên nào với thông báo trước 30 ngày bằng văn bản.", 
    content_zh: "任何一方均可提前30天书面通知终止本合同。",
    content_en: "This Agreement may be terminated by either party with 30 days' prior written notice.",
    page_no: 12
  }
];

// --- COMPONENTS ---

const FindingRow: React.FC<{ finding: ReviewFinding; onLocate: () => void }> = ({ finding, onLocate }) => {
  return (
    <div className="bg-white p-3 rounded-lg border border-neutral-200 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-3">
         <div className="flex items-start gap-2">
            <div className={`mt-0.5 shrink-0 w-2 h-2 rounded-full ${
                finding.risk_level === RiskLevel.High ? 'bg-red-500' :
                finding.risk_level === RiskLevel.Medium ? 'bg-orange-500' : 'bg-green-500'
            }`} />
            <div>
               <h5 className="text-sm font-medium text-neutral-900 leading-tight">{finding.issue}</h5>
               <div className="flex items-center gap-2 mt-1">
                 <span className="text-xs bg-neutral-100 text-neutral-500 px-1.5 rounded font-mono">
                    {finding.checklist_item_id}
                 </span>
                 <span className="text-xs text-neutral-400">{finding.dimension}</span>
               </div>
            </div>
         </div>
         {finding.evidence_clause_ids.length > 0 && (
             <button 
                onClick={onLocate}
                className="text-xs text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap flex items-center gap-1"
             >
                <FileSearch className="w-3 h-3" />
                定位条款
             </button>
         )}
      </div>
      <p className="text-xs text-neutral-600 mt-2 pl-4 leading-relaxed bg-neutral-50 p-2 rounded">
         {finding.ai_description}
      </p>
      {finding.recommendation && (
        <div className="mt-2 ml-4 flex items-start gap-2 bg-green-50/50 border border-green-100 p-2 rounded-md">
            <Lightbulb className="w-3 h-3 text-green-600 shrink-0 mt-0.5" />
            <span className="text-xs text-green-800 leading-relaxed"><span className="font-semibold">建议:</span> {finding.recommendation}</span>
        </div>
      )}
      {finding.evidence_policy_ref && (
         <div className="mt-1 ml-4 text-[10px] text-neutral-400 font-mono">
            {finding.evidence_policy_ref}
         </div>
      )}
    </div>
  );
};

export const ContractDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // --- STATE ---
  // 1. Initial Data Load
  const initialContract = MOCK_CONTRACTS_POOL.find(c => c.id === Number(id)) || MOCK_CONTRACTS_POOL[0];
  const projectContracts = MOCK_CONTRACTS_POOL.filter(c => c.project_name === initialContract.project_name);
  
  // 2. Group by Type for Sidebar
  const contractsByType = projectContracts.reduce((acc, c) => {
    if (!acc[c.contract_type]) acc[c.contract_type] = [];
    acc[c.contract_type].push(c);
    // Sort desc by version
    acc[c.contract_type].sort((a, b) => b.version_no - a.version_no);
    return acc;
  }, {} as Record<string, Contract[]>);

  const [activeContractId, setActiveContractId] = useState<number>(Number(id));
  const activeContract = projectContracts.find(c => c.id === activeContractId) || initialContract;

  // Sidebar expanded state (Contract Types)
  const [expandedTypes, setExpandedTypes] = useState<Record<string, boolean>>({
    [activeContract.contract_type]: true // Open current contract type by default
  });

  // UI States
  // 'current', 'history', or a specific review ID string for snapshot tabs
  const [activeTab, setActiveTab] = useState<string>('current');
  const [snapshotTabs, setSnapshotTabs] = useState<Review[]>([]);
  
  const [docTab, setDocTab] = useState<'original' | 'translated' | 'translated_en' | 'clauses'>('original');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Pagination State for Clauses
  const [clausesPage, setClausesPage] = useState(1);
  const CLAUSES_PER_PAGE = 5;

  // Modals
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showStartReviewModal, setShowStartReviewModal] = useState(false);

  // Data States
  const [currentReview, setCurrentReview] = useState<Review | null>(null);
  const [history, setHistory] = useState<Review[]>([]);
  const [clauses, setClauses] = useState<ContractClause[]>([]);
  const [highlightedClauseIds, setHighlightedClauseIds] = useState<string[]>([]);
  
  // Start Review Form State
  const [selectedRuleSetId, setSelectedRuleSetId] = useState<number>(101);

  // Decision Form State
  const [decisionNote, setDecisionNote] = useState("");
  const [decisionType, setDecisionType] = useState<'approved' | 'rejected' | 'needs_revision'>('approved');

  // --- EFFECT: Switch Content when Contract Changes ---
  useEffect(() => {
    if (activeContract.contract_type === 'Master Service Agreement') {
        setClauses(MOCK_CLAUSES_MSA);
    } else if (activeContract.contract_type === 'Data Processing Addendum') {
        setClauses(MOCK_CLAUSES_DPA);
    } else if (activeContract.project_name.includes('MoMo')) { // Match Project B (Vietnam)
        setClauses(MOCK_CLAUSES_VN);
    } else {
        setClauses(MOCK_CLAUSES_MSA);
    }
    setDocTab('original');
    setHighlightedClauseIds([]);
    setCurrentReview(null);
    setClausesPage(1); // Reset page on contract change
  }, [activeContractId]);

  // --- EFFECT: Load History on Mount or Contract Change ---
  useEffect(() => {
    const loadHistory = async () => {
        try {
            const data = await reviewService.getReviewHistory(activeContract.id);
            setHistory(data);
            
            // If the latest review is in "Reviewed" status (pending human decision), show it as current
            if (data.length > 0 && data[0].status === ReviewStatus.Reviewed) {
                 setCurrentReview(data[0]);
            }
        } catch (e) {
            console.error("Failed to load history", e);
        }
    };
    loadHistory();
  }, [activeContract.id]);

  // Actions
  const toggleType = (type: string) => {
    setExpandedTypes(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const handleOpenSnapshot = (review: Review) => {
    if (!snapshotTabs.find(r => r.id === review.id)) {
        setSnapshotTabs(prev => [...prev, review]);
    }
    setActiveTab(review.id);
  };

  const handleCloseSnapshot = (e: React.MouseEvent, reviewId: string) => {
    e.stopPropagation();
    setSnapshotTabs(prev => prev.filter(r => r.id !== reviewId));
    if (activeTab === reviewId) {
        setActiveTab('history');
    }
  };

  const handleStartReview = async () => {
    setShowStartReviewModal(false);
    setIsProcessing(true);
    setErrorMsg(null);
    setActiveTab('current');
    
    const selectedRuleSet = MOCK_RULE_SETS.find(r => r.id === Number(selectedRuleSetId));
    // Use the Chinese content if available for analysis, otherwise original content
    const contractFullText = clauses.map(c => `[${c.clause_no}] ${c.content_zh || c.content}`).join('\n\n');
    const versionStr = `v${activeContract.version_no}`;

    const tempId = `rev-processing-${Date.now()}`;
    const processingReview: Review = {
      id: tempId,
      contract_id: activeContract.id,
      contract_version_id: versionStr,
      review_date: new Date().toISOString(),
      status: ReviewStatus.Processing,
      used_rule_set_id: selectedRuleSet?.id,
      used_rule_set_name: selectedRuleSet?.name
    };
    setCurrentReview(processingReview);

    try {
      const completedReview = await reviewService.analyzeContract(
          activeContract.id,
          selectedRuleSet?.id || 0,
          selectedRuleSet?.name || 'Unknown Rule Set',
          versionStr,
          contractFullText
      );
      
      setCurrentReview(completedReview);
      // Refresh history silently
      const newHistory = await reviewService.getReviewHistory(activeContract.id);
      setHistory(newHistory);

    } catch (err: any) {
      const failedReview: Review = {
        ...processingReview,
        status: ReviewStatus.Failed,
        failure_reason: err.message || "未知系统错误"
      };
      setCurrentReview(failedReview);
      setErrorMsg(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const submitDecision = async () => {
    if (!currentReview) return;
    
    try {
        const updatedReview = await reviewService.submitDecision(
            currentReview.id,
            decisionType as 'approved' | 'rejected',
            decisionNote
        );
        setCurrentReview(updatedReview);
        
        // Refresh history
        const newHistory = await reviewService.getReviewHistory(activeContract.id);
        setHistory(newHistory);

        setShowDecisionModal(false);
        setDecisionNote("");
    } catch (e) {
        console.error("Decision submission failed", e);
        alert("提交失败，请重试");
    }
  };

  const handleFindingClick = (clauseNos: string[]) => {
    setDocTab('clauses');
    setHighlightedClauseIds(clauseNos);
    
    // Auto Pagination Logic
    if (clauseNos.length > 0) {
        const index = clauses.findIndex(c => c.clause_no === clauseNos[0]);
        if (index !== -1) {
            const targetPage = Math.floor(index / CLAUSES_PER_PAGE) + 1;
            setClausesPage(targetPage);
        }
    }

    setTimeout(() => {
        if (clauseNos.length > 0) {
            const el = document.getElementById(`clause-${clauseNos[0]}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 150);
  };

  const renderRiskSummaryCard = (review: Review) => {
    if (!review.summary) return null;
    const { high_risk_count, medium_risk_count, low_risk_count, overall_risk_level } = review.summary;

    return (
      <div className="bg-white rounded-xl p-5 border border-neutral-200 shadow-sm mb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-neutral-900">AI 审核摘要 (Project Level)</h3>
            <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-neutral-500">
                    日期: {new Date(review.review_date).toLocaleDateString()}
                </span>
                {review.used_rule_set_name && (
                    <span className="text-xs bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded border border-purple-100 flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" />
                        {review.used_rule_set_name}
                    </span>
                )}
            </div>
          </div>
          <StatusBadge status={overall_risk_level} type="risk" />
        </div>
        <p className="text-sm text-neutral-600 mb-5 leading-relaxed bg-neutral-50 p-3 rounded-lg border border-neutral-100">
          {review.summary.description}
        </p>
        <div className="grid grid-cols-3 gap-2">
           <div className="flex flex-col items-center p-3 bg-red-50 rounded-lg border border-red-100">
             <span className="text-2xl font-bold text-red-600">{high_risk_count}</span>
             <span className="text-xs font-medium text-red-800 uppercase mt-1">高风险</span>
           </div>
           <div className="flex flex-col items-center p-3 bg-orange-50 rounded-lg border-orange-100">
             <span className="text-2xl font-bold text-orange-600">{medium_risk_count}</span>
             <span className="text-xs font-medium text-orange-800 uppercase mt-1">中风险</span>
           </div>
           <div className="flex flex-col items-center p-3 bg-green-50 rounded-lg border-green-100">
             <span className="text-2xl font-bold text-green-600">{low_risk_count}</span>
             <span className="text-xs font-medium text-green-800 uppercase mt-1">低风险</span>
           </div>
        </div>
      </div>
    );
  };

  const renderReviewResult = (review: Review, isSnapshot: boolean = false) => {
    return (
      <div className="flex-1 overflow-y-auto p-4 bg-neutral-50/30">
          {isSnapshot && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg mb-4 text-xs flex items-center gap-2">
                  <History className="w-3.5 h-3.5" />
                  <span><b>历史快照</b> ({new Date(review.review_date).toLocaleString()}) - 仅供查看</span>
              </div>
          )}

          {renderRiskSummaryCard(review)}

          {/* Decision Banner */}
          {review.decision && (
              <div className={`mb-4 p-4 rounded-lg border flex flex-col gap-1 ${
                  review.decision.decision === 'approved' 
                      ? 'bg-green-50 border-green-200 text-green-900' 
                      : 'bg-red-50 border-red-200 text-red-900'
              }`}>
                  <div className="flex items-center gap-2 font-semibold text-sm">
                      <UserCheck className="w-4 h-4"/>
                      人工决策: {review.decision.decision === 'approved' ? '通过 (Approved)' : '驳回 (Rejected)'}
                  </div>
                  <div className="text-sm opacity-90 pl-6">"{review.decision.comment}"</div>
                  <div className="text-xs text-neutral-400 pl-6 mt-1 flex gap-2">
                      <span>{review.decision.decider_name}</span>
                      <span>•</span>
                      <span>{new Date(review.decision.decided_at).toLocaleString()}</span>
                  </div>
              </div>
          )}

          <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                  <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider">条款级风险 ({review.findings?.length})</h4>
                  <span className="text-xs text-neutral-400">点击展开查看详情</span>
              </div>
              
              {review.findings?.map((finding) => (
                  <FindingRow 
                  key={finding.id} 
                  finding={finding} 
                  onLocate={() => handleFindingClick(finding.evidence_clause_ids)} 
                  />
              ))}
          </div>
      </div>
    );
  };

  // Pagination Logic
  const totalClausesPages = Math.ceil(clauses.length / CLAUSES_PER_PAGE);
  const currentClauses = clauses.slice(
      (clausesPage - 1) * CLAUSES_PER_PAGE, 
      clausesPage * CLAUSES_PER_PAGE
  );

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col gap-6 relative">
      {/* Header - Project Level */}
      <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm shrink-0">
          <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <button onClick={() => navigate('/contracts')} className="p-2 mt-1 hover:bg-neutral-100 rounded-lg text-neutral-500 transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <span className="text-xs font-medium text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded uppercase tracking-wide">
                            {activeContract.project_name}
                        </span>
                        {activeContract.fund_plan_code && (
                             <span className="flex items-center gap-1 text-xs text-neutral-500 font-mono">
                                <Wallet className="w-3 h-3" />
                                {activeContract.fund_plan_code}
                             </span>
                        )}
                        {/* Region Badge (New) */}
                        {activeContract.region && (
                            <span className="flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                                <Globe className="w-3 h-3" />
                                {activeContract.region}
                            </span>
                        )}
                        {/* BDQ Status Badge (New) */}
                        {activeContract.bdq_file_url ? (
                            <a href={activeContract.bdq_file_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-100 hover:bg-green-100 transition-colors">
                                <LinkIcon className="w-3 h-3" />
                                BDQ Uploaded
                            </a>
                        ) : (
                             <span className="flex items-center gap-1 text-xs font-medium text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                                BDQ Missing
                            </span>
                        )}
                    </div>
                    {/* Active Contract Info */}
                    <h1 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
                        {activeContract.contract_name}
                        <span className="text-sm font-normal text-neutral-500 bg-neutral-100 border border-neutral-200 px-2 py-0.5 rounded-md font-mono">
                            v{activeContract.version_no} ({activeContract.version_type})
                        </span>
                    </h1>
                    
                    <div className="flex items-center gap-6 mt-3 text-sm text-neutral-600">
                        <div className="flex items-center gap-1.5" title="我方实体">
                            <Building2 className="w-4 h-4 text-blue-500" />
                            {activeContract.business_entity}
                        </div>
                        <div className="flex items-center gap-1.5" title="交易对手">
                            <Building2 className="w-4 h-4 text-orange-500" />
                            {activeContract.counterparty_entity}
                        </div>
                        <div className="flex items-center gap-1.5" title="负责人">
                            <User className="w-4 h-4 text-neutral-400" />
                            {activeContract.poc}
                        </div>
                    </div>
                </div>
              </div>

              {/* Header Actions - Project Level Review */}
              <div className="flex flex-col items-end gap-3">
                 <div className="flex items-center gap-3">
                    <button onClick={() => setActiveTab('history')} className="text-neutral-500 hover:text-neutral-700 text-sm font-medium flex items-center gap-2 px-3 py-2">
                        <History className="w-4 h-4" />
                        项目审核历史
                    </button>
                    
                    {(!currentReview || currentReview.status === ReviewStatus.Pending) && (
                        <button 
                        onClick={() => setShowStartReviewModal(true)}
                        disabled={isProcessing}
                        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                        {isProcessing ? (
                            <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            审核中...
                            </>
                        ) : (
                            <>
                            <ShieldAlert className="w-4 h-4" />
                            发起项目合规审核
                            </>
                        )}
                        </button>
                    )}

                    {currentReview?.status === ReviewStatus.Reviewed && (
                        <button 
                            onClick={() => setShowDecisionModal(true)}
                            className="flex items-center gap-2 bg-neutral-900 hover:bg-black text-white border border-transparent px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition-colors"
                        >
                        <UserCheck className="w-4 h-4" />
                        人工复核 & 决策
                        </button>
                    )}
                 </div>
              </div>
          </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">

        {/* COL 1: Project Files Sidebar (Nested Tree) */}
        <div className="col-span-2 bg-white rounded-xl shadow-sm border border-neutral-200 flex flex-col overflow-hidden">
            <div className="p-3 bg-neutral-50 border-b border-neutral-100 font-medium text-sm text-neutral-700 flex items-center gap-2">
                <FileStack className="w-4 h-4" /> 项目文件树
            </div>
            <div className="flex-1 overflow-y-auto p-2">
                {Object.entries(contractsByType).map(([type, versions]) => (
                    <div key={type} className="mb-2">
                        {/* Type Header */}
                        <div 
                            onClick={() => toggleType(type)}
                            className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 cursor-pointer text-sm font-medium text-neutral-700 select-none"
                        >
                            <div className="flex items-center gap-2 overflow-hidden">
                                {expandedTypes[type] ? <FolderOpen className="w-4 h-4 text-primary-500 shrink-0" /> : <Folder className="w-4 h-4 text-neutral-400 shrink-0" />}
                                <span className="truncate" title={type}>{type}</span>
                            </div>
                            {expandedTypes[type] ? <ChevronDown className="w-3 h-3 text-neutral-400" /> : <ChevronRight className="w-3 h-3 text-neutral-400" />}
                        </div>

                        {/* Versions List */}
                        {expandedTypes[type] && (
                            <div className="ml-3 border-l border-neutral-200 pl-2 mt-1 space-y-1">
                                {versions.map(v => (
                                    <div 
                                        key={v.id}
                                        onClick={() => setActiveContractId(v.id)}
                                        className={`flex items-center justify-between px-3 py-2 rounded-md text-xs cursor-pointer transition-colors ${
                                            activeContractId === v.id 
                                            ? 'bg-primary-50 text-primary-700 font-medium' 
                                            : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <FileText className="w-3 h-3" />
                                            <span>v{v.version_no}</span>
                                        </div>
                                        <span className={`text-[10px] px-1.5 rounded-sm ${
                                            v.status === 'active' ? 'bg-green-100 text-green-700' : 
                                            v.status === 'draft' ? 'bg-yellow-100 text-yellow-700' : 'bg-neutral-100 text-neutral-500'
                                        }`}>
                                            {v.version_type}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
        
        {/* COL 2: Document Viewer Tabs (Middle) */}
        <div className="col-span-6 bg-white rounded-xl shadow-sm border border-neutral-200 flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="h-12 border-b border-neutral-100 flex items-center bg-neutral-50 px-2 overflow-x-auto">
             <button 
                onClick={() => setDocTab('original')}
                className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${docTab === 'original' ? 'border-primary-600 text-primary-600 bg-white/50' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
             >
                <FileText className="w-4 h-4" />
                合同原文 (PDF)
             </button>
             <button 
                onClick={() => setDocTab('translated')}
                className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${docTab === 'translated' ? 'border-primary-600 text-primary-600 bg-white/50' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
             >
                <Languages className="w-4 h-4" />
                中文译本 (PDF)
                {activeContract.translation_status === 'failed' && <span className="w-2 h-2 rounded-full bg-red-500" title="翻译失败"></span>}
             </button>
             <button 
                onClick={() => setDocTab('translated_en')}
                className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${docTab === 'translated_en' ? 'border-primary-600 text-primary-600 bg-white/50' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
             >
                <Languages className="w-4 h-4" />
                英文译本 (PDF)
             </button>
             <button 
                onClick={() => setDocTab('clauses')}
                className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${docTab === 'clauses' ? 'border-primary-600 text-primary-600 bg-white/50' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
             >
                <ListTree className="w-4 h-4" />
                条款拆解
             </button>
          </div>
          
          <div className="flex-1 overflow-y-auto bg-white scroll-smooth relative flex flex-col">
             {/* CONTENT: ORIGINAL PDF */}
             {docTab === 'original' && (
                <div className="w-full h-full bg-neutral-100 flex flex-col items-center justify-center p-12 text-neutral-400">
                    <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4">
                        <FileText className="w-8 h-8 text-neutral-300" />
                    </div>
                    <p className="font-medium text-neutral-500">原始 PDF 预览</p>
                    <p className="text-sm mt-2 max-w-xs text-center text-neutral-400">
                        正在预览: {activeContract.contract_type} <br/> v{activeContract.version_no}
                    </p>
                    <button className="mt-6 px-4 py-2 bg-white border border-neutral-300 rounded-lg text-sm text-neutral-700 shadow-sm hover:bg-neutral-50">
                        下载原始文件
                    </button>
                </div>
             )}

             {/* CONTENT: TRANSLATED PDF (CN) */}
             {docTab === 'translated' && (
                <div className="w-full h-full bg-neutral-100 flex flex-col items-center justify-center p-12 text-neutral-400">
                     <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4">
                        <Languages className="w-8 h-8 text-neutral-300" />
                    </div>
                    
                    {activeContract.translation_status === 'failed' ? (
                        <>
                             <p className="font-medium text-red-500">翻译失败</p>
                             <p className="text-sm mt-2 max-w-xs text-center text-neutral-500">系统无法解析源文件或服务暂时不可用。</p>
                             <button className="mt-6 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm shadow-sm hover:bg-red-50">
                                重试翻译
                             </button>
                        </>
                    ) : (
                        <>
                            <p className="font-medium text-neutral-500">中文翻译件预览</p>
                            <p className="text-sm mt-2 max-w-xs text-center">系统正在后台进行 OCR 与翻译处理。生成后可在此处进行对照阅读。</p>
                            <div className="mt-6 flex items-center gap-2 text-xs bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full border border-orange-100">
                                <Clock className="w-3 h-3" />
                                翻译状态: {activeContract.translation_status === 'completed' ? '已完成 (Mock)' : '处理中...'}
                            </div>
                        </>
                    )}
                </div>
             )}

             {/* CONTENT: TRANSLATED PDF (EN) */}
             {docTab === 'translated_en' && (
                <div className="w-full h-full bg-neutral-100 flex flex-col items-center justify-center p-12 text-neutral-400">
                     <div className="w-16 h-16 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4">
                        <Languages className="w-8 h-8 text-neutral-300" />
                    </div>
                    <p className="font-medium text-neutral-500">英文翻译件预览</p>
                    <p className="text-sm mt-2 max-w-xs text-center">系统正在后台进行 OCR 与翻译处理。生成后可在此处进行对照阅读。</p>
                    <div className="mt-6 flex items-center gap-2 text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full border border-blue-100">
                        <Clock className="w-3 h-3" />
                        翻译状态: 处理中 (Mock)
                    </div>
                </div>
             )}

             {/* CONTENT: CLAUSES (With Pagination) */}
             {docTab === 'clauses' && (
                <div className="flex flex-col min-h-full">
                    <div className="p-8 max-w-3xl mx-auto space-y-6 font-serif text-neutral-800 leading-relaxed flex-1">
                        <div className="text-center mb-8">
                            <h2 className="font-bold text-xl uppercase tracking-wide text-black">{activeContract.contract_name}</h2>
                            <p className="text-neutral-400 mt-1 text-xs">Digitized Clause View • v{activeContract.version_no}</p>
                        </div>

                        {currentClauses.map((clause) => {
                            const isHighlighted = highlightedClauseIds.includes(clause.clause_no);
                            return (
                            <div 
                                key={clause.id} 
                                id={`clause-${clause.clause_no}`}
                                className={`relative p-5 rounded-lg transition-all duration-500 border group hover:shadow-sm ${
                                isHighlighted 
                                    ? 'bg-yellow-50/80 border-yellow-300 shadow-sm' 
                                    : 'bg-white border-neutral-100 hover:border-neutral-300'
                                }`}
                            >
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="text-xs font-mono font-bold text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded">
                                        § {clause.clause_no}
                                    </span>
                                    {clause.clause_title && (
                                        <span className="text-sm font-bold text-neutral-900">{clause.clause_title}</span>
                                    )}
                                    {clause.clause_type && (
                                        <span className="text-[10px] text-neutral-400 border border-neutral-200 px-1.5 rounded-full uppercase ml-auto">
                                            {clause.clause_type}
                                        </span>
                                    )}
                                </div>
                                
                                <div className="space-y-6">
                                    {/* Original Content - Full Width */}
                                    <div className="text-sm leading-6 text-neutral-900 bg-neutral-50 rounded-lg p-4 border border-neutral-100">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-neutral-200 shadow-sm">
                                                Original Text (原文)
                                            </span>
                                        </div>
                                        <div className="font-medium font-sans">{clause.content}</div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        {/* Chinese Translation */}
                                        <div className="text-sm leading-6 text-neutral-600 rounded-lg p-4 border border-neutral-100 bg-white/50 hover:bg-neutral-50 transition-colors">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-100 shadow-sm">
                                                    Chinese (中文译文)
                                                </span>
                                            </div>
                                            <div>{clause.content_zh || <span className="text-neutral-300 italic text-xs">暂无译文</span>}</div>
                                        </div>

                                        {/* English Translation */}
                                        <div className="text-sm leading-6 text-neutral-600 rounded-lg p-4 border border-neutral-100 bg-white/50 hover:bg-neutral-50 transition-colors">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded border border-purple-100 shadow-sm">
                                                    English (英文译文)
                                                </span>
                                            </div>
                                            <div>{clause.content_en || <span className="text-neutral-300 italic text-xs">Not available</span>}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 text-[10px] text-neutral-300 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                    Page {clause.page_no}
                                </div>
                            </div>
                            );
                        })}
                    </div>
                    
                    {/* Pagination Controls */}
                    <div className="sticky bottom-0 bg-white/90 backdrop-blur border-t border-neutral-200 p-4 flex items-center justify-between">
                        <div className="text-sm text-neutral-500">
                           Showing <span className="font-medium text-neutral-900">{(clausesPage - 1) * CLAUSES_PER_PAGE + 1}</span> to <span className="font-medium text-neutral-900">{Math.min(clausesPage * CLAUSES_PER_PAGE, clauses.length)}</span> of <span className="font-medium text-neutral-900">{clauses.length}</span> clauses
                        </div>
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={() => setClausesPage(p => Math.max(1, p - 1))}
                                disabled={clausesPage === 1}
                                className="p-2 rounded-lg border border-neutral-200 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-600"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="text-sm font-medium text-neutral-700 px-2">
                                Page {clausesPage} / {totalClausesPages}
                            </span>
                            <button 
                                onClick={() => setClausesPage(p => Math.min(totalClausesPages, p + 1))}
                                disabled={clausesPage === totalClausesPages}
                                className="p-2 rounded-lg border border-neutral-200 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-600"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
             )}
          </div>
        </div>

        {/* COL 3: Agent Panel (Right) */}
        <div className="col-span-4 flex flex-col min-h-0">
            {/* Tabs Header */}
            <div className="flex gap-1 bg-neutral-100/50 p-1 rounded-t-xl border-b border-neutral-200 w-full overflow-x-auto no-scrollbar items-end">
               <button 
                 onClick={() => setActiveTab('current')}
                 className={`shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-t border-x -mb-px relative z-10 ${
                    activeTab === 'current' ? 'bg-white text-primary-600 border-neutral-200' : 'bg-transparent border-transparent text-neutral-500 hover:text-neutral-700'
                 }`}
               >
                 当前审核
               </button>
               <button 
                 onClick={() => setActiveTab('history')}
                 className={`shrink-0 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors border-t border-x -mb-px relative z-10 ${
                    activeTab === 'history' ? 'bg-white text-primary-600 border-neutral-200' : 'bg-transparent border-transparent text-neutral-500 hover:text-neutral-700'
                 }`}
               >
                 历史记录
               </button>
               {snapshotTabs.map(tab => (
                   <button 
                     key={tab.id}
                     onClick={() => setActiveTab(tab.id)}
                     className={`shrink-0 pl-3 pr-7 py-2 text-xs font-medium rounded-t-lg transition-colors border-t border-x -mb-px relative z-10 group flex items-center gap-1 max-w-[140px] ${
                        activeTab === tab.id ? 'bg-white text-neutral-800 border-neutral-200' : 'bg-transparent border-transparent text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100'
                     }`}
                     title={new Date(tab.review_date).toLocaleString()}
                   >
                     <Clock className="w-3 h-3 shrink-0" />
                     <span className="truncate">{new Date(tab.review_date).toLocaleDateString()}</span>
                     <span 
                        onClick={(e) => handleCloseSnapshot(e, tab.id)} 
                        className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-neutral-200 text-neutral-400 hover:text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity"
                     >
                        <X size={12}/>
                     </span>
                   </button>
               ))}
            </div>

            <div className="flex-1 bg-white rounded-b-xl rounded-tr-xl shadow-sm border border-neutral-200 flex flex-col overflow-hidden relative">
               
               {/* --- TAB: CURRENT --- */}
               {activeTab === 'current' && (
                 <>
                   {!currentReview && (
                     <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-neutral-50/50">
                        <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-6 border border-neutral-100">
                            <ShieldAlert className="w-8 h-8 text-neutral-400" />
                        </div>
                        <h3 className="text-neutral-900 font-semibold text-lg mb-2">准备审核</h3>
                        <p className="text-neutral-500 max-w-xs mx-auto text-sm leading-relaxed">
                          Fund Agent 将对 <b>{activeContract.project_name}</b> 包含的所有生效文件进行联合审查。<br/>
                          请点击右上角按钮发起审核。
                        </p>
                     </div>
                   )}

                   {currentReview?.status === ReviewStatus.Processing && (
                     <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                        <div className="relative w-20 h-20 mb-6">
                           <div className="absolute inset-0 border-4 border-primary-100 rounded-full"></div>
                           <div className="absolute inset-0 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                           <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-primary-500 animate-pulse" />
                        </div>
                        <h3 className="text-neutral-900 font-medium mb-1">AI 正在分析...</h3>
                        <p className="text-sm text-neutral-500">规则集: {currentReview.used_rule_set_name}</p>
                     </div>
                   )}

                   {currentReview?.status === ReviewStatus.Failed && (
                      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                         <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                           <AlertTriangle className="w-6 h-6"/>
                         </div>
                         <h3 className="text-neutral-900 font-medium">审核失败</h3>
                         <p className="text-sm text-red-600 mt-2 bg-red-50 px-4 py-2 rounded border border-red-100">{errorMsg || currentReview.failure_reason}</p>
                         <button onClick={() => setShowStartReviewModal(true)} className="mt-6 text-primary-600 hover:text-primary-700 font-medium text-sm">重试审核</button>
                      </div>
                   )}

                   {(currentReview?.status === ReviewStatus.Reviewed || currentReview?.status === ReviewStatus.Approved || currentReview?.status === ReviewStatus.Rejected) && (
                        renderReviewResult(currentReview, false)
                   )}
                 </>
               )}

               {/* --- TAB: HISTORY --- */}
               {activeTab === 'history' && (
                 <div className="flex-1 overflow-y-auto p-0 divide-y divide-neutral-100">
                    {history.length === 0 ? (
                       <div className="p-8 text-center text-neutral-500 text-sm">暂无审核历史。</div>
                    ) : (
                       history.map((hist) => (
                         <div key={hist.id} className="p-4 hover:bg-neutral-50 transition-colors group">
                            <div className="flex items-start justify-between mb-2">
                               <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-neutral-900 text-sm">审核快照</span>
                                    <StatusBadge status={hist.status} type="review"/>
                                  </div>
                                  <p className="text-xs text-neutral-500 flex items-center gap-1">
                                     <Clock className="w-3 h-3" />
                                     {new Date(hist.review_date).toLocaleString()}
                                  </p>
                               </div>
                               {hist.summary && <StatusBadge status={hist.summary.overall_risk_level} type="risk"/>}
                            </div>
                            <div className="text-xs text-neutral-500 mb-2">规则集: {hist.used_rule_set_name || 'Default'}</div>
                            {hist.decision && (
                                <div className="text-xs bg-neutral-100 p-2 rounded mb-2 border-l-2 border-neutral-400">
                                    <span className="font-semibold">{hist.decision.decider_name}:</span> {hist.decision.comment}
                                </div>
                            )}
                            <div className="mt-3 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => handleOpenSnapshot(hist)}
                                    className="text-xs flex items-center gap-1.5 text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded transition-colors font-medium"
                                >
                                    <Eye className="w-3.5 h-3.5" />
                                    查看详情
                                </button>
                            </div>
                         </div>
                       ))
                    )}
                 </div>
               )}

               {/* --- TAB: SNAPSHOTS --- */}
               {snapshotTabs.map(tab => {
                   if (activeTab === tab.id) {
                       return <React.Fragment key={tab.id}>{renderReviewResult(tab, true)}</React.Fragment>;
                   }
                   return null;
               })}
            </div>
        </div>

        {/* START REVIEW MODAL */}
        {showStartReviewModal && (
            <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50">
                        <h3 className="font-bold text-neutral-900">配置审核参数</h3>
                        <button onClick={() => setShowStartReviewModal(false)} className="text-neutral-400 hover:text-neutral-600">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <div className="p-6 space-y-5">
                         <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-2">选择规则集 (Rule Set)</label>
                            <select 
                                value={selectedRuleSetId}
                                onChange={(e) => setSelectedRuleSetId(Number(e.target.value))}
                                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm bg-white"
                            >
                                {MOCK_RULE_SETS.map(rule => (
                                    <option key={rule.id} value={rule.id}>
                                        {rule.name} ({rule.rule_set_version})
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-neutral-500 mt-2">
                                选择不同的规则集将应用不同的 Prompt 约束和检查维度。
                            </p>
                        </div>
                        
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-xs text-blue-800">
                             <strong>注意:</strong> 本次操作将对 <b>{activeContract.project_name}</b> 下的所有文件进行联合审查。
                        </div>
                    </div>

                    <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-100 flex justify-end gap-3">
                        <button 
                            onClick={() => setShowStartReviewModal(false)}
                            className="px-4 py-2 text-sm font-medium text-neutral-600 hover:text-neutral-800"
                        >
                            取消
                        </button>
                        <button 
                            onClick={handleStartReview}
                            className="px-4 py-2 text-sm font-medium bg-primary-600 text-white rounded-lg hover:bg-primary-700 shadow-sm"
                        >
                            确认并开始分析
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* DECISION MODAL */}
        {showDecisionModal && (
            <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50">
                        <h3 className="font-bold text-neutral-900">人工复核决策</h3>
                        <button onClick={() => setShowDecisionModal(false)} className="text-neutral-400 hover:text-neutral-600">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-2">决策结论</label>
                            <div className="flex gap-3">
                                <button 
                                    onClick={() => setDecisionType('approved')}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                                        decisionType === 'approved' 
                                        ? 'bg-green-50 border-green-500 text-green-700 ring-1 ring-green-500' 
                                        : 'bg-white border-neutral-200 text-neutral-600 hover:border-green-300'
                                    }`}
                                >
                                    通过 (Approve)
                                </button>
                                <button 
                                    onClick={() => setDecisionType('rejected')}
                                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                                        decisionType === 'rejected' 
                                        ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500' 
                                        : 'bg-white border-neutral-200 text-neutral-600 hover:border-red-300'
                                    }`}
                                >
                                    驳回 (Reject)
                                </button>
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-2">复核意见 / 备注</label>
                            <textarea 
                                value={decisionNote}
                                onChange={(e) => setDecisionNote(e.target.value)}
                                placeholder="请输入具体的修改建议或通过理由..."
                                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm min-h-[100px]"
                            />
                        </div>
                    </div>

                    <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-100 flex justify-end gap-3">
                        <button 
                            onClick={() => setShowDecisionModal(false)}
                            className="px-4 py-2 text-sm font-medium text-neutral-600 hover:text-neutral-800"
                        >
                            取消
                        </button>
                        <button 
                            onClick={submitDecision}
                            disabled={!decisionNote}
                            className="px-4 py-2 text-sm font-medium bg-neutral-900 text-white rounded-lg hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            提交决策
                        </button>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};