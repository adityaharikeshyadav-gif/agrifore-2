// Crop Data Generation Service - Simulates CSV dataset creation

export interface CropDataPoint {
  id: string;
  soilPH: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number; // Celsius
  humidity: number;    // Percentage
  rainfall: number;    // mm
  cropType: string;
  yield: number;       // tons per hectare
  season: string;
}

export interface PredictionInput {
  soilPH: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  cropType: string;
  season: string;
}

export interface PredictionResult {
  predictedYield: number;
  confidence: number;
  recommendation: string;
  factors: { factor: string; impact: number }[];
}

// Generate realistic crop training data
export function generateCropDataset(size: number = 1000): CropDataPoint[] {
  const crops = ['Wheat', 'Rice', 'Corn', 'Soybeans', 'Barley', 'Cotton'];
  const seasons = ['Spring', 'Summer', 'Fall', 'Winter'];
  
  const data: CropDataPoint[] = [];
  
  for (let i = 0; i < size; i++) {
    const cropType = crops[Math.floor(Math.random() * crops.length)];
    const season = seasons[Math.floor(Math.random() * seasons.length)];
    
    // Generate realistic correlated data
    const soilPH = 5.5 + Math.random() * 3; // 5.5-8.5
    const nitrogen = 20 + Math.random() * 180; // 20-200 kg/ha
    const phosphorus = 10 + Math.random() * 90; // 10-100 kg/ha
    const potassium = 30 + Math.random() * 170; // 30-200 kg/ha
    
    // Season affects temperature and rainfall
    let baseTemp = 20;
    let baseRainfall = 500;
    
    switch (season) {
      case 'Spring':
        baseTemp = 15 + Math.random() * 10;
        baseRainfall = 300 + Math.random() * 400;
        break;
      case 'Summer':
        baseTemp = 25 + Math.random() * 10;
        baseRainfall = 100 + Math.random() * 300;
        break;
      case 'Fall':
        baseTemp = 10 + Math.random() * 15;
        baseRainfall = 400 + Math.random() * 500;
        break;
      case 'Winter':
        baseTemp = 0 + Math.random() * 10;
        baseRainfall = 200 + Math.random() * 300;
        break;
    }
    
    const temperature = baseTemp;
    const humidity = 40 + Math.random() * 40; // 40-80%
    const rainfall = baseRainfall;
    
    // Calculate yield based on optimal conditions for each crop
    let optimalYield = 0;
    
    switch (cropType) {
      case 'Wheat':
        optimalYield = calculateWheatYield(soilPH, nitrogen, phosphorus, potassium, temperature, humidity, rainfall);
        break;
      case 'Rice':
        optimalYield = calculateRiceYield(soilPH, nitrogen, phosphorus, potassium, temperature, humidity, rainfall);
        break;
      case 'Corn':
        optimalYield = calculateCornYield(soilPH, nitrogen, phosphorus, potassium, temperature, humidity, rainfall);
        break;
      case 'Soybeans':
        optimalYield = calculateSoybeansYield(soilPH, nitrogen, phosphorus, potassium, temperature, humidity, rainfall);
        break;
      case 'Barley':
        optimalYield = calculateBarleyYield(soilPH, nitrogen, phosphorus, potassium, temperature, humidity, rainfall);
        break;
      case 'Cotton':
        optimalYield = calculateCottonYield(soilPH, nitrogen, phosphorus, potassium, temperature, humidity, rainfall);
        break;
    }
    
    // Add some random variation
    const yieldVariation = 0.8 + Math.random() * 0.4; // ±20% variation
    const finalYield = Math.max(0.1, optimalYield * yieldVariation);
    
    data.push({
      id: `crop_${i + 1}`,
      soilPH: Number(soilPH.toFixed(2)),
      nitrogen: Number(nitrogen.toFixed(1)),
      phosphorus: Number(phosphorus.toFixed(1)),
      potassium: Number(potassium.toFixed(1)),
      temperature: Number(temperature.toFixed(1)),
      humidity: Number(humidity.toFixed(1)),
      rainfall: Number(rainfall.toFixed(1)),
      cropType,
      yield: Number(finalYield.toFixed(2)),
      season
    });
  }
  
  return data;
}

