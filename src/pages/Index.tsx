import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sprout, Brain, BarChart3, Download, Leaf } from 'lucide-react';
import { CropPredictionForm } from '@/components/CropPredictionForm';
import { PredictionResults } from '@/components/PredictionResults';
import { ModelTraining } from '@/components/ModelTraining';
import { CropPredictionModel } from '@/services/mlModel';
import { PredictionInput, PredictionResult } from '@/services/cropData';
import { useToast } from '@/hooks/use-toast';
import heroImage from '@/assets/hero-agriculture.jpg';

const Index = () => {
  const [model, setModel] = useState<CropPredictionModel | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleModelTrained = (trainedModel: CropPredictionModel) => {
    setModel(trainedModel);
    toast({
      title: "Model Training Complete",
      description: "Your crop prediction model is ready to use!",
      duration: 5000,
    });
  };

  const handlePredict = async (input: PredictionInput) => {
    if (!model) {
      toast({
        title: "Model Not Trained",
        description: "Please train the model first before making predictions.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // Simulate prediction delay for better UX
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const result = model.predict(input);
      setPrediction(result);
      
      toast({
        title: "Prediction Complete",
        description: `Predicted yield: ${result.predictedYield} tons/ha with ${Math.round(result.confidence * 100)}% confidence.`,
      });
    } catch (error) {
      toast({
        title: "Prediction Error",
        description: "Failed to generate prediction. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/60 to-accent/70" />
        </div>
        
        <div className="relative px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl">
                <Sprout className="h-12 w-12 text-white" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              AI-Powered Crop
              <br />
              <span className="bg-gradient-to-r from-yellow-300 to-green-300 bg-clip-text text-transparent">
                Yield Prediction
              </span>
            </h1>
            
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto leading-relaxed">
              Harness the power of Random Forest machine learning to predict crop yields with precision. 
              Train on synthetic agricultural data and optimize your farming decisions.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Badge className="bg-white/20 text-white border-white/20 px-4 py-2">
                <Brain className="mr-2 h-4 w-4" />
                Random Forest ML
              </Badge>
              <Badge className="bg-white/20 text-white border-white/20 px-4 py-2">
                <BarChart3 className="mr-2 h-4 w-4" />
                Data Analytics
              </Badge>
              <Badge className="bg-white/20 text-white border-white/20 px-4 py-2">
                <Leaf className="mr-2 h-4 w-4" />
                Precision Agriculture
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Main Dashboard */}
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Complete ML Pipeline
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Generate training data, train your Random Forest model, and make accurate crop yield predictions
            </p>
          </div>

          <Tabs defaultValue="training" className="space-y-8">
            <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
              <TabsTrigger value="training" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                Training
              </TabsTrigger>
              <TabsTrigger value="prediction" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Prediction
              </TabsTrigger>
              <TabsTrigger value="results" className="flex items-center gap-2" disabled={!prediction}>
                <Sprout className="h-4 w-4" />
                Results
              </TabsTrigger>
            </TabsList>

            {/* Training Tab */}
            <TabsContent value="training" className="space-y-8">
              <ModelTraining onModelTrained={handleModelTrained} />
            </TabsContent>

            {/* Prediction Tab */}
            <TabsContent value="prediction" className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <CropPredictionForm 
                  onPredict={handlePredict}
                  isLoading={isLoading}
                />
                
                <Card className="bg-gradient-to-br from-card via-card/95 to-muted/30 shadow-organic">
                  <CardHeader>
                    <CardTitle className="text-xl text-primary">Model Status</CardTitle>
                    <CardDescription>Current AI model information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${model ? 'bg-success/20' : 'bg-muted'}`}>
                          <Brain className={`h-5 w-5 ${model ? 'text-success' : 'text-muted-foreground'}`} />
                        </div>
                        <div>
                          <div className="font-medium">Random Forest Model</div>
                          <div className="text-sm text-muted-foreground">
                            {model ? 'Ready for predictions' : 'Not trained yet'}
                          </div>
                        </div>
                      </div>
                      <Badge variant={model ? 'default' : 'secondary'}>
                        {model ? 'Trained' : 'Pending'}
                      </Badge>
                    </div>

                    {model && (
                      <div className="space-y-4">
                        <Separator />
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-3 bg-primary/10 rounded-lg">
                            <div className="font-bold text-primary text-lg">10</div>
                            <div className="text-xs text-muted-foreground">Decision Trees</div>
                          </div>
                          <div className="text-center p-3 bg-accent/10 rounded-lg">
                            <div className="font-bold text-accent text-lg">9</div>
                            <div className="text-xs text-muted-foreground">Input Features</div>
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground text-center">
                          Model trained on 1,000 synthetic agricultural samples covering 6 crop types across 4 seasons.
                        </p>
                      </div>
                    )}

                    {!model && (
                      <div className="text-center py-8">
                        <div className="text-muted-foreground mb-4">
                          Train your model in the Training tab to start making predictions
                        </div>
                        <Button variant="outline" size="sm" disabled>
                          <Download className="mr-2 h-4 w-4" />
                          No Model Available
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Results Tab */}
            <TabsContent value="results" className="space-y-8">
              {prediction ? (
                <PredictionResults result={prediction} />
              ) : (
                <Card className="bg-gradient-to-br from-card via-card/95 to-muted/30 shadow-organic">
                  <CardContent className="text-center py-16">
                    <div className="text-muted-foreground mb-4">
                      No predictions yet. Make a prediction in the Prediction tab to see results here.
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Powered by Random Forest Machine Learning • Built with React & TypeScript
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
