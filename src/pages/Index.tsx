import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  CheckCircle2,
  CloudSun,
  Droplets,
  LayoutDashboard,
  Leaf,
  ListTodo,
  Map,
  Search,
  Sprout,
  TrendingUp,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CropPredictionForm } from '@/components/CropPredictionForm';
import { PredictionResults } from '@/components/PredictionResults';
import { ModelTraining } from '@/components/ModelTraining';
import { TaskBoard } from '@/components/dashboard/TaskBoard';
import { FieldsGrid } from '@/components/dashboard/FieldsGrid';
import { CropPredictionModel } from '@/services/mlModel';
import { generateCropData, PredictionInput, PredictionResult } from '@/services/cropData';
import {
  api,
  FarmField,
  FarmTask,
  OverviewData,
  PredictionHistoryItem,
  TaskStatus,
} from '@/services/api';
import { useToast } from '@/hooks/use-toast';

type NavTab = 'overview' | 'tasks' | 'fields' | 'predictor';

const YIELD_TREND_DATA = [
  { month: 'Jul', projected: 5.2, actual: 5.0 },
  { month: 'Aug', projected: 5.8, actual: 5.7 },
  { month: 'Sep', projected: 6.1, actual: 6.3 },
  { month: 'Oct', projected: 6.5, actual: 6.4 },
  { month: 'Nov', projected: 6.9, actual: 7.0 },
  { month: 'Dec', projected: 7.2, actual: 7.1 },
];

