import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes"; // Using shared routes as requested, assuming typical structure

// Since I cannot import exact types from @shared/schema without the file being local and perfect, 
// I will define matching interfaces here for safety, but ideally we import.
// For this generation, I'll rely on type inference where possible or local definitions.

export function useHealthHistory() {
  return useQuery({
    queryKey: ['/api/health/history'],
    queryFn: async () => {
      const res = await fetch('/api/health/history');
      if (!res.ok) throw new Error("Failed to fetch health history");
      return await res.json();
    },
  });
}

export function useSyncHealth() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { heartRate: number; steps: number; bloodOxygen?: number }) => {
      const res = await fetch('/api/health/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to sync health data");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/health/history'] });
    },
  });
}
