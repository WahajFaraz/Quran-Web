import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quranService } from '../services/quranService';
import toast from 'react-hot-toast';

export function useSurahs() {
  return useQuery({
    queryKey: ['surahs'],
    queryFn: () => quranService.getSurahs(),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
}

export function useSurah(id) {
  return useQuery({
    queryKey: ['surah', id],
    queryFn: () => quranService.getSurah(id),
    enabled: !!id,
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useJuz(id) {
  return useQuery({
    queryKey: ['juz', id],
    queryFn: () => quranService.getJuz(id),
    enabled: !!id,
    staleTime: 24 * 60 * 60 * 1000,
  });
}

export function useAyah(surahNum, ayahNum) {
  return useQuery({
    queryKey: ['ayah', surahNum, ayahNum],
    queryFn: () => quranService.getAyah(surahNum, ayahNum),
    enabled: !!surahNum && !!ayahNum,
  });
}

export function useSearch(query) {
  return useQuery({
    queryKey: ['quran-search', query],
    queryFn: () => quranService.searchQuran(query),
    enabled: !!query && query.length >= 2,
  });
}

export function useBookmarks() {
  return useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => quranService.getBookmarks(),
  });
}

export function useAddBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => quranService.addBookmark(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      toast.success('Bookmark added');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to add bookmark');
    },
  });
}

export function useRemoveBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => quranService.removeBookmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      toast.success('Bookmark removed');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to remove bookmark');
    },
  });
}

export function useLastRead() {
  return useQuery({
    queryKey: ['last-read'],
    queryFn: () => quranService.getLastRead(),
  });
}

export function useReadingHistory() {
  return useQuery({
    queryKey: ['reading-history'],
    queryFn: () => quranService.getReadingHistory(),
  });
}

export function useSaveReadingPosition() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => quranService.saveReadingPosition(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['last-read'] });
      queryClient.invalidateQueries({ queryKey: ['reading-history'] });
    },
  });
}

export function useTafseer(surahNum, ayahNum) {
  return useQuery({
    queryKey: ['tafseer', surahNum, ayahNum],
    queryFn: () => quranService.getTafseer(surahNum, ayahNum),
    enabled: !!surahNum && !!ayahNum,
  });
}

export function useAudio(surahNum, qariId) {
  return useQuery({
    queryKey: ['audio', surahNum, qariId],
    queryFn: () => quranService.getAudio(surahNum, qariId),
    enabled: !!surahNum && !!qariId,
    staleTime: 60 * 60 * 1000,
  });
}

export function useAllAyahs() {
  return useQuery({
    queryKey: ['all-ayahs'],
    queryFn: () => quranService.getAllAyahs(),
    staleTime: 24 * 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
}
