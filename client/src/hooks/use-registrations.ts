import { useMutation } from "@tanstack/react-query";
import { api, type InsertRegistration } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useCreateRegistration() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertRegistration) => {
      // Simulate slight network delay for better UX feel
      await new Promise(resolve => setTimeout(resolve, 800));

      const res = await fetch(api.registrations.create.path, {
        method: api.registrations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Validation failed");
        }
        throw new Error("Failed to register");
      }

      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Registration Successful! 🎟️",
        description: "Your spot has been secured. See you at the festival!",
        variant: "default",
        className: "bg-green-600 text-white border-green-700",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
