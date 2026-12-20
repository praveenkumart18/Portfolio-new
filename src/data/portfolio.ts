import type { IconType } from "react-icons";
import {
  FaBriefcase,
  FaCss3Alt,
  FaCode,
  FaDatabase,
  FaEnvelope,
  FaGithub,
  FaGitAlt,
  FaHtml5,
  FaLaptopCode,
  FaLayerGroup,
  FaLinkedin,
  FaNodeJs,
  FaReact,
  FaTools,
  FaUserShield,
} from "react-icons/fa";
import {
  SiExpress,
  SiJavascript,
  SiJsonwebtokens,
  SiMongodb,
  SiMysql,
  SiPostgresql,
  SiPostman,
} from "react-icons/si";
import { TbApi } from "react-icons/tb";
import { VscVscode } from "react-icons/vsc";

export interface Profile {
  name: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  avatar: string;
  resume: string;
  githubUser: string;
  availability: string;
  headline: string;
  summary: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: IconType;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface HeroStat {
  value: string;
  label: string;
}

export interface ProfileHighlight {
  label: string;
  value: string;
}

export interface AboutPillar {
  index: string;
  label: string;
  title: string;
  description: string;
}

export interface EducationItem {
  degree: string;
  place: string;
  period: string;
  level: string;
  detail: string;
}

export interface SkillItem {
  name: string;
  icon: IconType;
  category: string;
  focus: string;
}

export interface SkillGroup {
  title: string;
  categoryId: string;
  description: string;
  icon: IconType;
  skills: SkillItem[];
}

export interface TechnologyCard {
  name: string;
  category: string;
  categoryId: string;
  icon: IconType;
  description: string;
}

export interface Project {
  id: string;
  title: string;
  category: "Full Stack" | "Chat Applications" | "Productivity" | "Games";
  type: string;
  repo: string;
  demo: string;
  imageTone: "cyan" | "violet" | "blue" | "teal" | "green";
  image: string;
  featured: boolean;
  summary: string;
  description: string;
  outcome: string;
  architecture: string[];
  stack: string[];
  features: string[];
}

export interface ExperienceItem {
  title: string;
  meta: string;
  icon: IconType;
  details: string;
  category: "Full-Time" | "Internship" | "Workshop" | "Certification" | "Competition" | "Academic";
}

export const profile: Profile = {
  name: "Praveen Kumar T",
  role: "Full-Stack Developer",
  location: "Madurai, Tamil Nadu, India",
  email: "praveenkumar2k4.t@gmail.com",
  phone: "+91 6374948623",
  avatar: "/profile.png",
  resume: "/assets/resume.pdf",
  githubUser: "praveenkumart18",
  availability: "Available for internships and fresher opportunities",
  headline: "Building reliable MERN applications with clean interfaces and practical backend thinking.",
  summary:
    "MCA student and full-stack developer focused on React, Node.js, Express, MongoDB, REST APIs, and recruiter-friendly product experiences. I enjoy turning messy real-world workflows into simple dashboards, forms, and admin tools.",
};

export const socials: SocialLink[] = [
  {
    label: "GitHub",
    href: "https://github.com/praveenkumart18",
    icon: FaGithub,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/praveenkumart18/",
    icon: FaLinkedin,
  },
  {
    label: "Email",
    href: `mailto:${profile.email}`,
    icon: FaEnvelope,
  },
];

export const navItems: NavItem[] = [
  { label: "About", href: "#profile" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

export const roles: string[] = [
  "MERN Stack Developer",
  "React Frontend Developer",
  "Node.js API Developer",
  "Fresher Software Engineer",
];

export const heroStats: HeroStat[] = [
  { value: "07+", label: "Verified projects" },
  { value: "MCA", label: "Kongu Engineering" },
  { value: "API", label: "Postman certified" },
];

export const profileHighlights: ProfileHighlight[] = [
  {
    label: "Backend Engineering",
    value: "Express.js REST APIs, Node.js server architecture, JWT sessions, and role-based access middleware.",
  },
  {
    label: "Professional Interests",
    value: "Web applications, scalable backend systems, API design, and real-time WebSocket workflows.",
  },
  {
    label: "Development Approach",
    value: "Schema-first data modeling, clear permission boundaries, reusable components, and Postman API verification.",
  },
];

export const aboutPillars: AboutPillar[] = [
  {
    index: "01",
    label: "Backend Experience",
    title: "API & Server Architecture",
    description:
      "Designing Node.js and Express.js REST services with structured routing, validation middleware, MongoDB & SQL data models, JWT authorization, and Postman test suites.",
  },
  {
    index: "02",
    label: "Professional Interests",
    title: "Full-Stack & System Design",
    description:
      "Building practical web applications, exploring scalable API contracts, relational and document database design, and real-time multi-user features.",
  },
  {
    index: "03",
    label: "Development Approach",
    title: "Workflow-First Engineering",
    description:
      "Starting from user roles and data schemas before writing UI, keeping components modular, and handling loading, validation, and error states cleanly.",
  },
  {
    index: "04",
    label: "Verified Craft",
    title: "Role-Aware Applications",
    description:
      "Proven across campus and team platforms including HostelHub, SwitchChat, and Employee Task Manager with protected role dashboards.",
  },
];

export const education: EducationItem[] = [
  {
    degree: "Master of Computer Applications (MCA)",
    place: "Kongu Engineering College",
    period: "2024 - 2026",
    level: "Postgraduate Degree",
    detail:
      "Focused on web application engineering, backend systems, REST API architecture, and relational & document database management.",
  },
  {
    degree: "B.Sc Computer Science",
    place: "Mannar Thirumalai Naicker College",
    period: "2021 - 2024",
    level: "Undergraduate Foundation",
    detail:
      "Built core foundations in data structures, algorithms, relational databases, web standards, and object-oriented programming.",
  },
];

export const workingStyle: string[] = [
  "Map user roles, permissions, and data schemas before implementing interface layers.",
  "Structure modular React components paired with clean Express API contracts.",
  "Verify every endpoint with Postman collections and explicit edge-case handling.",
];

/**
 * Verified technologies and development concepts grouped strictly across 5 core categories,
 * without invented proficiency percentages.
 */
export const skillGroups: SkillGroup[] = [
  {
    title: "Frontend",
    categoryId: "frontend",
    description: "Semantic markup, responsive layouts, and interactive React interfaces.",
    icon: FaReact,
    skills: [
      {
        name: "HTML",
        icon: FaHtml5,
        category: "Frontend",
        focus: "Semantic document structure, accessible landmarks, and interactive HTML5 Canvas apps.",
      },
      {
        name: "CSS",
        icon: FaCss3Alt,
        category: "Frontend",
        focus: "Responsive Grid and Flexbox layouts, glassmorphism styling, and fluid motion states.",
      },
      {
        name: "JavaScript",
        icon: SiJavascript,
        category: "Frontend",
        focus: "Modern ES6+ asynchronous logic, DOM manipulation, and clean client-side architecture.",
      },
      {
        name: "React.js",
        icon: FaReact,
        category: "Frontend",
        focus: "Reusable UI components, custom hooks, state management, and single-page views.",
      },
    ],
  },
  {
    title: "Backend",
    categoryId: "backend",
    description: "Event-driven server logic, structured routing, and middleware pipelines.",
    icon: FaNodeJs,
    skills: [
      {
        name: "Node.js",
        icon: FaNodeJs,
        category: "Backend",
        focus: "Asynchronous runtime powering REST API servers, real-time sockets, and business logic.",
      },
      {
        name: "Express.js",
        icon: SiExpress,
        category: "Backend",
        focus: "Modular route controllers, request validation, authentication guards, and error middleware.",
      },
    ],
  },
  {
    title: "Database",
    categoryId: "database",
    description: "Document collections, relational tables, and practical schema design.",
    icon: FaDatabase,
    skills: [
      {
        name: "MongoDB",
        icon: SiMongodb,
        category: "Database",
        focus: "Document modeling, Mongoose schemas, referenced relationships, and application storage.",
      },
      {
        name: "PostgreSQL",
        icon: SiPostgresql,
        category: "Database",
        focus: "Structured relational tables, complex SQL queries, and transactional consistency.",
      },
      {
        name: "MySQL",
        icon: SiMysql,
        category: "Database",
        focus: "Normalized schemas, foreign key integrity, joins, and reliable relational persistence.",
      },
    ],
  },
  {
    title: "Tools",
    categoryId: "tools",
    description: "Version control workflows, code editing, and API testing utilities.",
    icon: FaTools,
    skills: [
      {
        name: "Git",
        icon: FaGitAlt,
        category: "Tools",
        focus: "Clean commit history, feature branching, and disciplined local version tracking.",
      },
      {
        name: "GitHub",
        icon: FaGithub,
        category: "Tools",
        focus: "Remote code collaboration, pull request workflows, and project release hosting.",
      },
      {
        name: "VS Code",
        icon: VscVscode,
        category: "Tools",
        focus: "Primary development environment configured for React, Node.js debugging, and integrated terminal workflows.",
      },
      {
        name: "Postman",
        icon: SiPostman,
        category: "Tools",
        focus: "REST API endpoint verification, structured request collections, environment variables, and payload testing.",
      },
    ],
  },
  {
    title: "Development Concepts",
    categoryId: "concepts",
    description: "Architectural patterns for secure, role-aware backend and API systems.",
    icon: FaLayerGroup,
    skills: [
      {
        name: "REST APIs",
        icon: TbApi,
        category: "Development Concepts",
        focus: "Resource-driven HTTP endpoints, status contracts, and Postman-tested JSON payloads.",
      },
      {
        name: "JWT Authentication",
        icon: SiJsonwebtokens,
        category: "Development Concepts",
        focus: "Signed token sessions, stateless verification, and protected server route middleware.",
      },
      {
        name: "Role-Based Access Control",
        icon: FaUserShield,
        category: "Development Concepts",
        focus: "Permission boundaries separating Admin, Warden, Employee, and Student capabilities.",
      },
    ],
  },
];

export const technologyCards: TechnologyCard[] = skillGroups.flatMap((group) =>
  group.skills.map((skill) => ({
    name: skill.name,
    category: skill.category,
    categoryId: group.categoryId,
    icon: skill.icon,
    description: skill.focus,
  })),
);

export const projects: Project[] = [
  {
    id: "hostelhub",
    title: "HostelHub",
    category: "Full Stack",
    type: "Featured Full Stack MERN",
    repo: "https://github.com/viratpk18/HostelHub",
    demo: "",
    imageTone: "cyan",
    image: "/assets/projects/hostelhub.png",
    featured: true,
    summary:
      "A complete MERN stack Hostel Management System featuring role-based dashboards for Admin, Warden, and Students.",
    description:
      "HostelHub centralizes complex campus accommodation operations into dedicated role-aware portals. Built to solve chaotic paper-based workflows, the platform provides automated complaint triage, formal student leave approval pipelines with Warden sign-off, room inventory allocation matrices, and student identity logs with secure JWT authorization.",
    outcome:
      "Demonstrates multi-role access control (RBAC), secure token state handling, relational document referencing, and real-world administrative dashboards.",
    architecture: [
      "React.js Modular Frontend Architecture",
      "Express.js RESTful API & Authorization Middleware",
      "MongoDB Mongoose Schemas & Population",
      "JWT Security with Protected Route Guards",
    ],
    stack: ["React.js", "Node.js", "Express.js", "MongoDB", "JWT", "Tailwind CSS"],
    features: [
      "Role-based multi-tier dashboards (Admin, Warden, Student)",
      "Complaint management lifecycle with status updates",
      "Multi-step leave application and warden approval pipeline",
      "Room capacity allocation and vacant bed inventory",
      "Encrypted password hashing and signed JWT sessions",
    ],
  },
  {
    id: "switchchat",
    title: "SwitchChat",
    category: "Chat Applications",
    type: "Real-Time Collaboration",
    repo: "https://github.com/praveenkumart18/SwitchChat",
    demo: "https://switch-chat.vercel.app",
    imageTone: "violet",
    image: "/assets/projects/switchchat.png",
    featured: true,
    summary:
      "A modern real-time chat application featuring bi-directional WebSockets, active room channels, and responsive UI.",
    description:
      "SwitchChat delivers low-latency real-time communication between multiple users. Powered by Socket.io and Node.js, it broadcasts messages instantaneously across channel rooms, maintains online user presence indicators, archives message logs in MongoDB, and delivers a sleek dark-mode user experience optimized for both mobile and desktop screens.",
    outcome:
      "Validates mastery of WebSocket event loops, instant client-side state synchronizations, optimistic UI updates, and responsive chat layout design.",
    architecture: [
      "React UI Engine with Instant Chat Feeds",
      "Socket.io Event-Driven Real-Time Gateway",
      "Express.js REST User Authentication Service",
      "MongoDB Persistent Message & Room Logs",
    ],
    stack: ["React.js", "Node.js", "Express.js", "MongoDB", "Socket.io", "Tailwind CSS"],
    features: [
      "Instantaneous WebSocket message dispatch and receipt",
      "Public and topic-based chat rooms",
      "Live presence tracking with online/offline indicators",
      "User profile setup and session management",
      "Fluid responsive dark aesthetic with mobile drawer navigation",
    ],
  },
  {
    id: "taskmanager",
    title: "Employee Task Manager",
    category: "Productivity",
    type: "Administrative Platform",
    repo: "https://github.com/praveenkumart18/Employee-Task-Manager",
    demo: "https://employee-task-manager-frontend.vercel.app",
    imageTone: "blue",
    image: "/assets/projects/taskmanager.png",
    featured: true,
    summary:
      "A collaborative task allocation platform for assigning, tracking, and measuring employee tasks with dashboard KPIs.",
    description:
      "Employee Task Manager streamlines workplace delegation. Administrators can assign structured tasks to designated team members with deadlines, priorities, and descriptions. Real-time metric widgets display team performance metrics (New, In-Progress, Completed, Failed), while employees manage their daily obligations through personalized task boards.",
    outcome:
      "Highlights administrative workflow automation, KPI visualization, state synchronization, and permission-separated views.",
    architecture: [
      "React Admin Analytics Dashboard",
      "Express REST API with Task Lifecycle Routes",
      "MongoDB Task & Employee Collections",
      "Token-Based Role Verification",
    ],
    stack: ["React.js", "Node.js", "Express.js", "MongoDB", "JWT", "Tailwind CSS"],
    features: [
      "Administrative task creation, editing, and assignment",
      "Individual employee task overview dashboards",
      "Real-time KPI progress summary counters",
      "Status transition workflow (New -> Active -> Completed / Failed)",
      "Strict data validation and error feedback",
    ],
  },
  {
    id: "busticket",
    title: "Bus Ticket Booking System",
    category: "Full Stack",
    type: "Reservation Platform",
    repo: "https://github.com/viratpk18/Bus-ticket-booking-system",
    demo: "",
    imageTone: "teal",
    image: "/assets/projects/busticket.png",
    featured: false,
    summary:
      "An online reservation platform featuring interactive bus seat picking, route queries, and admin schedule panels.",
    description:
      "This system coordinates regional transit discovery and seat allocation. Travelers search origin and destination terminals, compare travel times and bus categories, pick specific vacant seats on an interactive seat layout grid, and receive digital booking confirmations. Operators have dedicated tools to configure bus inventories and ticket fees.",
    outcome:
      "Demonstrates grid coordinate mapping, concurrency state considerations for seat reservations, and query filtering.",
    architecture: [
      "Vite React Seat Matrix Selection Engine",
      "Node & Express Scheduling Middleware",
      "MongoDB Bus, Route, and Booking Collections",
    ],
    stack: ["React.js", "Node.js", "Express.js", "MongoDB"],
    features: [
      "Interactive visual seat selection grid (window, aisle, reserved)",
      "Route and departure time search filters",
      "Booking summary receipts and ticket histories",
      "Operator controls for fleet and trip management",
    ],
  },
  {
    id: "taskflow",
    title: "TaskFlow",
    category: "Productivity",
    type: "Focus & Daily Planner",
    repo: "https://github.com/praveenkumart18/TaskFlow",
    demo: "https://taskflow-pk.vercel.app",
    imageTone: "cyan",
    image: "/assets/projects/taskflow.png",
    featured: false,
    summary:
      "A task and productivity management application engineered for daily focus, Pomodoro cycles, and task prioritization.",
    description:
      "TaskFlow provides a distraction-free environment for students and engineers. It combines priority-based task lists, categorized task tags, an integrated 25-minute Pomodoro study timer with chime alerts, and local persistence so personal workflows persist across sessions.",
    outcome:
      "Showcases clean client-side state architecture, custom timer hooks, and seamless browser storage integration.",
    architecture: [
      "React State Management Hooks",
      "HTML5 Web Audio & Web Storage APIs",
      "Tailwind Responsive Design System",
    ],
    stack: ["React.js", "Tailwind CSS", "LocalStorage"],
    features: [
      "Priority-based task list with tag categorization",
      "Integrated Pomodoro focus timer with cycle counters",
      "Completion metrics and daily productivity stats",
      "Automatic local persistence across sessions",
    ],
  },
  {
    id: "flappybird",
    title: "Flappy Bird",
    category: "Games",
    type: "Canvas Arcade Game",
    repo: "https://github.com/praveenkumart18/Flappy-Bird",
    demo: "https://praveenkumart18.github.io/Flappy-Bird/",
    imageTone: "green",
    image: "/assets/projects/flappybird.png",
    featured: false,
    summary:
      "A browser-based Flappy Bird clone with requestAnimationFrame physics, collision mathematics, and score tracking.",
    description:
      "Built natively on HTML5 Canvas without external gaming frameworks. Implements gravity acceleration, velocity curves, bounding-box collision detection between the player and procedural pipe obstacles, score tracking with persistent high scores, and audio feedback.",
    outcome:
      "Proves solid grasp of browser animation loops, kinematic physics equations, 2D coordinate spaces, and performance profiling.",
    architecture: [
      "HTML5 Canvas 60fps RequestAnimationFrame Loop",
      "Kinematic Gravity & Collision Math",
      "Browser Storage High Score Tracker",
    ],
    stack: ["HTML5 Canvas", "JavaScript", "CSS3"],
    features: [
      "Deterministic 60 FPS animation loop",
      "Precise AABB bounding box collision detection",
      "Procedural pipe generation with randomized gaps",
      "Local storage high score persistence and replay controls",
    ],
  },
  {
    id: "snakegame",
    title: "Snake Game",
    category: "Games",
    type: "Retro Arcade Game",
    repo: "https://github.com/praveenkumart18/Snake-Game",
    demo: "https://pksnakegame.vercel.app/",
    imageTone: "teal",
    image: "/assets/projects/snakegame.png",
    featured: false,
    summary:
      "An interactive JavaScript Snake arcade game featuring responsive grid mechanics, speed scaling, and high score tracking.",
    description:
      "A classic arcade adaptation built with clean modern JavaScript. Features precise discrete grid movement, self-collision and boundary checking, randomized food item placement, dynamic speed scaling as score grows, and responsive on-screen touch D-pad controls for mobile devices.",
    outcome:
      "Demonstrates modular game state machines, coordinate grid array manipulations, and cross-platform input handling.",
    architecture: [
      "Canvas Coordinate Grid Renderer",
      "Discrete Game State Machine Loop",
      "Dual Keyboard & Mobile Virtual Touch D-Pad Input",
    ],
    stack: ["HTML5 Canvas", "JavaScript", "CSS3"],
    features: [
      "Discrete grid-based coordinate movement logic",
      "Progressive speed difficulty escalation",
      "Self-intersection and edge boundary detection",
      "Persistent personal high score recording",
    ],
  },
];

export const experience: ExperienceItem[] = [
  {
    title: "Web Developer — SK Research Group of Companies, Madurai",
    meta: "Jan 2027 – Working",
    icon: FaBriefcase,
    category: "Full-Time",
    details:
      "Developing, managing, and maintaining websites and web applications using PHP, MySQL, WordPress, and Hostinger. Working with VS Code for development, Adobe Photoshop and Adobe Illustrator for web graphics and design assets, and MS Word for documentation.",
  },
  {
    title: "Web Developer Intern — SK Research Group of Companies, Madurai",
    meta: "Dec 2026 – Jan 2027",
    icon: FaLaptopCode,
    category: "Internship",
    details:
      "Completed a Web Developer internship building and updating web pages using PHP, MySQL, WordPress, and Hostinger. Assisted with development in VS Code, visual asset editing in Adobe Photoshop and Adobe Illustrator, and content preparation in MS Word.",
  },
  {
    title: "Software Developer Intern — A N Enterprises, Chennai",
    meta: "Jan 2026 – Mar 2026",
    icon: FaLaptopCode,
    category: "Internship",
    details:
      "Developed responsive frontend interfaces using React.js with reusable components and state management, and built RESTful backend services with Node.js, Express.js, and PostgreSQL.",
  },
  {
    title: "MERN Stack Workshop",
    meta: "Hands-on Full-Stack Engineering",
    icon: FaCode,
    category: "Workshop",
    details:
      "Constructed end-to-end full-stack web applications using React, Express APIs, MongoDB Atlas, and modern cloud deployment targets. Focused on practical MVC architectures, REST API contracts, and robust state management.",
  },
  {
    title: "Postman Student Expert",
    meta: "API Fundamentals & Automated Testing Certification",
    icon: SiPostman,
    category: "Certification",
    details:
      "Certified in API design, automated test script writing, environment variables, pre-request scripts, API mocking, and CI/CD collection automation.",
  },
];

export const filters: string[] = ["All", "Full Stack", "Chat Applications", "Productivity", "Games"];
