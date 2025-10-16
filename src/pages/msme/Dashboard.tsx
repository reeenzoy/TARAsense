import { useEffect, useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Plus,
  FileBarChart,
  Users,
  Calendar,
  Sparkles,
  TrendingUp,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** ---------- Types + storage helpers ---------- */
type StoredStudy = {
  id: string;
  name: string;
  type: "Sensory Study" | "Market Study";
  responses: number;
  status: "Active" | "Completed" | "Draft";
  progress: number; // 0..100
  createdAt: string; // ISO
  isPublic: boolean;
  payload: any;
};

const STORAGE_KEY = "msmeStudies";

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

function notifyStudiesUpdated() {
  window.dispatchEvent(new Event("msme:studies-updated"));
}
/** -------------------------------------------- */

export default function MsmeDashboard() {
  const [published, setPublished] = useState<StoredStudy[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<StoredStudy | null>(null);
  const location = useLocation();

  const load = () => setPublished(getStoredStudies());

  useEffect(() => {
    // initial load
    load();

    // keep in sync
    const onUpdated = () => load();
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) load();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") load();
    };

    window.addEventListener("msme:studies-updated", onUpdated);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("msme:studies-updated", onUpdated);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, location.pathname]);

  const handleAskUnpublish = (study: StoredStudy) => {
    setPendingDelete(study);
    setConfirmOpen(true);
  };

  const handleConfirmUnpublish = () => {
    if (!pendingDelete) return;
    const next = getStoredStudies().filter((s) => s.id !== pendingDelete.id);
    setStoredStudies(next);
    notifyStudiesUpdated(); // refresh other views/tabs
    setPublished(next);     // refresh myself
    setConfirmOpen(false);
    setPendingDelete(null);
  };

  const stats = useMemo(
    () => [
      { label: "Active Studies", value: "12", icon: FileBarChart, color: "text-primary" },
      { label: "Total Responses", value: "2,845", icon: Users, color: "text-success" },
      { label: "FIC Bookings", value: "3", icon: Calendar, color: "text-warning" },
      { label: "AI Insights", value: "47", icon: Sparkles, color: "text-primary" },
    ],
    []
  );

  const recentStudies = [
    { id: 1, name: "Mango Juice Taste Test", type: "Sensory Study", responses: 234, status: "Active" as const, progress: 78 },
    { id: 2, name: "Packaging Design Feedback", type: "Market Study", responses: 189, status: "Active" as const, progress: 63 },
    { id: 3, name: "Price Point Analysis", type: "Market Study", responses: 456, status: "Completed" as const, progress: 100 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header userType="msme" userName="BusinessCorp" />

      <main className="container py-8 animate-fade-in">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold mb-2">
            Welcome back, <span className="text-primary">BusinessCorp</span>
          </h1>
          <p className="text-muted-foreground text-lg">Here's what's happening with your food innovation studies</p>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="card-hover border-2">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Link to="/msme/create-study">
            <Card className="card-hover border-2 border-primary/20 hover:border-primary h-full">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-primary/10 rounded-xl">
                    <Plus className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Create New Study</CardTitle>
                    <CardDescription>Launch a sensory or market study</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/msme/fic-booking">
            <Card className="card-hover border-2 border-warning/20 hover:border-warning h-full">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-warning/10 rounded-xl">
                    <Calendar className="h-6 w-6 text-warning" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Book FIC</CardTitle>
                    <CardDescription>Reserve innovation center facilities</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/msme/assistant">
            <Card className="card-hover border-2 border-success/20 hover:border-success h-full">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-success/10 rounded-xl">
                    <Sparkles className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">AI Assistant</CardTitle>
                    <CardDescription>Get insights and recommendations</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* Your Published Studies */}
        {published.length > 0 && (
          <Card className="border-2 mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold">Your Published Studies</CardTitle>
                  <CardDescription className="text-base">The studies you’ve recently published</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {published.map((study) => (
                  <div key={study.id} className="p-4 rounded-lg border-2 hover:border-primary/60 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <Link to={`/msme/results/${study.id}`} className="block">
                          <h3 className="font-bold text-lg mb-1">{study.name}</h3>
                          <p className="text-sm text-muted-foreground">{study.type}</p>
                        </Link>
                      </div>
                      <span className={`badge-${study.status === "Active" ? "success" : "pending"}`}>
                        {study.status === "Active" ? (
                          <Clock className="h-3 w-3 inline mr-1" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3 inline mr-1" />
                        )}
                        {study.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="text-sm font-medium">{study.responses} responses</span>
                        </div>
                        <div className="flex items-center">
                          <TrendingUp className="h-4 w-4 mr-2 text-success" />
                          <span className="text-sm font-medium">{study.progress}%</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link to={`/msme/results/${study.id}`}>
                          <Button variant="ghost" size="sm">View Details →</Button>
                        </Link>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleAskUnpublish(study)}
                          aria-label={`Unpublish ${study.name}`}
                        >
                          Unpublish
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Studies (static demo) */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold">Recent Studies</CardTitle>
                <CardDescription className="text-base">Monitor your active research projects</CardDescription>
              </div>
              <Button variant="outline">View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentStudies.map((study) => (
                <Link key={study.id} to={`/msme/results/${study.id}`}>
                  <div className="p-4 rounded-lg border-2 hover:border-primary transition-colors cursor-pointer">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-1">{study.name}</h3>
                        <p className="text-sm text-muted-foreground">{study.type}</p>
                      </div>
                      <span className={`badge-${study.status === "Active" ? "success" : "pending"}`}>
                        {study.status === "Active" ? (
                          <Clock className="h-3 w-3 inline mr-1" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3 inline mr-1" />
                        )}
                        {study.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                          <span className="text-sm font-medium">{study.responses} responses</span>
                        </div>
                        <div className="flex items-center">
                          <TrendingUp className="h-4 w-4 mr-2 text-success" />
                          <span className="text-sm font-medium">{study.progress}%</span>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">View Details →</Button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Confirm Unpublish Dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unpublish this study?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove <span className="font-medium">{pendingDelete?.name}</span> from your dashboard.
              You can republish it later from your drafts if you keep a copy elsewhere.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmUnpublish}>Unpublish</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
