import React, { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { TrainingProgress } from './TrainingProgress';

interface Feature {
  name: string;
  type: 'numeric' | 'categorical';
  description: string;
}

const AVAILABLE_FEATURES = [
  { name: 'age', type: 'numeric', description: 'Patient age in years' },
  { name: 'Body Mass Index', type: 'numeric', description: 'Body Mass Index (BMI)' },
  { name: 'Mrs admission', type: 'numeric', description: 'Modified Rankin Scale at admission' },
  { name: 'NIHSS admission', type: 'numeric', description: 'NIH Stroke Scale at admission' },
  { name: 'Gender', type: 'categorical', description: 'Patient gender' },
  { name: 'medical insurance', type: 'categorical', description: 'Type of medical insurance' },
  { name: 'payment method', type: 'categorical', description: 'Payment method' },
  { name: 'hypertension', type: 'categorical', description: 'History of hypertension' },
  { name: 'coronary heart disease', type: 'categorical', description: 'History of coronary heart disease' },
  { name: 'diabetes', type: 'categorical', description: 'History of diabetes' },
  { name: 'transient ischemic attack', type: 'categorical', description: 'History of transient ischemic attack' },
  { name: 'peripheral arterial disease', type: 'categorical', description: 'History of peripheral arterial disease' },
  { name: 'Postoperative sequelae', type: 'categorical', description: 'Postoperative complications' },
  { name: 'atrial fibrillation', type: 'categorical', description: 'History of atrial fibrillation' },
  { name: 'hyperlipidemia', type: 'categorical', description: 'History of hyperlipidemia' },
  { name: 'hyperhomocysteinemia', type: 'categorical', description: 'History of hyperhomocysteinemia' },
  { name: 'epilepsy', type: 'categorical', description: 'History of epilepsy' },
  { name: 'respiratory tract infection', type: 'categorical', description: 'History of respiratory tract infection' },
  { name: 'dizziness', type: 'categorical', description: 'History of dizziness' },
  { name: 'trauma', type: 'categorical', description: 'History of trauma' },
  { name: 'hemiplegia', type: 'categorical', description: 'Presence of hemiplegia' },
  { name: 'aphasia', type: 'categorical', description: 'Presence of aphasia' },
  { name: 'cognitive disorder', type: 'numeric', description: 'Cognitive Disorder Score' },
  { name: 'marital status', type: 'categorical', description: 'Marital status' },
  { name: 'occupation', type: 'categorical', description: 'Patient occupation category' },
  { name: 'critical', type: 'categorical', description: 'Whether the patient condition is critical' },
  { name: 'operation', type: 'categorical', description: 'Whether the patient underwent an operation' }
];

const MODEL_TYPES = [
  { value: 'random_forest', label: 'Random Forest' },
  { value: 'xgboost', label: 'XGBoost' },
  { value: 'lightgbm', label: 'LightGBM' },
  { value: 'logistic_regression', label: 'Logistic Regression' },
];

const statusProgressMap: Record<string, number> = {
  'QUEUED': 0,
  'LOADING_DATA': 10,
  'PREPROCESSING': 20,
  'SPLITTING_DATA': 30,
  'TRAINING': 40,
  'EVALUATING': 60,
  'SAVING_MODEL': 80,
  'COMPLETED': 100,
  'FAILED': 0
};

export function TrainingConfig() {
  const { toast } = useToast();
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [modelType, setModelType] = useState<string>('');
  const [hyperparameters, setHyperparameters] = useState({
    test_size: 0.2,
    random_state: 42,
    n_estimators: 100,
    max_depth: 10,
  });
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [trainingMetrics, setTrainingMetrics] = useState<any[]>([]);
  const [trainingError, setTrainingError] = useState<string | undefined>();

  const handleFeatureToggle = (featureName: string) => {
    setSelectedFeatures(prev =>
      prev.includes(featureName)
        ? prev.filter(f => f !== featureName)
        : [...prev, featureName]
    );
  };

  const handleHyperparameterChange = (key: string, value: string) => {
    setHyperparameters(prev => ({
      ...prev,
      [key]: parseFloat(value) || value,
    }));
  };

  const startTraining = async () => {
    if (selectedFeatures.length < 2) {
      toast({
        title: 'Error',
        description: 'Please select at least 2 features for training',
        variant: 'destructive',
      });
      return;
    }

    setIsTraining(true);
    setTrainingError(undefined);
    setTrainingProgress(0);
    setTrainingMetrics([]);

    try {
      const response = await fetch('http://localhost:5000/api/train', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selected_features: selectedFeatures,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to start training');
      }

      const data = await response.json();
      const taskId = data.task_id;

      // Start polling for status
      const pollInterval = setInterval(async () => {
        try {
          const statusResponse = await fetch(`http://localhost:5000/api/train/status/${taskId}`);
          const statusData = await statusResponse.json();

          if (statusData.status === 'COMPLETED') {
            clearInterval(pollInterval);
            setIsTraining(false);
            setTrainingProgress(100);
            toast({
              title: 'Success',
              description: 'Model training completed successfully!',
            });
          } else if (statusData.status === 'FAILED') {
            clearInterval(pollInterval);
            setIsTraining(false);
            setTrainingError(statusData.error || 'Training failed');
            toast({
              title: 'Error',
              description: statusData.error || 'Training failed',
              variant: 'destructive',
            });
          } else {
            // Update progress based on status
            const progress = statusProgressMap[statusData.status] || 0;
            setTrainingProgress(progress);
            
            // Update metrics if available
            if (statusData.metrics) {
              setTrainingMetrics(prev => [
                ...prev,
                {
                  timestamp: new Date().toISOString(),
                  ...statusData.metrics
                }
              ]);
            }
          }
        } catch (error) {
          clearInterval(pollInterval);
          setIsTraining(false);
          setTrainingError(error instanceof Error ? error.message : 'Failed to check training status');
          toast({
            title: 'Error',
            description: 'Failed to check training status',
            variant: 'destructive',
          });
        }
      }, 5000); // Poll every 5 seconds

    } catch (error) {
      setIsTraining(false);
      setTrainingError(error instanceof Error ? error.message : 'Training failed');
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Training failed',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Model Configuration</CardTitle>
          <CardDescription>
            Configure your model parameters and select features for training
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Model Type</h3>
            <Select 
              value={modelType} 
              onValueChange={setModelType}
              data-testid="model-type-select"
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a model type" />
              </SelectTrigger>
              <SelectContent>
                {MODEL_TYPES.map(type => (
                  <SelectItem 
                    key={type.value} 
                    value={type.value}
                    data-testid="model-type-option"
                  >
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4" data-testid="feature-selection">
            <h3 className="text-lg font-semibold">Feature Selection</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {AVAILABLE_FEATURES.map(feature => (
                <div
                  key={feature.name}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-medium">{feature.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                  <Switch
                    checked={selectedFeatures.includes(feature.name)}
                    onCheckedChange={() => handleFeatureToggle(feature.name)}
                    data-testid="feature-checkbox"
                  />
                </div>
              ))}
            </div>
            <div data-testid="selected-features">
              {selectedFeatures.join(', ')}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Hyperparameters</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="test_size">Test Size</Label>
                <Input
                  id="test_size"
                  type="number"
                  value={hyperparameters.test_size}
                  onChange={e => handleHyperparameterChange('test_size', e.target.value)}
                  step="0.1"
                  min="0.1"
                  max="0.5"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="n_estimators">Number of Estimators</Label>
                <Input
                  id="n_estimators"
                  type="number"
                  value={hyperparameters.n_estimators}
                  onChange={e => handleHyperparameterChange('n_estimators', e.target.value)}
                  min="10"
                  max="1000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_depth">Max Depth</Label>
                <Input
                  id="max_depth"
                  type="number"
                  value={hyperparameters.max_depth}
                  onChange={e => handleHyperparameterChange('max_depth', e.target.value)}
                  min="1"
                  max="100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="random_state">Random State</Label>
                <Input
                  id="random_state"
                  type="number"
                  value={hyperparameters.random_state}
                  onChange={e => handleHyperparameterChange('random_state', e.target.value)}
                />
              </div>
            </div>
          </div>

          <Button
            onClick={startTraining}
            disabled={isTraining || selectedFeatures.length < 2 || !modelType}
            className="w-full"
            data-testid="start-training-btn"
          >
            {isTraining ? 'Training...' : 'Start Training'}
          </Button>
        </CardContent>
      </Card>

      {(isTraining || trainingProgress > 0) && (
        <TrainingProgress
          status={isTraining ? 'running' : trainingError ? 'failed' : 'completed'}
          progress={trainingProgress}
          metrics={trainingMetrics}
          error={trainingError}
          selectedFeatures={selectedFeatures}
          modelVersion={`${modelType}_v${Date.now()}`}
          data-testid="training-progress"
        />
      )}

      {trainingError && (
        <div data-testid="error-message" className="text-red-500">
          {trainingError}
        </div>
      )}
    </div>
  );
} 