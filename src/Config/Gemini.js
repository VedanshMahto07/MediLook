// Routes all Gemini AI requests through the Express backend (/api/ai/generate)
// so the API key stays private on the server.
export const model = {
  async generateContent(contents) {
    const token = localStorage.getItem("medilook_auth_token");
    const headers = { "Content-Type": "application/json" };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers,
      body: JSON.stringify({ contents }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        data.error ||
          "Unable to reach MediLook AI backend. Make sure the backend server is running."
      );
    }

    return {
      response: {
        text: () => data.text || "",
      },
    };
  },
};
