import { apiDelete, apiGet, apiPatch, apiPost } from "./apiClient";

export async function getVideos(params = {}) {
    const query = new URLSearchParams(params).toString();
    const path = query ? `/videos?${query}` : "/videos";
    const result = await apiGet(path);
    return result.data;
}

export async function getVideoById(videoId) {
    const result = await apiGet(`/videos/${videoId}`);
    return result.data;
}

export async function getTrendingVideos(params = {}) {
    const config = {
        limit: 12,
        sortBy: "views",
        sortType: "desc",
        ...params
    };
    return getVideos(config);
}

export async function getChannelVideos(channelId, params = {}) {
    const query = new URLSearchParams(params).toString();
    const suffix = query ? `?${query}` : "";
    const result = await apiGet(`/videos/channel/${channelId}${suffix}`);
    return result.data;
}

export async function publishVideo(formData) {
    const result = await apiPost("/videos", formData);
    return result.data;
}

export async function updateVideo(videoId, payload) {
    const result = await apiPatch(`/videos/${videoId}`, payload);
    return result.data;
}

export async function deleteVideo(videoId) {
    const result = await apiDelete(`/videos/${videoId}`);
    return result.data;
}

export async function toggleVideoLike(videoId) {
    const result = await apiPost(`/likes/toggle/v/${videoId}`);
    return result.data;
}

export async function getLikedVideos(params = {}) {
    const query = new URLSearchParams(params).toString();
    const suffix = query ? `?${query}` : "";
    const result = await apiGet(`/likes/videos${suffix}`);
    return result.data;
}

export async function getWatchHistory() {
    const result = await apiGet(`/users/history`);
    return result.data;
}

export async function recordWatch() {
    // Endpoint not available on API – noop for compatibility.
    return null;
}
