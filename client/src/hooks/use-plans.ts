import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useLatestPlans() {
  return useQuery({
    queryKey: ['/api/plans/latest'],
    queryFn: async () => {
      const res = await fetch('/api/plans/latest');
      if (!res.ok) throw new Error("Failed to fetch latest plans");
      return await res.json();
    },
  });
}

export function useGeneratePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { region: string; preferences: string }) => {
      const res = await fetch('/api/plans/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to generate plan");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/plans/latest'] });
    },
  });
}
