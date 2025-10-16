import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Check, FlaskConical, ShoppingCart } from "lucide-react";

type QuestionType = "likert" | "multiple" | "ranking" | "text";
type LikertConfig = {
  scaleMin: number; // 1
  scaleMax: number; // 1..10
  leftLabel: string;
  rightLabel: string;
};
type Question = {
  id: number | string;
  type: QuestionType;
  text: string;
  config?: { likert?: LikertConfig };
};

type Category = "affective" | "descriptive" | "discriminative" | "";

type ProductDetail = {
  id: number | string;
  name: string;
  code: string;
  notes: string;
};

function notifyStudiesUpdated() {
  // lets other tabs/components know storage changed
  window.dispatchEvent(new Event("msme:studies-updated"));
}

// ---- local storage utils ----
const STORAGE_KEY = "msmeStudies";

type StoredStudy = {
  id: string;
  name: string;             // for dashboard card
  type: "Sensory Study" | "Market Study";
  responses: number;
  status: "Active" | "Completed" | "Draft";
  progress: number;         // 0..100
  createdAt: string;        // ISO
  isPublic: boolean;

  // full payload for later use
  payload: {
    type: "sensory" | "market" | "";
    title: string;
    description: string;
    category: Category;
    products: ProductDetail[];
    questions: Question[];
  };
};

