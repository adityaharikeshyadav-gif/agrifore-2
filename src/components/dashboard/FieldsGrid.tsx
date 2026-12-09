import { FarmField } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Droplets, FlaskConical, Leaf, Sprout, TrendingUp } from 'lucide-react';

interface FieldsGridProps {
  fields: FarmField[];
  onPredictField: (field: FarmField) => void;
}

export function FieldsGrid({ fields, onPredictField }: FieldsGridProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Fields & Crop Plots</h2>
        <p className="text-sm text-slate-500">
          Live soil telemetry, crop growth stages, and yield health across your farm.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {fields.map((field) => (
          <Card
            key={field.id}
            className="bg-white border-slate-200/80 shadow-sm hover:shadow-md transition-shadow"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base font-semibold text-slate-900">
                      {field.name}
                    </CardTitle>
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                      {field.crop}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {field.areaHa} ha • Stage: <span className="font-medium text-slate-700">{field.stage}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Health Score</span>
                  <span className="text-lg font-bold text-emerald-700">{field.healthScore}%</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3 bg-slate-50 rounded-lg p-3 border border-slate-100">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-sky-600" />
                  <div>
                    <p className="text-[11px] text-slate-500">Moisture</p>
                    <p className="text-sm font-semibold text-slate-800">{field.moisture}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-amber-600" />
                  <div>
                    <p className="text-[11px] text-slate-500">Soil pH</p>
                    <p className="text-sm font-semibold text-slate-800">{field.ph}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="text-[11px] text-slate-500">Est. Yield</p>
                    <p className="text-sm font-semibold text-slate-800">{field.predictedYield} t/ha</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Nitrogen (N)</span>
                  <span className="font-medium text-slate-700">{field.nitrogen} kg/ha</span>
                </div>
                <Progress value={Math.min(100, field.nitrogen)} className="h-1.5 bg-slate-100" />

                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Phosphorus (P)</span>
                  <span className="font-medium text-slate-700">{field.phosphorus} kg/ha</span>
                </div>
                <Progress value={Math.min(100, field.phosphorus)} className="h-1.5 bg-slate-100" />

                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Potassium (K)</span>
                  <span className="font-medium text-slate-700">{field.potassium} kg/ha</span>
                </div>
                <Progress value={Math.min(100, field.potassium)} className="h-1.5 bg-slate-100" />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Leaf className="h-3.5 w-3.5 text-emerald-600" />
                  Synced with AgroControl
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                  onClick={() => onPredictField(field)}
                >
                  <Sprout className="mr-1.5 h-3.5 w-3.5" />
                  Run AI Forecast
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
