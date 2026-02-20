import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useFoodHistory() {
  return useQuery({
    queryKey: ['/api/food/history'],
    queryFn: async () => {
      const res = await fetch('/api/food/history');
      if (!res.ok) throw new Error("Failed to fetch food history");
      return await res.json();
    },
  });
}

export function useAnalyzeFood() {
  return useMutation({
    mutationFn: async (image: string) => {
      const res = await fetch('/api/food/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });
      if (!res.ok) throw new Error("Failed to analyze food");
      return await res.json();
    },
  });
}

export function useLogFood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch('/api/food/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log food");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/food/history'] });
    },
  });
}
