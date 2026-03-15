import { useEffect } from "react";
import { X } from "lucide-react";
import type { PortfolioMediaItem } from "@/utils/loadPortfolioMedia";

interface MediaModalProps {
  item: PortfolioMediaItem | null;
  onClose: () => void;
}

const MediaModal = ({ item, onClose }: MediaModalProps) => {
  useEffect(() => {
    if (!item) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-6 top-6 rounded-full bg-black/60 p-2 text-white transition hover:bg-black/80"
        aria-label="Close media viewer"
      >
        <X className="h-5 w-5" />
      </button>

      <div
        className="max-h-[90vh] w-full max-w-[70vw] overflow-auto"
        onClick={(event) => event.stopPropagation()}
      >
        {item.type === "video" ? (
          <video
            src={item.src}
            controls
            autoPlay
            className="mx-auto max-h-[90vh] w-full rounded-md object-contain"
          >
            Your browser does not support the video tag.
          </video>
        ) : (
          <img
            src={item.src}
            alt={item.title}
            className="mx-auto max-h-[90vh] w-full rounded-md object-contain"
          />
        )}
      </div>
    </div>
  );
};

export default MediaModal;
