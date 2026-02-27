const axios    = require('axios');
const pdfParse = require('pdf-parse');
const fs       = require('fs');

async function extractText(filePath, ext) {
  try {
    if (ext === '.pdf') {
      const buf  = fs.readFileSync(filePath);
      const data = await pdfParse(buf);
      return data.text || '';
    }
    return fs.readFileSync(filePath, 'utf-8').replace(/[^\x20-\x7E\n\r]/g, ' ');
  } catch (err) {
    console.warn('Text extraction warning:', err.message);
    return '';
  }
}

async function analyzeResume(filePath, ext) {
  const text = await extractText(filePath, ext);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
    console.warn('⚠️  No Anthropic API key — using intelligent mock based on resume content');
    return getMockAnalysis(text);
  }

  const prompt = `You are a strict, honest ATS resume reviewer. Analyze this resume carefully and give ACCURATE scores based on its actual quality. Do NOT give high scores unless truly deserved. Be critical and specific.

Resume Text:
---
${text.slice(0, 6000)}
---

Scoring guide:
- 90-100: Exceptional, nearly perfect
- 75-89: Good with minor issues  
- 60-74: Average, needs improvement
- 40-59: Below average, significant issues
- 0-39: Poor, major problems

Return ONLY valid JSON (no markdown, no extra text):
{
  "overallScore": <integer 0-100, based on actual resume quality>,
  "atsScore": <integer 0-100, based on ATS compatibility>,
  "summary": "<3 sentences: honest assessment of this specific resume's quality, strengths, and biggest weaknesses>",
  "strengths": ["<specific strength found in THIS resume>", "<specific strength>", "<specific strength>"],
  "improvements": ["<specific actionable improvement for THIS resume>", "<specific improvement>", "<specific improvement>"],
  "sections": [
    { "name": "Contact Information", "score": <0-100>, "status": "<good|warning|poor>", "issues": ["<specific issue if any>"], "tips": ["<specific tip>"] },
    { "name": "Professional Summary", "score": <0-100>, "status": "<good|warning|poor>", "issues": ["<specific issue if any>"], "tips": ["<specific tip>"] },
    { "name": "Work Experience", "score": <0-100>, "status": "<good|warning|poor>", "issues": ["<specific issue if any>"], "tips": ["<specific tip>"] },
    { "name": "Education", "score": <0-100>, "status": "<good|warning|poor>", "issues": ["<specific issue if any>"], "tips": ["<specific tip>"] },
    { "name": "Skills", "score": <0-100>, "status": "<good|warning|poor>", "issues": ["<specific issue if any>"], "tips": ["<specific tip>"] },
    { "name": "Formatting & ATS", "score": <0-100>, "status": "<good|warning|poor>", "issues": ["<specific issue if any>"], "tips": ["<specific tip>"] }
  ]
}`;

  const response = await axios.post(
    'https://api.anthropic.com/v1/messages',
    {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    },
    {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      timeout: 60000,
    }
  );

  const raw    = response.data.content[0].text.trim().replace(/^```json\s*/,'').replace(/\s*```$/,'').trim();
  const parsed = JSON.parse(raw);

  if (parsed.sections) {
    parsed.sections = parsed.sections.map(s => ({
      name:   s.name || s.section || 'Section',
      score:  typeof s.score === 'number' ? Math.min(100, Math.max(0, Math.round(s.score))) : 50,
      status: s.status || (s.score >= 75 ? 'good' : s.score >= 50 ? 'warning' : 'poor'),
      issues: Array.isArray(s.issues) ? s.issues.filter(Boolean) : [],
      tips:   Array.isArray(s.tips)   ? s.tips.filter(Boolean)   : [],
    }));
  }

  console.log(`✅ Real AI score: ${parsed.overallScore}/100 for ${filePath}`);
  return parsed;
}

