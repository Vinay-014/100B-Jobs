import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Search, 
  MapPin, 
  Mail, 
  Phone, 
  Star, 
  GraduationCap, 
  Briefcase,
  Filter,
  ChevronDown,
  UserPlus
} from "lucide-react";
import { Candidate, CandidateFilters } from "@/types/candidate";
import candidatesData from "@/data/form-submissions.json";
import { calculateCandidateScore } from "@/utils/candidateScoring";
import { useNavigate } from "react-router-dom";

export function Candidates() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<Candidate[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<CandidateFilters>({
    search: "",
    location: "",
    availability: "",
    minSalary: 0,
    maxSalary: 300000,
    education: "",
    skills: [],
    experienceLevel: ""
  });
  const navigate = useNavigate();

  useEffect(() => {
    const processedCandidates = candidatesData.map(candidate => ({
      ...candidate,
      score: calculateCandidateScore(candidate as Candidate),
      isShortlisted: false
    })) as Candidate[];
    
    setCandidates(processedCandidates);
    setFilteredCandidates(processedCandidates);
  }, []);

  useEffect(() => {
    let filtered = candidates;

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(candidate =>
        candidate.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        candidate.email.toLowerCase().includes(filters.search.toLowerCase()) ||
        candidate.location.toLowerCase().includes(filters.search.toLowerCase()) ||
        candidate.skills.some(skill => skill.toLowerCase().includes(filters.search.toLowerCase()))
      );
    }

    // Location filter
    if (filters.location) {
      filtered = filtered.filter(candidate =>
        candidate.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Availability filter
    if (filters.availability && filters.availability !== "all") {
      filtered = filtered.filter(candidate =>
        candidate.work_availability.includes(filters.availability)
      );
    }

    // Education level filter
    if (filters.education && filters.education !== "all") {
      filtered = filtered.filter(candidate =>
        candidate.education.highest_level.toLowerCase().includes(filters.education.toLowerCase())
      );
    }

    // Salary filter
    filtered = filtered.filter(candidate => {
      const salaryStr = candidate.annual_salary_expectation["full-time"] || "$0";
      const salary = parseInt(salaryStr.replace(/[$,]/g, ''));
      return salary >= filters.minSalary && salary <= filters.maxSalary;
    });

    setFilteredCandidates(filtered);
  }, [filters, candidates]);

  const handleShortlist = (candidateEmail: string) => {
    setCandidates(prev => prev.map(candidate =>
      candidate.email === candidateEmail
        ? { ...candidate, isShortlisted: !candidate.isShortlisted }
        : candidate
    ));
    setFilteredCandidates(prev => prev.map(candidate =>
      candidate.email === candidateEmail
        ? { ...candidate, isShortlisted: !candidate.isShortlisted }
        : candidate
    ));
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-500/10 text-green-400 border-green-500/20";
    if (score >= 60) return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    return "bg-red-500/10 text-red-400 border-red-500/20";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">All Candidates</h1>
          <p className="text-muted-foreground">
            {filteredCandidates.length} of {candidates.length} candidates
          </p>
        </div>
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant="outline"
          className="border-primary/20"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
          <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search candidates by name, location, skills..."
          value={filters.search}
          onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
          className="pl-10"
        />
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Filter Options</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Location</label>
              <Input
                placeholder="City or region"
                value={filters.location}
                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Availability</label>
              <Select
                value={filters.availability}
                onValueChange={(value) => setFilters(prev => ({ ...prev, availability: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Education Level</label>
              <Select
                value={filters.education}
                onValueChange={(value) => setFilters(prev => ({ ...prev, education: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select education" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="phd">PhD</SelectItem>
                  <SelectItem value="master">Master's</SelectItem>
                  <SelectItem value="bachelor">Bachelor's</SelectItem>
                  <SelectItem value="j.d">J.D.</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Max Salary</label>
              <Input
                type="number"
                placeholder="Maximum salary"
                value={filters.maxSalary}
                onChange={(e) => setFilters(prev => ({ ...prev, maxSalary: parseInt(e.target.value) || 300000 }))}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Candidates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCandidates.map((candidate) => (
          <Card key={candidate.email} className="bg-card/50 backdrop-blur-sm hover:shadow-medium transition-spring group">
            <CardHeader className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">
                    {candidate.name}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" />
                    {candidate.location}
                  </CardDescription>
                </div>
                <Badge className={`${getScoreColor(candidate.score || 0)} border`}>
                  {candidate.score}/100
                </Badge>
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
                  onClick={() => navigate(`/candidate/${btoa(candidate.email)}`)}
                  className="flex-1"
                >
                  View Profile
                </Button>
                <Button
                  size="sm"
                  variant={candidate.isShortlisted ? "default" : "outline"}
                  onClick={() => handleShortlist(candidate.email)}
                  className={candidate.isShortlisted ? "bg-gradient-primary" : ""}
                >
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCandidates.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No candidates match your current filters.</p>
          <Button
            variant="outline"
            onClick={() => setFilters({
              search: "",
              location: "",
              availability: "",
              minSalary: 0,
              maxSalary: 300000,
              education: "",
              skills: [],
              experienceLevel: ""
            })}
            className="mt-4"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}