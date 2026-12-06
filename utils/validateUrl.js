export const validateUrl = (url) => {
    if (!url || typeof url !== "string") {
        return false;
    }

    try {
        const parseUrl = new URL(url.trim());

        return ["http:", "https:"].includes(parseUrl.protocol);
    } catch {
        return false;
    }
}