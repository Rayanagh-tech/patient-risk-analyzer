import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { api } from '@/lib/api';

interface Feature {
  name: string;
  description: string;
  type: 'numerical' | 'categorical';
  validation?: {
    min?: number;
    max?: number;
  };
}

export function TrainingForm() {
  const { toast } = useToast();
  const [features, setFeatures] = useState<Feature[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [trainingStatus, setTrainingStatus] = useState<{
    status: string;
    progress: number;
    message: string;
  } | null>(null);
  const [taskId, setTaskId] = useState<string | null>(null);

  useEffect(() => {
    loadFeatures();
  }, []);

  useEffect(() => {
    if (taskId) {
      const interval = setInterval(checkTrainingStatus, 5000);
      return () => clearInterval(interval);
    }
  }, [taskId]);

  const loadFeatures = async () => {
    try {
      const response = await api.get('/api/data/features');
      setFeatures(response.data.features);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load features. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const checkTrainingStatus = async () => {
    if (!taskId) return;

    try {
      const response = await api.get(`/api/train/status/${taskId}`);
      setTrainingStatus(response.data);

      if (response.data.status === 'COMPLETED' || response.data.status === 'FAILED') {
        setTaskId(null);
        setIsLoading(false);
        
        if (response.data.status === 'COMPLETED') {
          toast({
            title: 'Success',
            description: 'Model training completed successfully!',
          });
        } else {
          toast({
            title: 'Error',
            description: response.data.error || 'Training failed. Please try again.',
            variant: 'destructive',
          });
        }
      }
    } catch (error) {
      console.error('Error checking training status:', error);
    }
  };

  const handleFeatureToggle = (featureName: string) => {
    setSelectedFeatures(prev =>
      prev.includes(featureName)
        ? prev.filter(f => f !== featureName)
        : [...prev, featureName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFeatures.length === 0) {
      toast({
        title: 'Error',
        description: 'Please select at least one feature.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/api/train', {
        selected_features: selectedFeatures,
      });
      
      setTaskId(response.data.task_id);
      setTrainingStatus({
        status: 'QUEUED',
        progress: 0,
        message: 'Training task is queued.',
      });

      toast({
        title: 'Success',
        description: 'Training initiated successfully!',
      });
    } catch (error: any) {
      setIsLoading(false);
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to start training. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Train New Model</CardTitle>
        <CardDescription>
          Select features to use for training the model. The model will be trained in the background.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => (
              <div key={feature.name} className="flex items-center space-x-2">
                <Checkbox
                  id={feature.name}
                  checked={selectedFeatures.includes(feature.name)}
                  onCheckedChange={() => handleFeatureToggle(feature.name)}
                />
                <label
                  htmlFor={feature.name}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {feature.name}
                </label>
              </div>
            ))}
          </div>

          {trainingStatus && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{trainingStatus.message}</span>
                <span>{trainingStatus.progress}%</span>
              </div>
              <Progress value={trainingStatus.progress} />
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading || selectedFeatures.length === 0}
            className="w-full"
          >
            {isLoading ? 'Training...' : 'Start Training'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 