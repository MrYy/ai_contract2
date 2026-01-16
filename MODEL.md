# Database Schema Design (MySQL)

## 1. 合同主表 (Contract)
存储合同的基本元数据、版本信息及文件链接。

```sql
CREATE TABLE `contract` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `project_name` VARCHAR(128) NOT NULL COMMENT '项目名称',
  `contract_name` VARCHAR(128) NOT NULL COMMENT '合同名称',
  `contract_type` VARCHAR(64) NOT NULL COMMENT '合同类型 (e.g. MSA, SOW, DPA)',
  `version_no` INT NOT NULL COMMENT '版本号，递增整数',
  `version_type` VARCHAR(32) NOT NULL DEFAULT 'draft' COMMENT '版本类型: draft/revised/final/addendum',
  `fund_plan_code` VARCHAR(64) DEFAULT NULL COMMENT '关联的资金方案编码',
  `project_description` TEXT COMMENT '项目背景描述',
  `remark` TEXT COMMENT '备注信息',
  `poc` VARCHAR(64) DEFAULT NULL COMMENT '主要负责人 (Point of Contact)',
  `related_members` TEXT COMMENT '相关人员邮箱列表 (逗号分隔)',
  `business_entity` VARCHAR(128) DEFAULT NULL COMMENT '我方签约实体',
  `counterparty_entity` VARCHAR(128) DEFAULT NULL COMMENT '交易对手实体',
  `region` VARCHAR(32) DEFAULT NULL COMMENT '国家/地区 (e.g. SG, EU, JP, CN) 用于合规路由',
  `status` VARCHAR(32) NOT NULL DEFAULT 'active' COMMENT '状态: active/superseded/archived',
  `is_latest` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否为该类型下的最新版本 (1=是, 0=否)',
  `effective_date` DATE DEFAULT NULL COMMENT '生效日期',
  `estimate_date` DATE DEFAULT NULL COMMENT '预计签署/审核截止日期',
  `source_language` VARCHAR(16) DEFAULT 'en' COMMENT '源语言: en, zh, etc.',
  `raw_file_uri` VARCHAR(512) DEFAULT NULL COMMENT '原始文件存储路径 (OSS/S3)',
  `zh_translate_file_uri` VARCHAR(512) DEFAULT NULL COMMENT '中文翻译件路径',
  `en_translate_file_uri` VARCHAR(512) DEFAULT NULL COMMENT '英文翻译件路径',
  `bdq_file_url` VARCHAR(512) DEFAULT NULL COMMENT '关联的 BDQ 文档链接',
  `audit_rule_set_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '默认关联的审核规则集ID',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_project_contract_version` (`project_name`, `contract_type`, `version_no`),
  KEY `idx_fund_plan` (`fund_plan_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合同主表';
```

## 2. 合同条款表 (Contract Clause)
存储经 OCR 或解析后的结构化条款文本，用于精确检索和 AI 分析定位。

```sql
CREATE TABLE `contract_clause` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `contract_id` BIGINT UNSIGNED NOT NULL COMMENT '关联合同ID',
  `clause_no` VARCHAR(64) DEFAULT NULL COMMENT '条款编号 (e.g. 5.1, 3(a))',
  `clause_title` VARCHAR(255) DEFAULT NULL COMMENT '条款标题',
  `clause_type` VARCHAR(64) DEFAULT NULL COMMENT '条款类型标签 (e.g. settlement, liability)',
  `content` TEXT COMMENT '原文内容',
  `content_zh` TEXT COMMENT '中文翻译内容',
  `content_en` TEXT COMMENT '英文翻译内容',
  `page_no` INT DEFAULT NULL COMMENT '所在页码',
  `paragraph_no` INT DEFAULT NULL COMMENT '所在段落号',
  `offset_start` INT DEFAULT NULL COMMENT '原文起始字符偏移量',
  `offset_end` INT DEFAULT NULL COMMENT '原文结束字符偏移量',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_contract_id` (`contract_id`),
  CONSTRAINT `fk_clause_contract` FOREIGN KEY (`contract_id`) REFERENCES `contract` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合同条款表';
```

## 3. 业务语义提取表 (Contract Semantic)
存储从合同中提取的关键结构化业务字段，用于后续的系统对接或报表。

