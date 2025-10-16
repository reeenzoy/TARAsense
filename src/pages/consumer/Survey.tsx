import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

export default function ConsumerSurvey() {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isComplete, setIsComplete] = useState(false);

  const questions = [
    {
      id: 1,
      text: "How would you rate the overall taste of this mango juice?",
      type: "likert",
      options: ["Strongly Dislike", "Dislike", "Neutral", "Like", "Strongly Like"],
    },
    {
      id: 2,
      text: "How would you rate the sweetness level?",
      type: "likert",
      options: ["Too Sweet", "Slightly Sweet", "Just Right", "Slightly Bland", "Too Bland"],
    },
    {
      id: 3,
      text: "Would you purchase this product?",
      type: "multiple",
      options: ["Definitely Yes", "Probably Yes", "Maybe", "Probably No", "Definitely No"],
    },
  ];

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleNext = () => {
    if (!answers[currentQuestion]) {
      toast.error("Please select an answer");
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    setIsComplete(true);
    toast.success("Thank you for completing the survey! You earned 50 points.");
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-accent via-background to-muted flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 shadow-strong text-center animate-scale-in">
          <CardHeader className="space-y-4">
            <div className="mx-auto w-16 h-16 bg-success/10 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-success" />
            </div>
            <CardTitle className="text-3xl font-extrabold">Thank You!</CardTitle>
            <CardDescription className="text-base">
              Your responses have been recorded successfully
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-primary/10 border-2 border-primary/20">
              <p className="text-2xl font-bold text-primary mb-1">+50 Points</p>
              <p className="text-sm text-muted-foreground">Added to your account</p>
            </div>
            <Button
              onClick={() => navigate("/consumer/profile")}
              className="w-full h-12 font-semibold"
            >
              View Profile
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent via-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-2xl animate-fade-in">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold mb-2">
            <span className="text-primary">TARA</span>
            <span className="text-foreground">Sense</span>
          </h1>
          <p className="text-muted-foreground">Mango Juice Taste Test</p>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm font-semibold text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="border-2 shadow-strong">
          <CardHeader>
            <CardTitle className="text-2xl font-bold leading-tight">{question.text}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <RadioGroup
              value={answers[currentQuestion] || ""}
              onValueChange={(value) => setAnswers({ ...answers, [currentQuestion]: value })}
            >
              <div className="space-y-3">
                {question.options.map((option, index) => (
                  <label
                    key={index}
                    className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all hover:border-primary ${
                      answers[currentQuestion] === option
                        ? "border-primary bg-accent"
                        : "border-border"
                    }`}
                  >
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer font-medium"
                    >
                      {option}
                    </Label>
                  </label>
                ))}
              </div>
            </RadioGroup>

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
                className="font-semibold"
              >
                Back
              </Button>
              <Button onClick={handleNext} className="font-semibold px-8">
                {currentQuestion === questions.length - 1 ? "Submit" : "Next"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
