import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { supplierName, productCategories, deliveryOnTime, qualityScore, costCompetitiveness, communicationRating, responsiveness, sustainability, country } = await req.json();
    if (!supplierName?.trim()) return NextResponse.json({ error: "Supplier name is required." }, { status: 400 });
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are an expert procurement analyst. Generate detailed supplier scorecards with weighted KPI breakdowns, grades, and actionable improvement recommendations." },
        { role: "user", content: `Generate a comprehensive supplier scorecard for: ${supplierName}

**Product Categories:** ${productCategories || "General"}
**On-Time Delivery Rate:** ${deliveryOnTime || "85"}%
**Quality Score (1-100):** ${qualityScore || "80"}
**Cost Competitiveness (1-10):** ${costCompetitiveness || "7"}
**Communication Rating (1-10):** ${communicationRating || "7"}
**Responsiveness:** ${responsiveness || "Good"}
**Sustainability Rating:** ${sustainability || "Unknown"}
**Country of Operation:** ${country || "Multiple"}

Please generate:

## Executive Summary
Overall supplier grade (A/B/C/D/F), summary assessment, key strengths and risks.

## Weighted Scorecard Table
| KPI Category | Weight | Score (1-100) | Weighted Score |
Show scores for: Quality, Delivery, Cost, Communication, Sustainability, Responsiveness.

## Detailed KPI Breakdown
For each category: calculation explanation, what the score means, industry benchmark comparison.

## Supplier Grade Calculation
Overall weighted score and letter grade. Explain the methodology.

## Strengths & Weaknesses
Top 3 strengths, top 3 improvement areas for this supplier.

## Improvement Recommendations
Specific, actionable recommendations to improve each weak area.

## Risk Assessment
Financial risk, operational risk, and mitigation strategies.

## Comparison to Industry Average
How ${supplierName} compares to typical supplier performance in ${country || "their region"}.

Format with ### headers and tables.` },
      ],
      max_tokens: 2000, temperature: 0.7,
    });
    return NextResponse.json({ result: completion.choices[0]?.message?.content || "" });
  } catch (err) { console.error(err); return NextResponse.json({ error: "Generation failed." }, { status: 500 }); }
}
