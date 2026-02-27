import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';

const templates = [
  {
    id: 'classic',
    name: 'Classic Professional',
    desc: 'Traditional single-column layout. Preferred by Finance, Law, Healthcare recruiters.',
    tags: ['Finance', 'Law', 'Healthcare', 'Consulting'],
    atsScore: 98,
    layout: 'single-column',
    accent: '#1e293b',
  },
  {
    id: 'twocolumn',
    name: 'Two-Column Modern',
    desc: 'Left sidebar for skills/contact, right for experience. Popular in Tech and Design.',
    tags: ['Tech', 'Design', 'Marketing', 'Startups'],
    atsScore: 85,
    layout: 'two-column',
    accent: '#6366f1',
  },
  {
    id: 'minimal',
    name: 'Ultra Minimal',
    desc: 'Maximum whitespace, typography-driven. Highest ATS pass rate of all templates.',
    tags: ['Any Industry', 'Executive', 'Senior Roles'],
    atsScore: 99,
    layout: 'minimal',
    accent: '#0f172a',
  },
  {
    id: 'tech',
    name: 'Tech Specialist',
    desc: 'Skills-first layout with GitHub/portfolio links. Built for engineers and developers.',
    tags: ['Software', 'Data Science', 'DevOps', 'ML/AI'],
    atsScore: 95,
    layout: 'skills-first',
    accent: '#0ea5e9',
  },
  {
    id: 'executive',
    name: 'Executive Leader',
    desc: 'Bold header with summary front and center. Designed for C-Suite and Director level.',
    tags: ['C-Suite', 'Director', 'VP', 'Management'],
    atsScore: 92,
    layout: 'executive',
    accent: '#7c3aed',
  },
  {
    id: 'academic',
    name: 'Academic / Research',
    desc: 'CV-style with publications, research, and awards sections. For academia and PhD.',
    tags: ['Research', 'Academia', 'PhD', 'Science'],
    atsScore: 90,
    layout: 'academic',
    accent: '#b45309',
  },
];