function getStoredStudies(): StoredStudy[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setStoredStudies(next: StoredStudy[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export default function CreateStudy() {
  const navigate = useNavigate();

  // wizard state
  const [step, setStep] = useState(1);
  const [studyType, setStudyType] = useState<"sensory" | "market" | "">("");
  const [studyTitle, setStudyTitle] = useState("");
  const [studyDescription, setStudyDescription] = useState("");

  // new: category + products
  const [category, setCategory] = useState<Category>("");
  const [productCount, setProductCount] = useState<number>(0);
  const [products, setProducts] = useState<ProductDetail[]>([]);

  // questions
  const [questions, setQuestions] = useState<Question[]>([]);

  // Likert bulk-add dialog
  const [likertDialogOpen, setLikertDialogOpen] = useState(false);
  const [likertCount, setLikertCount] = useState<number>(1);
  const [likertScaleMax, setLikertScaleMax] = useState<number>(5);
  const [likertLeftLabel, setLikertLeftLabel] = useState("Strongly Disagree");
  const [likertRightLabel, setLikertRightLabel] = useState("Strongly Agree");

  // dynamic steps: insert "Products" if Affective
  const steps = useMemo(
    () =>
      category === "affective"
        ? (["Type", "Details", "Products", "Questions", "Preview"] as const)
        : (["Type", "Details", "Questions", "Preview"] as const),
    [category]
  );
  const totalSteps = steps.length;
  const labelForStep = (idx: number) => steps[idx - 1];

  const handleNext = () => {
    if (step === 1 && !studyType) {
      toast.error("Please select a study type");
      return;
    }
    if (labelForStep(step) === "Details") {
      if (!studyTitle || !studyDescription) {
        toast.error("Please fill in all fields");
        return;
      }
      if (!category) {
        toast.error("Please choose a Category");
        return;
      }
    }
    if (labelForStep(step) === "Products") {
      if (!productCount || productCount < 1) {
        toast.error("Please set how many products to add (at least 1).");
        return;
      }
      if (productCount > 50) {
        toast.error("For usability, add 50 products or fewer.");
        return;
      }
      const next = Array.from({ length: productCount }, (_, i) => {
        const existing = products[i];
        return (
          existing ?? {
            id: crypto.randomUUID?.() ?? `${Date.now()}-${i}`,
            name: "",
            code: `P${(i + 1).toString().padStart(2, "0")}`,
            notes: "",
          }
        );
      });
      setProducts(next);
    }
    if (step < totalSteps) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handlePublish = () => {
    // minimal validation before publish
    if (!studyType || !studyTitle) {
      toast.error("Please complete the Details step before publishing.");
      return;
    }
    if (category === "affective" && products.length < 1) {
      toast.error("Please add at least one product for Affective studies.");
      return;
    }

    const payload = {
      type: studyType,
      title: studyTitle.trim(),
      description: studyDescription.trim(),
      category,
      products: category === "affective" ? products : [],
      questions,
    };

    const card: StoredStudy = {
      id: crypto.randomUUID?.() ?? `${Date.now()}`,
      name: payload.title || (studyType === "sensory" ? "Untitled Sensory Study" : "Untitled Market Study"),
      type: studyType === "sensory" ? "Sensory Study" : "Market Study",
      responses: 0,
      status: "Active",
      progress: 0,
      createdAt: new Date().toISOString(),
      isPublic: true,
      payload,
    };

    try {
      const existing = getStoredStudies();
      setStoredStudies([card, ...existing]);
      toast.success("Study published! It’s now visible on your MSME Dashboard.");
      navigate("/msme/dashboard");
    } catch (e) {
      console.error(e);
      toast.error("Failed to publish. Please try again.");
    }
  };

  const addQuestion = (type: QuestionType) => {
    const base: Question = { id: crypto.randomUUID?.() ?? Date.now(), type, text: "" };
    if (type === "likert") {
      base.config = {
        likert: {
          scaleMin: 1,
          scaleMax: 5,
          leftLabel: "Strongly Disagree",
          rightLabel: "Strongly Agree",
        },
      };
    }
    setQuestions(prev => [...prev, base]);
  };

  const addLikertBatch = () => setLikertDialogOpen(true);

  const confirmLikertBatch = () => {
    if (!likertCount || likertCount < 1) {
      toast.error("Please enter at least 1 question.");
      return;
    }
    if (likertCount > 50) {
      toast.error("For usability, please add 50 or fewer questions at a time.");
      return;
    }
    if (likertScaleMax < 1 || likertScaleMax > 10) {
      toast.error("Scale must be between 1 and 10.");
      return;
    }
    const toAdd: Question[] = Array.from({ length: likertCount }).map((_, idx) => ({
      id: crypto.randomUUID?.() ?? `${Date.now()}-${idx}`,
      type: "likert",
      text: "",
      config: {
        likert: {
          scaleMin: 1,
          scaleMax: likertScaleMax,
          leftLabel: likertLeftLabel.trim() || "Left",
          rightLabel: likertRightLabel.trim() || "Right",
        },
      },
    }));
    setQuestions(prev => [...prev, ...toAdd]);
    setLikertDialogOpen(false);
    toast.success(`${likertCount} Likert question${likertCount > 1 ? "s" : ""} added`);
  };

  const updateQuestion = (index: number, updater: (q: Question) => Question) => {
    setQuestions(prev => {
      const next = [...prev];
      next[index] = updater(next[index]);
      return next;
    });
  };

  const onChangeProductCount = (n: number) => {
    if (Number.isNaN(n)) return;
    setProductCount(n);
    if (n < 0) return;
    setProducts(prev => {
      const next = [...prev];
      if (n > next.length) {
        const toAdd = Array.from({ length: n - next.length }, (_, i) => ({
          id: crypto.randomUUID?.() ?? `${Date.now()}-${i}`,
          name: "",
          code: `P${(next.length + i + 1).toString().padStart(2, "0")}`,
          notes: "",
        }));
        return [...next, ...toAdd];
      } else if (n < next.length) {
        return next.slice(0, n);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userType="msme" userName="BusinessCorp" />

      <main className="container py-8 max-w-4xl animate-fade-in">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((_, idx) => {
              const num = idx + 1;
              return (
                <div key={num} className="flex items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      step >= num ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                    aria-current={step === num ? "step" : undefined}
                  >
                    {step > num ? <Check className="h-5 w-5" aria-hidden="true" /> : num}
                  </div>
                  {num < steps.length && (
                    <div className={`flex-1 h-1 mx-2 ${step > num ? "bg-primary" : "bg-muted"}`} aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-sm font-medium">
            {steps.map((label, idx) => (
              <span key={label} className={step >= idx + 1 ? "text-foreground" : "text-muted-foreground"}>
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Step Card */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">
              {labelForStep(step) === "Type" && "Choose Study Type"}
              {labelForStep(step) === "Details" && "Study Details"}
              {labelForStep(step) === "Products" && "Product/s"}
              {labelForStep(step) === "Questions" && "Add Questions"}
              {labelForStep(step) === "Preview" && "Review & Publish"}
            </CardTitle>
            <CardDescription>
              {labelForStep(step) === "Type" && "Select the type of research you want to conduct"}
              {labelForStep(step) === "Details" && "Provide basic information about your study"}
              {labelForStep(step) === "Products" && "Set how many products will be evaluated"}
              {labelForStep(step) === "Questions" && "Enter product details and create participant questions"}
              {labelForStep(step) === "Preview" && "Review your study before publishing"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Type */}
            {labelForStep(step) === "Type" && (
              <RadioGroup value={studyType} onValueChange={(value: any) => setStudyType(value)} aria-label="Study Type">
                <div className="grid gap-4 md:grid-cols-2">
                  <label htmlFor="sensory" className="cursor-pointer">
                    <Card className={`card-hover border-2 ${studyType === "sensory" ? "border-primary bg-accent" : ""}`}>
                      <CardHeader>
                        <RadioGroupItem value="sensory" id="sensory" className="sr-only" />
                        <div className="flex items-center space-x-3">
                          <div className="p-3 bg-primary/10 rounded-xl">
                            <FlaskConical className="h-6 w-6 text-primary" aria-hidden="true" />
                          </div>
                          <div>
                            <CardTitle>Sensory Study</CardTitle>
                            <CardDescription className="mt-1">
                              Test taste, smell, texture, appearance of products
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  </label>

                  <label htmlFor="market" className="cursor-pointer">
                    <Card className={`card-hover border-2 ${studyType === "market" ? "border-primary bg-accent" : ""}`}>
                      <CardHeader>
                        <RadioGroupItem value="market" id="market" className="sr-only" />
                        <div className="flex items-center space-x-3">
                          <div className="p-3 bg-success/10 rounded-xl">
                            <ShoppingCart className="h-6 w-6 text-success" aria-hidden="true" />
                          </div>
                          <div>
                            <CardTitle>Market Study</CardTitle>
                            <CardDescription className="mt-1">
                              Gather consumer preferences and market insights
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  </label>
                </div>
              </RadioGroup>
            )}

            {/* Details */}
            {labelForStep(step) === "Details" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-base font-semibold">Study Title</Label>
                  <Input
                    id="title"
                    value={studyTitle}
                    onChange={(e) => setStudyTitle(e.target.value)}
                    className="h-12 text-base"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-base font-semibold">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the purpose and objectives of this study..."
                    value={studyDescription}
                    onChange={(e) => setStudyDescription(e.target.value)}
                    className="min-h-32 text-base"
                  />
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-base font-semibold">Category</Label>
                  <Select
                    value={category}
                    onValueChange={(v: Category) => {
                      setCategory(v);
                      if (v !== "affective") {
                        setProductCount(0);
                        setProducts([]);
                      }
                    }}
                  >
                    <SelectTrigger id="category" className="h-12 text-base">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="affective">Affective</SelectItem>
                      <SelectItem value="descriptive">Descriptive</SelectItem>
                      <SelectItem value="discriminative">Discriminative</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Choosing <span className="font-medium">Affective</span> adds a <em>Products</em> step before Questions.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target" className="text-base font-semibold">Target Responses</Label>
                  <Input id="target" type="number" inputMode="numeric" placeholder="100" className="h-12 text-base" />
                </div>
              </div>
            )}

            {/* Products (Affective only) */}
            {labelForStep(step) === "Products" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="product-count" className="text-base font-semibold">How many products?</Label>
                  <Input
                    id="product-count"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={50}
                    value={productCount || ""}
                    onChange={(e) => onChangeProductCount(Number(e.target.value))}
                    className="h-12 text-base"
                    aria-describedby="product-count-hint"
                  />
                  <p id="product-count-hint" className="text-xs text-muted-foreground">
                    You’ll fill in product details in the next step.
                  </p>
                </div>
              </div>
            )}

            {/* Questions (includes Product Details editor for Affective) */}
            {labelForStep(step) === "Questions" && (
              <div className="space-y-6">
                {category === "affective" && (
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold">Product Details ({products.length})</h4>
                    {products.length === 0 ? (
                      <div className="rounded-md border p-4 text-sm text-muted-foreground">
                        Set the number of products in the <strong>Products</strong> step to enable product details here.
                      </div>
                    ) : (
                      <div className="grid gap-4">
                        {products.map((p, i) => (
                          <Card key={p.id} className="border">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-base">Product {i + 1}</CardTitle>
                              <CardDescription>Enter product identifiers used in evaluation.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-3 sm:grid-cols-3">
                              <div className="space-y-2 sm:col-span-1">
                                <Label htmlFor={`p-name-${p.id}`}>Name</Label>
                                <Input
                                  id={`p-name-${p.id}`}
                                  placeholder="e.g., Sample A"
                                  value={p.name}
                                  onChange={(e) =>
                                    setProducts(prev => {
                                      const next = [...prev];
                                      next[i] = { ...next[i], name: e.target.value };
                                      return next;
                                    })
                                  }
                                />
                              </div>
                              <div className="space-y-2 sm:col-span-1">
                                <Label htmlFor={`p-code-${p.id}`}>Code</Label>
                                <Input
                                  id={`p-code-${p.id}`}
                                  placeholder={`P${(i + 1).toString().padStart(2, "0")}`}
                                  value={p.code}
                                  onChange={(e) =>
                                    setProducts(prev => {
                                      const next = [...prev];
                                      next[i] = { ...next[i], code: e.target.value };
                                      return next;
                                    })
                                  }
                                />
                              </div>
                              <div className="space-y-2 sm:col-span-1">
                                <Label htmlFor={`p-notes-${p.id}`}>Notes</Label>
                                <Input
                                  id={`p-notes-${p.id}`}
                                  placeholder="Optional"
                                  value={p.notes}
                                  onChange={(e) =>
                                    setProducts(prev => {
                                      const next = [...prev];
                                      next[i] = { ...next[i], notes: e.target.value };
                                      return next;
                                    })
                                  }
                                />
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Question builders */}
                <div className="space-y-4">
                  <div className="flex gap-2 flex-wrap">
                    <Button onClick={addLikertBatch} variant="outline" className="font-medium">
                      Add Likert Scale
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {questions.map((q, index) => (
                      <Card key={q.id} className="border-2">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base">Question {index + 1} — {q.type}</CardTitle>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setQuestions(questions.filter((_, i) => i !== index))}
                              aria-label={`Remove question ${index + 1}`}
                            >
                              Remove
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor={`q-text-${q.id}`} className="text-sm font-medium">Question text</Label>
                            <Input
                              id={`q-text-${q.id}`}
                              placeholder="Enter your question..."
                              value={q.text}
                              onChange={(e) => {
                                updateQuestion(index, (old) => ({ ...old, text: e.target.value }));
                              }}
                            />
                          </div>

                          {/* Likert preview (anchors/scale fixed from batch dialog) */}
                          {q.type === "likert" && q.config?.likert && (
                            <div className="space-y-3">
                              <div className="mt-2">
                                <Label className="mb-2 block">Preview</Label>
                                <div className="flex items-center gap-3 flex-wrap">
                                  <span className="text-sm text-muted-foreground">{q.config.likert.leftLabel}</span>
                                  <div className="flex items-center gap-2">
                                    {Array.from({ length: q.config.likert.scaleMax }, (_, i) => i + 1).map((n) => (
                                      <label key={n} className="flex items-center gap-1 cursor-pointer">
                                        <input type="radio" name={`likert-preview-${q.id}`} className="accent-primary" aria-label={`Option ${n}`} />
                                        <span className="text-sm">{n}</span>
                                      </label>
                                    ))}
                                  </div>
                                  <span className="text-sm text-muted-foreground">{q.config.likert.rightLabel}</span>
                                </div>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}

                    {questions.length === 0 && (
                      <div className="text-center py-12 text-muted-foreground">
                        <p>No questions added yet. Click the button above to add Likert questions.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Preview */}
            {labelForStep(step) === "Preview" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold text-xl mb-2">{studyTitle || "Untitled Study"}</h3>
                  <p className="text-muted-foreground">{studyDescription || "No description"}</p>
                  <div className="mt-4 inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
                    {studyType === "sensory" ? "Sensory Study" : "Market Study"}
                  </div>
                  {category && (
                    <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-muted text-foreground text-sm">
                      Category: {category.charAt(0).toUpperCase() + category.slice(1)}
                    </div>
                  )}
                </div>

                {category === "affective" && (
                  <div>
                    <h4 className="font-bold mb-3">Products ({products.length})</h4>
                    <div className="space-y-2">
                      {products.map((p, i) => (
                        <div key={p.id} className="p-3 rounded-lg border text-sm">
                          <div className="font-medium">Product {i + 1}</div>
                          <div className="grid sm:grid-cols-3 gap-2 mt-1">
                            <div><span className="text-muted-foreground">Name:</span> {p.name || <em className="text-muted-foreground">—</em>}</div>
                            <div><span className="text-muted-foreground">Code:</span> {p.code || <em className="text-muted-foreground">—</em>}</div>
                            <div><span className="text-muted-foreground">Notes:</span> {p.notes || <em className="text-muted-foreground">—</em>}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-bold mb-3">Questions ({questions.length})</h4>
                  <div className="space-y-3">
                    {questions.map((q, index) => (
                      <div key={q.id} className="p-3 rounded-lg border">
                        <div className="font-medium">
                          <span className="mr-1">{index + 1}.</span>
                          {q.text || <span className="text-muted-foreground">Empty question</span>}
                          <span className="ml-2 text-xs text-muted-foreground">({q.type})</span>
                        </div>
                        {q.type === "likert" && q.config?.likert && (
                          <div className="mt-2 flex items-center gap-3 flex-wrap">
                            <span className="text-xs text-muted-foreground">{q.config.likert.leftLabel}</span>
                            <div className="flex items-center gap-2">
                              {Array.from({ length: q.config.likert.scaleMax }, (_, i) => i + 1).map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  className="h-8 w-8 rounded border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                  aria-label={`Likert option ${n}`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                            <span className="text-xs text-muted-foreground">{q.config.likert.rightLabel}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Nav buttons */}
        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={handleBack} disabled={step === 1} className="font-semibold">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          {step < totalSteps ? (
            <Button onClick={handleNext} className="font-semibold">
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handlePublish} className="font-semibold">
              <Check className="mr-2 h-4 w-4" />
              Publish Study
            </Button>
          )}
        </div>
      </main>

      {/* Likert bulk-add Dialog */}
      <Dialog open={likertDialogOpen} onOpenChange={setLikertDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Likert Questions</DialogTitle>
            <DialogDescription>
              Quickly add multiple Likert questions with a scale from <strong>1</strong> to your chosen maximum (up to <strong>10</strong>).
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="likert-count">Number of questions</Label>
              <Input
                id="likert-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={50}
                value={likertCount}
                onChange={(e) => setLikertCount(Number(e.target.value))}
                aria-describedby="likert-count-hint"
              />
              <p id="likert-count-hint" className="text-xs text-muted-foreground">Max 50 per batch</p>
            </div>

            <div className="space-y-2">
              <Label>Scale maximum (1–10)</Label>
              <Select value={String(likertScaleMax)} onValueChange={(v) => setLikertScaleMax(Number(v))}>
                <SelectTrigger aria-label="Select Likert scale max">
                  <SelectValue placeholder="Select scale" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <SelectItem key={n} value={String(n)}>{`1 - ${n}`}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="left-anchor">Left anchor</Label>
                <Input id="left-anchor" value={likertLeftLabel} onChange={(e) => setLikertLeftLabel(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="right-anchor">Right anchor</Label>
                <Input id="right-anchor" value={likertRightLabel} onChange={(e) => setLikertRightLabel(e.target.value)} />
              </div>
            </div>

            {/* Tiny preview */}
            <div className="space-y-2">
              <Label className="text-sm">Preview</Label>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs text-muted-foreground">{likertLeftLabel}</span>
                <div className="flex items-center gap-2">
                  {Array.from({ length: likertScaleMax }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className="h-7 w-7 rounded border text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                      aria-label={`Likert option ${n}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">{likertRightLabel}</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setLikertDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmLikertBatch}>Add Questions</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
