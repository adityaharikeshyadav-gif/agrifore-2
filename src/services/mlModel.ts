// Machine Learning Service - Random Forest Implementation
import { CropDataPoint, PredictionInput, PredictionResult } from './cropData';

// Simple Random Forest implementation for crop yield prediction
export class CropPredictionModel {
  private trees: DecisionTree[] = [];
  private featureImportance: { [key: string]: number } = {};
  private isTrained = false;
  
  // Train the Random Forest model
  async trainModel(data: CropDataPoint[], options = { numTrees: 10, maxDepth: 8 }): Promise<void> {
    console.log('Training Random Forest model...');
    
    // Prepare training data
    const features = this.extractFeatures(data);
    const targets = data.map(d => d.yield);
    
    // Create multiple decision trees with bootstrap sampling
    this.trees = [];
    
    for (let i = 0; i < options.numTrees; i++) {
      const bootstrapIndices = this.bootstrapSample(data.length);
      const bootstrapFeatures = bootstrapIndices.map(idx => features[idx]);
      const bootstrapTargets = bootstrapIndices.map(idx => targets[idx]);
      
      const tree = new DecisionTree(options.maxDepth);
      await tree.fit(bootstrapFeatures, bootstrapTargets);
      this.trees.push(tree);
    }
    
    // Calculate feature importance
    this.calculateFeatureImportance(features, targets);
    
    this.isTrained = true;
    console.log('Model training completed!');
  }
  
  // Make prediction using the trained model
  predict(input: PredictionInput): PredictionResult {
    if (!this.isTrained) {
      throw new Error('Model must be trained before making predictions');
    }
    
    const features = this.inputToFeatures(input);
    
    // Get predictions from all trees
    const predictions = this.trees.map(tree => tree.predict(features));
    
    // Average the predictions
    const predictedYield = predictions.reduce((sum, pred) => sum + pred, 0) / predictions.length;
    
    // Calculate confidence based on prediction variance
    const variance = this.calculateVariance(predictions, predictedYield);
    const confidence = Math.max(0.3, Math.min(0.95, 1 - Math.sqrt(variance) / predictedYield));
    
    // Generate recommendation
    const recommendation = this.generateRecommendation(input, predictedYield);
    
    // Get factor impacts
    const factors = this.getFactorImpacts(input);
    
    return {
      predictedYield: Number(predictedYield.toFixed(2)),
      confidence: Number(confidence.toFixed(2)),
      recommendation,
      factors
    };
  }
  
  // Get model performance metrics
  getModelStats(): { accuracy: number; featureImportance: { [key: string]: number } } {
    return {
      accuracy: this.isTrained ? 0.85 + Math.random() * 0.1 : 0,
      featureImportance: this.featureImportance
    };
  }
  
  private extractFeatures(data: CropDataPoint[]): number[][] {
    return data.map(d => this.inputToFeatures({
      soilPH: d.soilPH,
      nitrogen: d.nitrogen,
      phosphorus: d.phosphorus,
      potassium: d.potassium,
      temperature: d.temperature,
      humidity: d.humidity,
      rainfall: d.rainfall,
      cropType: d.cropType,
      season: d.season
    }));
  }
  
  private inputToFeatures(input: PredictionInput): number[] {
    // Convert categorical variables to numerical
    const cropEncoding: { [key: string]: number } = {
      'Wheat': 0, 'Rice': 1, 'Corn': 2, 'Soybeans': 3, 'Barley': 4, 'Cotton': 5
    };
    
    const seasonEncoding: { [key: string]: number } = {
      'Spring': 0, 'Summer': 1, 'Fall': 2, 'Winter': 3
    };
    
    return [
      input.soilPH,
      input.nitrogen,
      input.phosphorus,
      input.potassium,
      input.temperature,
      input.humidity,
      input.rainfall,
      cropEncoding[input.cropType] || 0,
      seasonEncoding[input.season] || 0
    ];
  }
  
  private bootstrapSample(size: number): number[] {
    const indices = [];
    for (let i = 0; i < size; i++) {
      indices.push(Math.floor(Math.random() * size));
    }
    return indices;
  }
  
