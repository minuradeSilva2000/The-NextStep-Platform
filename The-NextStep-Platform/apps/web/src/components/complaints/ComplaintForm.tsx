'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v3';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import {
  SelectRoot,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import toast from 'react-hot-toast';

const complaintFormSchema = z.object({
  category: z.string().min(3, 'Category is required').max(100, 'Category too long'),
  subject: z
    .string()
    .min(10, 'Subject must be at least 10 characters')
    .max(300, 'Subject too long'),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(5000, 'Description too long'),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
});

type ComplaintFormData = z.infer<typeof complaintFormSchema>;

interface ComplaintFormProps {
  onSubmit: (data: ComplaintFormData) => Promise<any>;
  isLoading?: boolean;
  submitButtonText?: string;
}

const COMPLAINT_CATEGORIES = [
  { value: 'technical', label: 'Technical Issue' },
  { value: 'account', label: 'Account Related' },
  { value: 'payment', label: 'Payment Issue' },
  { value: 'application', label: 'Job Application Issue' },
  { value: 'quiz', label: 'Quiz/Exam Issue' },
  { value: 'appointment', label: 'Appointment Issue' },
  { value: 'cv', label: 'CV Builder Issue' },
  { value: 'harassment', label: 'Harassment/Abuse' },
  { value: 'other', label: 'Other' },
];

export const ComplaintForm = ({
  onSubmit,
  isLoading = false,
  submitButtonText = 'Submit Complaint',
}: ComplaintFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<ComplaintFormData>({
    resolver: zodResolver(complaintFormSchema),
    defaultValues: {
      priority: 'medium',
    },
  });

  const selectedCategory = watch('category');
  const selectedPriority = watch('priority');

  const handleFormSubmit = async (data: ComplaintFormData) => {
    try {
      await onSubmit(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit complaint');
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Category */}
      <div className="space-y-2">
        <Label htmlFor="category">Complaint Category *</Label>
        <SelectRoot value={selectedCategory} onValueChange={(value) => setValue('category', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {COMPLAINT_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </SelectRoot>
        {errors.category && <p className="text-sm text-red-500">{errors.category.message}</p>}
      </div>

      {/* Subject */}
      <div className="space-y-2">
        <Label htmlFor="subject">Subject *</Label>
        <Input
          {...register('subject')}
          placeholder="Brief subject of your complaint"
          className="w-full"
        />
        {errors.subject && <p className="text-sm text-red-500">{errors.subject.message}</p>}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          {...register('description')}
          placeholder="Please provide detailed information about your complaint. Include dates, times, and specific details."
          rows={6}
          className="w-full"
        />
        {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
      </div>

      {/* Priority */}
      <div className="space-y-2">
        <Label htmlFor="priority">Priority Level</Label>
        <SelectRoot
          value={selectedPriority}
          onValueChange={(value) =>
            setValue('priority', value as 'low' | 'medium' | 'high' | 'critical')
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </SelectRoot>
      </div>

      {/* Submit Button */}
      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Submitting...' : submitButtonText}
      </Button>
    </form>
  );
};