const Index = () => {
  const [activeNav, setActiveNav] = useState<NavTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [apiOnline, setApiOnline] = useState<boolean>(false);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [tasks, setTasks] = useState<FarmTask[]>([]);
  const [fields, setFields] = useState<FarmField[]>([]);
  const [predictions, setPredictions] = useState<PredictionHistoryItem[]>([]);

  // Existing ML Pipeline state
  const [model, setModel] = useState<CropPredictionModel | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useToast();

  const loadDashboardData = async () => {
    try {
      const [ov, tsk, fld, prd] = await Promise.all([
        api.getOverview(),
        api.getTasks(),
        api.getFields(),
        api.getPredictions(),
      ]);
      setOverview(ov);
      setTasks(tsk);
      setFields(fld);
      setPredictions(prd);
      setApiOnline(true);
    } catch {
      setApiOnline(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    // Auto-initialize pretrained Random Forest model on startup
    try {
      const pretrained = new CropPredictionModel();
      const sampleData = generateCropData(300);
      pretrained.train(sampleData);
      setModel(pretrained);
    } catch {
      // Fallback: user can still train manually
    }
  }, []);

  const handleCreateTask = async (task: Partial<FarmTask>) => {
    try {
      const created = await api.createTask(task);
      setTasks((prev) => [created, ...prev]);
      toast({ title: 'Task Created', description: `"${created.title}" added to board.` });
      loadDashboardData();
    } catch {
      toast({
        title: 'API Offline',
        description: 'Start the backend with `npm run server` to persist tasks.',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateTaskStatus = async (id: string, status: TaskStatus) => {
    try {
      const updated = await api.updateTask(id, { status });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      loadDashboardData();
    } catch {
      toast({
        title: 'Update Failed',
        description: 'Could not reach AgroControl API.',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast({ title: 'Task Removed' });
      loadDashboardData();
    } catch {
      toast({
        title: 'Delete Failed',
        description: 'Could not reach AgroControl API.',
        variant: 'destructive',
      });
    }
  };

  const handleModelTrained = (trainedModel: CropPredictionModel) => {
    setModel(trainedModel);
    toast({
      title: 'Model Training Complete',
      description: 'Your Random Forest crop prediction model is ready!',
      duration: 4000,
    });
  };

  const handlePredict = async (input: PredictionInput) => {
    if (!model) {
      toast({
        title: 'Model Not Trained',
        description: 'Please train the model first before making predictions.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const result = model.predict(input);
      setPrediction(result);

      if (apiOnline) {
        const saved = await api.savePrediction({
          cropType: input.cropType,
          field: 'Custom Forecast',
          predictedYield: result.predictedYield,
          confidence: result.confidence,
        });
        setPredictions((prev) => [saved, ...prev]);
      }

      toast({
        title: 'Prediction Complete',
        description: `Predicted yield: ${result.predictedYield} tons/ha (${Math.round(result.confidence * 100)}% confidence).`,
      });
    } catch {
      toast({
        title: 'Prediction Error',
        description: 'Failed to generate prediction. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return tasks;
    const q = searchQuery.toLowerCase();
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.field.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q)
    );
  }, [tasks, searchQuery]);

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'tasks', label: 'Operations & Tasks', icon: <ListTodo className="h-4 w-4" /> },
    { id: 'fields', label: 'Fields & Plots', icon: <Map className="h-4 w-4" /> },
    { id: 'predictor', label: 'AI Yield Predictor', icon: <Brain className="h-4 w-4" /> },
  ];

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row text-slate-900 relative bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/images/hero-agriculture.jpg')" }}
    >
      {/* Glassmorphic background overlay */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#F7F8F6]/85 via-[#F7F8F6]/75 to-[#E8EFEA]/80 backdrop-blur-[2px] pointer-events-none" />

      {/* Sidebar */}
      <aside className="relative z-10 w-full lg:w-64 bg-[#143326]/85 backdrop-blur-xl text-white flex flex-col shrink-0 border-r border-white/15">
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
            <Sprout className="h-6 w-6 text-emerald-300" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none">AgroControl</h1>
            <p className="text-[11px] text-emerald-300/80 mt-1">Agri-Foresight Platform</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-500/20 text-white border border-emerald-400/30'
                    : 'text-emerald-100/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 m-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-emerald-100/80 font-medium">Backend API</span>
            <Badge
              variant="outline"
              className={
                apiOnline
                  ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                  : 'border-amber-400/40 bg-amber-500/20 text-amber-200'
              }
            >
              {apiOnline ? 'Live' : 'Offline'}
            </Badge>
          </div>
          <p className="text-[11px] font-mono text-emerald-200/90 break-all">
            http://localhost:3001/api
          </p>
          <p className="text-[10px] text-emerald-100/60 leading-relaxed">
            Routes: /overview, /tasks, /fields, /ml/train, /ml/predict
          </p>
          <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[11px]">
            <span className="text-emerald-100/70">ML Model</span>
            <span className="text-emerald-300 font-medium">
              {model ? 'Pretrained Ready' : 'Not Loaded'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white/70 backdrop-blur-md border-b border-white/50 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search tasks, fields, assignees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-50 border-slate-200"
            />
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200 px-3 py-1">
              <Leaf className="mr-1.5 h-3.5 w-3.5" />
              Season 2026 • Active
            </Badge>
            <Button
              size="sm"
              className="bg-[#1B4332] hover:bg-[#143326] text-white"
              onClick={() => setActiveNav('tasks')}
            >
              Manage Tasks
            </Button>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {activeNav === 'overview' && (
            <>
              {/* KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <Card className="bg-white border-slate-200/80 shadow-sm">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Total Cultivated Area</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">
                        {overview?.kpis.totalAreaHa ?? 156.5} ha
                      </p>
                      <p className="text-xs text-emerald-700 mt-1">
                        {overview?.kpis.activeFields ?? fields.length} active plots
                      </p>
                    </div>
                    <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center">
                      <Map className="h-5 w-5 text-emerald-700" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-slate-200/80 shadow-sm">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Avg. Crop Health</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">
                        {overview?.kpis.avgHealthScore ?? 88}%
                      </p>
                      <p className="text-xs text-emerald-700 mt-1">Optimal NDVI index</p>
                    </div>
                    <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center">
                      <Activity className="h-5 w-5 text-emerald-700" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-slate-200/80 shadow-sm">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Avg. Yield Forecast</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">
                        {overview?.kpis.avgPredictedYield ?? 6.58} t/ha
                      </p>
                      <p className="text-xs text-emerald-700 mt-1">+8.4% vs last season</p>
                    </div>
                    <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center">
                      <TrendingUp className="h-5 w-5 text-emerald-700" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-slate-200/80 shadow-sm">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Operations Status</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">
                        {overview?.kpis.taskCounts.completed ?? 2}/{overview?.kpis.taskCounts.total ?? tasks.length}
                      </p>
                      <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        {overview?.kpis.taskCounts.overdue ?? 1} overdue
                      </p>
                    </div>
                    <div className="h-11 w-11 rounded-xl bg-amber-50 flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5 text-amber-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts & Weather */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 bg-white border-slate-200/80 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold">
                      Yield Forecast vs Actual (tons/ha)
                    </CardTitle>
                    <CardDescription>
                      Monthly agronomy performance across all active plots
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={YIELD_TREND_DATA}>
                        <defs>
                          <linearGradient id="yieldGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#1B4332" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#1B4332" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                        <YAxis stroke="#64748B" fontSize={12} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="projected"
                          stroke="#52B788"
                          strokeWidth={2}
                          fill="transparent"
                          name="Projected"
                        />
                        <Area
                          type="monotone"
                          dataKey="actual"
                          stroke="#1B4332"
                          strokeWidth={2.5}
                          fill="url(#yieldGrad)"
                          name="Actual"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="bg-[#143326] text-white border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      <CloudSun className="h-5 w-5 text-amber-300" />
                      Field Weather Telemetry
                    </CardTitle>
                    <CardDescription className="text-emerald-100/70">
                      {overview?.weather.condition ?? 'Partly Cloudy'} • Live Station
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold">
                        {overview?.weather.tempC ?? 24}°C
                      </span>
                      <span className="text-sm text-emerald-200">Optimal for spraying</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="bg-white/10 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-200">
                          <Droplets className="h-3.5 w-3.5" /> Humidity
                        </div>
                        <p className="text-lg font-semibold mt-1">
                          {overview?.weather.humidity ?? 62}%
                        </p>
                      </div>
                      <div className="bg-white/10 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-200">
                          <Wind className="h-3.5 w-3.5" /> Wind
                        </div>
                        <p className="text-lg font-semibold mt-1">
                          {overview?.weather.windKmh ?? 12} km/h
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Tasks Preview */}
              <Card className="bg-white border-slate-200/80 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold">Recent Field Operations</CardTitle>
                    <CardDescription>Latest scheduled and active farm tasks</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setActiveNav('tasks')}>
                    View All
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="divide-y divide-slate-100">
                    {filteredTasks.slice(0, 4).map((t) => (
                      <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{t.title}</p>
                          <p className="text-xs text-slate-500">
                            {t.field} • Assigned to {t.assignee}
                          </p>
                        </div>
                        <Badge variant="secondary" className="capitalize">
                          {t.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeNav === 'tasks' && (
            <TaskBoard
              tasks={filteredTasks}
              fields={fields.map((f) => f.name)}
              onCreateTask={handleCreateTask}
              onUpdateStatus={handleUpdateTaskStatus}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeNav === 'fields' && (
            <FieldsGrid
              fields={fields}
              onPredictField={() => setActiveNav('predictor')}
            />
          )}

          {activeNav === 'predictor' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  AI Crop Yield Predictor
                </h2>
                <p className="text-sm text-slate-500">
                  Train the Random Forest model and run yield forecasts for your plots.
                </p>
              </div>

              <Tabs defaultValue="train" className="space-y-6">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                  <TabsTrigger value="train" className="flex items-center gap-2">
                    <Brain className="h-4 w-4" />
                    1. Train Model
                  </TabsTrigger>
                  <TabsTrigger value="predict" className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    2. Predict Yield
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="train">
                  <ModelTraining onModelTrained={handleModelTrained} />
                </TabsContent>

                <TabsContent value="predict" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <CropPredictionForm
                      onPredict={handlePredict}
                      isLoading={isLoading}
                      isModelTrained={!!model}
                    />
                    {prediction ? (
                      <PredictionResults result={prediction} />
                    ) : (
                      <Card className="bg-white border-slate-200/80 flex items-center justify-center p-8 text-center">
                        <div className="space-y-2 max-w-xs">
                          <Sprout className="h-10 w-10 text-emerald-600 mx-auto" />
                          <h3 className="font-semibold text-slate-900">No Prediction Yet</h3>
                          <p className="text-xs text-slate-500">
                            Train the model first, then submit soil & weather parameters to see
                            your yield forecast.
                          </p>
                        </div>
                      </Card>
                    )}
                  </div>

                  {predictions.length > 0 && (
                    <Card className="bg-white border-slate-200/80">
                      <CardHeader>
                        <CardTitle className="text-base">Recent Saved Forecasts</CardTitle>
                      </CardHeader>
                      <CardContent className="divide-y divide-slate-100">
                        {predictions.slice(0, 5).map((p) => (
                          <div key={p.id} className="py-2.5 flex items-center justify-between text-sm">
                            <span className="font-medium text-slate-800">
                              {p.cropType} ({p.field})
                            </span>
                            <span className="text-emerald-700 font-semibold">
                              {p.predictedYield} t/ha • {Math.round(p.confidence * 100)}% conf.
                            </span>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Index;
