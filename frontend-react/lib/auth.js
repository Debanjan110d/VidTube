import { apiGet, apiPatch, apiPost } from "./apiClient";

export async function login(payload) {
    return apiPost("/users/login", payload);
}

export async function register(payload) {
    let body = payload;

    if (!(payload instanceof FormData)) {
        body = new FormData();
        Object.entries(payload || {}).forEach(([key, value]) => {
            if (value != null) {
                body.append(key, value);
            }
        });
    }

    return apiPost("/users/register", body);
}

export async function logout() {
    return apiPost("/users/logout");
}

export async function getCurrentUser() {
    return apiGet("/users/current-user");
}

export async function refreshTokens() {
    return apiPost("/users/refresh-token");
}

export async function updateAvatar(formData) {
    return apiPost("/users/update-avatar", formData);
}

export async function updateCoverImage(formData) {
    return apiPost("/users/update-cover-image", formData);
}

export async function updateAccount(payload) {
    return apiPatch("/users/update-account-details", payload);
}

export async function changePassword(payload) {
    return apiPost("/users/change-password", payload);
}
