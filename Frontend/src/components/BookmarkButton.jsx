import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { addBookmark, removeBookmark } from "../services/bookmarkService";
import { extractApiError } from "../services/apiClient";

export default function BookmarkButton({
  itemType,
  itemId,
  initialSaved = false,
  onToggle,
  size = "md",
}) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast("Sign in to save bookmarks to your account.", "info");
      navigate("/login");
      return;
    }

    if (busy) return;
    setBusy(true);
    try {
      if (saved) {
        await removeBookmark(itemType, itemId);
        setSaved(false);
        showToast("Removed from bookmarks.", "info");
        onToggle?.(false);
      } else {
        await addBookmark(itemType, itemId);
        setSaved(true);
        showToast("Saved to your bookmarks!", "success");
        onToggle?.(true);
      }
    } catch (err) {
      const { message } = extractApiError(err, "Could not update bookmark.");
      showToast(message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={`bookmark-btn ${saved ? "saved" : ""} bookmark-btn-${size}`}
      onClick={handleClick}
      disabled={busy}
      aria-pressed={saved}
      aria-label={saved ? "Remove bookmark" : "Save bookmark"}
      title={saved ? "Saved in bookmarks" : "Save to bookmarks"}
    >
      <Bookmark size={size === "sm" ? 15 : 17} fill={saved ? "currentColor" : "none"} />
      {size !== "icon" && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
