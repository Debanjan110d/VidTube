import { API_BASE_URL } from "./config";

async function parseJSON(response) {
    const text = await response.text();
    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch (error) {
        return text;
    }
}

export async function apiFetch(path, { method = "GET", body, headers = {}, cache = "no-store" } = {}) {
    const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;

    const defaultHeaders = body instanceof FormData ? {} : { "Content-Type": "application/json" };

    const response = await fetch(url, {
        method,
        headers: {
            ...defaultHeaders,
            ...headers
        },
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
        credentials: "include",
        cache
    });

    const data = await parseJSON(response);

    if (!response.ok) {
        const error = new Error(data?.message || data?.data || "Request failed");
        error.status = response.status;
        error.data = data;
        throw error;
    }

    let payload = data?.data;
    if (payload == null || typeof payload === "string") {
        if (data?.message && typeof data.message === "object") {
            payload = data.message;
        } else if (data?.data && typeof data.data === "object") {
            payload = data.data;
        } else if (payload == null) {
            payload = data || null;
        }
    }

    const messageText = typeof data?.message === "string"
        ? data.message
        : typeof data?.data === "string"
            ? data.data
            : undefined;

    return {
        data: payload,
        message: messageText,
        status: response.status,
        raw: data
    };
}

export async function apiGet(path, options = {}) {
    return apiFetch(path, { ...options, method: "GET" });
}

export async function apiPost(path, body, options = {}) {
    return apiFetch(path, { ...options, method: "POST", body });
}

export async function apiPatch(path, body, options = {}) {
    return apiFetch(path, { ...options, method: "PATCH", body });
}

export async function apiDelete(path, body, options = {}) {
    return apiFetch(path, { ...options, method: "DELETE", body });
}
