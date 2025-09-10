import { Candidate } from "@/types/candidate";

export function calculateCandidateScore(candidate: Candidate): number {
  let score = 0;
  
  // Education scoring (0-30 points)
  const educationScore = calculateEducationScore(candidate);
  score += educationScore;
  
  // Experience scoring (0-35 points)
  const experienceScore = calculateExperienceScore(candidate);
  score += experienceScore;
  
  // Skills scoring (0-20 points)
  const skillsScore = calculateSkillsScore(candidate);
  score += skillsScore;
  
  // Diversity and uniqueness (0-15 points)
  const diversityScore = calculateDiversityScore(candidate);
  score += diversityScore;
  
  return Math.round(score);
}

function calculateEducationScore(candidate: Candidate): number {
  let score = 0;
  
  // Base education level
  const level = candidate.education.highest_level.toLowerCase();
  if (level.includes('phd') || level.includes('doctorate')) score += 20;
  else if (level.includes('master') || level.includes('j.d')) score += 15;
  else if (level.includes('bachelor')) score += 10;
  else score += 5;
  
  // Top school bonus
  const hasTop50 = candidate.education.degrees.some(d => d.isTop50);
  const hasTop25 = candidate.education.degrees.some(d => d.isTop25);
  if (hasTop25) score += 8;
  else if (hasTop50) score += 5;
  
  // GPA bonus
  const highGPA = candidate.education.degrees.some(d => 
    d.gpa.includes('3.5') || d.gpa.includes('3.6') || d.gpa.includes('3.7') || 
    d.gpa.includes('3.8') || d.gpa.includes('3.9') || d.gpa.includes('4.0')
  );
  if (highGPA) score += 5;
  
  // Multiple degrees bonus
  if (candidate.education.degrees.length > 1) score += 2;
  
  return Math.min(score, 30);
}

function calculateExperienceScore(candidate: Candidate): number {
  let score = 0;
  const experiences = candidate.work_experiences;
  
  // Number of experiences
  score += Math.min(experiences.length * 3, 15);
  
  // Leadership roles bonus
  const leadershipRoles = experiences.filter(exp => 
    exp.roleName.toLowerCase().includes('director') ||
    exp.roleName.toLowerCase().includes('manager') ||
    exp.roleName.toLowerCase().includes('lead') ||
    exp.roleName.toLowerCase().includes('partner') ||
    exp.roleName.toLowerCase().includes('founder') ||
    exp.roleName.toLowerCase().includes('ceo') ||
    exp.roleName.toLowerCase().includes('cto')
  );
  score += Math.min(leadershipRoles.length * 5, 15);
  
  // Technical roles bonus
  const techRoles = experiences.filter(exp =>
    exp.roleName.toLowerCase().includes('developer') ||
    exp.roleName.toLowerCase().includes('engineer') ||
    exp.roleName.toLowerCase().includes('architect') ||
    exp.roleName.toLowerCase().includes('scientist')
  );
  score += Math.min(techRoles.length * 3, 10);
  
  return Math.min(score, 35);
}

function calculateSkillsScore(candidate: Candidate): number {
  const skills = candidate.skills || [];
  let score = 0;
  
  // Technical skills
  const techSkills = ['Docker', 'Microservices', 'Data Analysis', 'Machine Learning', 
                     'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'AWS', 
                     'Kubernetes', 'DevOps', 'AI', 'Blockchain'];
  const techCount = skills.filter(skill => 
    techSkills.some(tech => skill.toLowerCase().includes(tech.toLowerCase()))
  ).length;
  score += Math.min(techCount * 3, 15);
  
  // Number of skills
  score += Math.min(skills.length, 5);
  
  return Math.min(score, 20);
}

function calculateDiversityScore(candidate: Candidate): number {
  let score = 0;
  
  // International location bonus
  const internationalLocations = ['London', 'Berlin', 'Tokyo', 'Singapore', 'Toronto', 
                                  'Amsterdam', 'Paris', 'Madrid', 'Milan', 'Zurich',
                                  'São Paulo', 'Mexico City', 'Mumbai', 'Delhi', 'Bangalore',
                                  'Sydney', 'Melbourne', 'Tel Aviv', 'Dubai', 'Maceió'];
  if (internationalLocations.some(loc => 
    candidate.location.toLowerCase().includes(loc.toLowerCase())
  )) {
    score += 5;
  }
  
  // Unique background combinations
  const degrees = candidate.education.degrees.map(d => d.subject.toLowerCase());
  const uniqueCombos = [
    ['law', 'engineering'], ['business', 'computer'], ['psychology', 'data'],
    ['design', 'engineering'], ['biology', 'computer'], ['chemistry', 'data']
  ];
  
  for (const combo of uniqueCombos) {
    if (combo.every(subject => degrees.some(degree => degree.includes(subject)))) {
      score += 5;
      break;
    }
  }
  
  // Mixed experience types
  const experiences = candidate.work_experiences.map(exp => exp.roleName.toLowerCase());
  const hasLegal = experiences.some(exp => exp.includes('legal') || exp.includes('attorney'));
  const hasTech = experiences.some(exp => exp.includes('developer') || exp.includes('engineer'));
  const hasBusiness = experiences.some(exp => exp.includes('manager') || exp.includes('director'));
  
  if ([hasLegal, hasTech, hasBusiness].filter(Boolean).length >= 2) {
    score += 5;
  }
  
  return Math.min(score, 15);
}

export function getCandidatesByScore(candidates: Candidate[]): Candidate[] {
  return candidates
    .map(candidate => ({
      ...candidate,
      score: calculateCandidateScore(candidate)
    }))
    .sort((a, b) => (b.score || 0) - (a.score || 0));
}