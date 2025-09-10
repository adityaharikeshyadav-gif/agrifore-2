import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Leaf, Calculator } from 'lucide-react';
import { PredictionInput } from '@/services/cropData';

interface CropPredictionFormProps {
  onPredict: (input: PredictionInput) => void;
  isLoading?: boolean;
}

export function CropPredictionForm({ onPredict, isLoading }: CropPredictionFormProps) {
  const [formData, setFormData] = useState<PredictionInput>({
    soilPH: 6.5,
    nitrogen: 80,
    phosphorus: 40,
    potassium: 60,
    temperature: 22,
    humidity: 65,
    rainfall: 500,
    cropType: 'Wheat',
    season: 'Spring'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPredict(formData);
  };

  const handleInputChange = (field: keyof PredictionInput, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: typeof value === 'string' ? (isNaN(Number(value)) ? value : Number(value)) : value
    }));
  };

  return (
    <Card className="bg-gradient-to-br from-card via-card/95 to-muted/50 shadow-organic border-border/50 backdrop-blur-sm">
      <CardHeader className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-growth rounded-lg">
            <Leaf className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-xl bg-gradient-growth bg-clip-text text-transparent">
              Crop Yield Prediction
            </CardTitle>
            <CardDescription>
              Enter your field conditions to predict crop yield using our AI model
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Crop Selection */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cropType" className="text-sm font-medium">
                  Crop Type
                </Label>
                <Select
                  value={formData.cropType}
                  onValueChange={(value) => handleInputChange('cropType', value)}
                >
                  <SelectTrigger className="transition-organic hover:border-primary/50 focus:ring-primary/20">
                    <SelectValue placeholder="Select crop" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Wheat">Wheat</SelectItem>
                    <SelectItem value="Rice">Rice</SelectItem>
                    <SelectItem value="Corn">Corn</SelectItem>
                    <SelectItem value="Soybeans">Soybeans</SelectItem>
                    <SelectItem value="Barley">Barley</SelectItem>
                    <SelectItem value="Cotton">Cotton</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="season" className="text-sm font-medium">
                  Growing Season
                </Label>
                <Select
                  value={formData.season}
                  onValueChange={(value) => handleInputChange('season', value)}
                >
                  <SelectTrigger className="transition-organic hover:border-primary/50 focus:ring-primary/20">
                    <SelectValue placeholder="Select season" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Spring">Spring</SelectItem>
                    <SelectItem value="Summer">Summer</SelectItem>
                    <SelectItem value="Fall">Fall</SelectItem>
                    <SelectItem value="Winter">Winter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />

          {/* Soil Conditions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
              Soil Conditions
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="soilPH" className="text-sm font-medium">
                  Soil pH
                </Label>
                <Input
                  id="soilPH"
                  type="number"
                  min="4"
                  max="9"
                  step="0.1"
                  value={formData.soilPH}
                  onChange={(e) => handleInputChange('soilPH', e.target.value)}
                  className="transition-organic hover:border-primary/50 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nitrogen" className="text-sm font-medium">
                  Nitrogen (kg/ha)
                </Label>
                <Input
                  id="nitrogen"
                  type="number"
                  min="0"
                  max="300"
                  value={formData.nitrogen}
                  onChange={(e) => handleInputChange('nitrogen', e.target.value)}
                  className="transition-organic hover:border-primary/50 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phosphorus" className="text-sm font-medium">
                  Phosphorus (kg/ha)
                </Label>
                <Input
                  id="phosphorus"
                  type="number"
                  min="0"
                  max="150"
                  value={formData.phosphorus}
                  onChange={(e) => handleInputChange('phosphorus', e.target.value)}
                  className="transition-organic hover:border-primary/50 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="potassium" className="text-sm font-medium">
                  Potassium (kg/ha)
                </Label>
                <Input
                  id="potassium"
                  type="number"
                  min="0"
                  max="250"
                  value={formData.potassium}
                  onChange={(e) => handleInputChange('potassium', e.target.value)}
                  className="transition-organic hover:border-primary/50 focus:ring-primary/20"
                />
              </div>
            </div>
          </div>

          <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />

          {/* Environmental Conditions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
              Environmental Conditions
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="temperature" className="text-sm font-medium">
                  Temperature (°C)
                </Label>
                <Input
                  id="temperature"
                  type="number"
                  min="-10"
                  max="45"
                  step="0.1"
                  value={formData.temperature}
                  onChange={(e) => handleInputChange('temperature', e.target.value)}
                  className="transition-organic hover:border-primary/50 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="humidity" className="text-sm font-medium">
                  Humidity (%)
                </Label>
                <Input
                  id="humidity"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.humidity}
                  onChange={(e) => handleInputChange('humidity', e.target.value)}
                  className="transition-organic hover:border-primary/50 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rainfall" className="text-sm font-medium">
                  Rainfall (mm)
                </Label>
                <Input
                  id="rainfall"
                  type="number"
                  min="0"
                  max="2000"
                  value={formData.rainfall}
                  onChange={(e) => handleInputChange('rainfall', e.target.value)}
                  className="transition-organic hover:border-primary/50 focus:ring-primary/20"
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-growth hover:bg-gradient-harvest text-primary-foreground shadow-growth transition-growth"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin mr-2 h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
                  Processing...
                </>
              ) : (
                <>
                  <Calculator className="mr-2 h-4 w-4" />
                  Predict Crop Yield
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}