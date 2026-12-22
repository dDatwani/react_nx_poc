import type { SessionOptions } from "iron-session";

export type Host = "next" | "react";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} to enable SSO.`);
  return value;
}

function serviceUrl(name: string, local: boolean) {
  const url = new URL(required(name));
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const localHttp = local && loopback && url.protocol === "http:";
  if (
    (local && !loopback) ||
    (!localHttp && url.protocol !== "https:") ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      `Check the URL in ${name}. HTTP is limited to local Keycloak mode.`,
    );
  }
  return url;
}

export function readSsoConfig(host: Host) {
  const mode = process.env.SSO_MODE || "off";
  if (mode === "off") return null;
  if (mode !== "keycloak" && mode !== "oidc") {
    throw new Error("SSO_MODE must be off, keycloak, or oidc.");
  }

  const local = mode === "keycloak";
  const issuer = serviceUrl("SSO_ISSUER", local);
  const base = serviceUrl("SSO_BASE_URL", local);
  if (base.pathname !== "/") throw new Error("SSO_BASE_URL must be an origin.");

  const password = required("SSO_SESSION_PASSWORD");
  if (
    password.length < 32 ||
    (!local && password.startsWith("local-keycloak-"))
  ) {
    throw new Error(
      "Set SSO_SESSION_PASSWORD to a random value of at least 32 characters.",
    );
  }

  const clientAuth =
    process.env.SSO_TOKEN_ENDPOINT_AUTH || "client_secret_basic";
  if (
    clientAuth !== "client_secret_basic" &&
    clientAuth !== "client_secret_post"
  ) {
    throw new Error(
      "Use client_secret_basic or client_secret_post for SSO_TOKEN_ENDPOINT_AUTH.",
    );
  }

  const providerLogout = process.env.SSO_PROVIDER_LOGOUT;
  if (
    providerLogout !== undefined &&
    providerLogout !== "true" &&
    providerLogout !== "false"
  ) {
    throw new Error("SSO_PROVIDER_LOGOUT must be true or false.");
  }

  const secure = base.protocol === "https:";
  const prefix = (secure ? "__Host-" : "") + "react-nx-" + host;
  const cookieOptions = {
    secure,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  } as const;
  const session: SessionOptions = {
    password,
    cookieName: prefix + "-session",
    ttl: 3600,
    cookieOptions,
  };
  const login: SessionOptions = {
    password,
    cookieName: prefix + "-login",
    ttl: 300,
    cookieOptions,
  };

  return {
    issuer,
    base,
    clientId: required("SSO_CLIENT_ID"),
    clientSecret: required("SSO_CLIENT_SECRET"),
    clientAuth,
    allowLocalHttp: local && issuer.protocol === "http:",
    providerLogout:
      providerLogout === undefined ? local : providerLogout === "true",
    callbackUrl: new URL("/api/auth/callback", base),
    accountUrl: new URL("/account", base),
    session,
    login,
  };
}
