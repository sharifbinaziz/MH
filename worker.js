export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    
    // Serve static assets from the ASSETS binding
    // Cloudflare will automatically handle this when [assets] is configured
    return env.ASSETS.fetch(request);
  },
};
