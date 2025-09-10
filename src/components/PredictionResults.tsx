import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { TrendingUp, Target, Lightbulb, BarChart3 } from 'lucide-react';
import { PredictionResult } from '@/services/cropData';

interface PredictionResultsProps {
  result: PredictionResult;
}

export function PredictionResults({ result }: PredictionResultsProps) {
  const confidenceColor = result.confidence > 0.8 ? 'success' : result.confidence > 0.6 ? 'warning' : 'destructive';
  const yieldQuality = result.predictedYield > 8 ? 'Excellent' : result.predictedYield > 6 ? 'Good' : result.predictedYield > 4 ? 'Fair' : 'Poor';
  const yieldColor = result.predictedYield > 8 ? 'success' : result.predictedYield > 6 ? 'warning' : 'destructive';

  return (
    <div className="space-y-6">
      {/* Main Results */}
      <Card className="bg-gradient-to-br from-card via-card/95 to-success/5 shadow-growth border-success/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-growth rounded-lg">
                <Target className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-xl text-success">Prediction Results</CardTitle>
                <CardDescription>AI-powered crop yield analysis</CardDescription>
              </div>
            </div>
            <Badge 
              variant={yieldColor === 'success' ? 'default' : 'secondary'}
              className={yieldColor === 'success' ? 'bg-success text-success-foreground' : ''}
            >
              {yieldQuality} Yield
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Yield Prediction */}
          <div className="text-center space-y-2">
            <div className="text-4xl font-bold bg-gradient-growth bg-clip-text text-transparent">
              {result.predictedYield} tons/ha
            </div>
            <p className="text-muted-foreground">Predicted Crop Yield</p>
          </div>

          <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />

          {/* Confidence Score */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Model Confidence</span>
              <span className="text-sm font-bold">{Math.round(result.confidence * 100)}%</span>
            </div>
            <Progress 
              value={result.confidence * 100} 
              className="h-2"
            />
            <p className="text-xs text-muted-foreground">
              Based on Random Forest analysis of {result.factors.length} key factors
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Factor Analysis */}
      <Card className="bg-gradient-to-br from-card via-card/95 to-accent/5 shadow-organic border-accent/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-harvest rounded-lg">
              <BarChart3 className="h-6 w-6 text-accent-foreground" />
            </div>
            <div>
              <CardTitle className="text-lg text-accent">Factor Impact Analysis</CardTitle>
              <CardDescription>Key factors affecting your crop yield prediction</CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {result.factors.map((factor, index) => (
              <div key={factor.factor} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{factor.factor}</span>
                  <Badge variant="outline" className="text-xs">
                    {Math.round(factor.impact * 100)}% impact
                  </Badge>
                </div>
                <Progress 
                  value={factor.impact * 100} 
                  className="h-1.5"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="bg-gradient-to-br from-card via-card/95 to-warning/5 shadow-organic border-warning/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-harvest rounded-lg">
              <Lightbulb className="h-6 w-6 text-warning-foreground" />
            </div>
            <div>
              <CardTitle className="text-lg text-warning">AI Recommendations</CardTitle>
              <CardDescription>Optimize your farming strategy</CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p className="text-foreground leading-relaxed">
              {result.recommendation}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}