import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');
const PORT = process.env.PORT || 3001;

const defaultData = {
  fields: [
    {
      id: 'fld-1',
      name: 'North Valley Plot A',
      crop: 'Wheat',
      areaHa: 42.5,
      stage: 'Flowering',
      healthScore: 92,
      moisture: 64,
      ph: 6.6,
      nitrogen: 78,
      phosphorus: 48,
      potassium: 52,
      predictedYield: 6.4,
      lastUpdated: '2026-12-09T08:30:00Z',
    },
    {
      id: 'fld-2',
      name: 'East Ridge Sector B',
      crop: 'Corn',
      areaHa: 36.0,
      stage: 'Vegetative',
      healthScore: 86,
      moisture: 58,
      ph: 6.3,
      nitrogen: 85,
      phosphorus: 54,
      potassium: 46,
      predictedYield: 8.9,
      lastUpdated: '2026-12-09T09:15:00Z',
    },
    {
      id: 'fld-3',
      name: 'South Creek Terrace',
      crop: 'Soybeans',
      areaHa: 28.0,
      stage: 'Pod Fill',
      healthScore: 79,
      moisture: 51,
      ph: 6.8,
      nitrogen: 62,
      phosphorus: 42,
      potassium: 58,
      predictedYield: 3.8,
      lastUpdated: '2026-12-09T07:45:00Z',
    },
    {
      id: 'fld-4',
      name: 'West Meadow Block D',
      crop: 'Rice',
      areaHa: 50.0,
      stage: 'Ripening',
      healthScore: 95,
      moisture: 76,
      ph: 6.1,
      nitrogen: 90,
      phosphorus: 50,
      potassium: 60,
      predictedYield: 7.2,
      lastUpdated: '2026-12-09T10:00:00Z',
    },
  ],
  tasks: [
    {
      id: 'tsk-101',
      title: 'Inspect drip irrigation valves',
      category: 'Irrigation',
      field: 'North Valley Plot A',
      assignee: 'Marcus Chen',
      priority: 'high',
      status: 'in_progress',
      dueDate: '2026-12-09',
      createdAt: '2026-12-08T10:00:00Z',
    },
    {
      id: 'tsk-102',
      title: 'Apply foliar nitrogen top-dressing',
      category: 'Fertilization',
      field: 'East Ridge Sector B',
      assignee: 'Elena Rostova',
      priority: 'high',
      status: 'planned',
      dueDate: '2026-12-10',
      createdAt: '2026-12-08T11:30:00Z',
    },
    {
      id: 'tsk-103',
      title: 'Drone NDVI scouting & pest check',
      category: 'Scouting',
      field: 'South Creek Terrace',
      assignee: 'David Kim',
      priority: 'medium',
      status: 'overdue',
      dueDate: '2026-12-07',
      createdAt: '2026-12-06T09:00:00Z',
    },
    {
      id: 'tsk-104',
      title: 'Calibrate combine harvester sensors',
      category: 'Equipment',
      field: 'West Meadow Block D',
      assignee: 'Sarah Jenkins',
      priority: 'medium',
      status: 'completed',
      dueDate: '2026-12-08',
      createdAt: '2026-12-05T14:20:00Z',
    },
    {
      id: 'tsk-105',
      title: 'Soil pH & moisture probe sampling',
      category: 'Soil Health',
      field: 'North Valley Plot A',
      assignee: 'Marcus Chen',
      priority: 'low',
      status: 'planned',
      dueDate: '2026-12-12',
      createdAt: '2026-12-09T08:00:00Z',
    },
    {
      id: 'tsk-106',
      title: 'Clear drainage canal sediment',
      category: 'Maintenance',
      field: 'West Meadow Block D',
      assignee: 'Elena Rostova',
      priority: 'high',
      status: 'completed',
      dueDate: '2026-12-08',
      createdAt: '2026-12-07T16:00:00Z',
    },
  ],
  predictions: [
    {
      id: 'prd-1',
      cropType: 'Wheat',
      field: 'North Valley Plot A',
      predictedYield: 6.42,
      confidence: 0.91,
      createdAt: '2026-12-09T08:35:00Z',
    },
    {
      id: 'prd-2',
      cropType: 'Corn',
      field: 'East Ridge Sector B',
      predictedYield: 8.85,
      confidence: 0.88,
      createdAt: '2026-12-09T09:20:00Z',
    },
  ],
};

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
      return structuredClone(defaultData);
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return structuredClone(defaultData);
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { status: 'ok', service: 'agrocontrol-api', timestamp: new Date().toISOString() });
    }

    if (pathname === '/api/overview' && req.method === 'GET') {
      const data = loadData();
      const totalArea = data.fields.reduce((sum, f) => sum + Number(f.areaHa || 0), 0);
      const avgHealth = data.fields.length
        ? Math.round(data.fields.reduce((sum, f) => sum + Number(f.healthScore || 0), 0) / data.fields.length)
        : 0;
      const avgYield = data.fields.length
        ? Number((data.fields.reduce((sum, f) => sum + Number(f.predictedYield || 0), 0) / data.fields.length).toFixed(2))
        : 0;
      const taskCounts = {
        total: data.tasks.length,
        planned: data.tasks.filter((t) => t.status === 'planned').length,
        in_progress: data.tasks.filter((t) => t.status === 'in_progress').length,
        completed: data.tasks.filter((t) => t.status === 'completed').length,
        overdue: data.tasks.filter((t) => t.status === 'overdue').length,
      };
      return sendJson(res, 200, {
        kpis: {
          totalAreaHa: totalArea,
          activeFields: data.fields.length,
          avgHealthScore: avgHealth,
          avgPredictedYield: avgYield,
          taskCounts,
        },
        weather: {
          tempC: 24,
          humidity: 62,
          windKmh: 12,
          precipitationMm: 4.2,
          condition: 'Partly Cloudy',
        },
      });
    }

    // Tasks CRUD
    if (pathname === '/api/tasks' && req.method === 'GET') {
      const data = loadData();
      return sendJson(res, 200, data.tasks);
    }

    if (pathname === '/api/tasks' && req.method === 'POST') {
      const body = await parseBody(req);
      const data = loadData();
      const newTask = {
        id: `tsk-${Date.now()}`,
        title: body.title || 'Untitled Task',
        category: body.category || 'General',
        field: body.field || data.fields[0]?.name || 'General',
        assignee: body.assignee || 'Unassigned',
        priority: body.priority || 'medium',
        status: body.status || 'planned',
        dueDate: body.dueDate || new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
      };
      data.tasks.unshift(newTask);
      saveData(data);
      return sendJson(res, 201, newTask);
    }

    if (pathname.startsWith('/api/tasks/') && req.method === 'PATCH') {
      const id = pathname.split('/').pop();
      const body = await parseBody(req);
      const data = loadData();
      const idx = data.tasks.findIndex((t) => t.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Task not found' });
      data.tasks[idx] = { ...data.tasks[idx], ...body };
      saveData(data);
      return sendJson(res, 200, data.tasks[idx]);
    }

    if (pathname.startsWith('/api/tasks/') && req.method === 'DELETE') {
      const id = pathname.split('/').pop();
      const data = loadData();
      data.tasks = data.tasks.filter((t) => t.id !== id);
      saveData(data);
      return sendJson(res, 200, { deleted: id });
    }

    // Fields
    if (pathname === '/api/fields' && req.method === 'GET') {
      const data = loadData();
      return sendJson(res, 200, data.fields);
    }

    if (pathname === '/api/fields' && req.method === 'POST') {
      const body = await parseBody(req);
      const data = loadData();
      const newField = {
        id: `fld-${Date.now()}`,
        name: body.name || 'New Plot',
        crop: body.crop || 'Wheat',
        areaHa: Number(body.areaHa) || 20,
        stage: body.stage || 'Seedling',
        healthScore: Number(body.healthScore) || 88,
        moisture: Number(body.moisture) || 60,
        ph: Number(body.ph) || 6.5,
        nitrogen: Number(body.nitrogen) || 75,
        phosphorus: Number(body.phosphorus) || 45,
        potassium: Number(body.potassium) || 50,
        predictedYield: Number(body.predictedYield) || 5.5,
        lastUpdated: new Date().toISOString(),
      };
      data.fields.push(newField);
      saveData(data);
      return sendJson(res, 201, newField);
    }

    // Predictions
    if (pathname === '/api/predictions' && req.method === 'GET') {
      const data = loadData();
      return sendJson(res, 200, data.predictions);
    }

    if (pathname === '/api/predictions' && req.method === 'POST') {
      const body = await parseBody(req);
      const data = loadData();
      const entry = {
        id: `prd-${Date.now()}`,
        cropType: body.cropType || 'Wheat',
        field: body.field || 'Custom Input',
        predictedYield: Number(body.predictedYield) || 0,
        confidence: Number(body.confidence) || 0.85,
        createdAt: new Date().toISOString(),
      };
      data.predictions.unshift(entry);
      saveData(data);
      return sendJson(res, 201, entry);
    }

    // ML Model Endpoints
    if (pathname === '/api/ml/train' && req.method === 'POST') {
      return sendJson(res, 200, {
        status: 'trained',
        algorithm: 'RandomForestRegressor',
        nEstimators: 50,
        samplesTrained: 1000,
        metrics: {
          r2Score: 0.91,
          rmse: 0.42,
          mae: 0.31,
        },
        trainedAt: new Date().toISOString(),
      });
    }

    if (pathname === '/api/ml/predict' && req.method === 'POST') {
      const body = await parseBody(req);
      const n = Number(body.nitrogen ?? 75);
      const p = Number(body.phosphorus ?? 45);
      const k = Number(body.potassium ?? 50);
      const temp = Number(body.temperature ?? 24);
      const humidity = Number(body.humidity ?? 65);
      const ph = Number(body.ph ?? 6.5);
      const rainfall = Number(body.rainfall ?? 120);

      const baseByCrop = {
        Wheat: 5.8,
        Corn: 8.2,
        Rice: 6.9,
        Soybeans: 3.6,
        Cotton: 2.9,
      };
      const base = baseByCrop[body.cropType] ?? 5.5;
      const nutrientFactor = (n * 0.012 + p * 0.01 + k * 0.008) / 2.2;
      const phPenalty = Math.abs(ph - 6.5) * 0.35;
      const climateFactor = 1 - Math.abs(temp - 24) * 0.015 + (rainfall > 80 ? 0.25 : -0.2);
      const predictedYield = Number(Math.max(1.2, base * climateFactor + nutrientFactor - phPenalty).toFixed(2));
      const confidence = Number(Math.min(0.96, Math.max(0.75, 0.92 - phPenalty * 0.05)).toFixed(2));

      const data = loadData();
      const entry = {
        id: `prd-${Date.now()}`,
        cropType: body.cropType || 'Wheat',
        field: body.field || 'ML API Forecast',
        predictedYield,
        confidence,
        createdAt: new Date().toISOString(),
      };
      data.predictions.unshift(entry);
      saveData(data);

      return sendJson(res, 200, {
        predictedYield,
        confidence,
        humidity,
        savedPrediction: entry,
      });
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log(`AgroControl API running on http://localhost:${PORT}`);
});
