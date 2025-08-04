import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface TrainingMetrics {
  accuracy: number;
  f1: number;
  precision: number;
  recall: number;
  timestamp: string;
}

interface TrainingProgressProps {
  status: 'running' | 'completed' | 'failed';
  progress: number;
  metrics: TrainingMetrics[];
  error?: string;
  selectedFeatures: string[];
  modelVersion: string;
}

export function TrainingProgress({
  status,
  progress,
  metrics,
  error,
  selectedFeatures,
  modelVersion
}: TrainingProgressProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'running':
        return 'text-blue-500';
      case 'completed':
        return 'text-green-500';
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const renderMetricsChart = () => {
    if (!metrics.length) return null;

    const data = metrics.map(m => ({
      timestamp: new Date(m.timestamp).toLocaleTimeString(),
      accuracy: m.accuracy,
      f1: m.f1,
      precision: m.precision,
      recall: m.recall
    }));

    return (
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="timestamp" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="accuracy" stroke="#8884d8" name="Accuracy" />
            <Line type="monotone" dataKey="f1" stroke="#82ca9d" name="F1 Score" />
            <Line type="monotone" dataKey="precision" stroke="#ffc658" name="Precision" />
            <Line type="monotone" dataKey="recall" stroke="#ff7300" name="Recall" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Training Progress</CardTitle>
        <CardDescription>
          Model training status and metrics
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Status and Progress */}
          <div className="flex items-center space-x-4">
            <div 
              className={`w-3 h-3 rounded-full ${getStatusColor()}`}
              data-testid="training-status"
            />
            <div className="flex-1">
              <div className="h-2 bg-gray-200 rounded-full">
                <div
                  className={`h-2 rounded-full ${getStatusColor()}`}
                  style={{ width: `${progress}%` }}
                  data-testid="progress-bar"
                />
              </div>
            </div>
            <span className="text-sm font-medium">{progress}%</span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg" data-testid="error-message">
              {error}
            </div>
          )}

          {/* Metrics Chart */}
          {metrics.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Training Metrics</h3>
              <div data-testid="metrics-chart">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={metrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="accuracy" stroke="#8884d8" name="Accuracy" />
                    <Line type="monotone" dataKey="f1" stroke="#82ca9d" name="F1 Score" />
                    <Line type="monotone" dataKey="precision" stroke="#ffc658" name="Precision" />
                    <Line type="monotone" dataKey="recall" stroke="#ff7300" name="Recall" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500">Accuracy</div>
                  <div className="text-2xl font-bold" data-testid="accuracy-value">
                    {(metrics[metrics.length - 1].accuracy * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500">F1 Score</div>
                  <div className="text-2xl font-bold" data-testid="f1-score-value">
                    {(metrics[metrics.length - 1].f1 * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500">Precision</div>
                  <div className="text-2xl font-bold" data-testid="precision-value">
                    {(metrics[metrics.length - 1].precision * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-500">Recall</div>
                  <div className="text-2xl font-bold" data-testid="recall-value">
                    {(metrics[metrics.length - 1].recall * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Selected Features */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Selected Features</h3>
            <div className="flex flex-wrap gap-2" data-testid="selected-features-list">
              {selectedFeatures.map(feature => (
                <span
                  key={feature}
                  className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>

          {/* Model Version */}
          <div className="text-sm text-gray-500">
            Model Version: <span data-testid="model-version">{modelVersion}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 