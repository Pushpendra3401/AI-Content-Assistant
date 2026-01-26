import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const hasApiKey = !!process.env.GROQ_API_KEY;
if (!hasApiKey) {
  console.warn("GROQ_API_KEY is missing. API routes will return configuration errors.");
}

 

/* ================= GENERATE BLOG ================= */
app.post("/generate", async (req, res) => {
  try {
    const { topic, language } = req.body;
    if (!topic) return res.status(400).json({ error: "Topic required" });
    if (!hasApiKey) return res.status(500).json({ error: "Server not configured (missing GROQ_API_KEY)" });

    function normalizeTopic(t) {
      let s = String(t).trim();
      s = s.replace(/\bloose weight\b/gi, "lose weight");
      s = s.replace(/\bweightloss\b/gi, "weight loss");
      return s;
    }
    const keyword = normalizeTopic(topic);
    const isHowTo = /\bhow to\b/i.test(topic) || /कैसे/iu.test(topic);

    const langInstruction =
      language === "hi"
        ? "Write everything in clear, professional Hindi. Do not use a single English word. Use Hindi headings and labels."
        : "Write everything in clear, professional English.";

    const labels = language === "hi"
      ? (isHowTo
          ? {
              title: "शीर्षक:",
              metaTitle: "मेटा शीर्षक:",
              metaDesc: "मेटा विवरण:",
              sections: [
                "परिचय",
                "आहार योजना",
                "व्यायाम योजना",
                "जीवनशैली और नींद",
                "सामान्य गलतियाँ",
                "साप्ताहिक समय-सारणी",
                "निष्कर्ष",
              ],
            }
          : {
              title: "शीर्षक:",
              metaTitle: "मेटा शीर्षक:",
              metaDesc: "मेटा विवरण:",
              sections: [
                "परिचय",
                "शारीरिक स्वास्थ्य लाभ",
                "मानसिक स्वास्थ्य लाभ",
                "भावनात्मक और संबंध लाभ",
                "निष्कर्ष",
              ],
            })
      : (isHowTo
          ? {
              title: "TITLE:",
              metaTitle: "Meta Title:",
              metaDesc: "Meta Description:",
              sections: [
                "Introduction",
                "Diet Plan",
                "Exercise Plan",
                "Lifestyle and Sleep",
                "Common Mistakes",
                "Weekly Sample Schedule",
                "Conclusion",
              ],
            }
          : {
              title: "TITLE:",
              metaTitle: "Meta Title:",
              metaDesc: "Meta Description:",
              sections: [
                "Introduction",
                "Physical Health Benefits",
                "Mental Health Benefits",
                "Emotional and Relationship Benefits",
                "Conclusion",
              ],
            });

    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: `
${langInstruction}

Write a professional, SEO-optimized long-form blog on:
"${keyword}"

STRICT RULES:
- DO NOT use Markdown (#, ##, ###)
- DO NOT explain SEO
- Use ONLY plain text
- No indentation
- No bullet symbols unless needed

STRUCTURE:
${labels.title}
<SEO title>

${labels.metaTitle}
<Meta title>

${labels.metaDesc}
<Meta description>

${labels.sections.map(s => `${s}\n<paragraphs>\n`).join("\n")}

CONTENT RULES:
${language === "hi" ? `- विषय के हिन्दी कीवर्ड का स्वाभाविक प्रयोग करें; अंग्रेज़ी शब्दों का प्रयोग न करें
- ${labels.metaTitle.replace(':','')} 55–60 वर्ण; ${labels.metaDesc.replace(':','')} 150–160 वर्ण
- स्पष्ट संक्रमण; अनावश्यक विवरण नहीं
- पूर्ण वाक्य; केवल आवश्यक होने पर सूची
- अद्वितीय, विश्वसनीय और प्रकाशित-योग्य सामग्री
- 1500–1800 शब्द` : `- Correct common misspellings (e.g., use "lose weight" not "loose weight"). Use the exact keyword "${keyword}" in ${labels.title.replace(':','')} ${labels.metaTitle.replace(':','')}, ${labels.metaDesc.replace(':','')}, first paragraph and ${labels.sections[labels.sections.length-1]}
- Keep ${labels.metaTitle.replace(':','')} 55–60 characters; ${labels.metaDesc.replace(':','')} 150–160 characters
- Naturally include 6–10 repetitions of the exact keyword and several close variants
- Use clear transitions between sections and avoid fluff
- Write complete, human-sounding sentences; no lists unless necessary
- Ensure content is unique, authoritative, and publish-ready
- 1500–1800 words`}
          `,
        },
      ],
      temperature: 0.5,
      max_tokens: 3500,
    });

    const content = response.choices[0].message.content;

    async function enforceStructure(text, t, lang) {
      const langRule =
        lang === "hi"
          ? "Write everything in clear, professional Hindi. Do not use a single English word. Use Hindi headings and labels."
          : "Write everything in clear, professional English.";
      const isHowToL = /\bhow to\b/i.test(t) || /कैसे/iu.test(t);
      const L = lang === "hi"
        ? (isHowToL
            ? { title: "शीर्षक:", metaTitle: "मेटा शीर्षक:", metaDesc: "मेटा विवरण:", sections: ["परिचय","आहार योजना","व्यायाम योजना","जीवनशैली और नींद","सामान्य गलतियाँ","साप्ताहिक समय-सारणी","निष्कर्ष"] }
            : { title: "शीर्षक:", metaTitle: "मेटा शीर्षक:", metaDesc: "मेटा विवरण:", sections: ["परिचय","शारीरिक स्वास्थ्य लाभ","मानसिक स्वास्थ्य लाभ","भावनात्मक और संबंध लाभ","निष्कर्ष"] })
        : (isHowToL
            ? { title: "TITLE:", metaTitle: "Meta Title:", metaDesc: "Meta Description:", sections: ["Introduction","Diet Plan","Exercise Plan","Lifestyle and Sleep","Common Mistakes","Weekly Sample Schedule","Conclusion"] }
            : { title: "TITLE:", metaTitle: "Meta Title:", metaDesc: "Meta Description:", sections: ["Introduction","Physical Health Benefits","Mental Health Benefits","Emotional and Relationship Benefits","Conclusion"] });
      const r = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "user",
            content: `${langRule}\n\nRewrite the following blog to strictly match this format and ensure strong topical relevance to \"${t}\":\n\n${L.title}\n<SEO title>\n\n${L.metaTitle}\n<Meta title>\n\n${L.metaDesc}\n<Meta description>\n\n${L.sections.map(s => `${s}\\n<paragraphs>\\n`).join("\\n")}\n\nRules:\n- Use the exact keyword \"${t}\" in ${L.title.replace(':','')} ${L.metaTitle.replace(':','')}, ${L.metaDesc.replace(':','')}, first paragraph, and ${L.sections[L.sections.length-1]}\n- Keep ${L.metaTitle.replace(':','')} 55–60 chars; ${L.metaDesc.replace(':','')} 150–160 chars\n- Naturally repeat the exact keyword 6–10 times across sections\n- Plain text only; no Markdown or bullets unless necessary\n- Return the FULL blog in the exact structure above\n\nBLOG:\n${text}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 3000,
      });
      return r.choices[0].message.content;
    }

    const structured = await enforceStructure(content, keyword, language);

    function hasAllSections(text, sections) {
      return sections.every((s) => new RegExp(`(^|\n)${s}(\n|:)(?!\S)`, "i").test(text));
    }

    async function enforceExactHeadings(text, t, lang) {
      const isHowToL = /\bhow to\b/i.test(t) || /कैसे/iu.test(t);
      const L = lang === "hi"
        ? (isHowToL
            ? { title: "शीर्षक:", metaTitle: "मेटा शीर्षक:", metaDesc: "मेटा विवरण:", sections: ["परिचय","आहार योजना","व्यायाम योजना","जीवनशैली और नींद","सामान्य गलतियाँ","साप्ताहिक समय-सारणी","निष्कर्ष"] }
            : { title: "शीर्षक:", metaTitle: "मेटा शीर्षक:", metaDesc: "मेटा विवरण:", sections: ["परिचय","शारीरिक स्वास्थ्य लाभ","मानसिक स्वास्थ्य लाभ","भावनात्मक और संबंध लाभ","निष्कर्ष"] })
        : (isHowToL
            ? { title: "TITLE:", metaTitle: "Meta Title:", metaDesc: "Meta Description:", sections: ["Introduction","Diet Plan","Exercise Plan","Lifestyle and Sleep","Common Mistakes","Weekly Sample Schedule","Conclusion"] }
            : { title: "TITLE:", metaTitle: "Meta Title:", metaDesc: "Meta Description:", sections: ["Introduction","Physical Health Benefits","Mental Health Benefits","Emotional and Relationship Benefits","Conclusion"] });
      const r = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "user",
            content: `Rewrite to include EXACT headings as separate lines in this order and do not add or remove headings: ${L.sections.join(", ")}. Keep content under each heading. Do not use Markdown. Return the FULL blog.\n\nBLOG:\n${text}`,
          },
        ],
        temperature: 0.2,
        max_tokens: 3000,
      });
      return r.choices[0].message.content;
    }

    const ensured = hasAllSections(structured, labels.sections)
      ? structured
      : await enforceExactHeadings(structured, keyword, language);

    async function enforceLanguage(text, lang) {
      if (lang !== "hi") return text;
      const hasHindi = /[\u0900-\u097F]/.test(text);
      if (hasHindi) return text;
      const r = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "user",
            content: `Translate the entire blog into Hindi and replace headings/labels with: शीर्षक:, मेटा शीर्षक:, मेटा विवरण:, परिचय, शारीरिक स्वास्थ्य लाभ, मानसिक स्वास्थ्य लाभ, भावनात्मक और संबंध लाभ, निष्कर्ष. Return only the full blog in the exact structure.\n\nBLOG:\n${text}`,
          },
        ],
        temperature: 0.2,
        max_tokens: 3000,
      });
      return r.choices[0].message.content;
    }

    const finalContent = await enforceLanguage(ensured, language);

    res.json({
      content: finalContent,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate content" });
  }
});

 

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