const generateHTML = (id) => {
  const t = templates.find(x => x.id === id);

  const layouts = {
    'classic': `
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Times New Roman',serif;max-width:800px;margin:0 auto;padding:48px 40px;color:#1e293b;font-size:11pt;line-height:1.5}
  .name{font-size:26pt;font-weight:900;letter-spacing:1px;text-align:center;text-transform:uppercase}
  .contact{text-align:center;margin:6px 0 20px;font-size:10pt;color:#475569}
  .contact a{color:#1e293b}
  hr{border:none;border-top:2px solid #1e293b;margin:4px 0 14px}
  h2{font-size:12pt;text-transform:uppercase;letter-spacing:2px;margin:18px 0 4px;font-weight:900}
  .job{margin-bottom:12px}
  .job-top{display:flex;justify-content:space-between;font-weight:700}
  .company{font-style:italic;color:#475569;font-size:10pt}
  ul{padding-left:18px;margin-top:4px}
  li{margin-bottom:2px;font-size:10.5pt}
  .skills-row{display:flex;flex-wrap:wrap;gap:4px 16px}
  .skill{font-size:10.5pt}
  .edu-row{display:flex;justify-content:space-between;margin-bottom:8px}
  @media print{body{padding:20px}}
</style>
<div class="name">Your Full Name</div>
<div class="contact">📧 email@gmail.com &nbsp;|&nbsp; 📱 +91 9876543210 &nbsp;|&nbsp; <a href="#">LinkedIn</a> &nbsp;|&nbsp; <a href="#">GitHub</a> &nbsp;|&nbsp; Hyderabad, India</div>
<hr>
<h2>Professional Summary</h2>
<p>Results-driven Software Engineer with 3+ years of experience designing and building scalable web applications. Proven track record of delivering high-impact features that serve thousands of users. Seeking a senior role where I can leverage expertise in full-stack development and system design.</p>
<hr>
<h2>Work Experience</h2>
<div class="job">
  <div class="job-top"><span>Senior Software Engineer</span><span>Jun 2022 – Present</span></div>
  <div class="company">TechCorp Solutions, Hyderabad</div>
  <ul>
    <li>Led development of microservices architecture serving 200,000+ monthly active users.</li>
    <li>Reduced API response time by 45% through query optimization and Redis caching.</li>
    <li>Mentored 4 junior engineers and conducted 50+ code reviews per quarter.</li>
  </ul>
</div>
<div class="job">
  <div class="job-top"><span>Software Engineer</span><span>Jan 2021 – May 2022</span></div>
  <div class="company">StartupX, Bangalore</div>
  <ul>
    <li>Built React dashboard used by 5,000+ daily active users, improving engagement by 30%.</li>
    <li>Integrated 12 third-party APIs and reduced integration time by 40%.</li>
  </ul>
</div>
<hr>
<h2>Education</h2>
<div class="edu-row"><div><strong>B.Tech Computer Science Engineering</strong><br><span class="company">MLRIT, Hyderabad</span></div><div style="text-align:right">2017 – 2021<br>CGPA: 9.12/10</div></div>
<hr>
<h2>Technical Skills</h2>
<div class="skills-row">
  <span class="skill"><strong>Languages:</strong> JavaScript, Python, Java, C++</span>
  <span class="skill"><strong>Frontend:</strong> React, TypeScript, HTML5, CSS3</span>
  <span class="skill"><strong>Backend:</strong> Node.js, Express, Django, REST APIs</span>
  <span class="skill"><strong>Databases:</strong> MongoDB, PostgreSQL, Redis</span>
  <span class="skill"><strong>Tools:</strong> Git, Docker, AWS, CI/CD, Jira</span>
</div>
<hr>
<h2>Certifications</h2>
<ul>
  <li>AWS Certified Developer – Associate (2023)</li>
  <li>Google Cloud Professional Data Engineer (2022)</li>
</ul>`,

    'two-column': `
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'DM Sans',Arial,sans-serif;display:flex;min-height:100vh;font-size:10pt;color:#1e293b}
  .sidebar{width:240px;background:#6366f1;color:#fff;padding:32px 20px;flex-shrink:0}
  .main{flex:1;padding:32px 28px;background:#fff}
  .sidebar .name{font-size:18pt;font-weight:900;line-height:1.2;margin-bottom:4px}
  .sidebar .title{font-size:10pt;opacity:0.8;margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.3)}
  .sidebar h3{font-size:8pt;text-transform:uppercase;letter-spacing:2px;opacity:0.7;margin:20px 0 8px}
  .sidebar p,.sidebar a{font-size:9pt;opacity:0.9;margin-bottom:4px;display:block;color:#fff}
  .skill-tag{background:rgba(255,255,255,0.2);padding:3px 8px;border-radius:12px;font-size:8.5pt;margin:2px;display:inline-block}
  .main h2{font-size:13pt;font-weight:800;color:#6366f1;border-bottom:2px solid #6366f1;padding-bottom:4px;margin:0 0 14px}
  .main section{margin-bottom:22px}
  .job-title{font-weight:700;font-size:11pt}
  .job-meta{display:flex;justify-content:space-between;color:#64748b;font-size:9pt;margin:2px 0 6px}
  ul{padding-left:16px}
  li{margin-bottom:3px;font-size:9.5pt}
  @media print{body{font-size:9pt}}
</style>
<div class="sidebar">
  <div class="name">Your Full Name</div>
  <div class="title">Full Stack Engineer</div>
  <h3>Contact</h3>
  <a href="#">email@gmail.com</a>
  <a href="#">+91 9876543210</a>
  <a href="#">linkedin.com/in/you</a>
  <a href="#">github.com/you</a>
  <p>Hyderabad, India</p>
  <h3>Technical Skills</h3>
  <span class="skill-tag">JavaScript</span><span class="skill-tag">TypeScript</span><span class="skill-tag">React</span><span class="skill-tag">Node.js</span><span class="skill-tag">Python</span><span class="skill-tag">MongoDB</span><span class="skill-tag">PostgreSQL</span><span class="skill-tag">Docker</span><span class="skill-tag">AWS</span><span class="skill-tag">Git</span><span class="skill-tag">REST APIs</span><span class="skill-tag">Redis</span>
  <h3>Soft Skills</h3>
  <span class="skill-tag">Leadership</span><span class="skill-tag">Problem Solving</span><span class="skill-tag">Communication</span>
  <h3>Languages</h3>
  <p>English (Fluent)</p><p>Telugu (Native)</p>
</div>
<div class="main">
  <section>
    <h2>Profile</h2>
    <p>Full Stack Engineer with 3+ years building scalable applications. Passionate about clean architecture and performance optimization. Reduced system latency by 45% and led teams delivering features for 200K+ users.</p>
  </section>
  <section>
    <h2>Experience</h2>
    <div class="job-title">Senior Software Engineer</div>
    <div class="job-meta"><span>TechCorp Solutions</span><span>Jun 2022 – Present</span></div>
    <ul><li>Architected microservices platform for 200,000+ users</li><li>Reduced API response time 45% via Redis caching</li><li>Mentored 4 junior engineers, 50+ code reviews/quarter</li></ul>
    <br>
    <div class="job-title">Software Engineer</div>
    <div class="job-meta"><span>StartupX</span><span>Jan 2021 – May 2022</span></div>
    <ul><li>Built React dashboard for 5,000+ daily active users</li><li>Integrated 12 third-party APIs, cut integration time 40%</li></ul>
  </section>
  <section>
    <h2>Education</h2>
    <div class="job-title">B.Tech Computer Science Engineering</div>
    <div class="job-meta"><span>MLRIT, Hyderabad</span><span>2017 – 2021 | CGPA: 9.12</span></div>
  </section>
  <section>
    <h2>Projects</h2>
    <div class="job-title">ResumePro — AI Resume Analyzer</div>
    <div class="job-meta"><span>React, Node.js, MongoDB, Claude AI</span><span>2024</span></div>
    <ul><li>AI-powered resume feedback platform with real-time scoring</li></ul>
  </section>
</div>`,

    'minimal': `
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Helvetica Neue',Arial,sans-serif;max-width:720px;margin:0 auto;padding:56px 48px;color:#111;font-size:10.5pt;line-height:1.6}
  .name{font-size:30pt;font-weight:300;letter-spacing:-1px;margin-bottom:6px}
  .contact{font-size:9pt;color:#888;margin-bottom:36px;display:flex;gap:16px}
  .contact a{color:#555}
  h2{font-size:8pt;font-weight:700;text-transform:uppercase;letter-spacing:3px;color:#888;margin:28px 0 10px}
  .rule{border:none;border-top:1px solid #e5e7eb;margin:-6px 0 14px}
  .job{margin-bottom:16px}
  .row{display:flex;justify-content:space-between;align-items:baseline}
  .jt{font-weight:600;font-size:11pt}
  .co{color:#555;font-size:10pt}
  .dt{font-size:9pt;color:#888}
  ul{list-style:none;padding:0;margin-top:4px}
  li::before{content:"—  ";color:#ccc}
  li{font-size:10pt;margin-bottom:2px}
  .skill-line{color:#555;font-size:10pt}
  @media print{body{padding:24px}}
</style>
<div class="name">Your Full Name</div>
<div class="contact">
  <span>email@gmail.com</span>
  <span>+91 9876543210</span>
  <a href="#">linkedin.com/in/you</a>
  <a href="#">github.com/you</a>
  <span>Hyderabad</span>
</div>
<h2>About</h2><hr class="rule">
<p>Software Engineer specializing in full-stack development. 3 years building products used by hundreds of thousands. Strong focus on performance, clean code, and developer experience.</p>
<h2>Experience</h2><hr class="rule">
<div class="job">
  <div class="row"><span class="jt">Senior Software Engineer</span><span class="dt">2022 – Present</span></div>
  <div class="co">TechCorp Solutions · Hyderabad</div>
  <ul><li>Microservices for 200K+ users</li><li>45% API latency reduction via caching</li><li>Mentored 4 engineers</li></ul>
</div>
<div class="job">
  <div class="row"><span class="jt">Software Engineer</span><span class="dt">2021 – 2022</span></div>
  <div class="co">StartupX · Bangalore</div>
  <ul><li>React dashboard, 5K daily users, +30% engagement</li><li>12 API integrations</li></ul>
</div>
<h2>Education</h2><hr class="rule">
<div class="row"><span class="jt">B.Tech, Computer Science</span><span class="dt">2017 – 2021</span></div>
<div class="co">MLRIT, Hyderabad · CGPA 9.12 / 10</div>
<h2>Skills</h2><hr class="rule">
<p class="skill-line">JavaScript · TypeScript · React · Node.js · Python · MongoDB · PostgreSQL · Redis · Docker · AWS · Git</p>
<h2>Certifications</h2><hr class="rule">
<p class="skill-line">AWS Certified Developer (2023) · Google Cloud Data Engineer (2022)</p>`,

    'skills-first': `
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Courier New',monospace;max-width:800px;margin:0 auto;padding:40px;color:#0f172a;font-size:10pt;line-height:1.5;background:#fafafa}
  .header{background:#0f172a;color:#fff;padding:28px 32px;border-radius:10px;margin-bottom:24px}
  .header .name{font-size:22pt;font-weight:900;font-family:Arial,sans-serif;letter-spacing:-0.5px}
  .header .role{color:#94a3b8;margin:4px 0 12px;font-family:Arial,sans-serif}
  .links{display:flex;gap:16px;flex-wrap:wrap}
  .links a{color:#60a5fa;font-size:9pt;text-decoration:none}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
  .card{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:20px}
  .card.full{grid-column:1/-1}
  h3{font-family:Arial,sans-serif;font-size:9pt;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:#0ea5e9;margin-bottom:12px;padding-bottom:6px;border-bottom:2px solid #0ea5e9}
  .chip{display:inline-block;background:#f0f9ff;border:1px solid #bae6fd;color:#0369a1;padding:3px 10px;border-radius:5px;font-size:8.5pt;margin:2px}
  .exp{margin-bottom:14px}
  .exp .title{font-family:Arial,sans-serif;font-weight:700;font-size:10.5pt}
  .exp .meta{color:#64748b;font-size:9pt;margin:2px 0 5px;display:flex;justify-content:space-between}
  ul{padding-left:0;list-style:none}
  li{font-size:9.5pt;margin-bottom:3px;padding-left:12px;position:relative}
  li::before{content:"›";position:absolute;left:0;color:#0ea5e9;font-weight:700}
  @media print{body{background:#fff;padding:20px}}
</style>
<div class="header">
  <div class="name">Your Full Name</div>
  <div class="role">Full Stack Engineer · 3 Years Experience</div>
  <div class="links">
    <a href="#">📧 email@gmail.com</a>
    <a href="#">📱 +91 9876543210</a>
    <a href="#">🔗 linkedin.com/in/you</a>
    <a href="#">💻 github.com/you</a>
    <a href="#">🌐 yourportfolio.dev</a>
  </div>
</div>
<div class="grid">
  <div class="card">
    <h3>Core Languages</h3>
    <span class="chip">JavaScript ⭐⭐⭐⭐⭐</span><span class="chip">Python ⭐⭐⭐⭐</span><span class="chip">TypeScript ⭐⭐⭐⭐</span><span class="chip">Java ⭐⭐⭐</span><span class="chip">C++ ⭐⭐⭐</span>
  </div>
  <div class="card">
    <h3>Frameworks & Tools</h3>
    <span class="chip">React</span><span class="chip">Node.js</span><span class="chip">Express</span><span class="chip">MongoDB</span><span class="chip">PostgreSQL</span><span class="chip">Redis</span><span class="chip">Docker</span><span class="chip">AWS</span><span class="chip">Git</span>
  </div>
  <div class="card full">
    <h3>Work Experience</h3>
    <div class="exp">
      <div class="title">Senior Software Engineer</div>
      <div class="meta"><span>TechCorp Solutions · Hyderabad</span><span>Jun 2022 – Present</span></div>
      <ul><li>Microservices architecture for 200K+ monthly active users</li><li>45% latency reduction via Redis caching strategy</li><li>Mentored 4 engineers, led 50+ code reviews/quarter</li></ul>
    </div>
    <div class="exp">
      <div class="title">Software Engineer</div>
      <div class="meta"><span>StartupX · Bangalore</span><span>Jan 2021 – May 2022</span></div>
      <ul><li>React dashboard for 5K+ daily users, +30% engagement</li><li>12 REST API integrations, cut integration time 40%</li></ul>
    </div>
  </div>
  <div class="card">
    <h3>Education</h3>
    <div class="exp">
      <div class="title">B.Tech Computer Science</div>
      <div class="meta"><span>MLRIT, Hyderabad</span><span>2017–2021</span></div>
      <ul><li>CGPA: 9.12 / 10.0</li><li>Data Structures, Algorithms, OS, DBMS</li></ul>
    </div>
  </div>
  <div class="card">
    <h3>Projects & Certs</h3>
    <ul><li>ResumePro — AI Resume Analyzer (React, Node, Claude AI)</li><li>AWS Certified Developer – Associate (2023)</li><li>Google Cloud Professional Data Engineer (2022)</li></ul>
  </div>
</div>`,

    'executive': `
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Georgia,'Times New Roman',serif;max-width:800px;margin:0 auto;padding:0;color:#1e293b;font-size:10.5pt}
  .top-bar{background:#7c3aed;height:8px}
  .header{padding:36px 48px 28px;border-bottom:3px solid #7c3aed}
  .name{font-size:28pt;font-weight:900;font-family:Arial,sans-serif;color:#0f172a;letter-spacing:-0.5px}
  .tagline{color:#7c3aed;font-size:12pt;font-weight:600;font-family:Arial,sans-serif;margin:4px 0 14px}
  .contact-row{display:flex;gap:20px;flex-wrap:wrap;font-size:9.5pt;color:#475569}
  .contact-row span::before{margin-right:4px}
  .body{padding:28px 48px}
  .summary-box{background:#faf5ff;border-left:4px solid #7c3aed;padding:16px 20px;margin-bottom:24px;font-size:10.5pt;line-height:1.7;font-style:italic}
  h2{font-family:Arial,sans-serif;font-size:11pt;font-weight:900;text-transform:uppercase;letter-spacing:2px;color:#7c3aed;margin:22px 0 10px;display:flex;align-items:center;gap:8px}
  h2::after{content:'';flex:1;height:1px;background:#e9d5ff}
  .job{margin-bottom:16px}
  .jrow{display:flex;justify-content:space-between;align-items:baseline}
  .jt{font-family:Arial,sans-serif;font-weight:800;font-size:11pt}
  .co{color:#7c3aed;font-weight:600;font-size:10pt;margin:2px 0}
  .dt{font-size:9pt;color:#64748b}
  ul{padding-left:18px;margin-top:5px}
  li{margin-bottom:3px;font-size:10pt}
  .skills-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  .sk{background:#faf5ff;border:1px solid #e9d5ff;padding:5px 10px;border-radius:5px;font-size:9.5pt;text-align:center;font-family:Arial,sans-serif}
  @media print{.top-bar{display:none}.header,.body{padding:20px}}
</style>
<div class="top-bar"></div>
<div class="header">
  <div class="name">Your Full Name</div>
  <div class="tagline">Senior Software Engineer & Technical Leader</div>
  <div class="contact-row">
    <span>📧 email@gmail.com</span>
    <span>📱 +91 9876543210</span>
    <span>🔗 linkedin.com/in/you</span>
    <span>💻 github.com/you</span>
    <span>📍 Hyderabad, India</span>
  </div>
</div>
<div class="body">
  <div class="summary-box">"Seasoned Software Engineer with 3+ years of experience architecting and delivering enterprise-grade applications. Track record of building systems serving 200,000+ users while leading and mentoring high-performing engineering teams."</div>
  <h2>Professional Experience</h2>
  <div class="job">
    <div class="jrow"><span class="jt">Senior Software Engineer</span><span class="dt">Jun 2022 – Present</span></div>
    <div class="co">TechCorp Solutions · Hyderabad</div>
    <ul><li>Architected microservices platform scaling to 200,000+ monthly active users</li><li>Drove 45% reduction in API latency through Redis caching and query optimization</li><li>Led and mentored team of 4 engineers; conducted 50+ code reviews per quarter</li></ul>
  </div>
  <div class="job">
    <div class="jrow"><span class="jt">Software Engineer</span><span class="dt">Jan 2021 – May 2022</span></div>
    <div class="co">StartupX · Bangalore</div>
    <ul><li>Engineered React dashboard serving 5,000+ daily users, improving engagement by 30%</li><li>Orchestrated integration of 12 third-party APIs, reducing integration timeline by 40%</li></ul>
  </div>
  <h2>Core Competencies</h2>
  <div class="skills-grid">
    <span class="sk">System Architecture</span><span class="sk">Team Leadership</span><span class="sk">Full-Stack Dev</span>
    <span class="sk">Performance Tuning</span><span class="sk">API Design</span><span class="sk">Cloud (AWS)</span>
    <span class="sk">React / Node.js</span><span class="sk">MongoDB / SQL</span><span class="sk">Docker / CI-CD</span>
  </div>
  <h2>Education</h2>
  <div class="jrow"><span class="jt">B.Tech, Computer Science Engineering</span><span class="dt">2017 – 2021</span></div>
  <div class="co">MLRIT, Hyderabad · CGPA: 9.12 / 10</div>
</div>`,

    'academic': `
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Times New Roman',Times,serif;max-width:760px;margin:0 auto;padding:48px 48px;color:#1e293b;font-size:11pt;line-height:1.6}
  .name{font-size:24pt;font-weight:700;text-align:center;margin-bottom:4px}
  .contact{text-align:center;font-size:10pt;color:#475569;margin-bottom:20px}
  .contact a{color:#b45309}
  h2{font-size:12pt;font-weight:700;text-transform:uppercase;border-bottom:2px solid #b45309;padding-bottom:3px;margin:22px 0 12px;color:#78350f}
  .entry{margin-bottom:14px}
  .entry-top{display:flex;justify-content:space-between}
  .entry-title{font-weight:700}
  .entry-date{font-style:italic;color:#64748b;font-size:10pt}
  .entry-sub{color:#475569;font-size:10pt;font-style:italic;margin:2px 0 5px}
  ul{padding-left:20px}
  li{margin-bottom:3px;font-size:10.5pt}
  .pub{margin-bottom:10px;padding-left:24px;text-indent:-24px;font-size:10.5pt}
  .pub .title{font-style:italic}
  .award{display:flex;justify-content:space-between;margin-bottom:6px;font-size:10.5pt}
  @media print{body{padding:20px}}
</style>
<div class="name">Your Full Name</div>
<div class="contact">
  email@university.edu &nbsp;|&nbsp; +91 9876543210 &nbsp;|&nbsp;
  <a href="#">Scholar Profile</a> &nbsp;|&nbsp;
  <a href="#">ResearchGate</a> &nbsp;|&nbsp; Hyderabad, India
</div>
<h2>Research Interests</h2>
<p>Machine Learning, Natural Language Processing, Computer Vision, Distributed Systems, Human-Computer Interaction</p>
<h2>Education</h2>
<div class="entry">
  <div class="entry-top"><span class="entry-title">PhD, Computer Science (In Progress)</span><span class="entry-date">2022 – Present</span></div>
  <div class="entry-sub">IIIT Hyderabad · Advisor: Prof. Name · GPA: 3.9/4.0</div>
  <ul><li>Dissertation: "Efficient Transformer Architectures for Low-Resource NLP Tasks"</li></ul>
</div>
<div class="entry">
  <div class="entry-top"><span class="entry-title">B.Tech, Computer Science Engineering</span><span class="entry-date">2017 – 2021</span></div>
  <div class="entry-sub">MLRIT, Hyderabad · CGPA: 9.12/10 · Gold Medalist</div>
</div>
<h2>Publications</h2>
<div class="pub"><strong>Your Name</strong>, Co-Author. (<span class="title">"Efficient Attention Mechanisms for Long Document Understanding."</span>) In <em>Proceedings of ACL 2024</em>, pp. 1234–1245.</div>
<div class="pub"><strong>Your Name</strong>, Co-Author. (<span class="title">"Cross-Lingual Transfer for Low-Resource Languages."</span>) In <em>EMNLP 2023</em>, pp. 567–578.</div>
<h2>Research Experience</h2>
<div class="entry">
  <div class="entry-top"><span class="entry-title">Graduate Research Assistant</span><span class="entry-date">Aug 2022 – Present</span></div>
  <div class="entry-sub">NLP Lab, IIIT Hyderabad</div>
  <ul><li>Developed novel attention mechanism reducing inference time by 38% on benchmark datasets</li><li>Published 2 papers in top-tier venues (ACL, EMNLP)</li></ul>
</div>
<h2>Teaching Experience</h2>
<div class="entry">
  <div class="entry-top"><span class="entry-title">Teaching Assistant — Introduction to Machine Learning</span><span class="entry-date">Jan 2023 – May 2023</span></div>
  <div class="entry-sub">IIIT Hyderabad</div>
</div>
<h2>Awards & Honors</h2>
<div class="award"><span>Best Paper Award, ACL 2024</span><span>2024</span></div>
<div class="award"><span>Gold Medal — B.Tech, MLRIT</span><span>2021</span></div>
<div class="award"><span>National Merit Scholarship</span><span>2017</span></div>
<h2>Technical Skills</h2>
<p><strong>Languages:</strong> Python, R, MATLAB, LaTeX &nbsp;|&nbsp; <strong>Frameworks:</strong> PyTorch, TensorFlow, Hugging Face &nbsp;|&nbsp; <strong>Tools:</strong> Git, Linux, SLURM, Weights & Biases</p>`
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${t?.name} Resume Template - ResumePro</title>
${layouts[id] ? '' : ''}
</head>
<body>
${layouts[id] || layouts['classic']}
</body>
</html>`;
};

export default function TemplatesPage() {
  const [downloading, setDownloading] = useState(null);
  const [previewing, setPreviewing]   = useState(null);

  const handleDownload = (id) => {
    setDownloading(id);
    const content = generateHTML(id);
    const blob = new Blob([content], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${id}-resume-template.html`;
    a.click();
    URL.revokeObjectURL(url);
    setTimeout(() => setDownloading(null), 800);
  };

  const handlePreview = (id) => {
    setPreviewing(id);
    const content = generateHTML(id);
    const win = window.open('', '_blank');
    if (win) { win.document.write(content); win.document.close(); }
    setTimeout(() => setPreviewing(null), 800);
  };

  const layoutIcons = {
    'single-column': '▬', 'two-column': '▐▌', 'minimal': '—', 'skills-first': '◧', 'executive': '◉', 'academic': '≡'
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar />
      <main style={{ flex: 1, marginLeft: 240, padding: 32 }}>
        <div style={{ marginBottom: 8 }}>
          <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 26, fontWeight: 700, color: '#0f172a' }}>ATS-Friendly Templates</h1>
          <p style={{ color: '#64748b', marginTop: 4 }}>6 professionally designed templates — each with a completely different layout.</p>
        </div>

        <div style={{ background: '#fffbeb', border: '1px solid #fed7aa', borderRadius: 10, padding: '12px 16px', marginBottom: 24, fontSize: 13, color: '#92400e', display: 'flex', gap: 8 }}>
          💡 <span><strong>How to use:</strong> Click Preview to see the template → Fill in your details → Print to PDF (Ctrl+P → Save as PDF) → ATS-ready!</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {templates.map(t => (
            <div key={t.id} style={{ background: '#fff', borderRadius: 14, border: '1.5px solid #e2e8f0', overflow: 'hidden', transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${t.accent}20`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.04)'; }}>

              {/* Visual Preview */}
              <div style={{ height: 140, background: `linear-gradient(135deg, ${t.accent}15, ${t.accent}08)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderBottom: `2px solid ${t.accent}20`, position: 'relative' }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{layoutIcons[t.layout]}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: t.accent, textTransform: 'uppercase', letterSpacing: '1.5px' }}>{t.layout.replace('-', ' ')}</div>
                <div style={{ position: 'absolute', top: 10, right: 12, background: t.accent, color: '#fff', borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>
                  ATS {t.atsScore}%
                </div>
              </div>

              {/* Info */}
              <div style={{ padding: 20 }}>
                <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{t.name}</h3>
                <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, marginBottom: 12 }}>{t.desc}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 16 }}>
                  {t.tags.map(tag => (
                    <span key={tag} style={{ padding: '3px 9px', background: t.accent + '12', color: t.accent, borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{tag}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => handlePreview(t.id)}
                    disabled={previewing === t.id}
                    style={{ flex: 1, padding: '9px', border: `1.5px solid ${t.accent}`, borderRadius: 8, background: '#fff', color: t.accent, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
                    {previewing === t.id ? 'Opening...' : '👁 Preview'}
                  </button>
                  <button
                    onClick={() => handleDownload(t.id)}
                    disabled={downloading === t.id}
                    style={{ flex: 1, padding: '9px', border: 'none', borderRadius: 8, background: t.accent, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
                    {downloading === t.id ? '⬇ Done!' : '⬇ Download'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}