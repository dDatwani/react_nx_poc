import type { IncomingMessage, ServerResponse } from "node:http";
import { getIronSession } from "iron-session";
import * as oidc from "openid-client";
import { readSsoConfig, type Host } from "./config";

type Config = NonNullable<ReturnType<typeof readSsoConfig>>;

type LoginCookie = {
  flow?: { state: string; nonce: string; verifier: string };
};

type SessionCookie = {
  user?: { name: string; issuer: string; clientId: string };
};

export type AccountState =
  | { status: "disabled" | "signed-out" | "unavailable" }
  | { status: "signed-in"; name: string };

function noStore(res: ServerResponse) {
  res.setHeader("Cache-Control", "private, no-store");
}

function redirect(res: ServerResponse, url: URL) {
  res.statusCode = 303;
  res.setHeader("Location", url.href);
  res.end();
}

export function createSso(host: Host) {
  // Discovery is cached per host process. An outage can be retried on the next request.
  let discovery: Promise<oidc.Configuration> | undefined;
  function provider(config: Config) {
    const authenticate =
      config.clientAuth === "client_secret_post"
        ? oidc.ClientSecretPost(config.clientSecret)
        : oidc.ClientSecretBasic(config.clientSecret);
    discovery ??= oidc
      .discovery(
        config.issuer,
        config.clientId,
        { token_endpoint_auth_method: config.clientAuth },
        authenticate,
        config.allowLocalHttp
          ? { execute: [oidc.allowInsecureRequests] }
          : undefined,
      )
      .catch((error: unknown) => {
        discovery = undefined;
        throw error;
      });
    return discovery;
  }

  async function account(
    req: IncomingMessage,
    res: ServerResponse,
  ): Promise<AccountState> {
    noStore(res);
    // Preserve the Origin header on the account's same-origin logout form.
    res.setHeader("Referrer-Policy", "same-origin");
    try {
      const config = readSsoConfig(host);
      if (!config) return { status: "disabled" };
      const { user } = await getIronSession<SessionCookie>(
        req,
        res,
        config.session,
      );
      if (
        user?.issuer !== config.issuer.href ||
        user.clientId !== config.clientId
      ) {
        return { status: "signed-out" };
      }
      return { status: "signed-in", name: user.name };
    } catch {
      return { status: "unavailable" };
    }
  }

  async function auth(
    req: IncomingMessage,
    res: ServerResponse,
    action: string,
  ) {
    noStore(res);
    res.setHeader("Referrer-Policy", "no-referrer");
    if (action !== "login" && action !== "callback" && action !== "logout") {
      res.statusCode = 404;
      res.end();
      return;
    }

    const method = action === "logout" ? "POST" : "GET";
    if (req.method !== method) {
      res.setHeader("Allow", method);
      res.statusCode = 405;
      res.end();
      return;
    }

    let config: Config | null;
    try {
      config = readSsoConfig(host);
    } catch {
      res.statusCode = 503;
      res.end("Check the SSO environment settings for this host.");
      return;
    }
    if (!config) {
      res.statusCode = 404;
      res.end();
      return;
    }

    if (action === "logout") {
      if (req.headers.origin !== config.base.origin) {
        res.statusCode = 403;
        res.end();
        return;
      }
      const session = await getIronSession<SessionCookie>(
        req,
        res,
        config.session,
      );
      const wasSignedIn = !!session.user;
      session.destroy();
      const login = await getIronSession<LoginCookie>(req, res, config.login);
      login.destroy();

      if (wasSignedIn && config.providerLogout) {
        try {
          const client = await provider(config);
          if (client.serverMetadata().end_session_endpoint) {
            redirect(
              res,
              oidc.buildEndSessionUrl(client, {
                client_id: config.clientId,
                post_logout_redirect_uri: config.accountUrl.href,
              }),
            );
            return;
          }
        } catch {
          // Local sign-out has already completed.
        }
      }
      redirect(res, config.accountUrl);
      return;
    }

    try {
      const login = await getIronSession<LoginCookie>(req, res, config.login);
      if (action === "login") {
        const client = await provider(config);
        const verifier = oidc.randomPKCECodeVerifier();
        const state = oidc.randomState();
        const nonce = oidc.randomNonce();
        const location = oidc.buildAuthorizationUrl(client, {
          redirect_uri: config.callbackUrl.href,
          scope: "openid profile",
          code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
          code_challenge_method: "S256",
          state,
          nonce,
        });
        login.flow = { state, nonce, verifier };
        await login.save();
        redirect(res, location);
        return;
      }

      const flow = login.flow;
      login.destroy();
      if (!flow) throw new Error("The sign-in transaction expired.");

      // The fixed callback origin comes from trusted configuration.
      const callback = new URL(config.callbackUrl);
      callback.search = new URL(req.url ?? "", config.base).search;
      const result = await oidc.authorizationCodeGrant(
        await provider(config),
        callback,
        {
          pkceCodeVerifier: flow.verifier,
          expectedState: flow.state,
          expectedNonce: flow.nonce,
          idTokenExpected: true,
        },
      );
      const claims = result.claims();
      if (!claims?.sub)
        throw new Error("The identity provider omitted the subject.");

      const name = [claims.name, claims.preferred_username].find(
        (value): value is string =>
          typeof value === "string" && value.trim().length > 0,
      );
      const session = await getIronSession<SessionCookie>(
        req,
        res,
        config.session,
      );
      // The session only keeps display identity. OAuth tokens never enter the session cookie.
      session.user = {
        name: name?.trim().slice(0, 120) || "Signed-in user",
        issuer: config.issuer.href,
        clientId: config.clientId,
      };
      await session.save();
      redirect(res, config.accountUrl);
    } catch {
      const page = new URL(config.accountUrl);
      page.searchParams.set("signin", "failed");
      redirect(res, page);
    }
  }

  return { account, auth };
}
