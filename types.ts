// Enum types
export enum ContractStatus {
  Draft = 'draft',
  Active = 'active',
  Superseded = 'superseded',
  Archived = 'archived'
}

export enum VersionType {
  Draft = 'draft',
  Revised = 'revised',
  Final = 'final',
  Addendum = 'addendum'
}

export enum ReviewStatus {
  Pending = 'pending',
  Processing = 'processing',
  Reviewed = 'reviewed', // AI finished
  Approved = 'approved', // Human confirmed
  Rejected = 'rejected', // Human rejected
  Failed = 'failed'
}

export enum RiskLevel {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
  None = 'none'
}

export enum RuleSetStatus {
  Draft = 'draft',
  Published = 'published',
  Deprecated = 'deprecated',
  Active = 'active', // Added to match typical SQL status
  Inactive = 'inactive'
}

export enum RuleSetType {
  Contract = 'Contract Rules',
  BDQ = 'BDQ Rules'
}

// Entity Interfaces matches SQL Schema: contract
export interface Contract {
  id: number;
  project_name: string; // 项目
  contract_name: string; // 合同名称
  contract_type: string; // 合同类型
  version_no: number; // 版本号 int
  version_type: VersionType | string; // draft / revised / final / addendum
  fund_plan_code?: string; // 资金方案编码
  project_description?: string; // 项目背景
  remark?: string; // 备注
  poc: string; // 主审核人
  related_member?: string; // 相关方 email list (comma separated)
  business_entity: string; // 我方实体
  counterparty_entity: string; // 交易对手
  region: string; // 国家/地区 (e.g., SG, EU, CN) - Added per requirements
  status: ContractStatus | string;
  effective_date?: string;
  estimate_date?: string; // 审核截止时间
  raw_file_uri?: string;
  translate_file_uri?: string;
  translation_status?: 'pending' | 'processing' | 'completed' | 'failed'; // Added per requirements
  bdq_file_url?: string;
  created_at: string;
  updated_at?: string;
  audit_rule_set_id?: number; // 关联的规则集ID

  // Frontend helper fields (not in strict SQL table but needed for UI logic)
  clauses?: ContractClause[];
  reviews?: Review[]; 
}

// Matches SQL Schema: contract_clause
export interface ContractClause {
  id: string | number;
  contract_id?: number;
  clause_no: string; // e.g., "5.1"
  clause_title?: string; // e.g., "Settlement Terms"
  clause_type?: string; // e.g., "settlement"
  content: string; // Original content
  content_zh?: string; // Chinese translation
  content_en?: string; // English translation
  page_no: number;
  paragraph_no?: number;
  offset_start?: number;
  offset_end?: number;
}

export interface ReviewDecision {
  decision: 'approved' | 'rejected' | 'needs_revision';
  comment: string;
  decider_name: string;
  decided_at: string;
}

// Matches SQL Schema: contract_review_record
export interface Review {
  id: string;
  contract_id: number;
  contract_version_id: string; // Display string like "v1.0" or actual ID
  review_date: string;
  status: ReviewStatus;
  used_rule_set_id?: number; // Snapshot of which rule set was used
  used_rule_set_name?: string;
  summary?: ReviewSummary; // output_summary
  findings?: ReviewFinding[];
  decision?: ReviewDecision; 
  failure_reason?: string;
}

export interface ReviewSummary {
  overall_risk_level: RiskLevel;
  total_risks: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  description: string;
}

// Matches SQL Schema: llm_review_finding
export interface ReviewFinding {
  id: string;
  checklist_item_id: string; 
  dimension: string; 
  risk_level: RiskLevel;
  issue: string; 
  ai_description: string; 
  recommendation?: string; // SQL: recommendation
  evidence_clause_ids: string[]; // SQL: evidence_clause_ids
  evidence_policy_ref?: string; // SQL: evidence_policy_refs (Text ref to the rule)
}

// Rule Engine Types - Simplified Schema
export interface AuditRuleSet {
  id: number;
  rule_set_version: string; // 规则集版本号 (UNIQUE)
  rule_type: RuleSetType | string; // 规则类型
  name: string; // 规则集名称
  description?: string; // 规则集说明
  status: RuleSetStatus | string; // active/inactive
  created_by?: string;
  created_at: string;
  updated_at: string;
  content?: string; // 规则内容 (Text/Excel Copy)
}

// Deprecated: Individual AuditRule structure is no longer managed directly
// Kept only if needed for legacy components, but effectively replaced by `content` text field
export interface AuditRule {
  id: number;
  rule_set_version: string;
  rule_code: string; 
  rule_name: string;
  rule_desc: string;
  risk_type: string; 
  default_risk_level: RiskLevel;
  prompt_text: string;
  checklist_item_code?: string;
  scope_country?: string; 
  scope_contract_type?: string;
  enabled: number; 
}

export interface ContractListResponse {
  items: Contract[];
}