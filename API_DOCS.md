# FundAgent AI 接口文档

**Base URL**: `/api/fund_agent/v1`
**Content-Type**: `application/json`
**Method**: 本系统所有接口统一使用 `POST` 方法进行交互。

本文档定义了 TechDesign Fund Agent AI 平台的前后端交互接口。

---

## 1. 合同管理 (Contract Management)

### 1.1 获取合同列表
获取所有合同数据，支持按项目名称筛选。前端将根据返回数据进行 `project_name` -> `contract_type` -> `version_no` 的分组展示。

- **URL**: `/contract/list`
- **Method**: `POST`
- **Request Body**:
```json
{
  "project_name": "BVB 欧洲收单项目", // Optional, 模糊搜索
  "status": "active" // Optional
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": 10001,
        "project_name": "BVB 欧洲收单项目",
        "contract_name": "中介支付服务合作协议",
        "contract_type": "Master Service Agreement",
        "version_no": 2,
        "version_type": "final",
        "fund_plan_code": "FP_EU_2025_001",
        "business_entity": "TechDesign SG Pte. Ltd.",
        "counterparty_entity": "BVB GmbH",
        "status": "active",
        "poc": "Alex Chen",
        "effective_date": "2025-03-01",
        "created_at": "2025-03-01 10:00:00"
      }
    ]
  }
}
```

### 1.2 获取合同详情
获取单个合同版本的详细信息，包含其所有条款（Clauses）。

- **URL**: `/contract/detail`
- **Method**: `POST`
- **Request Body**:
```json
{
  "id": 10001
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": 10001,
    "project_name": "BVB 欧洲收单项目",
    "contract_name": "中介支付服务合作协议",
    "version_no": 2,
    "status": "active",
    "raw_file_uri": "https://oss.../file.pdf",
    "clauses": [
      {
        "id": 1,
        "clause_no": "5.1",
        "clause_title": "结算基础",
        "content": "Settlement shall be based on monthly reconciliation...",
        "content_zh": "结算应基于每月对账进行...",
        "content_en": "Settlement shall be based on monthly reconciliation...",
        "page_no": 3
      }
    ]
  }
}
```

### 1.3 保存/创建合同
用于创建新的合同记录或上传新版本。若涉及文件上传，建议先调用文件服务获取 URL，或在此接口中使用 Base64/Multipart（此处示例为 JSON 提交元数据）。

- **URL**: `/contract/save`
- **Method**: `POST`
- **Request Body**:
```json
{
  "project_name": "BVB 欧洲收单项目",
  "contract_name": "SOW - 技术服务",
  "contract_type": "Statement of Work",
  "version_no": 1,
  "version_type": "draft",
  "business_entity": "TechDesign SG",
  "counterparty_entity": "BVB GmbH",
  "poc": "Alex Chen",
  "fund_plan_code": "FP_EU_2025_001",
  "raw_file_uri": "oss://...", // 文件上传后获得的地址
  "bdq_file_url": "https://feishu.cn/..."
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "message": "Contract saved successfully",
  "data": { "id": 10005 }
}
```

---

## 2. 规则集管理 (Rule Set Management)

### 2.1 获取规则集列表
- **URL**: `/rule_set/list`
- **Method**: `POST`
- **Request Body**:
```json
{
  "rule_type": "Contract Rules", // Optional
  "status": "active" // Optional
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "data": {
    "items": [
      {
        "id": 101,
        "rule_set_version": "2025-03-01_v2",
        "name": "资金合同审核标准规则集",
        "status": "active",
        "rule_type": "Contract Rules",
        "updated_at": "2025-03-01T10:00:00Z"
      }
    ]
  }
}
```

### 2.2 获取规则集详情
获取特定版本的规则集，包括大文本内容 (`content`)。

- **URL**: `/rule_set/detail`
- **Method**: `POST`
- **Request Body**:
```json
{
  "rule_set_version": "2025-03-01_v2"
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "data": {
    "id": 101,
    "rule_set_version": "2025-03-01_v2",
    "name": "资金合同审核标准规则集",
    "description": "说明...",
    "content": "[SETTLEMENT-001]\nDimension: 结算周期...",
    "status": "active",
    "rule_type": "Contract Rules",
    "created_by": "Admin"
  }
}
```

### 2.3 保存规则集 (创建/更新)
如果传入 `id` 则为更新，否则为创建。

- **URL**: `/rule_set/save`
- **Method**: `POST`
- **Request Body**:
```json
{
  "id": 101, // Optional, Update if present
  "rule_set_version": "2025-04-01_v1",
  "name": "New Rule Set",
  "description": "Description...",
  "status": "draft",
  "rule_type": "Contract Rules",
  "content": "Raw text content from Excel..."
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "message": "Rule set saved",
  "data": { "id": 101 }
}
```

---

## 3. 审核与分析 (Reviews & Analysis)

### 3.1 提交 AI 审核请求
触发后端调用 LLM (Gemini) 进行分析。

- **URL**: `/review/analyze`
- **Method**: `POST`
- **Request Body**:
```json
{
  "contract_id": 10001,
  "rule_set_id": 101
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "data": {
    "id": "rev-123456",
    "status": "reviewed",
    "summary": { ... },
    "findings": [
      {
        "issue": "结算周期过长",
        "risk_level": "high",
        "ai_description": "合同条款中注明结算周期为T+30...",
        "recommendation": "建议修改为标准T+1结算，或要求业务部门提供合理解释。",
        "evidence_clause_ids": ["5.1"]
      }
    ]
  }
}
```

### 3.2 获取历史审核记录
- **URL**: `/review/list`
- **Method**: `POST`
- **Request Body**:
```json
{
  "contract_id": 10001
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "data": {
    "items": [
      {
        "id": "rev-123",
        "review_date": "2025-03-01T10:00:00Z",
        "status": "approved",
        "decision": {
            "decision": "approved",
            "comment": "同意签署",
            "decider_name": "Admin"
        }
      }
    ]
  }
}
```

### 3.3 提交人工决策
对 AI 的审核结果进行人工确认。

- **URL**: `/review/decision`
- **Method**: `POST`
- **Request Body**:
```json
{
  "review_id": "rev-123456",
  "decision": "approved", // or 'rejected'
  "comment": "经人工复核，风险可控，予以通过。"
}
```
- **Response**: `200 OK`
```json
{
  "code": 200,
  "message": "Decision recorded"
}
```