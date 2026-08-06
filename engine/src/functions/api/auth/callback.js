export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  // Validate state parameter to prevent CSRF
  const cookieHeader = request.headers.get("Cookie") || "";
  const storedState = cookieHeader.match(/(?:^|;\s*)oauth_state=([^;]+)/)?.[1];

  if (!state || state !== storedState) {
    return new Response("Invalid state parameter — please try logging in again.", { status: 403 });
  }

  // Exchange code for access token
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });

  const data = await res.json();

  if (data.error) {
    return new Response(`GitHub OAuth error: ${data.error_description || data.error}`, { status: 400 });
  }

  // Post the token back to the CMS window via postMessage
  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Authenticated — Redirecting…</title></head>
<body>
  <p style="text-align:center;font-family:sans-serif;padding-top:60px;color:#374151;">
    ✅ Authenticated! Redirecting to the editor…
  </p>
  <script>
    (function() {
      var payload = ${JSON.stringify(JSON.stringify({ token: data.access_token, provider: "github" }))};
      window.opener.postMessage(
        'authorization:github:success:' + payload,
        window.location.origin
      );
      // Also try the full origin for Sveltia compatibility
      setTimeout(function() {
        window.opener.postMessage(
          'authorization:github:success:' + payload,
          '*'
        );
      }, 100);
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Set-Cookie": "oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    },
  });
}
