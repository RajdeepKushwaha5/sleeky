/**
 * Spotify Token Generator Script
 *
 * Run: node --env-file=.env.local scripts/get-spotify-token.js
 *
 * This uses the Authorization Code flow but handles the redirect locally.
 * You'll need to temporarily add http://localhost:3333/callback to your
 * Spotify app's redirect URIs in the Developer Dashboard.
 */

import { exec } from "node:child_process";
import http from "node:http";

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local, then run:\n  node --env-file=.env.local scripts/get-spotify-token.js"
  );
  process.exit(1);
}

const REDIRECT_URI = "http://localhost:3333/callback";
const SCOPES = "user-read-recently-played user-read-currently-playing";

const authUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  response_type: "code",
  client_id: CLIENT_ID,
  scope: SCOPES,
  redirect_uri: REDIRECT_URI,
}).toString()}`;

console.log("\n🎵 Spotify Token Generator\n");
console.log(
  "⚠️  IMPORTANT: Before running, add this redirect URI to your Spotify app:"
);
console.log(
  `   https://developer.spotify.com/dashboard -> Your App -> Edit Settings -> Redirect URIs`
);
console.log(`   Add: ${REDIRECT_URI}\n`);
console.log("Opening Spotify authorization page...\n");

// Start local server to catch the callback
const server = http.createServer(async (req, res) => {
  if (!req.url.startsWith("/callback")) return;

  const url = new URL(req.url, "http://localhost:3333");
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (error) {
    res.end(`<h1>❌ Error: ${error}</h1>`);
    server.close();
    return;
  }

  if (!code) {
    res.end(`<h1>❌ No code received</h1>`);
    server.close();
    return;
  }

  // Exchange code for tokens
  const basicAuth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString(
    "base64"
  );

  try {
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    const data = await tokenRes.json();

    if (data.refresh_token) {
      console.log("\n✅ SUCCESS! Your Spotify Refresh Token:\n");
      console.log("━".repeat(60));
      console.log(`SPOTIFY_REFRESH_TOKEN=${data.refresh_token}`);
      console.log("━".repeat(60));
      console.log("\n📋 Add this to your .env.local file (line 19)\n");

      res.end(`
        <!DOCTYPE html>
        <html>
        <head><title>✅ Spotify Auth Success</title></head>
        <body style="font-family:monospace;padding:2rem;background:#0a0a0a;color:#fafafa;">
          <h1 style="color:#1DB954;">✓ Spotify Authorization Successful!</h1>
          <p>Copy this refresh token into your <code>.env.local</code> file:</p>
          <pre style="background:#1a1a1a;padding:1rem;border-radius:8px;overflow-x:auto;border:1px solid #333;font-size:14px;word-break:break-all;">SPOTIFY_REFRESH_TOKEN=${data.refresh_token}</pre>
          <p style="color:#888;">You can now close this tab and stop the script.</p>
        </body>
        </html>
      `);
    } else {
      console.error("❌ Failed to get refresh token:", data);
      res.end(`<h1>❌ Failed: ${JSON.stringify(data)}</h1>`);
    }
  } catch (err) {
    console.error("❌ Error:", err);
    res.end(`<h1>❌ Error: ${err.message}</h1>`);
  }

  server.close();
});

server.listen(3333, () => {
  console.log(`🔗 Auth URL: ${authUrl}\n`);
  // Try to open browser automatically
  const open =
    process.platform === "win32" ? `start "${authUrl}"` : `open "${authUrl}"`;
  exec(open, (err) => {
    if (err) {
      console.log(
        "⚠️  Could not auto-open browser. Please manually open the URL above.\n"
      );
    }
  });
  console.log(
    "⏳ Waiting for Spotify callback on http://localhost:3333/callback ...\n"
  );
});
