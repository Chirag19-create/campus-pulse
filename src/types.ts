export type AccentTheme = 'cobalt' | 'emerald' | 'coral' | 'violet';

export type UpdateCategory =
  | 'Campus News'
  | 'Academics & Exams'
  | 'Events & Fests'
  | 'Opportunities'
  | 'Class Buzz';

export type StudyType = 'Notes' | 'PYQs' | 'Assignment' | 'Cheat Sheet' | 'Video / Link';
export type StudyFormat = 'PDF' | 'DOC' | 'SLIDES' | 'ZIP' | 'LINK';

export type StudentRoleTag =
  | 'Developer'
  | 'Designer'
  | 'Creator'
  | 'Music & Art'
  | 'Athlete'
  | 'Builder';

export type EventCategory = 'Exam' | 'Fest' | 'Deadline' | 'Hackathon' | 'Hangout';
export type ShoutoutVibe = 'Kudos' | 'Birthday' | 'Inside Joke' | 'Study Hero';

export interface SiteConfig {
  siteName: string;
  batchLabel: string;
  collegeName: string;
  heroTitle: string;
  heroSubtitle: string;
  statusMood: string;
  accentTheme: AccentTheme;
  studioPasscode: string;
  communityLink: string;
  communityLabel: string;
}

export interface CampusUpdate {
  id: string;
  title: string;
  summary: string;
  body: string;
  category: UpdateCategory;
  author: string;
  createdAt: string;
  pinned?: boolean;
  linkUrl?: string;
  linkLabel?: string;
}

export interface StudyResource {
  id: string;
  title: string;
  subject: string;
  semester: string;
  type: StudyType;
  format: StudyFormat;
  url: string;
  description: string;
  uploadedBy: string;
  updatedAt: string;
}

export interface StudentLinks {
  github?: string;
  linkedin?: string;
  instagram?: string;
  portfolio?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  handle: string;
  roleTag: StudentRoleTag;
  yearBranch: string;
  bio: string;
  skills: string[];
  featuredProject: string;
  currentlyInto: string;
  avatarColor: string;
  avatarUrl?: string;
  featured?: boolean;
  links: StudentLinks;
}

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  tag: string;
  date: string;
  imageUrl: string;
  bgGradient: string;
}

export interface ShoutoutItem {
  id: string;
  from: string;
  to: string;
  message: string;
  vibe: ShoutoutVibe;
  date: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  dateIso: string;
  location: string;
  category: EventCategory;
  description: string;
  rsvpUrl?: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface ClassPoll {
  id: string;
  question: string;
  active: boolean;
  options: PollOption[];
}

export interface SiteData {
  version: number;
  lastUpdated: string;
  config: SiteConfig;
  updates: CampusUpdate[];
  studyResources: StudyResource[];
  students: StudentProfile[];
  memories: MemoryItem[];
  shoutouts: ShoutoutItem[];
  events: CampusEvent[];
  poll: ClassPoll;
}

export interface GitHubPublishConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
}
