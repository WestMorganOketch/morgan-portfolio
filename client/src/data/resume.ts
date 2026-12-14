import { profile } from "./profile";

export type ResumeSkill = {
  heading: string;
  label: string;
  items: string;
};

export type ResumeExperience = {
  role: string;
  organisation: string;
  location: string;
  period: string;
  bullets: string[];
};

export type ResumeProject = {
  title: string;
  subtitle: string;
  href?: string;
  body: string;
};

export const resume = {
  name: profile.name,
  headline: "Technology Specialist | Web Application Developer | Systems Security | Prompt Engineering",
  location: profile.location,
  email: profile.email,
  links: [
    { label: "Portfolio", href: "https://morgan-portfolio-delta.vercel.app" },
    { label: "LinkedIn", href: profile.linkedin },
    { label: "GitHub", href: profile.github },
  ],
  showPhone: false,
  summary: "Technology specialist and BSc Mathematics & Computer Science graduate focused on cybersecurity, secure web applications, IT infrastructure, and data systems. Supports an environment used by 50+ people and brings hands-on experience with network controls, secure APIs, system administration, Python, SQL, and Power BI. Certified Security Analyst (Cyber Shujaa / USIU-Africa). Applies AI-assisted development to accelerate prototyping while maintaining code review, testing, and security-minded implementation.",
  skills: [
    { heading: "Core Skills & Expertise", label: "Cybersecurity Analysis", items: "Threat detection, incident response, SIEM fundamentals, vulnerability assessment" },
    { heading: "Core Skills & Expertise", label: "Network & Systems Security", items: "VPN deployment, firewall configuration, Wireshark traffic analysis, access control" },
    { heading: "Core Skills & Expertise", label: "Systems Administration & IT Support", items: "Windows Server, Linux, hardware and network troubleshooting, IT lab management for 50+ users" },
    { heading: "Core Skills & Expertise", label: "Web Application Development", items: "React, Next.js, TypeScript, Node.js, REST APIs, JWT authentication" },
    { heading: "Core Skills & Expertise", label: "Data Analytics & Business Intelligence", items: "Python, SQL, Power BI, advanced Excel, KPI reporting, statistical modelling" },
    { heading: "Core Skills & Expertise", label: "Data Engineering & Databases", items: "ETL, data validation, backup processes, PostgreSQL, MySQL, relational database design" },
    { heading: "Core Competencies", label: "Professional Competencies", items: "Critical thinking, ownership and accountability, stakeholder communication, continuous learning, execution focus, resilience" },
    { heading: "Technical Skills", label: "Programming & Data Libraries", items: "Python (Pandas, NumPy, Scikit-learn), SQL, T-SQL, JavaScript, TypeScript" },
    { heading: "Technical Skills", label: "Analytics & Databases", items: "Power BI, Excel (PivotTables, Power Query), PostgreSQL, MySQL, Matplotlib" },
    { heading: "Technical Skills", label: "Web & Cloud", items: "React, Next.js, Node.js, REST APIs, JWT, AWS, Vercel" },
    { heading: "Technical Skills", label: "Security & Systems", items: "SIEM fundamentals, Wireshark, Linux, Windows Server, VPNs, firewalls, access controls" },
  ] satisfies ResumeSkill[],
  experience: [
    {
      role: "ICT Tutor & Data Systems Manager (Volunteer)",
      organisation: "Profia Institute of Professionals College",
      location: "Nairobi, Kenya",
      period: "Apr 2024 – Present",
      bullets: [
        "Manage and maintain the full IT lab environment (hardware, networking, OS), ensuring 99%+ uptime for 50+ active users",
        "Oversee data collection, storage, and backup processes for institutional records; implement structured validation checks to maintain accuracy and consistency across datasets",
        "Deliver hands-on training in network configuration, firewall setup, secure API integration, and database fundamentals; develop structured learning content that improves learner pass rates",
        "Provide tier-1 and tier-2 technical support; diagnose and resolve hardware, software, and network issues, maintaining detailed resolution logs for data-driven troubleshooting",
        "Design and maintain documentation for IT infrastructure, user-access protocols, and data controls — ensuring audit-ready operational records",
      ],
    },
    {
      role: "Mathematics & Physics Teacher (Volunteer)",
      organisation: "Nyakango Secondary School",
      location: "Homa Bay, Kenya",
      period: "May 2021 – Jul 2021",
      bullets: [
        "Taught Mathematics and Physics to secondary-level students, simplifying complex concepts through structured lesson planning and practical examples",
        "Designed and administered periodic assessments; analysed student performance data in Excel to identify learning gaps and deliver targeted interventions",
        "Generated comprehensive student progress reports for administration and parents, strengthening structured reporting and stakeholder communication skills",
      ],
    },
  ] satisfies ResumeExperience[],
  projects: [
    {
      title: "Secure VPN Deployment",
      subtitle: "Network Security & Remote Access",
      body: "Designed and deployed a VPN solution for secure remote access at a local organization, helping reduce exposure to unauthorized access.",
    },
    {
      title: "Secure Web Application Development",
      subtitle: "Secure APIs & Authentication",
      body: "Developed web applications with authentication flows, JWT token management, and REST API security hardening using React and Node.js.",
    },
    {
      title: "Kenya Debt Analysis",
      subtitle: "Policy Data Visualization",
      href: "https://github.com/WestMorganOketch/Kenya-Debt-Analysis",
      body: "Analysed Kenya’s national debt trajectory using time-series fiscal data, data cleaning, trend analysis, and interactive visualisations to produce policy-relevant insights on fiscal sustainability.",
    },
    {
      title: "SQL Sales Analysis",
      subtitle: "Relational Database & Reporting",
      href: "https://github.com/WestMorganOketch/SQL-SALES-ANALYSIS",
      body: "Designed a normalised relational sales database and wrote SQL queries using joins, CTEs, and window functions to generate executive-ready reports and performance insights.",
    },
    {
      title: "Business Intelligence Dashboard",
      subtitle: "Power BI & SQL · KPI Reporting",
      body: "Designed an interactive Power BI dashboard connected to a SQL backend, automated recurring reporting, and reduced manual workload by 60% through KPI tracking.",
    },
  ] satisfies ResumeProject[],
  education: {
    qualification: "Bachelor of Science in Mathematics & Computer Science",
    institution: "Tom Mboya University",
    location: "Homa Bay, Kenya",
    period: "2026",
    coursework: "Statistical Methods, Data Structures & Algorithms, Database Systems, Linear Algebra, Probability Theory, Numerical Analysis, Discrete Mathematics, Regression Analysis",
  },
  certifications: [
    { name: "Networking Fundamentals", issuer: "Cisco Networking Academy", date: "In Progress" },
    { name: "Machine Learning", issuer: "KeDataLab", date: "May 2026" },
    { name: "Business Intelligence — SQL & Power BI", issuer: "KeDataLab, Cohort 1", date: "Apr 2026" },
    { name: "Security Analyst", issuer: "Cyber Shujaa / USIU-Africa", date: "Jan 2026" },
    { name: "Artificial Intelligence", issuer: "ALX Africa", date: "Dec 2025" },
    { name: "Virtual Assistance & Freelance Operations", issuer: "ALX Africa", date: "Dec 2025" },
  ],
  references: "Available upon request.",
  updatedAt: "2026-11-05",
} as const;
