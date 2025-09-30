export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:8000/api/v1";

export const VIDEO_FALLBACK_THUMBNAIL = "/images/default-thumbnail.svg";
export const AVATAR_FALLBACK = "/images/default-avatar.svg";