// Crop-specific yield calculation functions
function calculateWheatYield(pH: number, N: number, P: number, K: number, temp: number, humidity: number, rainfall: number): number {
  const pHFactor = Math.max(0.3, 1 - Math.abs(pH - 6.5) * 0.3);
  const tempFactor = Math.max(0.2, 1 - Math.abs(temp - 20) * 0.05);
  const rainfallFactor = Math.min(1, rainfall / 600);
  const nutrientFactor = Math.min(1, (N + P + K) / 300);
  
  return 8 * pHFactor * tempFactor * rainfallFactor * nutrientFactor;
}

function calculateRiceYield(pH: number, N: number, P: number, K: number, temp: number, humidity: number, rainfall: number): number {
  const pHFactor = Math.max(0.3, 1 - Math.abs(pH - 6.0) * 0.25);
  const tempFactor = Math.max(0.2, 1 - Math.abs(temp - 28) * 0.04);
  const rainfallFactor = Math.min(1.2, rainfall / 1000); // Rice needs more water
  const humidityFactor = Math.max(0.4, humidity / 80);
  const nutrientFactor = Math.min(1, (N + P + K) / 350);
  
  return 10 * pHFactor * tempFactor * rainfallFactor * humidityFactor * nutrientFactor;
}

function calculateCornYield(pH: number, N: number, P: number, K: number, temp: number, humidity: number, rainfall: number): number {
  const pHFactor = Math.max(0.3, 1 - Math.abs(pH - 6.8) * 0.2);
  const tempFactor = Math.max(0.2, 1 - Math.abs(temp - 24) * 0.06);
  const rainfallFactor = Math.min(1, rainfall / 700);
  const nutrientFactor = Math.min(1.2, (N * 2 + P + K) / 400); // Corn is nitrogen-hungry
  
  return 12 * pHFactor * tempFactor * rainfallFactor * nutrientFactor;
}

function calculateSoybeansYield(pH: number, N: number, P: number, K: number, temp: number, humidity: number, rainfall: number): number {
  const pHFactor = Math.max(0.3, 1 - Math.abs(pH - 6.5) * 0.25);
  const tempFactor = Math.max(0.2, 1 - Math.abs(temp - 22) * 0.05);
  const rainfallFactor = Math.min(1, rainfall / 550);
  const nutrientFactor = Math.min(1, (P * 2 + K + N * 0.5) / 250); // Less nitrogen needed (fixes own)
  
  return 6 * pHFactor * tempFactor * rainfallFactor * nutrientFactor;
}

function calculateBarleyYield(pH: number, N: number, P: number, K: number, temp: number, humidity: number, rainfall: number): number {
  const pHFactor = Math.max(0.3, 1 - Math.abs(pH - 7.0) * 0.3);
  const tempFactor = Math.max(0.2, 1 - Math.abs(temp - 18) * 0.06);
  const rainfallFactor = Math.min(1, rainfall / 500);
  const nutrientFactor = Math.min(1, (N + P + K) / 280);
  
  return 7 * pHFactor * tempFactor * rainfallFactor * nutrientFactor;
}

function calculateCottonYield(pH: number, N: number, P: number, K: number, temp: number, humidity: number, rainfall: number): number {
  const pHFactor = Math.max(0.3, 1 - Math.abs(pH - 6.2) * 0.3);
  const tempFactor = Math.max(0.2, 1 - Math.abs(temp - 26) * 0.04);
  const rainfallFactor = Math.min(1, rainfall / 800);
  const nutrientFactor = Math.min(1, (N + P * 1.5 + K) / 320);
  
  return 4 * pHFactor * tempFactor * rainfallFactor * nutrientFactor;
}

// Export as CSV string
export function exportToCSV(data: CropDataPoint[]): string {
  const headers = [
    'ID', 'SoilPH', 'Nitrogen', 'Phosphorus', 'Potassium', 
    'Temperature', 'Humidity', 'Rainfall', 'CropType', 'Yield', 'Season'
  ];
  
  const csvRows = [headers.join(',')];
  
  for (const row of data) {
    const values = [
      row.id,
      row.soilPH,
      row.nitrogen,
      row.phosphorus,
      row.potassium,
      row.temperature,
      row.humidity,
      row.rainfall,
      `"${row.cropType}"`,
      row.yield,
      `"${row.season}"`
    ];
    csvRows.push(values.join(','));
  }
  
  return csvRows.join('\n');
}