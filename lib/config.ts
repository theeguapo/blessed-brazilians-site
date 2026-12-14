/* Wix Headless client ID for the Blessed Brazilians store.
   It is public (every visitor's browser sends it to Wix), so it is safe to keep in the code.
   An env var can still override it, e.g. for a test store. */
export const WIX_CLIENT_ID = process.env.NEXT_PUBLIC_WIX_CLIENT_ID || '6ec50ff3-2698-4f85-a9dc-d1fad94998c7';
