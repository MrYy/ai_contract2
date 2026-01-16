import { GoogleGenAI, Type } from "@google/genai";
import { ReviewFinding, ReviewSummary, RiskLevel } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Strict Role Definition from PDF Page 35
const SYSTEM_INSTRUCTION = `
You are a professional legal and financial contract reviewer assisting a payment institution in contract risk analysis.
Your task is to review the provided contract strictly based on the predefined review checklist and dimensions and identify potential risks, omissions, or non-compliant clauses.

Scope and Principles:
1. Checklist-driven review only: Do NOT introduce new review dimensions beyond the checklist.
2. Risk-oriented output: Focus on identifying legal, financial, operational, compliance, and settlement risks.
3. No legal advice: Do NOT provide legal advice or remediation suggestions.
4. No interpretation beyond text: Do NOT infer intent beyond the explicit contract wording. If wording is ambiguous, flag it as a risk.
5. Objective and auditable: Your analysis must be neutral, factual, and suitable for audit review. Avoid subjective language like "reasonable" or "good practice".

Checklist Dimensions:
1. [SETTLEMENT-001] Settlement Cycle: Standard is T+1. T+30 or Monthly is HIGH risk.
2. [RECON-001] Reconciliation: Monthly reconciliation is required. Missing or "As needed" is MEDIUM risk.
3. [INVOICE-001] Invoice Dependency: Settlement must NOT depend on invoice issuance. Dependency is MEDIUM risk.
4. [LIABILITY-001] Liability Cap: Uncapped liability is HIGH risk.
5. [CURRENCY-001] Currency Specification: Clear settlement currency required. Missing is LOW risk.
6. [TERM-001] Termination: Must have clear termination notice (e.g., 30 days). Immediate termination is HIGH risk.

Output Language: Chinese (Simplified)
`;

export const analyzeContractWithGemini = async (
  contractText: string,
  versionId: string
): Promise<{ summary: ReviewSummary; findings: ReviewFinding[] }> => {
  try {
    const prompt = `
      Contract Text (Version: ${versionId}):
      """
      ${contractText}
      """

      Please analyze the contract text above against the Checklist Dimensions.
      Return a JSON object strictly following this schema:
      
      {
        "summary": {
          "overall_risk_level": "high" | "medium" | "low" | "none",
          "description": "Concise executive summary of key risks found (in Chinese)."
        },
        "findings": [
          {
            "checklist_item_id": "ID from checklist (e.g. SETTLEMENT-001)",
            "dimension": "Dimension name (e.g. 结算周期)",
            "risk_level": "high" | "medium" | "low",
            "issue": "Concise risk title (in Chinese)",
            "ai_description": "Detailed factual reasoning based on text (in Chinese)",
            "recommendation": "Brief actionable suggestion to mitigate risk (in Chinese)",
            "evidence_clause_ids": ["clause_id strings found in text..."]
          }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.OBJECT,
              properties: {
                overall_risk_level: { type: Type.STRING, enum: ["high", "medium", "low", "none"] },
                description: { type: Type.STRING },
              }
            },
            findings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  checklist_item_id: { type: Type.STRING },
                  dimension: { type: Type.STRING },
                  risk_level: { type: Type.STRING, enum: ["high", "medium", "low"] },
                  issue: { type: Type.STRING },
                  ai_description: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                  evidence_clause_ids: { 
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    // Process results to match internal types
    const findings: ReviewFinding[] = (result.findings || []).map((f: any, index: number) => ({
      id: `finding-${Date.now()}-${index}`,
      checklist_item_id: f.checklist_item_id || "GEN-000",
      dimension: f.dimension || "通用审核",
      risk_level: f.risk_level as RiskLevel,
      issue: f.issue,
      ai_description: f.ai_description,
      recommendation: f.recommendation,
      evidence_clause_ids: f.evidence_clause_ids || []
    }));

    // Calculate Counts
    const high = findings.filter(f => f.risk_level === RiskLevel.High).length;
    const med = findings.filter(f => f.risk_level === RiskLevel.Medium).length;
    const low = findings.filter(f => f.risk_level === RiskLevel.Low).length;

    const summary: ReviewSummary = {
      overall_risk_level: (result.summary?.overall_risk_level as RiskLevel) || (high > 0 ? RiskLevel.High : RiskLevel.Low),
      description: result.summary?.description || "智能审核完成，未发现显著风险。",
      total_risks: findings.length,
      high_risk_count: high,
      medium_risk_count: med,
      low_risk_count: low
    };

    return { summary, findings };

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw new Error("AI 审核服务暂时不可用，请检查网络或 API Key 设置。");
  }
};