import { Review, ReviewStatus, RiskLevel, ReviewFinding } from '../types';
// import { analyzeContractWithGemini } from './geminiService';

// --- IN-MEMORY MOCK DATABASE ---
// This simulates the persistent storage for reviews across the session.
const MOCK_DB_REVIEWS: Review[] = [
    {
        id: "rev-history-001",
        contract_id: 10001,
        contract_version_id: "v1.0 (Draft)",
        review_date: "2025-02-15T10:00:00Z",
        status: ReviewStatus.Rejected,
        used_rule_set_id: 101,
        used_rule_set_name: "资金合同审核标准规则集 (2025 Initial)",
        summary: {
            overall_risk_level: RiskLevel.High,
            total_risks: 2,
            high_risk_count: 1,
            medium_risk_count: 1,
            low_risk_count: 0,
            description: "Initial draft review detected multiple compliance issues regarding settlement cycles."
        },
        findings: [
            {
                id: "f-001",
                checklist_item_id: "SETTLEMENT-001",
                dimension: "结算周期",
                risk_level: RiskLevel.High,
                issue: "结算周期不合规",
                ai_description: "合同约定结算周期为 T+30，不符合公司 T+1 的标准要求。",
                recommendation: "要求对方修改为 T+1 结算，或提供保证金。",
                evidence_clause_ids: ["5.1"],
                evidence_policy_ref: "Policy: SETTLEMENT-001 Standard is T+1."
            }
        ],
        decision: {
            decision: 'rejected',
            comment: '结算周期风险过高，请法务介入谈判。',
            decider_name: 'Risk Officer',
            decided_at: "2025-02-15T14:00:00Z"
        }
    }
];

export const reviewService = {
    /**
     * MOCK API: /review/analyze
     * Triggers AI analysis and creates a new review record.
     */
    async analyzeContract(
        contractId: number, 
        ruleSetId: number, 
        ruleSetName: string,
        versionStr: string,
        fullText: string
    ): Promise<Review> {
        // Simulate Network Delay for better UX
        await new Promise(resolve => setTimeout(resolve, 2000));

        // 1. Mock LLM Engine Result (Replacing analyzeContractWithGemini call)
        // const aiResult = await analyzeContractWithGemini(fullText, versionStr);
        
        const aiResult = {
            summary: {
                overall_risk_level: RiskLevel.High,
                total_risks: 3,
                high_risk_count: 1,
                medium_risk_count: 2,
                low_risk_count: 0,
                description: "【Mock 模式】智能审核完成。检测到结算周期与标准不符，且责任限制条款存在模糊性，建议重点关注。"
            },
            findings: [
                {
                    id: `f-${Date.now()}-1`,
                    checklist_item_id: "SETTLEMENT-001",
                    dimension: "结算周期",
                    risk_level: RiskLevel.High,
                    issue: "结算周期不合规 (T+30)",
                    ai_description: "合同第 5.1 条约定结算周期为 T+30 (Net 30)，这违反了公司对于支付类业务 T+1 的标准风控要求。长结算周期将导致显著的信用风险敞口。",
                    recommendation: "强烈建议谈判修改为 T+1 结算，或要求对方提供等额保证金。",
                    evidence_clause_ids: ["5.1", "5.2"],
                    evidence_policy_ref: "Policy: SETTLEMENT-001 (Standard: T+1)"
                },
                {
                    id: `f-${Date.now()}-2`,
                    checklist_item_id: "LIABILITY-001",
                    dimension: "责任限制",
                    risk_level: RiskLevel.Medium,
                    issue: "责任上限覆盖不足",
                    ai_description: "第 6.1 条将责任上限设定为'前3个月支付的总费用'。对于高交易量的支付通道，此上限可能远低于潜在的资金损失风险。",
                    recommendation: "建议将责任上限提升至'过去12个月总费用'或'合同总金额的100%'。",
                    evidence_clause_ids: ["6.1"],
                    evidence_policy_ref: "Policy: LIABILITY-001 (Min Cap: 12 months fees)"
                },
                {
                    id: `f-${Date.now()}-3`,
                    checklist_item_id: "COMPLIANCE-JP",
                    dimension: "反洗钱合规",
                    risk_level: RiskLevel.Medium,
                    issue: "缺少具体的 AML 配合条款",
                    ai_description: "虽然提及了合规，但未明确约定在发生可疑交易时，对方需在 24 小时内配合提供最终受益人(UBO)信息的义务。",
                    recommendation: "补充条款：要求对方在收到合规质询后 1 个工作日内提供相关 KYC/KYB 材料。",
                    evidence_clause_ids: [],
                    evidence_policy_ref: "Policy: COMPLIANCE-005 (AML Response Time)"
                }
            ]
        };

        // 2. Create Record (Simulate DB Insert)
        const newReview: Review = {
            id: `rev-${Date.now()}`,
            contract_id: contractId,
            contract_version_id: versionStr,
            review_date: new Date().toISOString(),
            status: ReviewStatus.Reviewed, // Initial status after AI
            used_rule_set_id: ruleSetId,
            used_rule_set_name: ruleSetName,
            summary: aiResult.summary,
            findings: aiResult.findings
        };

        MOCK_DB_REVIEWS.unshift(newReview); // Add to "DB"
        return newReview;
    },

    /**
     * MOCK API: /review/list
     */
    async getReviewHistory(contractId: number): Promise<Review[]> {
        // await new Promise(resolve => setTimeout(resolve, 500));
        return MOCK_DB_REVIEWS.filter(r => r.contract_id === contractId);
    },

    /**
     * MOCK API: /review/decision
     */
    async submitDecision(reviewId: string, decision: 'approved' | 'rejected', comment: string): Promise<Review> {
        // await new Promise(resolve => setTimeout(resolve, 800));
        const reviewIndex = MOCK_DB_REVIEWS.findIndex(r => r.id === reviewId);
        
        if (reviewIndex === -1) {
            throw new Error("Review not found");
        }

        const updatedReview = {
            ...MOCK_DB_REVIEWS[reviewIndex],
            status: decision === 'approved' ? ReviewStatus.Approved : ReviewStatus.Rejected,
            decision: {
                decision,
                comment,
                decider_name: "Current User", // Mock Logged-in User
                decided_at: new Date().toISOString()
            }
        };

        MOCK_DB_REVIEWS[reviewIndex] = updatedReview;
        return updatedReview;
    }
};