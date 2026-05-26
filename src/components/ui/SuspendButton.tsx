import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ShieldOff } from "lucide-react";
import ConfirmationDialog from "../dialog/ConfirmationDialog";
import { suspendContent } from "@/api/suspendContent";

interface SuspendButtonProps {
  contentType: "USER" | "POST" | "COMMENT" | "HERITAGE" | "EVENT" | "GROUP";
  contentId: string;
  onSuccess?: () => void;
}

const SuspendButton = ({
  contentType,
  contentId,
  onSuccess,
}: SuspendButtonProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSuspend = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await suspendContent(contentType, contentId);
      setIsDialogOpen(false);
      onSuccess?.();
    } catch (err) {
      setError("Failed to suspend content");
      console.error("Error suspending content:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="destructive"
        size="sm"
        onClick={() => setIsDialogOpen(true)}
        disabled={isLoading}
      >
        <ShieldOff className="w-4 h-4 mr-2" />
        Suspend
      </Button>
      <ConfirmationDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onConfirm={handleSuspend}
        title="Confirm Suspension"
        message="Are you sure you want to suspend this content?"
        isLoading={isLoading}
        error={error}
      />
    </>
  );
};

export default SuspendButton;
