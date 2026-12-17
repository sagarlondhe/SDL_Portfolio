export type ThemeMode = "light" | "dark";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  email: string;
  portfolio: string;
}

export interface PersonalInfo {
  name: string;
  shortLogo: string;
  title: string;
  subtitle: string;
  availabilityBadge: string;
  immediateJoiner: boolean;
  location: string;
  email: string;
  phone: string;
  socials: SocialLinks;
}

export interface HeroContent {
  greeting: string;
  headline: string;
  introduction: string;
  technicalFocus: string[];
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  tertiaryCtaLabel: string;
}

export interface AboutHighlight {
  label: string;
  value: string;
  description: string;
}

export interface AboutContent {
  heading: string;
  subheading: string;
  paragraphs: string[];
  highlights: AboutHighlight[];
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  iconName:
    | "layout"
    | "server"
    | "database"
    | "shield"
    | "wrench"
    | "sparkles";
  skills: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  duration: string;
  type: "Freelance" | "Full-Time" | "Internship";
  stack: string[];
  highlights: string[];
  metrics?: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  stackLabel: string;
  shortDescription: string;
  overview: string;
  problemStatement: string;
  contribution: string;
  features: string[];
  technologies: string[];
  mockupVariant: "job-portal" | "hrms" | "event-booking";
  liveDemoUrl: string | null;
  githubUrl: string | null;
  linkNote: string;
}

export interface StrengthItem {
  id: string;
  title: string;
  description: string;
  iconName:
    | "layers"
    | "briefcase"
    | "plug"
    | "gauge"
    | "bug"
    | "refresh";
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  cgpi: string;
  graduationDate: string;
  highlights: string[];
}

export interface ResumeSectionConfig {
  heading: string;
  description: string;
  fallbackPath: string;
  fallbackFilename: string;
  fallbackUpdateDate: string;
}

export interface PortfolioData {
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  navigation: NavItem[];
  personal: PersonalInfo;
  hero: HeroContent;
  about: AboutContent;
  skills: SkillCategory[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  whyHireMe: StrengthItem[];
  education: EducationItem;
  resume: ResumeSectionConfig;
  contact: {
    heading: string;
    subheading: string;
    responseNote: string;
  };
  footer: {
    tagline: string;
  };
}

export interface CvVersionRecord {
  id: string;
  filename: string;
  versionDate: string;
  uploadedAt: string;
  fileSize: number;
  sha256: string;
  storageProvider: "local" | "vercel-blob";
  storageKey: string;
  isPublished: boolean;
}

export interface PublicCvInfo {
  filename: string;
  versionDate: string;
  uploadedAt: string;
  fileSize: number;
  downloadUrl: string;
  source: "managed" | "fallback";
}
