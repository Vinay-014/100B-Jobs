export interface WorkExperience {
  company: string;
  roleName: string;
}

export interface Degree {
  degree: string;
  subject: string;
  school: string;
  gpa: string;
  startDate: string;
  endDate: string;
  originalSchool: string;
  isTop50: boolean;
  isTop25?: boolean;
}

export interface Education {
  highest_level: string;
  degrees: Degree[];
}

export interface Candidate {
  name: string;
  email: string;
  phone: string;
  location: string;
  submitted_at: string;
  work_availability: string[];
  annual_salary_expectation: {
    "full-time"?: string;
    "part-time"?: string;
  };
  work_experiences: WorkExperience[];
  education: Education;
  skills: string[];
  score?: number;
  isShortlisted?: boolean;
}

export interface CandidateFilters {
  search: string;
  location: string;
  availability: string;
  minSalary: number;
  maxSalary: number;
  education: string;
  skills: string[];
  experienceLevel: string;
}