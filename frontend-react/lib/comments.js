import { apiDelete, apiGet, apiPatch, apiPost } from "./apiClient";

export async function getVideoComments(videoId, params = {}) {
    const query = new URLSearchParams(params).toString();
    const suffix = query ? `?${query}` : "";
    const result = await apiGet(`/comments/${videoId}${suffix}`);
    return result.data;
}

export async function addComment(videoId, payload) {
    const result = await apiPost(`/comments/${videoId}`, payload);
    return result.data;
}

export async function updateComment(commentId, payload) {
    const result = await apiPatch(`/comments/c/${commentId}`, payload);
    return result.data;
}

export async function deleteComment(commentId) {
    const result = await apiDelete(`/comments/c/${commentId}`);
    return result.data;
}