```sql
CREATE TABLE `contract_semantic` (
  `contract_id` BIGINT UNSIGNED NOT NULL COMMENT '关联合同ID',
  `reconciliation_model` VARCHAR(32) DEFAULT NULL COMMENT '对账模式 (monthly/daily/realtime)',
  `settlement_cycle` VARCHAR(32) DEFAULT NULL COMMENT '结算周期 (T+1, T+30)',
  `invoice_dependency` VARCHAR(32) DEFAULT NULL COMMENT '发票依赖 (required/none)',
  `contract_currency` VARCHAR(8) DEFAULT NULL COMMENT '主要结算币种',
  `contract_amount` DECIMAL(20,2) DEFAULT NULL COMMENT '合同预估金额',
  `payee_bank_account` TEXT DEFAULT NULL COMMENT '收款账户信息摘要',
  `fund_flow_description` TEXT DEFAULT NULL COMMENT '资金流转简述',
  `extracted_facts` JSON DEFAULT NULL COMMENT '其他 AI 提取的键值对事实',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`contract_id`),
  CONSTRAINT `fk_semantic_contract` FOREIGN KEY (`contract_id`) REFERENCES `contract` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合同业务语义表';
```

## 4. 审核记录表 (Contract Review Record)
存储每一次 AI 审核的完整快照，包括输入配置、输出结果及后续的人工决策。

```sql
CREATE TABLE `contract_review_record` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `contract_id` BIGINT UNSIGNED NOT NULL COMMENT '关联合同ID',
  `audit_rule_set_id` BIGINT UNSIGNED DEFAULT NULL COMMENT '使用的规则集ID',
  `audit_rule_set_name` VARCHAR(128) DEFAULT NULL COMMENT '冗余规则集名称，方便展示',
  `audit_rule_set_snapshot` JSON DEFAULT NULL COMMENT '规则集内容快照 (版本固化)',
  `input_snapshot` JSON DEFAULT NULL COMMENT '输入上下文快照 (Prompt, Config)',
  `output_summary` TEXT COMMENT 'AI 生成的总体摘要',
  `output_raw` MEDIUMTEXT COMMENT 'LLM 原始响应内容',
  `overall_risk_level` VARCHAR(16) DEFAULT 'none' COMMENT '总体风险等级 (high/medium/low/none)',
  `status` VARCHAR(32) NOT NULL DEFAULT 'pending' COMMENT '审核状态: processing/reviewed/approved/rejected/failed',
  
  -- 人工决策字段
  `decision_result` VARCHAR(32) DEFAULT NULL COMMENT '人工决策结果: approved/rejected/needs_revision',
  `decision_comment` TEXT COMMENT '人工审核意见',
  `decider_name` VARCHAR(64) DEFAULT NULL COMMENT '决策人姓名',
  `decided_at` DATETIME DEFAULT NULL COMMENT '决策时间',

  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_contract_review` (`contract_id`),
  CONSTRAINT `fk_review_contract` FOREIGN KEY (`contract_id`) REFERENCES `contract` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='合同审核记录表';
```

## 5. 审核发现明细表 (Review Finding)
存储 AI 识别出的具体风险点、建议及证据链。

```sql
CREATE TABLE `llm_review_finding` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `review_id` BIGINT UNSIGNED NOT NULL COMMENT '关联审核记录ID',
  `checklist_item_id` VARCHAR(64) DEFAULT NULL COMMENT '对应的规则项ID (e.g. SETTLEMENT-001)',
  `dimension` VARCHAR(64) DEFAULT NULL COMMENT '审核维度 (e.g. 结算周期)',
  `risk_level` VARCHAR(16) DEFAULT 'low' COMMENT '风险等级',
  `issue` VARCHAR(255) DEFAULT NULL COMMENT '问题简述',
  `ai_description` TEXT COMMENT 'AI 详细分析描述',
  `recommendation` TEXT COMMENT 'AI 修复建议',
  `evidence_clause_ids` JSON DEFAULT NULL COMMENT '证据条款ID列表 [1, 2]',
  `evidence_policy_refs` TEXT DEFAULT NULL COMMENT '命中的策略引用文本',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_review_finding` (`review_id`),
  CONSTRAINT `fk_finding_review` FOREIGN KEY (`review_id`) REFERENCES `contract_review_record` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审核发现明细表';
```

## 6. 审核规则集表 (Audit Rule Set)
存储审核标准和 Prompt 模板，支持版本管理。

```sql
CREATE TABLE `audit_rule_set` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `rule_set_version` VARCHAR(64) NOT NULL COMMENT '规则集版本号 (e.g. 2025-Q1_v1)',
  `rule_type` VARCHAR(32) NOT NULL DEFAULT 'Contract Rules' COMMENT '规则类型: Contract/BDQ',
  `name` VARCHAR(128) NOT NULL COMMENT '规则集显示名称',
  `description` TEXT COMMENT '规则集描述',
  `status` VARCHAR(32) NOT NULL DEFAULT 'active' COMMENT '状态: active/draft/deprecated',
  `content` LONGTEXT COMMENT '规则集完整内容 (JSON/Text/Markdown)',
  `created_by` VARCHAR(64) DEFAULT 'system' COMMENT '创建人',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_rule_set_version` (`rule_set_version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='审核规则集表';
```