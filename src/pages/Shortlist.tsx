import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Mail, 
  Star, 
  GraduationCap, 
  Briefcase,
  UserMinus,
  Trophy,
  Check,
  X
} from "lucide-react";
import { Candidate } from "@/types/candidate";
import candidatesData from "@/data/form-submissions.json";
import { calculateCandidateScore } from "@/utils/candidateScoring";
import { useToast } from "@/hooks/use-toast";

export function Shortlist() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [finalTeam, setFinalTeam] = useState<Candidate[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const processedCandidates = candidatesData.map(candidate => ({
      ...candidate,
      score: calculateCandidateScore(candidate as Candidate),
      isShortlisted: Math.random() > 0.7 // Simulate some candidates being shortlisted
    })) as Candidate[];
    
    setCandidates(processedCandidates);
  }, []);

  const shortlistedCandidates = candidates.filter(c => c.isShortlisted);

  const handleRemoveFromShortlist = (candidateEmail: string) => {
    setCandidates(prev => prev.map(candidate =>
      candidate.email === candidateEmail
        ? { ...candidate, isShortlisted: false }
        : candidate
    ));
    toast({
      title: "Removed from shortlist",
      description: "Candidate has been removed from your shortlist."
    });
  };

  const handleAddToFinalTeam = (candidate: Candidate) => {
    if (finalTeam.length >= 5) {
      toast({
        title: "Team is full",
        description: "You can only select 5 candidates for your final team.",
        variant: "destructive"
      });
      return;
    }

    if (finalTeam.some(c => c.email === candidate.email)) {
      toast({
        title: "Already selected",
        description: "This candidate is already in your final team.",
        variant: "destructive"
      });
      return;
    }

    setFinalTeam(prev => [...prev, candidate]);
    toast({
      title: "Added to final team",
      description: `${candidate.name} has been added to your final team.`
    });
  };

  const handleRemoveFromFinalTeam = (candidateEmail: string) => {
    setFinalTeam(prev => prev.filter(c => c.email !== candidateEmail));
    toast({
      title: "Removed from final team",
      description: "Candidate has been removed from your final team."
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500/10 text-green-400 border-green-500/20";
    if (score >= 60) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    return "bg-red-500/10 text-red-400 border-red-500/20";
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Shortlist Management
        </h1>
        <p className="text-muted-foreground text-lg">
          Select your final team of 5 from the shortlisted candidates
        </p>
      </div>

      {/* Final Team Section */}
      <Card className="bg-gradient-accent border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            Final Team Selection ({finalTeam.length}/5)
          </CardTitle>
          <CardDescription>
            Your chosen candidates for the $100M startup journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          {finalTeam.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No candidates selected yet. Add candidates from your shortlist below.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {finalTeam.map((candidate) => (
                <Card key={candidate.email} className="bg-card/50 border-primary/30">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-primary">{candidate.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {candidate.location}
                        </p>
                      </div>
                      <Badge className={`${getScoreColor(candidate.score || 0)} border`}>
                        {candidate.score}/100
                      </Badge>
                    </div>
                    <p className="text-sm mb-3">
                      {candidate.education.highest_level} • {candidate.work_experiences.length} roles
                    </p>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemoveFromFinalTeam(candidate.email)}
                      className="w-full"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Shortlisted Candidates */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Shortlisted Candidates</h2>
          <Badge variant="outline" className="text-lg px-3 py-1">
            {shortlistedCandidates.length} candidates
          </Badge>
        </div>

        {shortlistedCandidates.length === 0 ? (
          <Card className="bg-card/50">
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground mb-4">No candidates in your shortlist yet.</p>
              <Button variant="outline" onClick={() => window.location.href = '/candidates'}>
                Browse All Candidates
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {shortlistedCandidates.map((candidate) => {
              const isInFinalTeam = finalTeam.some(c => c.email === candidate.email);
              
              return (
                <Card key={candidate.email} className="bg-card/50 backdrop-blur-sm hover:shadow-medium transition-spring">
                  <CardHeader className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{candidate.name}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {candidate.location}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {isInFinalTeam && (
                          <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                            <Check className="h-3 w-3 mr-1" />
                            Selected
                          </Badge>
                        )}
                        <Badge className={`${getScoreColor(candidate.score || 0)} border`}>
                          {candidate.score}/100
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        <span className="truncate">{candidate.email}</span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <GraduationCap className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Education</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {candidate.education.highest_level}
                        {candidate.education.degrees.some(d => d.isTop50) && 
                          <Badge variant="secondary" className="ml-2 text-xs">Top School</Badge>
                        }
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Experience</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {candidate.work_experiences.length} roles
                        {candidate.work_experiences.length > 0 && 
                          ` • Latest: ${candidate.work_experiences[0].roleName}`
                        }
                      </p>
                    </div>

                    {candidate.skills.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Star className="h-4 w-4 text-primary" />
                          <span className="font-medium text-sm">Skills</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {candidate.skills.slice(0, 3).map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {candidate.skills.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{candidate.skills.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemoveFromShortlist(candidate.email)}
                        className="flex-1"
                      >
                        <UserMinus className="h-4 w-4 mr-2" />
                        Remove
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleAddToFinalTeam(candidate)}
                        disabled={isInFinalTeam || finalTeam.length >= 5}
                        className={isInFinalTeam ? "bg-green-500/20" : "bg-gradient-primary"}
                      >
                        {isInFinalTeam ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          "Add to Team"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}