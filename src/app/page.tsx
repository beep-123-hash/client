"use client";

import axiosInstance from "@/lib/api-client";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";

type Status = "start" | "stop" | "exit" | "ping";

const STATUS_OPTIONS: { value: Status; label: string; description: string }[] = [
  { value: "start", label: "Start", description: "System is starting up" },
  { value: "stop", label: "Stop", description: "System is stopped" },
  { value: "exit", label: "Exit", description: "System is exiting" },
  { value: "ping", label: "Ping", description: "System is responding" },
];

export default function Page() {
  const [status, setStatus] = useState<Status | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<Status | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axiosInstance.get("/status");
      setStatus(response.data.status);
      setSelectedStatus(response.data.status);
    } catch (error) {
      console.error("Error fetching status:", error);
      setError("Failed to fetch status");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleStatusUpdate = async () => {
    if (!selectedStatus) return;

    try {
      setIsUpdating(true);
      setError(null);
      setSuccessMessage(null);

      // Add 0.5 second delay to show the loader
      await new Promise((resolve) => setTimeout(resolve, 500));

      const response = await axiosInstance.post("/status", {
        status: selectedStatus,
      });

      setStatus(selectedStatus);
      setSuccessMessage(response.data.message || "Status updated successfully");
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error("Error updating status:", error);
      setError("Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (currentStatus: Status) => {
    switch (currentStatus) {
      case "start":
        return "text-emerald-900/80 dark:text-emerald-100/90";
      case "stop":
        return "text-rose-900/80 dark:text-rose-100/90";
      case "exit":
        return "text-amber-900/80 dark:text-amber-100/90";
      case "ping":
        return "text-sky-900/80 dark:text-sky-100/90";
      default:
        return "text-gray-900/80 dark:text-gray-100/90";
    }
  };

  const getStatusLabel = (currentStatus: Status) => {
    return STATUS_OPTIONS.find((opt) => opt.value === currentStatus)?.label || currentStatus;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">System Status</CardTitle>
          <CardDescription>
            View and update the current system status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Status Display */}
          <div className="flex flex-col space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Current Status
            </label>
            {isLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : status ? (
              <div className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg border">
                <div className={`font-bold capitalize ${getStatusColor(status)}`}>
                  {getStatusLabel(status)}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border">
                <AlertCircle className="h-5 w-5 text-gray-400" />
                <span className="text-gray-500">No status available</span>
              </div>
            )}
          </div>

          {/* Status Update Select */}
          <div className="flex flex-col space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Update Status
            </label>
            {isLoading ? (
              <Skeleton className="h-9 w-full" />
            ) : (
              <div className="flex gap-2">
                <Select
                  value={selectedStatus || undefined}
                  onValueChange={(value) => setSelectedStatus(value as Status)}
                  disabled={isUpdating}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium">{option.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleStatusUpdate}
                  disabled={isUpdating || !selectedStatus || selectedStatus === status}
                  className="min-w-[90px]"
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Updating</span>
                    </>
                  ) : (
                    "Change"
                  )}
                </Button>
              </div>
            )}
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm">{successMessage}</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-800">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
