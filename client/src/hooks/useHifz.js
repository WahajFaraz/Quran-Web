import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hifzService } from '../services/hifzService';
import toast from 'react-hot-toast';

export function useHifzProgress() {
  return useQuery({
    queryKey: ['hifz-progress'],
    queryFn: () => hifzService.getProgress(),
  });
}

export function useHifzGoals() {
  return useQuery({
    queryKey: ['hifz-goals'],
    queryFn: () => hifzService.getGoals(),
  });
}

export function useUpdateHifzGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => hifzService.updateGoals(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hifz-goals'] });
      toast.success('Goals updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update goals');
    },
  });
}

export function useHifzRecordsBySurah(surahNum) {
  return useQuery({
    queryKey: ['hifz-records', surahNum],
    queryFn: () => hifzService.getRecordsBySurah(surahNum),
    enabled: !!surahNum,
  });
}

export function useAddHifzRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => hifzService.addRecord(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hifz-progress'] });
      queryClient.invalidateQueries({ queryKey: ['hifz-records'] });
      queryClient.invalidateQueries({ queryKey: ['hifz-streaks'] });
      toast.success('Record added successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to add record');
    },
  });
}

export function useUpdateHifzRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => hifzService.updateRecord(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hifz-progress'] });
      queryClient.invalidateQueries({ queryKey: ['hifz-records'] });
      toast.success('Record updated successfully');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update record');
    },
  });
}

export function useDeleteHifzRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => hifzService.deleteRecord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hifz-progress'] });
      queryClient.invalidateQueries({ queryKey: ['hifz-records'] });
      toast.success('Record deleted');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to delete record');
    },
  });
}

export function useRevisionSchedule() {
  return useQuery({
    queryKey: ['hifz-revision'],
    queryFn: () => hifzService.getRevisionSchedule(),
  });
}

export function useHifzStreaks() {
  return useQuery({
    queryKey: ['hifz-streaks'],
    queryFn: () => hifzService.getStreaks(),
  });
}
