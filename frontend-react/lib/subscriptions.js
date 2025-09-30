import { apiGet, apiPost } from "./apiClient";

export async function toggleSubscription(channelId) {
    const result = await apiPost(`/subscriptions/c/${channelId}`);
    return result.data;
}

export async function getSubscribedChannels(subscriberId, params = {}) {
    const query = new URLSearchParams(params).toString();
    const suffix = query ? `?${query}` : "";
    const result = await apiGet(`/subscriptions/u/${subscriberId}${suffix}`);
    return result.data;
}

export async function getChannelSubscribers(channelId, params = {}) {
    const query = new URLSearchParams(params).toString();
    const suffix = query ? `?${query}` : "";
    const result = await apiGet(`/subscriptions/c/${channelId}${suffix}`);
    return result.data;
}
