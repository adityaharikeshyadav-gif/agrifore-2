export type TaskStatus = 'planned' | 'in_progress' | 'completed' | 'overdue';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface FarmTask {
  id: string;
  title: string;
  category: string;
  field: string;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
}

export interface FarmField {
  id: string;
  name: string;
  crop: string;
  areaHa: number;
  stage: string;
  healthScore: number;
  moisture: number;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  predictedYield: number;
  lastUpdated: string;
}

export interface OverviewData {
  kpis: {
    totalAreaHa: number;
    activeFields: number;
    avgHealthScore: number;
    avgPredictedYield: number;
    taskCounts: {
      total: number;
      planned: number;
      in_progress: number;
      completed: number;
      overdue: number;
    };
  };
  weather: {
    tempC: number;
    humidity: number;
    windKmh: number;
    precipitationMm: number;
    condition: string;
  };
}

export interface PredictionHistoryItem {
  id: string;
  cropType: string;
  field: string;
  predictedYield: number;
  confidence: number;
  createdAt: string;
}

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }
  return res.json();
}

export const api = {
  health: () => request<{ status: string }>('/health'),
  getOverview: () => request<OverviewData>('/overview'),
  getTasks: () => request<FarmTask[]>('/tasks'),
  createTask: (task: Partial<FarmTask>) =>
    request<FarmTask>('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  updateTask: (id: string, patch: Partial<FarmTask>) =>
    request<FarmTask>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteTask: (id: string) =>
    request<{ deleted: string }>(`/tasks/${id}`, { method: 'DELETE' }),
  getFields: () => request<FarmField[]>('/fields'),
  createField: (field: Partial<FarmField>) =>
    request<FarmField>('/fields', { method: 'POST', body: JSON.stringify(field) }),
  getPredictions: () => request<PredictionHistoryItem[]>('/predictions'),
  savePrediction: (item: Partial<PredictionHistoryItem>) =>
    request<PredictionHistoryItem>('/predictions', { method: 'POST', body: JSON.stringify(item) }),
  trainModel: () => request<{ status: string; algorithm: string; metrics: Record<string, number> }>('/ml/train', { method: 'POST' }),
  predictYield: (input: Record<string, unknown>) =>
    request<{ predictedYield: number; confidence: number; savedPrediction: PredictionHistoryItem }>('/ml/predict', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
};
