export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLinkConfig {
  github: string;
  linkedin: string;
  email: string;
  rss: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  specialization: string;
  institution: string;
  period: string;
  cgpa?: string;
  description: string;
  coursework: string[];
}

export interface CertificationItem {
  name: string;
  shortName: string;
  issuer: string;
  credentialId: string;
  issueDate: string;
  expirationDate: string;
  status: string;
  verificationUrl: string;
  description: string;
}

export interface PublicationItem {
  title: string;
  journal: string;
  citation: string;
  summary: string[];
  areas: string[];
  doi: string;
  doiUrl: string;
}

export interface TechnicalInterestItem {
  number: string;
  title: string;
  paragraphs: string[];
  areas: string[];
}

export interface SiteConfig {
  url: string;
  title: string;
  shortTitle: string;
  description: string;
  locale: string;
  language: string;
  defaultOgImage: string;
  author: {
    name: string;
    roleLine: string;
    heroParagraphs: string[];
    resumeSummary: string;
    aboutParagraphs: string[];
    summary: string;
    contactHeading: string;
    contactParagraphs: string[];
    experience: ExperienceItem[];
    skills: SkillGroup[];
    education: EducationItem[];
    certifications: CertificationItem[];
    publications: PublicationItem[];
    interests: TechnicalInterestItem[];
  };
  social: SocialLinkConfig;
  navigation: NavItem[];
  resume: {
    publicPath: string;
    fileName: string;
  };
  pagination: {
    postsPerPage: number;
  };
}

/**
 * Centralized site and author configuration.
 * Never store private contact details such as personal phone numbers in this public file.
 * Components automatically omit empty social fields from navigation, footer, and JSON-LD.
 */
