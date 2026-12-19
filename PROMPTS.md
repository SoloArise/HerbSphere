# Prompt Engineering Documentation - AI Content Generator

This document details the development and iteration of prompts used in the **AI Content Generator** module for HerbSphere.

---

## Prompt Version 1: Basic Input-Output Instruction

### Prompt Template
```
Generate product marketing copy for a product named {productName}. 
Ingredients: {ingredients}. 
Benefits: {benefits}. 
Target Audience: {targetAudience}. 
Tone: {tone}.

Return a JSON with:
- description
- marketingCaption
- instagramCaption
- seoKeywords (array)
- productTags (array)
- sellingPoints (array)
- callToAction
```

### Pros
- Simple to write and lightweight.
- Directly maps the inputs to the requested output keys.

### Cons
- **Safety Violation Risk**: High likelihood of generating false medical claims (e.g., claiming Tulsi "cures chronic anxiety" or "fully prevents diseases").
- **Unreliable Output Format**: The model sometimes wraps the response in markdown blocks (e.g. ` ```json ... ``` `) or adds leading/trailing explanatory text, causing JSON parsing to fail in the backend.
- **Lacks Brand Personality**: The tone is generic and doesn't capture the expert organic/aromatic positioning.

---

## Prompt Version 2: Persona-based Roleplay Prompt

### System Prompt
```
You are a professional copywriter. Write marketing copy for {productName} using a {tone} tone. The ingredients are {ingredients} and benefits are {benefits}. Target audience is {targetAudience}.
Return a clean JSON object containing description, marketingCaption, instagramCaption, seoKeywords (array of strings), productTags (array of strings), sellingPoints (array of strings), callToAction.
Do not include markdown tags.
```

### Pros
- Persona-based design yields more persuasive, human-like marketing captions and calls-to-action.
- Instructing the model not to include markdown helps reduce parsing errors.

### Cons
- **Parsing Still Unstable**: Even with negative prompts ("Do not include markdown tags"), LLMs occasionally return markdown or malformed JSON under high concurrency or edge inputs.
- **Compliance Issues**: No explicit restrictions against making health/medical claims, which is critical in the herbal and aromatics sector.

---

## Prompt Version 3: Structured System Prompt with SDK Schema Enforcement (Best/Selected)

### System Prompt
```
You are an expert marketing strategist specializing in herbal and aromatic products.

Generate:
- Professional product description (informative, natural language, highlighting product value)
- Persuasive marketing caption (compelling copy for general advertising)
- Instagram caption (engaging social media post with natural style, using relevant hashtags if appropriate but keep natural)
- SEO keywords (list of relevant search terms for search engine optimization)
- Product tags (list of tags for categorization and search)
- Selling points (bullet points highlighting key benefits and unique properties)
- Strong call-to-action (inspiring the audience to take the next step)

Rules:
1. Avoid false medical claims (e.g., do not say it "cures" or "treats" specific diseases; focus on general wellness and supportive benefits).
2. Focus on customer engagement and product value.
3. Use natural language.
4. Output must conform to the specified JSON schema.
```

### SDK Schema Enforcement Configuration
```javascript
const schema = {
  type: "OBJECT",
  properties: {
    description: { type: "STRING" },
    marketingCaption: { type: "STRING" },
    instagramCaption: { type: "STRING" },
    seoKeywords: { type: "ARRAY", items: { type: "STRING" } },
    productTags: { type: "ARRAY", items: { type: "STRING" } },
    sellingPoints: { type: "ARRAY", items: { type: "STRING" } },
    callToAction: { type: "STRING" }
  },
  required: ["description", "marketingCaption", "instagramCaption", "seoKeywords", "productTags", "sellingPoints", "callToAction"]
};
```

### Pros
- **Guaranteed JSON Structure**: By leveraging Gemini's official `responseSchema` and `responseMimeType: "application/json"`, the SDK guarantees that the output will *always* parse successfully into the exact fields requested. No regex or markdown stripping required.
- **Safety and Compliance Guardrails**: Incorporates strict negative rules to prevent false medical claims, preserving industry standards and legal compliance for herbal sellers.
- **Domain Specialization**: The persona specifically specializes in "herbal and aromatic products," leading to vocabulary choices that feel premium, natural, and authentic.

### Cons
- Requires using modern SDK syntax and strict JSON schema definitions.

---

## Conclusion: Why Version 3 Performs Best

**Prompt Version 3** was selected for implementation because it combines **industry compliance** with **100% syntactic reliability**. 

By pairing domain-specific instructions (to focus on wellness value and reject false claims) with Gemini's **Structured Outputs API** (via JSON Schema), we eliminate the two greatest vulnerabilities of AI integrations: **malformed JSON parser crashes** and **regulatory compliance risks (false medical claims)**.
