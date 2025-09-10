import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Brain, Database, Download, Play, CheckCircle, AlertCircle } from 'lucide-react';
import { generateCropDataset, exportToCSV, CropDataPoint } from '@/services/cropData';
import { CropPredictionModel } from '@/services/mlModel';

interface ModelTrainingProps {
  onModelTrained: (model: CropPredictionModel) => void;
}

export function ModelTraining({ onModelTrained }: ModelTrainingProps) {
  const [trainingData, setTrainingData] = useState<CropDataPoint[]>([]);
  const [isGeneratingData, setIsGeneratingData] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [modelAccuracy, setModelAccuracy] = useState(0);
  const [isModelTrained, setIsModelTrained] = useState(false);
  const [model] = useState(new CropPredictionModel());

  useEffect(() => {
    generateData();
  }, []);

  const generateData = async () => {
    setIsGeneratingData(true);
    try {
      // Simulate data generation delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1500));
      const data = generateCropDataset(1000);
      setTrainingData(data);
    } finally {
      setIsGeneratingData(false);
    }
  };

  const trainModel = async () => {
    if (trainingData.length === 0) return;
    
    setIsTraining(true);
    setTrainingProgress(0);

    try {
      // Simulate training progress
      const progressInterval = setInterval(() => {
        setTrainingProgress(prev => {
          const newProgress = prev + Math.random() * 15;
          return newProgress >= 95 ? 95 : newProgress;
        });
      }, 300);

      // Train the model
      await model.trainModel(trainingData, { numTrees: 10, maxDepth: 8 });
      
      clearInterval(progressInterval);
      setTrainingProgress(100);
      
      // Get model stats
      const stats = model.getModelStats();
      setModelAccuracy(stats.accuracy);
      setIsModelTrained(true);
      
      onModelTrained(model);
    } catch (error) {
      console.error('Training failed:', error);
    } finally {
      setIsTraining(false);
    }
  };

  const downloadCSV = () => {
    const csvContent = exportToCSV(trainingData);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'crop_training_data.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Dataset Generation */}
      <Card className="bg-gradient-to-br from-card via-card/95 to-primary/5 shadow-organic border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-growth rounded-lg">
                <Database className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-lg text-primary">Training Dataset</CardTitle>
                <CardDescription>Generate synthetic crop data for model training</CardDescription>
              </div>
            </div>
            <Badge variant={trainingData.length > 0 ? 'default' : 'secondary'}>
              {trainingData.length > 0 ? `${trainingData.length} samples` : 'No data'}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Synthetic Crop Dataset</p>
              <p className="text-sm text-muted-foreground">
                Realistic agricultural data with soil conditions, weather, and yield outcomes
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={downloadCSV}
                disabled={trainingData.length === 0}
                className="transition-organic"
              >
                <Download className="mr-2 h-4 w-4" />
                CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={generateData}
                disabled={isGeneratingData}
                className="transition-organic"
              >
                {isGeneratingData ? (
                  <>
                    <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                    Generating...
                  </>
                ) : (
                  'Regenerate'
                )}
              </Button>
            </div>
          </div>

          {trainingData.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
              <div className="text-center">
                <div className="font-bold text-primary">{trainingData.length}</div>
                <div className="text-xs text-muted-foreground">Total Samples</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-primary">
                  {new Set(trainingData.map(d => d.cropType)).size}
                </div>
                <div className="text-xs text-muted-foreground">Crop Types</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-primary">
                  {Math.round(trainingData.reduce((sum, d) => sum + d.yield, 0) / trainingData.length * 100) / 100}
                </div>
                <div className="text-xs text-muted-foreground">Avg Yield</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-primary">4</div>
                <div className="text-xs text-muted-foreground">Seasons</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Model Training */}
      <Card className="bg-gradient-to-br from-card via-card/95 to-accent/5 shadow-organic border-accent/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-harvest rounded-lg">
              <Brain className="h-6 w-6 text-accent-foreground" />
            </div>
            <div>
              <CardTitle className="text-lg text-accent">Random Forest Training</CardTitle>
              <CardDescription>Train AI model on agricultural dataset</CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Training Controls */}
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Model Status</p>
              <p className="text-sm text-muted-foreground">
                {isModelTrained ? 'Ready for predictions' : 'Awaiting training'}
              </p>
            </div>
            <Button
              onClick={trainModel}
              disabled={isTraining || trainingData.length === 0 || isModelTrained}
              className="bg-gradient-growth hover:bg-gradient-harvest text-primary-foreground transition-growth"
            >
              {isTraining ? (
                <>
                  <div className="animate-spin mr-2 h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
                  Training...
                </>
              ) : isModelTrained ? (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Trained
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Train Model
                </>
              )}
            </Button>
          </div>

          {/* Training Progress */}
          {(isTraining || isModelTrained) && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Training Progress</span>
                <span className="text-sm font-bold">{Math.round(trainingProgress)}%</span>
              </div>
              <Progress value={trainingProgress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                Training Random Forest with 10 decision trees and maximum depth of 8
              </p>
            </div>
          )}

          {/* Model Performance */}
          {isModelTrained && (
            <>
              <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 bg-success/10 rounded-lg border border-success/20">
                  <CheckCircle className="h-5 w-5 text-success" />
                  <div>
                    <div className="font-medium text-success">Model Accuracy</div>
                    <div className="text-xl font-bold text-success">
                      {Math.round(modelAccuracy * 100)}%
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <Brain className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-medium text-primary">Trees</div>
                    <div className="text-xl font-bold text-primary">10</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-accent/10 rounded-lg border border-accent/20">
                  <Database className="h-5 w-5 text-accent" />
                  <div>
                    <div className="font-medium text-accent">Features</div>
                    <div className="text-xl font-bold text-accent">9</div>
                  </div>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}