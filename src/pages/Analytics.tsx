import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  MapPin, 
  GraduationCap,
  Briefcase,
  Star,
  Trophy
} from "lucide-react";
import { Candidate } from "@/types/candidate";
import candidatesData from "@/data/form-submissions.json";
import { calculateCandidateScore } from "@/utils/candidateScoring";

export function Analytics() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    const processedCandidates = candidatesData.map(candidate => ({
      ...candidate,
      score: calculateCandidateScore(candidate as Candidate)
    })) as Candidate[];
    
    setCandidates(processedCandidates);
  }, []);

  // Calculate analytics
  const totalCandidates = candidates.length;
  const averageScore = candidates.reduce((sum, c) => sum + (c.score || 0), 0) / candidates.length;
  
  // Score distribution
  const scoreRanges = {
    excellent: candidates.filter(c => (c.score || 0) >= 80).length,
    good: candidates.filter(c => (c.score || 0) >= 60 && (c.score || 0) < 80).length,
    average: candidates.filter(c => (c.score || 0) >= 40 && (c.score || 0) < 60).length,
    poor: candidates.filter(c => (c.score || 0) < 40).length
  };

  // Education levels
  const educationStats = candidates.reduce((acc, candidate) => {
    const level = candidate.education.highest_level;
    acc[level] = (acc[level] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Top schools
  const topSchoolCandidates = candidates.filter(c => 
    c.education.degrees.some(d => d.isTop50)
  ).length;

  // Experience analysis
  const experienceStats = candidates.reduce((acc, candidate) => {
    const expCount = candidate.work_experiences.length;
    if (expCount >= 7) acc.senior = (acc.senior || 0) + 1;
    else if (expCount >= 4) acc.mid = (acc.mid || 0) + 1;
    else acc.junior = (acc.junior || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Location diversity
  const locationStats = candidates.reduce((acc, candidate) => {
    const location = candidate.location;
    acc[location] = (acc[location] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topLocations = Object.entries(locationStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 8);

  // Skills analysis
  const allSkills = candidates.flatMap(c => c.skills);
  const skillStats = allSkills.reduce((acc, skill) => {
    acc[skill] = (acc[skill] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topSkills = Object.entries(skillStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10);

  // Leadership experience
  const leadershipCandidates = candidates.filter(c =>
    c.work_experiences.some(exp =>
      exp.roleName.toLowerCase().includes('director') ||
      exp.roleName.toLowerCase().includes('manager') ||
      exp.roleName.toLowerCase().includes('lead') ||
      exp.roleName.toLowerCase().includes('partner')
    )
  ).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Talent Analytics
        </h1>
        <p className="text-muted-foreground text-lg">
          Deep insights into your candidate pool to make data-driven hiring decisions
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageScore.toFixed(1)}/100</div>
            <p className="text-xs text-muted-foreground">
              Quality benchmark
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top School Grads</CardTitle>
            <GraduationCap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{topSchoolCandidates}</div>
            <p className="text-xs text-muted-foreground">
              {((topSchoolCandidates / totalCandidates) * 100).toFixed(1)}% of total
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leadership Experience</CardTitle>
            <Trophy className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leadershipCandidates}</div>
            <p className="text-xs text-muted-foreground">
              {((leadershipCandidates / totalCandidates) * 100).toFixed(1)}% of candidates
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Reach</CardTitle>
            <MapPin className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Object.keys(locationStats).length}</div>
            <p className="text-xs text-muted-foreground">
              Unique locations
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Score Distribution */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Score Distribution
            </CardTitle>
            <CardDescription>
              Quality breakdown of your candidate pool
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-medium text-green-400">Excellent (80-100)</span>
                <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                  {scoreRanges.excellent} candidates
                </Badge>
              </div>
              <Progress value={(scoreRanges.excellent / totalCandidates) * 100} className="h-2" />
              
              <div className="flex justify-between items-center">
                <span className="font-medium text-yellow-400">Good (60-79)</span>
                <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20">
                  {scoreRanges.good} candidates
                </Badge>
              </div>
              <Progress value={(scoreRanges.good / totalCandidates) * 100} className="h-2" />
              
              <div className="flex justify-between items-center">
                <span className="font-medium text-blue-400">Average (40-59)</span>
                <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                  {scoreRanges.average} candidates
                </Badge>
              </div>
              <Progress value={(scoreRanges.average / totalCandidates) * 100} className="h-2" />
              
              <div className="flex justify-between items-center">
                <span className="font-medium text-red-400">Below Average (&lt;40)</span>
                <Badge className="bg-red-500/10 text-red-400 border-red-500/20">
                  {scoreRanges.poor} candidates
                </Badge>
              </div>
              <Progress value={(scoreRanges.poor / totalCandidates) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Education Levels */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Education Levels
            </CardTitle>
            <CardDescription>
              Academic credentials breakdown
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(educationStats)
              .sort(([,a], [,b]) => b - a)
              .map(([level, count]) => (
                <div key={level} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{level}</span>
                    <Badge variant="outline">{count} candidates</Badge>
                  </div>
                  <Progress value={(count / totalCandidates) * 100} className="h-2" />
                </div>
              ))}
          </CardContent>
        </Card>

        {/* Experience Levels */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              Experience Distribution
            </CardTitle>
            <CardDescription>
              Professional experience breakdown
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-medium">Senior (7+ roles)</span>
                <Badge variant="outline">{experienceStats.senior || 0} candidates</Badge>
              </div>
              <Progress value={((experienceStats.senior || 0) / totalCandidates) * 100} className="h-2" />
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Mid-level (4-6 roles)</span>
                <Badge variant="outline">{experienceStats.mid || 0} candidates</Badge>
              </div>
              <Progress value={((experienceStats.mid || 0) / totalCandidates) * 100} className="h-2" />
              
              <div className="flex justify-between items-center">
                <span className="font-medium">Junior (1-3 roles)</span>
                <Badge variant="outline">{experienceStats.junior || 0} candidates</Badge>
              </div>
              <Progress value={((experienceStats.junior || 0) / totalCandidates) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Top Skills */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />
              Most Common Skills
            </CardTitle>
            <CardDescription>
              Skills frequency across candidates
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {topSkills.map(([skill, count]) => (
              <div key={skill} className="flex justify-between items-center">
                <span className="font-medium">{skill}</span>
                <Badge variant="outline">{count} candidates</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Geographic Distribution */}
      <Card className="bg-card/50 backdrop-blur-sm shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Geographic Distribution
          </CardTitle>
          <CardDescription>
            Global talent pool overview
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {topLocations.map(([location, count]) => (
              <div key={location} className="text-center p-4 rounded-lg bg-secondary/30">
                <div className="text-2xl font-bold text-primary">{count}</div>
                <div className="text-sm text-muted-foreground">{location}</div>
                <div className="text-xs text-muted-foreground">
                  {((count / totalCandidates) * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}