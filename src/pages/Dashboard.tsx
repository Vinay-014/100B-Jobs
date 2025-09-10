import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, UserCheck, TrendingUp, MapPin, Award, Target } from "lucide-react";
import { Candidate } from "@/types/candidate";
import candidatesData from "@/data/form-submissions.json";
import { calculateCandidateScore } from "@/utils/candidateScoring";
import { useNavigate } from "react-router-dom";

export function Dashboard() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [topCandidates, setTopCandidates] = useState<Candidate[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const processedCandidates = candidatesData.map(candidate => ({
      ...candidate,
      score: calculateCandidateScore(candidate as Candidate),
      isShortlisted: false
    })) as Candidate[];
    
    setCandidates(processedCandidates);
    setTopCandidates(processedCandidates.slice(0, 5));
  }, []);

  const totalCandidates = candidates.length;
  const shortlistedCount = candidates.filter(c => c.isShortlisted).length;
  const averageScore = candidates.reduce((sum, c) => sum + (c.score || 0), 0) / candidates.length;
  
  const locationStats = candidates.reduce((acc, candidate) => {
    const location = candidate.location;
    acc[location] = (acc[location] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const topLocations = Object.entries(locationStats)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Hiring Dashboard
        </h1>
        <p className="text-muted-foreground text-lg">
          Your $100M seed round demands the best talent. Let's find them.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCandidates}</div>
            <p className="text-xs text-muted-foreground">
              Applications received
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shortlisted</CardTitle>
            <UserCheck className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shortlistedCount}</div>
            <p className="text-xs text-muted-foreground">
              Ready for review
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageScore.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              Out of 100 points
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-accent border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Target Hires</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">
              Dream team size
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Candidates */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              Top 5 Candidates
            </CardTitle>
            <CardDescription>
              Highest scoring applicants based on our evaluation system
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topCandidates.map((candidate, index) => (
              <div key={candidate.email} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-smooth">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium">{candidate.name}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {candidate.location}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="secondary" className="bg-primary/10 text-primary">
                    {candidate.score}/100
                  </Badge>
                </div>
              </div>
            ))}
            <Button 
              onClick={() => navigate('/candidates')} 
              className="w-full bg-gradient-primary hover:shadow-glow transition-spring"
            >
              View All Candidates
            </Button>
          </CardContent>
        </Card>

        {/* Location Distribution */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Global Talent Pool
            </CardTitle>
            <CardDescription>
              Geographic distribution of candidates
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topLocations.map(([location, count]) => (
              <div key={location} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{location}</span>
                  <span className="text-sm text-muted-foreground">{count} candidates</span>
                </div>
                <Progress 
                  value={(count / totalCandidates) * 100} 
                  className="h-2"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-gradient-secondary shadow-medium">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Jump into your hiring workflow
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Button 
            onClick={() => navigate('/candidates')}
            variant="outline" 
            className="border-primary/20 hover:bg-primary/10"
          >
            Browse All Candidates
          </Button>
          <Button 
            onClick={() => navigate('/analytics')}
            variant="outline"
            className="border-primary/20 hover:bg-primary/10"
          >
            View Analytics
          </Button>
          <Button 
            onClick={() => navigate('/shortlist')}
            variant="outline"
            className="border-primary/20 hover:bg-primary/10"
          >
            Manage Shortlist
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}