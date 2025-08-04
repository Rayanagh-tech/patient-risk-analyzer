import React, { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiService, PredictionResponse } from '@/lib/api';

interface PredictionFormProps {
  modelVersion: string;
  features: string[];
  onPredictionResult: (result: PredictionResponse) => void;
}

export function PredictionForm({ modelVersion, features, onPredictionResult }: PredictionFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Initialize all fields as empty strings (controlled inputs)
  const [formData, setFormData] = useState<Record<string, string>>(() =>
    Object.fromEntries(features.map((feature) => [feature, '']))
  );

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!modelVersion) {
      toast({
        title: 'Error',
        description: 'Please select a model version.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.predict({
        model_version: modelVersion,
        features: formData,
      });
      onPredictionResult(response);

      toast({
        title: 'Success',
        description: 'Prediction generated successfully!',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description:
          error.response?.data?.message || 'Failed to generate prediction. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderInput = (feature: string) => {
    // Select input for gender
    if (feature.toLowerCase().includes('gender')) {
      return (
        <Select
          value={formData[feature] || ''}
          onValueChange={(value) => handleInputChange(feature, value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Male">Male</SelectItem>
            <SelectItem value="Female">Female</SelectItem>
          </SelectContent>
        </Select>
      );
    }

    // Numeric input for age, BMI, scores
    if (
      feature.toLowerCase().includes('age') ||
      feature.toLowerCase().includes('bmi') ||
      feature.toLowerCase().includes('score')
    ) {
      return (
        <Input
          type="number"
          value={formData[feature] || ''}
          onChange={(e) => handleInputChange(feature, e.target.value)}
          placeholder={`Enter ${feature.replace(/_/g, ' ').toLowerCase()}`}
        />
      );
    }

    // Default to text input
    return (
      <Input
        type="text"
        value={formData[feature] || ''}
        onChange={(e) => handleInputChange(feature, e.target.value)}
        placeholder={`Enter ${feature.replace(/_/g, ' ').toLowerCase()}`}
      />
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Make Prediction</CardTitle>
          <CardDescription>
            Enter patient information to predict the length of stay.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map((feature) => (
                <div key={feature} className="space-y-2">
                  <label className="text-sm font-medium">
                    {feature.replace(/_/g, ' ')}
                  </label>
                  {renderInput(feature)}
                </div>
              ))}
            </div>

            <Button type="submit" disabled={isLoading || !modelVersion} className="w-full">
              {isLoading ? 'Generating Prediction...' : 'Generate Prediction'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
