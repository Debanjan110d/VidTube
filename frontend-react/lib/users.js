import { apiGet } from "./apiClient";

export async function getChannelProfile(username) {
    const result = await apiGet(`/users/c/${username}`);
    return result.data;
}
