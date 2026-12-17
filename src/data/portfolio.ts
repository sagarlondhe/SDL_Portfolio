import type { PortfolioData } from "@/types/portfolio";

/**
 * Centralized portfolio data derived strictly from Sagar Londhe's resume
 * (Sagar_MERN_Stack_CV_16_Dec_2026.pdf) and verified project requirements.
 * Edit this file to update personal information, skills, experience, or projects.
 */
export const portfolioData: PortfolioData = {
  seo: {
    title: "Sagar Londhe | Full Stack Developer | MERN Stack & ASP.NET MVC",
    description:
      "Portfolio of Sagar Londhe, a Full-Stack Developer specializing in MERN Stack (React.js, Node.js, Express.js, MongoDB), Next.js, and enterprise ASP.NET MVC & SQL Server development.",
    keywords: [
      "Sagar Londhe",
      "Full Stack Developer",
      "MERN Stack Developer",
      "React.js Developer",
      "Node.js Developer",
      "ASP.NET MVC Developer",
      "Mumbai Software Developer",
      "Immediate Joiner",
    ],
  },
  navigation: [
    { id: "home", label: "Home", href: "#home" },
    { id: "about", label: "About", href: "#about" },
    { id: "skills", label: "Skills", href: "#skills" },
    { id: "experience", label: "Experience", href: "#experience" },
    { id: "projects", label: "Projects", href: "#projects" },
    { id: "education", label: "Education", href: "#education" },
    { id: "contact", label: "Contact", href: "#contact" },
  ],
  personal: {
    name: "Sagar Londhe",
    shortLogo: "SL.",
    title: "Full-Stack Developer",
    subtitle: "MERN Stack Developer | ASP.NET MVC & SQL Server",
    availabilityBadge:
      "Immediate Joiner • Open to Software Development Opportunities",
    immediateJoiner: true,
    location: "Kalyan, Thane District, Maharashtra, India",
    email: "sdl9764177106@gmail.com",
    phone: "+91 7028661897",
    socials: {
      github: "https://github.com/sagarlondhe",
      linkedin: "https://www.linkedin.com/in/sagar-londhe29/",
      email: "mailto:sdl9764177106@gmail.com",
      portfolio: "https://sdlportfolio.vercel.app/",
    },
  },
  hero: {
    greeting: "HELLO, I'M",
    headline: "Building Scalable Applications & Meaningful Digital Experiences.",
    introduction:
      "I am a Full-Stack Developer experienced in building modern web applications using the MERN Stack and ASP.NET MVC. I focus on developing scalable backend services, responsive interfaces, and practical software solutions ready for production.",
    technicalFocus: [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "ASP.NET MVC",
      "SQL Server",
    ],
    primaryCtaLabel: "View My Projects",
    secondaryCtaLabel: "Download Resume",
    tertiaryCtaLabel: "Contact Me",
  },
  about: {
    heading: "About Me",
    subheading: "Professional Summary",
    paragraphs: [
      "I am a Full-Stack Developer with hands-on experience in MERN Stack and ASP.NET MVC development. Across full-time roles, internships, and freelance work, I have contributed to SaaS applications, workflow automation platforms, enterprise systems, and real client deployments.",
      "My core experience spans React.js, Next.js, JavaScript, Node.js, Express.js, MongoDB, C#, ASP.NET MVC, and SQL Server—covering RESTful API design, JWT and OAuth authentication, database integration, API testing, debugging, and performance optimization.",
      "An MCA graduate (8.32 / 10 CGPI) available for immediate joining, I enjoy building maintainable codebases, solving real-world business problems, and delivering dependable software solutions.",
    ],
    highlights: [
      {
        label: "Qualification",
        value: "MCA Graduate",
        description: "Master of Computer Applications (July 2025)",
      },
      {
        label: "Academic Record",
        value: "8.32 / 10 CGPI",
        description: "NCRD Sterling Institute of Management Studies",
      },
      {
        label: "Primary Stack",
        value: "MERN Stack",
        description: "SaaS, workflow automation & freelance delivery",
      },
      {
        label: "Enterprise Stack",
        value: "ASP.NET MVC",
        description: "C#, SQL Server & client deployment at ICICI Lombard",
      },
    ],
  },
  skills: [
    {
      id: "frontend",
      title: "Frontend Development",
      description:
        "Building responsive, accessible user interfaces and reusable component architectures.",
      iconName: "layout",
      skills: [
        "React.js",
        "Next.js",
        "JavaScript",
        "HTML5",
        "CSS3",
        "Tailwind CSS",
        "Bootstrap",
        "jQuery",
      ],
    },
    {
      id: "backend",
      title: "Backend Development",
      description:
        "Developing modular server-side business logic across Node.js and .NET ecosystems.",
      iconName: "server",
      skills: [
        "Node.js",
        "Express.js",
        "C#",
        "ASP.NET MVC",
        ".NET Framework",
      ],
    },
    {
      id: "database",
      title: "Databases & Querying",
      description:
        "Schema modeling, query optimization, and reliable data integration across NoSQL and SQL.",
      iconName: "database",
      skills: ["MongoDB", "Mongoose", "MySQL", "SQL Server", "SQL"],
    },
    {
      id: "apis-auth",
      title: "APIs & Authentication",
      description:
        "Designing secure RESTful services with token-based auth and role-based access control.",
      iconName: "shield",
      skills: [
        "REST API Development",
        "REST API Integration",
        "JWT Authentication",
        "OAuth",
        "Role-Based Access Control (RBAC)",
      ],
    },
    {
      id: "testing-tools",
      title: "Testing & Engineering Tools",
      description:
        "Validating APIs, diagnosing production bugs, managing versions, and tuning performance.",
      iconName: "wrench",
      skills: [
        "Postman",
        "API Testing",
        "API Validation",
        "Git",
        "GitHub",
        "Debugging",
        "Database Management",
        "Performance Optimization",
        "Responsive Web Development",
      ],
    },
    {
      id: "ai-tools",
      title: "AI-Assisted Development",
      description:
        "Leveraging modern AI coding tools to accelerate debugging, refactoring, and delivery.",
      iconName: "sparkles",
      skills: ["ChatGPT", "GitHub Copilot", "Cursor", "Antigravity"],
    },
  ],
  experience: [
    {
      id: "freelance-mern",
      role: "Freelance MERN Stack Developer",
      company: "Independent / Client Projects",
      duration: "May 2026 – Present",
      type: "Freelance",
      stack: ["React.js", "Node.js", "Express.js", "MongoDB"],
      highlights: [
        "Develop full-stack web applications tailored to client business requirements using React.js, Node.js, Express.js, and MongoDB.",
        "Build responsive, user-friendly frontend interfaces with React.js.",
        "Design and maintain backend services and RESTful APIs using Node.js and Express.js.",
        "Manage MongoDB data modeling, application data workflows, and backend integration.",
      ],
    },
    {
      id: "divergent-dev",
      role: "Software Developer",
      company: "Divergent Insights",
      location: "Ghatkopar, Mumbai",
      duration: "September 2025 – April 2026",
      type: "Full-Time",
      stack: ["React.js", "Node.js", "MongoDB", "JWT", "OAuth", "REST APIs"],
      metrics: ["~20% API Performance Improvement"],
      highlights: [
        "Developed scalable MERN Stack applications using React.js, Node.js, and MongoDB.",
        "Designed and implemented RESTful APIs for authentication, data handling, and core business logic.",
        "Implemented secure JWT and OAuth-based authentication workflows.",
        "Optimized MongoDB queries, improving API performance by approximately 20%.",
        "Built reusable React components to improve UI performance and codebase maintainability.",
      ],
    },
    {
      id: "divergent-intern",
      role: "Software Developer Intern",
      company: "Divergent Insights",
      location: "Ghatkopar, Mumbai",
      duration: "March 2025 – September 2025",
      type: "Internship",
      stack: ["React.js", "Node.js", "Express.js", "MongoDB", "Mongoose", "Postman"],
      highlights: [
        "Built and maintained dynamic MERN Stack applications with reusable React components.",
        "Designed and developed RESTful APIs and managed end-to-end data integration.",
        "Managed MongoDB databases and optimized queries using Mongoose.",
        "Performed thorough API testing, validation, and debugging using Postman.",
        "Contributed to SaaS platforms focused on workflow automation.",
      ],
    },
    {
      id: "oneroof-dev",
      role: "Software Developer",
      company: "OneRoof Technologies LLP",
      location: "Mulund, Mumbai",
      duration: "July 2022 – May 2023",
      type: "Full-Time",
      stack: ["ASP.NET MVC", "C#", "SQL Server", "REST APIs"],
      metrics: [
        "30+ Bugs Resolved",
        "~20% System Performance Gain",
        "ICICI Lombard Client Deployment",
      ],
      highlights: [
        "Developed enterprise web applications using ASP.NET MVC and SQL Server.",
        "Designed REST APIs and handled seamless integration with frontend applications.",
        "Resolved 30+ application bugs and improved overall system performance by approximately 20%.",
        "Worked on a live enterprise client deployment at ICICI Lombard.",
      ],
    },
    {
      id: "oneroof-intern",
      role: "Software Developer Intern",
      company: "OneRoof Technologies LLP",
      location: "Mulund, Mumbai",
      duration: "December 2021 – June 2022",
      type: "Internship",
      stack: [".NET Framework", "SQL Server", "HTML5", "CSS3", "JavaScript", "Bootstrap"],
      highlights: [
        "Built responsive web interfaces using HTML, CSS, JavaScript, and Bootstrap.",
        "Developed backend RESTful APIs using .NET Framework and SQL Server.",
        "Gained practical, hands-on experience in enterprise software development and debugging.",
      ],
    },
  ],
  projects: [
    {
      id: "job-portal",
      title: "Job Portal Application",
      category: "Recruitment Management Product",
      stackLabel: "MERN Stack",
      shortDescription:
        "A centralized recruitment platform connecting job seekers, employers, and administrators with resume uploads and application tracking.",
      overview:
        "A full-stack job portal application designed to streamline hiring workflows between candidates, employers, and platform administrators through dedicated role-focused capabilities.",
      problemStatement:
        "Streamlines fragmented hiring processes by bringing candidate onboarding, resume submission, employer job postings, applicant tracking, and administrative moderation into one unified web application.",
      contribution:
        "Designed and implemented end-to-end MERN Stack architecture covering candidate profiles, resume upload workflows, job search and tracking, employer hiring tools, and admin oversight.",
      features: [
        "Candidate registration and profile management",
        "Resume upload support for job applications",
        "Job searching, filtering, and application submission",
        "Real-time application status tracking for candidates",
        "Employer job posting and candidate pipeline management",
        "Admin console for managing users and job listings",
      ],
      technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "Mongoose", "REST API"],
      mockupVariant: "job-portal",
      liveDemoUrl: "https://sdl-jobportal.onrender.com/",
      githubUrl: null,
      linkNote:
        "GitHub repository URL can be configured in src/data/portfolio.ts when public access is ready.",
    },
    {
      id: "hrms",
      title: "Human Resource Management System",
      category: "Enterprise HR Operations Product",
      stackLabel: "MERN Stack",
      shortDescription:
        "A role-based HRMS web application streamlining employee records, attendance tracking, leave management, and HR reporting.",
      overview:
        "A web-based Human Resource Management System built to centralize daily HR and employee operations with strict role-based access control across organizational tiers.",
      problemStatement:
        "Replaces manual spreadsheets and disconnected HR processes with a structured, permission-aware platform for tracking employee records, daily attendance, and leave approvals.",
      contribution:
        "Built responsive role-specific interfaces and backend APIs supporting Admin, HR Manager, and Employee workflows, attendance logs, leave requests, and HR reporting.",
      features: [
        "Centralized employee directory and record management",
        "Attendance tracking and leave management workflows",
        "Role-Based Access Control (RBAC) across permissions",
        "Dedicated Admin, HR Manager, and Employee dashboards",
        "Responsive UI built for structured HR reporting",
      ],
      technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "RBAC", "REST API"],
      mockupVariant: "hrms",
      liveDemoUrl: "https://zeerostock-hrms-ui.onrender.com/#/login",
      githubUrl: null,
      linkNote:
        "GitHub repository URL can be configured in src/data/portfolio.ts when public access is ready.",
    },
    {
      id: "event-booking",
      title: "Event Discovery & Ticket Booking Platform",
      category: "Real-Time Ticketing & Reservations",
      stackLabel: "MERN Stack",
      shortDescription:
        "A full-stack event booking platform featuring venue exploration, 10-minute temporary seat holds, and double-booking prevention.",
      overview:
        "A full-stack MERN platform enabling users to discover events, explore venue layouts, and reserve tickets online while preventing concurrent seat conflicts.",
      problemStatement:
        "Solves race conditions and overselling during high-demand ticket checkouts by combining real-time seat availability tracking with timed 10-minute temporary seat locks.",
      contribution:
        "Engineered full-stack event discovery, venue browsing, temporary 10-minute seat reservation holds, double-booking prevention logic, and organizer event management.",
      features: [
        "Event discovery, listing, and venue exploration",
        "Interactive ticket reservation workflow",
        "10-minute temporary seat holds during checkout",
        "Real-time seat availability tracking",
        "Double-booking prevention safeguards",
        "Event management features for organizers",
      ],
      technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "REST API", "Seat Locking"],
      mockupVariant: "event-booking",
      liveDemoUrl: "https://sortmyscene-t1yo.onrender.com/",
      githubUrl: null,
      linkNote:
        "GitHub repository URL can be configured in src/data/portfolio.ts when public access is ready.",
    },
  ],
  whyHireMe: [
    {
      id: "full-stack",
      title: "Full-Stack Development",
      description:
        "End-to-end experience spanning responsive React interfaces, RESTful backend services, authentication, and database integration.",
      iconName: "layers",
    },
    {
      id: "practical-exp",
      title: "Practical Development Experience",
      description:
        "Hands-on delivery across SaaS applications, workflow automation platforms, enterprise systems, and a client deployment at ICICI Lombard.",
      iconName: "briefcase",
    },
    {
      id: "backend-api",
      title: "Backend & API Engineering",
      description:
        "Experienced in building and validating RESTful APIs with JWT, OAuth, Role-Based Access Control (RBAC), and Postman.",
      iconName: "plug",
    },
    {
      id: "performance",
      title: "Performance Optimization",
      description:
        "Demonstrated ~20% API and system performance gains through MongoDB query optimization and backend tuning.",
      iconName: "gauge",
    },
    {
      id: "problem-solving",
      title: "Debugging & Problem Solving",
      description:
        "Resolved 30+ production and application bugs at OneRoof Technologies LLP with structured root-cause debugging.",
      iconName: "bug",
    },
    {
      id: "adaptability",
      title: "Cross-Stack Adaptability",
      description:
        "Comfortable transitioning between modern JavaScript/MERN Stack projects and enterprise ASP.NET MVC / C# / SQL Server environments.",
      iconName: "refresh",
    },
  ],
  education: {
    degree: "Master of Computer Applications (MCA)",
    institution: "NCRD Sterling Institute of Management Studies",
    location: "Nerul, Navi Mumbai",
    cgpi: "8.32 / 10",
    graduationDate: "July 2025",
    highlights: [
      "Completed postgraduate studies in Computer Applications with 8.32 / 10 CGPI.",
      "Combined academic foundation with industry internship experience in MERN Stack development.",
    ],
  },
  resume: {
    heading: "Want to Know More About My Experience?",
    description:
      "Explore my full professional background, verified technical skills, academic record, and development experience in my latest CV.",
    fallbackPath: "/resume/Sagar_Londhe_Resume.pdf",
    fallbackFilename: "Sagar_MERN_Stack_CV_16_Dec_2026.pdf",
    fallbackUpdateDate: "2026-12-16",
  },
  contact: {
    heading: "Let's Connect",
    subheading:
      "Have a software engineering opportunity, project, or collaboration in mind? I am available for immediate joining and would love to hear from you.",
    responseNote:
      "Available for full-time Software Developer / Full-Stack Developer roles and freelance MERN Stack projects.",
  },
  footer: {
    tagline:
      "Full-Stack Developer specializing in MERN Stack and ASP.NET MVC applications.",
  },
};