export const SITE: SiteConfig = {
  url: 'https://sanchit-mathr.github.io',
  title: 'Sanchit Mathur',
  shortTitle: 'Sanchit Mathur',
  description:
    'Cybersecurity postgraduate and Certified Ethical Hacker working in Software Quality Assurance, documenting application security, security automation, detection engineering, and testing projects.',
  locale: 'en_US',
  language: 'en',
  defaultOgImage: '/og/default.png',
  author: {
    name: 'Sanchit Mathur',
    roleLine: 'Cybersecurity | Application Security | Software Quality Assurance',
    heroParagraphs: [
      "I'm a cybersecurity postgraduate and Certified Ethical Hacker currently working in Software Quality Assurance, with a growing focus on application security, security automation and detection engineering.",
      'I enjoy understanding how applications work, where they fail and how those failures can be identified, investigated and prevented.',
      'Outside of work, I build security tools, maintain hands-on lab environments and document the technical challenges I encounter throughout development and testing.',
    ],
    resumeSummary:
      'Cybersecurity postgraduate (Integrated M.Tech) and QA Engineer with professional experience in enterprise security testing, authentication and access control validation, API security testing, evidence documentation, and remediation verification. Hands-on experience in vulnerability assessment, security monitoring, and penetration testing, with working knowledge of ISO/IEC 27001 and MITRE ATT&CK. Seeking cybersecurity and GRC roles focused on security assurance, risk assessment, and control validation.',
    aboutParagraphs: [
      "I'm Sanchit Mathur, an Integrated M.Tech graduate in Computer Science and Engineering with a specialization in Cyber Security from VIT Bhopal University and an EC-Council Certified Ethical Hacker.",
      'My interest in cybersecurity developed through learning about computer networks, operating systems, web applications and the different ways in which security weaknesses emerge.',
      "During my academic journey, I explored areas including ethical hacking, digital forensics, machine learning, network security and cloud infrastructure. My research also led to a publication examining the ethical challenges associated with digital forensics in India's evolving digital landscape.",
      'I currently work in Software Quality Assurance, where I spend time understanding application requirements, identifying defects, validating functionality and investigating unexpected behaviour.',
      'Working in QA has influenced how I approach cybersecurity and software development. It has made me more conscious of edge cases, incomplete implementations, error handling and the importance of independently verifying expected outcomes.',
      'Alongside my professional responsibilities, I continue to develop my technical skills through personal engineering projects, security laboratories and independent research.',
      'One of my primary ongoing projects is Vulnivity, a local-first web application security assessment workspace. Developing it has introduced me to challenges involving software architecture, asynchronous execution, database concurrency, application security, testing and AI-assisted development.',
      'Through this website, I intend to document the projects I build, the decisions behind them, the mistakes I make and the lessons I learn throughout the process.',
    ],
    summary:
      'Integrated M.Tech graduate in Computer Science and Engineering (Cyber Security, VIT Bhopal University, 2020–2025) and EC-Council Certified Ethical Hacker (CEH), currently working as a QA Engineer at Sarvika Technologies with a focus on application security, security automation, and detection engineering.',
    contactHeading: 'Get in touch',
    contactParagraphs: [
      "I'm interested in opportunities, technical discussions and collaborations involving application security, security operations, software testing and security automation.",
      "If you're working on something related or would like to discuss any of my projects, feel free to reach out.",
    ],
    experience: [
      {
        role: 'QA Engineer',
        company: 'Sarvika Technologies',
        location: 'Jaipur, Rajasthan',
        period: 'February 2026 – Present',
        highlights: [
          'Perform ongoing security testing of an enterprise web application using GRC tooling to assess security and compliance requirements, document evidence-backed findings, and report issues for remediation.',
          'Validate Single Sign-On (SSO) and Role-Based Access Control (RBAC) across user roles, verifying role-permitted functionality and testing unauthorized access scenarios.',
          'Perform API security testing with Burp Suite, intercepting and modifying requests to assess application behavior and input handling under edge and abnormal conditions.',
          'Document defects in Jira with clear reproduction steps and supporting evidence; track issues to closure and retest fixes, using regression testing to verify remediation.',
          'Maintain 145 automated test cases across two Playwright/TypeScript suites; contributed fixes that passed code review and were merged into the production test codebase.',
          'Maintain structured test documentation in Confluence and collaborate with a cross-functional Agile delivery team.',
        ],
      },
    ],
    skills: [
      {
        category: 'Governance, Risk & Compliance',
        items: [
          'Control testing and validation',
          'Access control review',
          'Risk identification',
          'Audit evidence documentation',
          'Findings management',
          'Remediation tracking and verification',
          'Security reporting',
        ],
      },
      {
        category: 'Standards & Frameworks',
        items: ['ISO/IEC 27001 (foundational knowledge)', 'MITRE ATT&CK', 'OWASP Top 10'],
      },
      {
        category: 'Application Security',
        items: [
          'Burp Suite',
          'Nmap',
          'Nuclei',
          'OWASP ZAP',
          'Wireshark',
          'API security testing',
          'Vulnerability assessment',
          'Penetration testing methodology',
        ],
      },
      {
        category: 'Security Operations',
        items: [
          'Splunk SIEM',
          'SPL',
          'Sysmon',
          'Windows Event Logs',
          'Threat hunting',
          'Log analysis',
          'Detection engineering',
          'Incident investigation',
        ],
      },
      {
        category: 'Programming & Testing',
        items: [
          'Python',
          'TypeScript',
          'FastAPI',
          'React',
          'SQLite',
          'Playwright',
          'Pytest',
          'Functional and regression testing',
          'Negative testing',
          'Jira',
          'Confluence',
          'Agile/Scrum',
        ],
      },
    ],
    education: [
      {
        degree: 'Integrated Master of Technology',
        specialization: 'Computer Science and Engineering — Cyber Security',
        institution: 'VIT Bhopal University',
        period: '2020 – 2025',
        cgpa: '7.98',
        description:
          'An integrated postgraduate programme combining computer science fundamentals with specialized studies in cybersecurity, networking, digital forensics, cryptography and information security.',
        coursework: [
          'Computer Networks',
          'Operating Systems',
          'Information Security',
          'Digital Forensics',
          'Cloud Computing',
          'Database Management Systems',
          'Software Engineering',
          'Machine Learning',
        ],
      },
    ],
    certifications: [
      {
        name: 'Certified Ethical Hacker',
        shortName: 'CEH',
        issuer: 'EC-Council',
        credentialId: 'ECC7139462850',
        issueDate: '18 September 2024',
        expirationDate: '17 September 2027',
        status: 'Within stated validity period',
        verificationUrl: 'https://aspen.eccouncil.org/Verify',
        description:
          'Earned the Certified Ethical Hacker certification from EC-Council, covering ethical hacking methodologies, network security, web application security, vulnerability assessment and security fundamentals.',
      },
    ],
    publications: [
      {
        title:
          "The Growing Field of Digital Forensics: Ethical Challenges in India's Digital Landscape",
        journal: 'International Scientific Journal of Engineering and Management — ISJEM',
        citation: 'Volume 04 · Issue 04 · April 2025',
        summary: [
          'The research examines ethical considerations surrounding digital forensic investigations in India, including privacy, digital evidence handling, investigative responsibilities and the challenges associated with technological advancement.',
          'The publication explores the relationship between effective digital investigations and the protection of individual rights.',
        ],
        areas: [
          'Digital Forensics',
          'Cybersecurity',
          'Privacy',
          'Cyber Ethics',
          'Digital Evidence',
        ],
        doi: '10.55041/ISJEM02935',
        doiUrl: 'https://doi.org/10.55041/ISJEM02935',
      },
    ],
    interests: [
      {
        number: '01',
        title: 'Application Security',
        paragraphs: [
          'I am interested in understanding how web applications handle authentication, authorization, user input, session management and interactions between frontend and backend components.',
          'My current learning focuses on web application security assessments, API security, OWASP vulnerability categories, secure application design and the validation of security findings within authorized environments.',
          'Through Vulnivity and hands-on security laboratories, I am exploring how assessment information can be organized, investigated and communicated effectively.',
        ],
        areas: [
          'Web Application Security',
          'API Security',
          'OWASP',
          'Burp Suite',
          'Security Testing',
          'Access Control',
        ],
      },
      {
        number: '02',
        title: 'Security Engineering & Automation',
        paragraphs: [
          'I enjoy exploring how repetitive security workflows can be automated while maintaining visibility, reliability and control over their execution.',
          'Building Vulnivity has introduced me to the engineering challenges behind integrating multiple software components, managing background operations, processing structured data and maintaining reliable assessment records.',
          'I am particularly interested in developing security utilities that improve the efficiency of security professionals while preserving human oversight.',
        ],
        areas: [
          'Python',
          'FastAPI',
          'REST APIs',
          'Automation',
          'AsyncIO',
          'Security Tooling',
          'Logging',
        ],
      },
      {
        number: '03',
        title: 'Security Operations & Detection Engineering',
        paragraphs: [
          'I am interested in understanding how activities across endpoints and networks generate observable events, and how those events can be correlated to investigate suspicious behaviour.',
          'Through my SOC Detection Lab, I have worked with Windows event logs, Sysmon telemetry, centralized log collection and Splunk to explore detection engineering and incident investigation workflows.',
          'My objective is to develop a deeper understanding of how security teams distinguish malicious activity from legitimate system behaviour.',
        ],
        areas: ['SIEM', 'Splunk', 'Sysmon', 'Threat Hunting', 'Incident Response', 'MITRE ATT&CK'],
      },
      {
        number: '04',
        title: 'Network & Cloud Security',
        paragraphs: [
          'My interest in networking comes from understanding how systems communicate and how infrastructure decisions influence application security.',
          'I have explored network segmentation, routing, traffic analysis, virtual networks, cloud infrastructure and network access controls through academic work, independent laboratories and cloud internship experience.',
          'I am continuing to strengthen my understanding of networking fundamentals and cloud security architecture.',
        ],
        areas: ['TCP/IP', 'DNS', 'Wireshark', 'Linux', 'Azure', 'AWS', 'Network Security'],
      },
      {
        number: '05',
        title: 'Software Quality Engineering',
        paragraphs: [
          'Working in software quality assurance has given me practical exposure to requirement analysis, functional validation, defect investigation and regression testing.',
          'I am particularly interested in the relationship between software quality and security, including how incomplete requirements, unexpected application states and insufficient error handling can introduce reliability and security concerns.',
          'I apply these principles when developing and testing my own projects.',
        ],
        areas: [
          'Manual Testing',
          'Regression Testing',
          'Selenium',
          'Pytest',
          'Test Design',
          'Defect Analysis',
        ],
      },
      {
        number: '06',
        title: 'Digital Forensics & Research',
        paragraphs: [
          'My academic research introduced me to the technical and ethical challenges associated with digital investigations.',
          'I am interested in evidence integrity, digital evidence acquisition, investigation methodology, privacy considerations and the responsibilities associated with handling sensitive information.',
          "My research publication examines these challenges within the context of India's digital landscape.",
        ],
        areas: [
          'Digital Forensics',
          'DFIR',
          'Autopsy',
          'Evidence Integrity',
          'Research',
          'Cyber Ethics',
        ],
      },
    ],
  },
  social: {
    github: 'https://github.com/sanchit-mathr',
    linkedin: 'https://www.linkedin.com/in/sanchit-mathur-',
    email: 'mathursanchit7@gmail.com',
    rss: '/rss.xml',
  },
  navigation: [
    { label: 'Home', href: '/' },
    { label: 'Blog', href: '/blog' },
    { label: 'Projects', href: '/projects' },
    { label: 'About', href: '/about' },
    { label: 'Resume', href: '/resume' },
  ],
  resume: {
    publicPath: '/resume/sanchit-mathur-resume.pdf',
    fileName: 'sanchit-mathur-resume.pdf',
  },
  pagination: {
    postsPerPage: 10,
  },
};

export const BLOG_CATEGORIES = [
  'Application Security',
  'Cybersecurity',
  'Security Operations',
  'Software Quality',
  'Engineering',
  'Development Journal',
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export const PROJECT_STATUSES = [
  'Planning',
  'In Development',
  'Under Validation',
  'Completed',
  'Maintained',
  'Archived',
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
