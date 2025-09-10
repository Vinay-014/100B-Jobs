import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy,
  MapPin, 
  Mail, 
  Phone,
  Star, 
  GraduationCap, 
  Briefcase,
  Target,
  CheckCircle,
  DollarSign,
  Calendar,
  Users
} from "lucide-react";
import { Candidate } from "@/types/candidate";
import candidatesData from "@/data/form-submissions.json";
import { calculateCandidateScore } from "@/utils/candidateScoring";

export function FinalTeam() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [finalTeam, setFinalTeam] = useState<Candidate[]>([]);

  useEffect(() => {
    const processedCandidates = candidatesData.map(candidate => ({
      ...candidate,
      score: calculateCandidateScore(candidate as Candidate)
    })) as Candidate[];
    
    setCandidates(processedCandidates);
    
    // Select top 5 candidates automatically for demo
    const topCandidates = processedCandidates
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, 5);
    
    setFinalTeam(topCandidates);
  }, []);

  const totalSalaryExpectation = finalTeam.reduce((sum, candidate) => {
    const salaryStr = candidate.annual_salary_expectation["full-time"] || "$0";
    const salary = parseInt(salaryStr.replace(/[$,]/g, ''));
    return sum + salary;
  }, 0);

  const averageScore = finalTeam.reduce((sum, candidate) => sum + (candidate.score || 0), 0) / finalTeam.length;

  const teamDiversity = {
    locations: new Set(finalTeam.map(c => c.location)).size,
    educationLevels: new Set(finalTeam.map(c => c.education.highest_level)).size,
    experienceAreas: new Set(finalTeam.flatMap(c => c.work_experiences.map(exp => exp.roleName.toLowerCase().includes('developer') ? 'Tech' : 
      exp.roleName.toLowerCase().includes('manager') || exp.roleName.toLowerCase().includes('director') ? 'Management' :
      exp.roleName.toLowerCase().includes('legal') || exp.roleName.toLowerCase().includes('attorney') ? 'Legal' : 'Other'))).size
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500/10 text-green-400 border-green-500/20";
    if (score >= 60) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    return "bg-red-500/10 text-red-400 border-red-500/20";
  };

  const formatSalary = (salary: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(parseInt(salary.replace(/[$,]/g, '')));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-gradient-primary">
            <Trophy className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Your Final Team
            </h1>
            <p className="text-muted-foreground text-lg">
              The elite 5 who will help you build a $100B company
            </p>
          </div>
        </div>
        
        {finalTeam.length === 5 && (
          <div className="flex items-center gap-2 text-green-400">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">Team selection complete!</span>
          </div>
        )}
      </div>

      {/* Team Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-accent border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Size</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{finalTeam.length}/5</div>
            <p className="text-xs text-muted-foreground">
              {finalTeam.length === 5 ? 'Complete!' : 'In progress'}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageScore.toFixed(1)}/100</div>
            <p className="text-xs text-muted-foreground">
              Elite talent quality
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Salary</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                notation: 'compact',
                maximumFractionDigits: 1
              }).format(totalSalaryExpectation)}
            </div>
            <p className="text-xs text-muted-foreground">
              Annual expectation
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Diversity Index</CardTitle>
            <Star className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {teamDiversity.locations + teamDiversity.educationLevels + teamDiversity.experienceAreas}
            </div>
            <p className="text-xs text-muted-foreground">
              {teamDiversity.locations} locations, {teamDiversity.experienceAreas} areas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Team Selection Justification */}
      <Card className="bg-gradient-secondary shadow-large">
        <CardHeader>
          <CardTitle className="text-2xl">Why This Team?</CardTitle>
          <CardDescription className="text-base">
            Strategic rationale for your $100B startup team selection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h3 className="font-semibold text-primary">🏆 Excellence</h3>
              <p className="text-sm text-muted-foreground">
                Average score of {averageScore.toFixed(1)}/100 represents the top {Math.round((5/candidates.length) * 100)}% of your candidate pool, ensuring world-class talent.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-primary">🌍 Diversity</h3>
              <p className="text-sm text-muted-foreground">
                {teamDiversity.locations} different locations and {teamDiversity.experienceAreas} experience areas provide global perspective and varied expertise.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-primary">🎯 Strategy</h3>
              <p className="text-sm text-muted-foreground">
                Balanced mix of technical expertise, leadership experience, and domain knowledge to cover all startup growth phases.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Members */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Meet Your Team</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {finalTeam.map((candidate, index) => (
            <Card key={candidate.email} className="bg-card/50 backdrop-blur-sm shadow-medium hover:shadow-large transition-spring group">
              <CardHeader className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                      {index + 1}
                    </div>
                    <div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {candidate.name}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="h-4 w-4" />
                        {candidate.location}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge className={`${getScoreColor(candidate.score || 0)} border text-lg px-3 py-1`}>
                    {candidate.score}/100
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{candidate.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    <span>{formatSalary(candidate.annual_salary_expectation["full-time"] || "$0")}</span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    <span className="font-semibold">Education</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">{candidate.education.highest_level}</span>
                      {candidate.education.degrees.some(d => d.isTop50) && 
                        <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">
                          Top School
                        </Badge>
                      }
                    </div>
                    {candidate.education.degrees.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Latest: {candidate.education.degrees[0].subject} from {candidate.education.degrees[0].originalSchool}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Briefcase className="h-5 w-5 text-primary" />
                    <span className="font-semibold">Experience</span>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm">
                      {candidate.work_experiences.length} professional roles
                    </div>
                    <div className="space-y-1">
                      {candidate.work_experiences.slice(0, 3).map((exp, i) => (
                        <div key={i} className="text-xs text-muted-foreground">
                          <span className="font-medium">{exp.roleName}</span> at {exp.company}
                        </div>
                      ))}
                      {candidate.work_experiences.length > 3 && (
                        <div className="text-xs text-muted-foreground">
                          +{candidate.work_experiences.length - 3} more roles
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {candidate.skills.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="h-5 w-5 text-primary" />
                      <span className="font-semibold">Key Skills</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {candidate.skills.map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-border">
                  <div className="text-sm">
                    <span className="font-medium text-primary">Why {candidate.name.split(' ')[0]}?</span>
                    <p className="text-muted-foreground mt-1">
                      {candidate.score && candidate.score >= 80 ? 
                        "Exceptional candidate with top-tier credentials and diverse experience. " :
                        "Strong candidate with solid background and valuable skills. "
                      }
                      {candidate.education.degrees.some(d => d.isTop50) ? "Elite education background. " : ""}
                      {candidate.work_experiences.length >= 5 ? "Extensive professional experience. " : ""}
                      {candidate.skills.length >= 3 ? "Diverse technical skillset. " : ""}
                      Perfect fit for our high-growth startup environment.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      <Card className="bg-gradient-primary shadow-glow">
        <CardHeader>
          <CardTitle className="text-primary-foreground">🚀 Next Steps</CardTitle>
          <CardDescription className="text-primary-foreground/80">
            Your hiring strategy is complete. Time to build the future.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-primary-foreground/10 rounded-lg p-4">
              <h3 className="font-semibold text-primary-foreground mb-2">1. Reach Out</h3>
              <p className="text-sm text-primary-foreground/80">
                Contact your selected candidates and schedule interviews
              </p>
            </div>
            <div className="bg-primary-foreground/10 rounded-lg p-4">
              <h3 className="font-semibold text-primary-foreground mb-2">2. Negotiate</h3>
              <p className="text-sm text-primary-foreground/80">
                Discuss compensation, equity, and startup vision alignment
              </p>
            </div>
            <div className="bg-primary-foreground/10 rounded-lg p-4">
              <h3 className="font-semibold text-primary-foreground mb-2">3. Launch</h3>
              <p className="text-sm text-primary-foreground/80">
                Build your $100B company with this world-class team
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}