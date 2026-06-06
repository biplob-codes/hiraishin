export const internalFetch = async (
  url: string,
  options: RequestInit = {},
): Promise<Response> => {
  const response = await fetch(`${process.env.BACKEND_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-internal-secret": process.env.BACKEND_INTERNAL_SECRET!,
      ...options.headers,
    },
  });
  if (!response.ok) {
    console.log(response);

    throw new Error(`Internal fetch failed: ${response.statusText}`);
  }
  return response.json();
};
