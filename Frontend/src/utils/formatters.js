export function splitCommaList(value) {
  if (!value || typeof value !== "string") return [];
  return value
    .split(/[,;|]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatStageLabel(stage) {
  if (!stage) return "Explorer";
  return stage
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function formatDateShort(isoString) {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export const STAGE_OPTIONS = [
  { value: "CLASS_10", label: "Class 10 Student" },
  { value: "CLASS_12", label: "Class 12 Student" },
  { value: "UG_STUDENT", label: "Undergraduate (UG) Student" },
  { value: "GRADUATE", label: "Graduate / Fresher" },
  { value: "WORKING_PROFESSIONAL", label: "Working Professional" },
];
