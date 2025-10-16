import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, Send } from "lucide-react";

export default function Assistant() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      content: "Hello! I'm your TARASense AI Assistant. I can help you analyze study results, suggest improvements, and answer questions about food innovation. How can I assist you today?",
    },
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      role: "user",
      content: input,
    };

    const assistantMessage = {
      id: messages.length + 2,
      role: "assistant",
      content: "This is a UI demonstration. In the full implementation, this would connect to an AI service to provide intelligent responses based on your studies and data.",
    };

    setMessages([...messages, userMessage, assistantMessage]);
    setInput("");
  };

  const quickPrompts = [
    "Summarize my latest study results",
    "What are the key insights from my sensory tests?",
    "How can I improve response rates?",
    "Suggest questions for a market study",
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header userType="msme" userName="BusinessCorp" />
      
      <main className="container py-8 max-w-5xl animate-fade-in">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-extrabold">AI Assistant</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Get intelligent insights and recommendations for your food innovation projects
          </p>
        </div>

        <Card className="border-2">
          <CardHeader className="border-b">
            <CardTitle className="text-xl font-bold">Chat with AI</CardTitle>
            <CardDescription>
              Ask questions about your studies, get insights, and receive recommendations
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {/* Messages Area */}
            <ScrollArea className="h-[500px] p-6">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground ml-auto"
                          : "bg-muted"
                      }`}
                    >
                      {message.role === "assistant" && (
                        <div className="flex items-center space-x-2 mb-2">
                          <Sparkles className="h-4 w-4 text-primary" />
                          <span className="text-xs font-semibold text-primary">AI Assistant</span>
                        </div>
                      )}
                      <p className="text-sm leading-relaxed">{message.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Quick Prompts */}
            <div className="border-t border-b bg-muted/30 p-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2">Quick Prompts:</p>
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((prompt, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => setInput(prompt)}
                    className="text-xs"
                  >
                    {prompt}
                  </Button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="p-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Type your question here..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSend()}
                  className="flex-1 h-11"
                />
                <Button onClick={handleSend} className="h-11 px-6 font-semibold">
                  <Send className="h-4 w-4 mr-2" />
                  Send
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Info Cards */}
        <div className="grid gap-6 md:grid-cols-3 mt-8">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-base font-bold">Study Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Get detailed analysis of your sensory and market studies with actionable recommendations
              </p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-base font-bold">Question Design</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Receive suggestions for effective survey questions tailored to your research goals
              </p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-base font-bold">Market Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Access food industry trends and consumer behavior insights to inform your strategy
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