// Intelligent mock that actually reads the resume content for variation
function getMockAnalysis(text) {
  const len         = text.length;
  const hasContact  = /email|phone|linkedin|github/i.test(text);
  const hasSummary  = /summary|objective|profile/i.test(text);
  const hasExp      = /experience|worked|employed|company|intern/i.test(text);
  const hasEdu      = /education|university|college|degree|bachelor|master/i.test(text);
  const hasSkills   = /skills|technologies|tools|languages|frameworks/i.test(text);
  const hasMetrics  = /\d+%|\d+ years|\$\d+|increased|reduced|improved/i.test(text);
  const wordCount   = text.split(/\s+/).length;

  const contactScore = hasContact ? (text.match(/linkedin/i) ? 90 : 75) : 40;
  const summaryScore = hasSummary ? (wordCount > 300 ? 80 : 60) : 30;
  const expScore     = hasExp     ? (hasMetrics ? 85 : 65) : 20;
  const eduScore     = hasEdu     ? 82 : 35;
  const skillsScore  = hasSkills  ? (wordCount > 200 ? 80 : 65) : 30;
  const fmtScore     = len > 1000 ? 75 : len > 500 ? 60 : 40;

  const overall = Math.round((contactScore + summaryScore + expScore + eduScore + skillsScore + fmtScore) / 6);
  const ats     = Math.round(overall * 0.92);

  return {
    overallScore: overall,
    atsScore:     ats,
    summary: `This resume scored ${overall}/100 based on content analysis. ${
      overall >= 75 ? 'It demonstrates good structure and relevant content.' :
      overall >= 55 ? 'It has a reasonable foundation but needs key improvements.' :
      'It needs significant improvements to compete effectively.'
    } Add your ANTHROPIC_API_KEY in backend/.env for detailed AI-powered feedback.`,
    strengths: [
      hasContact ? 'Contact information is present'       : 'Resume has some basic structure',
      hasExp     ? 'Work experience section is included'  : 'Shows educational background',
      hasSkills  ? 'Skills section is present'            : 'Has some relevant content',
    ],
    improvements: [
      !hasMetrics  ? 'Add measurable achievements (%, numbers, $)' : 'Strengthen quantified achievements',
      !hasSummary  ? 'Add a professional summary section'          : 'Expand professional summary',
      !hasContact  ? 'Add complete contact information'            : 'Add portfolio or GitHub links to strengthen your profile',
    ],
    sections: [
      { name: 'Contact Information',  score: contactScore, status: contactScore >= 75 ? 'good' : contactScore >= 50 ? 'warning' : 'poor', issues: hasContact ? [] : ['Missing contact details'], tips: ['Include email, phone, LinkedIn, and GitHub'] },
      { name: 'Professional Summary', score: summaryScore, status: summaryScore >= 75 ? 'good' : summaryScore >= 50 ? 'warning' : 'poor', issues: hasSummary ? [] : ['No professional summary found'], tips: ['Write a 3-4 sentence summary highlighting your value'] },
      { name: 'Work Experience',      score: expScore,     status: expScore >= 75 ? 'good' : expScore >= 50 ? 'warning' : 'poor',     issues: hasMetrics ? [] : ['Achievements not quantified'], tips: ['Use numbers: "Increased sales by 30%" instead of "Increased sales"'] },
      { name: 'Education',            score: eduScore,     status: eduScore >= 75 ? 'good' : eduScore >= 50 ? 'warning' : 'poor',     issues: hasEdu ? [] : ['Education section missing'], tips: ['Include degree, institution, graduation year, and GPA if above 3.5'] },
      { name: 'Skills',               score: skillsScore,  status: skillsScore >= 75 ? 'good' : skillsScore >= 50 ? 'warning' : 'poor',  issues: hasSkills ? [] : ['Skills section missing'], tips: ['List technical and soft skills in separate categories'] },
      { name: 'Formatting & ATS',     score: fmtScore,     status: fmtScore >= 75 ? 'good' : fmtScore >= 50 ? 'warning' : 'poor',     issues: len < 500 ? ['Resume content too short'] : [], tips: ['Use standard section headings, avoid tables and images'] },
    ],
  };
}

module.exports = { analyzeResume };