import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Download, FileText, Sparkles, TrendingUp, Users, Star } from "lucide-react";

export default function Results() {
  // Sample data
  const likertData = [
    { rating: "Strongly Dislike", count: 12 },
    { rating: "Dislike", count: 28 },
    { rating: "Neutral", count: 45 },
    { rating: "Like", count: 98 },
    { rating: "Strongly Like", count: 51 },
  ];

  const demographicData = [
    { name: "18-25", value: 35 },
    { name: "26-35", value: 45 },
    { name: "36-45", value: 28 },
    { name: "46+", value: 26 },
  ];

  const COLORS = ["#FF6600", "#000000", "#999999", "#CCCCCC"];

  return (
    <div className="min-h-screen bg-background">
      <Header userType="msme" userName="BusinessCorp" />
      
      <main className="container py-8 animate-fade-in">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-4xl font-extrabold mb-2">Mango Juice Taste Test</h1>
              <p className="text-muted-foreground text-lg">Sensory Study • Created on March 15, 2024</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="font-semibold">
                <Download className="mr-2 h-4 w-4" />
                Export PDF
              </Button>
              <Button variant="outline" className="font-semibold">
                <FileText className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Responses
              </CardTitle>
              <Users className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">234</div>
              <p className="text-xs text-muted-foreground mt-1">78% of target</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Rating
              </CardTitle>
              <Star className="h-5 w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">4.2/5</div>
              <p className="text-xs text-success mt-1">+0.3 from last study</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Completion Rate
              </CardTitle>
              <TrendingUp className="h-5 w-5 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">92%</div>
              <p className="text-xs text-muted-foreground mt-1">Very high engagement</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Study Duration
              </CardTitle>
              <FileText className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">14d</div>
              <p className="text-xs text-muted-foreground mt-1">Closes in 7 days</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Likert Scale Chart */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Overall Taste Rating</CardTitle>
              <CardDescription>How would you rate the overall taste?</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={likertData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="rating" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Demographics Chart */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Age Demographics</CardTitle>
              <CardDescription>Distribution of participant ages</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={demographicData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {demographicData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights Section */}
        <Card className="border-2 mt-8">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <CardTitle className="text-2xl font-bold">AI Insights</CardTitle>
            </div>
            <CardDescription className="text-base">
              Ask questions about your study results and get instant insights
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Sample AI Insight */}
            <div className="p-4 rounded-lg bg-accent border-2 border-primary/20">
              <p className="text-sm text-muted-foreground mb-2">AI Analysis</p>
              <p className="font-medium">
                The study shows strong positive sentiment with 64% of participants rating "Like" or "Strongly Like". 
                The 26-35 age group represents your largest demographic segment at 45%, suggesting strong appeal among 
                young professionals. Consider targeting marketing efforts toward this demographic for maximum impact.
              </p>
            </div>

            {/* AI Question Input */}
            <div className="space-y-2">
              <Textarea
                placeholder="Ask a question about your results... (e.g., 'What are the key takeaways from this study?')"
                className="min-h-24"
              />
              <Button className="w-full font-semibold">
                <Sparkles className="mr-2 h-4 w-4" />
                Get AI Insights
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