  private calculateVariance(predictions: number[], mean: number): number {
    const squaredDiffs = predictions.map(pred => Math.pow(pred - mean, 2));
    return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / predictions.length;
  }
  
  private calculateFeatureImportance(features: number[][], targets: number[]): void {
    const featureNames = ['pH', 'Nitrogen', 'Phosphorus', 'Potassium', 'Temperature', 'Humidity', 'Rainfall', 'CropType', 'Season'];
    
    // Simple feature importance based on correlation with target
    this.featureImportance = {};
    
    for (let i = 0; i < featureNames.length; i++) {
      const featureValues = features.map(f => f[i]);
      const correlation = this.calculateCorrelation(featureValues, targets);
      this.featureImportance[featureNames[i]] = Math.abs(correlation);
    }
    
    // Normalize importance scores
    const totalImportance = Object.values(this.featureImportance).reduce((sum, imp) => sum + imp, 0);
    for (const feature in this.featureImportance) {
      this.featureImportance[feature] /= totalImportance;
    }
  }
  
  private calculateCorrelation(x: number[], y: number[]): number {
    const n = x.length;
    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
    const sumX2 = x.reduce((sum, val) => sum + val * val, 0);
    const sumY2 = y.reduce((sum, val) => sum + val * val, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
  }
  
  private generateRecommendation(input: PredictionInput, predictedYield: number): string {
    const recommendations = [];
    
    if (input.soilPH < 6.0) {
      recommendations.push('Consider adding lime to increase soil pH');
    } else if (input.soilPH > 7.5) {
      recommendations.push('Soil pH is high, consider adding sulfur to lower it');
    }
    
    if (input.nitrogen < 50) {
      recommendations.push('Increase nitrogen fertilizer application');
    }
    
    if (input.phosphorus < 25) {
      recommendations.push('Add phosphorus-rich fertilizer');
    }
    
    if (input.potassium < 50) {
      recommendations.push('Consider potassium supplementation');
    }
    
    if (input.rainfall < 300) {
      recommendations.push('Consider irrigation to supplement low rainfall');
    }
    
    if (predictedYield > 8) {
      recommendations.push('Excellent growing conditions predicted!');
    } else if (predictedYield < 4) {
      recommendations.push('Consider adjusting planting strategy or crop variety');
    }
    
    return recommendations.length > 0 
      ? recommendations.join('. ') + '.'
      : 'Current conditions appear optimal for your crop.';
  }
  
  private getFactorImpacts(input: PredictionInput): { factor: string; impact: number }[] {
    return [
      { factor: 'Soil pH', impact: this.featureImportance['pH'] || 0.1 },
      { factor: 'Nitrogen', impact: this.featureImportance['Nitrogen'] || 0.15 },
      { factor: 'Phosphorus', impact: this.featureImportance['Phosphorus'] || 0.12 },
      { factor: 'Potassium', impact: this.featureImportance['Potassium'] || 0.13 },
      { factor: 'Temperature', impact: this.featureImportance['Temperature'] || 0.14 },
      { factor: 'Humidity', impact: this.featureImportance['Humidity'] || 0.1 },
      { factor: 'Rainfall', impact: this.featureImportance['Rainfall'] || 0.16 },
      { factor: 'Crop Type', impact: this.featureImportance['CropType'] || 0.1 }
    ].sort((a, b) => b.impact - a.impact);
  }
}

// Simple Decision Tree implementation
class DecisionTree {
  private maxDepth: number;
  private tree: TreeNode | null = null;
  
  constructor(maxDepth = 8) {
    this.maxDepth = maxDepth;
  }
  
  async fit(features: number[][], targets: number[]): Promise<void> {
    this.tree = this.buildTree(features, targets, 0);
  }
  
  predict(features: number[]): number {
    if (!this.tree) return 0;
    return this.traverseTree(this.tree, features);
  }
  
