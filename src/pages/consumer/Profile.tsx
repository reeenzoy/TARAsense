import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, CheckCircle, Clock } from "lucide-react";

export default function ConsumerProfile() {
  const stats = [
    { label: "Total Surveys", value: "23", icon: CheckCircle, color: "text-success" },
    { label: "Total Points", value: "1,150", icon: Star, color: "text-warning" },
    { label: "Active Surveys", value: "2", icon: Clock, color: "text-primary" },
    { label: "Rank", value: "#47", icon: Trophy, color: "text-foreground" },
  ];

  const recentSurveys = [
    {
      id: 1,
      title: "Mango Juice Taste Test",
      date: "March 20, 2024",
      points: 50,
      status: "Completed",
    },
    {
      id: 2,
      title: "Packaging Design Feedback",
      date: "March 18, 2024",
      points: 30,
      status: "Completed",
    },
    {
      id: 3,
      title: "Chocolate Bar Preferences",
      date: "March 15, 2024",
      points: 50,
      status: "Completed",
    },
    {
      id: 4,
      title: "Coffee Flavor Profile",
      date: "In Progress",
      points: 40,
      status: "Active",
    },
  ];

  const achievements = [
    { name: "First Survey", description: "Completed your first survey", earned: true },
    { name: "Survey Streak", description: "Completed 5 surveys in a week", earned: true },
    { name: "Points Master", description: "Earned 1000+ points", earned: true },
    { name: "Early Bird", description: "Complete 10 surveys", earned: false },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header userType="consumer" userName="John Doe" />
      
      <main className="container py-8 animate-fade-in">
        {/* Profile Header */}
        <Card className="border-2 mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
              <Avatar className="h-24 w-24 border-4 border-primary">
                <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-3xl font-extrabold mb-2">John Doe</h1>
                <p className="text-muted-foreground mb-4">john.doe@example.com</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <Badge className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20">
                    Active Participant
                  </Badge>
                  <Badge className="bg-warning/10 text-warning border border-warning/20 hover:bg-warning/20">
                    Top Contributor
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="card-hover border-2">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Recent Surveys */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Recent Surveys</CardTitle>
              <CardDescription className="text-base">
                Your participation history
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSurveys.map((survey) => (
                  <div
                    key={survey.id}
                    className="p-4 rounded-lg border-2 hover:border-primary transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-base mb-1">{survey.title}</h3>
                        <p className="text-sm text-muted-foreground">{survey.date}</p>
                      </div>
                      <span
                        className={
                          survey.status === "Completed" ? "badge-success" : "badge-warning"
                        }
                      >
                        {survey.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-warning mr-2" />
                        <span className="text-sm font-semibold">{survey.points} points</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Achievements</CardTitle>
              <CardDescription className="text-base">
                Unlock badges as you participate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {achievements.map((achievement, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 ${
                      achievement.earned
                        ? "border-primary/20 bg-accent"
                        : "border-border opacity-60"
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div
                        className={`p-2 rounded-lg ${
                          achievement.earned ? "bg-primary/10" : "bg-muted"
                        }`}
                      >
                        <Trophy
                          className={`h-5 w-5 ${
                            achievement.earned ? "text-primary" : "text-muted-foreground"
                          }`}
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold mb-1">{achievement.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {achievement.description}
                        </p>
                      </div>
                      {achievement.earned && (
                        <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