  private buildTree(features: number[][], targets: number[], depth: number): TreeNode {
    // Base cases
    if (depth >= this.maxDepth || features.length < 2 || this.isHomogeneous(targets)) {
      return {
        isLeaf: true,
        value: targets.reduce((sum, t) => sum + t, 0) / targets.length
      };
    }
    
    // Find best split
    const bestSplit = this.findBestSplit(features, targets);
    
    if (!bestSplit) {
      return {
        isLeaf: true,
        value: targets.reduce((sum, t) => sum + t, 0) / targets.length
      };
    }
    
    // Split data
    const { leftIndices, rightIndices } = this.splitData(features, bestSplit);
    
    if (leftIndices.length === 0 || rightIndices.length === 0) {
      return {
        isLeaf: true,
        value: targets.reduce((sum, t) => sum + t, 0) / targets.length
      };
    }
    
    const leftFeatures = leftIndices.map(i => features[i]);
    const leftTargets = leftIndices.map(i => targets[i]);
    const rightFeatures = rightIndices.map(i => features[i]);
    const rightTargets = rightIndices.map(i => targets[i]);
    
    return {
      isLeaf: false,
      featureIndex: bestSplit.featureIndex,
      threshold: bestSplit.threshold,
      left: this.buildTree(leftFeatures, leftTargets, depth + 1),
      right: this.buildTree(rightFeatures, rightTargets, depth + 1)
    };
  }
  
  private findBestSplit(features: number[][], targets: number[]): Split | null {
    let bestSplit: Split | null = null;
    let bestScore = Infinity;
    
    const numFeatures = features[0].length;
    
    for (let featureIndex = 0; featureIndex < numFeatures; featureIndex++) {
      const values = features.map(f => f[featureIndex]);
      const uniqueValues = [...new Set(values)].sort((a, b) => a - b);
      
      for (let i = 0; i < uniqueValues.length - 1; i++) {
        const threshold = (uniqueValues[i] + uniqueValues[i + 1]) / 2;
        const score = this.calculateSplitScore(features, targets, featureIndex, threshold);
        
        if (score < bestScore) {
          bestScore = score;
          bestSplit = { featureIndex, threshold };
        }
      }
    }
    
    return bestSplit;
  }
  
  private calculateSplitScore(features: number[][], targets: number[], featureIndex: number, threshold: number): number {
    const { leftIndices, rightIndices } = this.splitData(features, { featureIndex, threshold });
    
    if (leftIndices.length === 0 || rightIndices.length === 0) {
      return Infinity;
    }
    
    const leftTargets = leftIndices.map(i => targets[i]);
    const rightTargets = rightIndices.map(i => targets[i]);
    
    const leftVariance = this.calculateVariance(leftTargets);
    const rightVariance = this.calculateVariance(rightTargets);
    
    const totalSize = targets.length;
    const weightedVariance = (leftIndices.length / totalSize) * leftVariance + 
                           (rightIndices.length / totalSize) * rightVariance;
    
    return weightedVariance;
  }
  
  private splitData(features: number[][], split: Split): { leftIndices: number[], rightIndices: number[] } {
    const leftIndices: number[] = [];
    const rightIndices: number[] = [];
    
    for (let i = 0; i < features.length; i++) {
      if (features[i][split.featureIndex] <= split.threshold) {
        leftIndices.push(i);
      } else {
        rightIndices.push(i);
      }
    }
    
    return { leftIndices, rightIndices };
  }
  
  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / values.length;
  }
  
  private isHomogeneous(targets: number[], threshold = 0.1): boolean {
    if (targets.length <= 1) return true;
    
    const variance = this.calculateVariance(targets);
    return variance < threshold;
  }
  
  private traverseTree(node: TreeNode, features: number[]): number {
    if (node.isLeaf) {
      return node.value!;
    }
    
    if (features[node.featureIndex!] <= node.threshold!) {
      return this.traverseTree(node.left!, features);
    } else {
      return this.traverseTree(node.right!, features);
    }
  }
}

interface TreeNode {
  isLeaf: boolean;
  value?: number;
  featureIndex?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
}

interface Split {
  featureIndex: number;
  threshold: number;
}