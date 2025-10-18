// utils/getUserRole.ts
// Used to get the users role (superAdmin, admin, student, etc) and access token
import { jwtDecode } from "jwt-decode";
import * as Sentry from "@sentry/nextjs";

// defines expected shape of the JWT payload
interface JWTPayload {
  user_role?: string; // custom claim
  exp?: number;
  iat?: number;
  [key: string]: unknown; // allows extra claims
}

export async function getUserRole(accessToken: string | null): Promise<string | null> {
  try {
    // handles empty token
    if (!accessToken) {
      const message = "Failed to fetch user role: no access token was provided!";
      Sentry.captureMessage(message, "error");
      throw new Error(message)
    }

    let jwt: JWTPayload;

    try {
      // Decode the JWT to extract the user role
      jwt = jwtDecode<JWTPayload>(accessToken);
    } catch (decodeError: unknown) {
      // handles JWT decode errors
      const message = decodeError instanceof Error ? `Failed to decode JWT: ${decodeError.message}` : "Failed to decode JWT: Unknown decoding error";
      Sentry.captureException(message);
      throw new Error(message)
    }

    // If the decoded token is missing the expected claim
    if (!jwt || !jwt.user_role) {
      const message = "JWT decoded successfully but missing 'user_role' claim!";
      Sentry.captureMessage(message, "error");
      throw new Error(message);
    }

    return jwt.user_role || null;
    
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unexpected error occurred while fetching user role!";
    Sentry.captureException(errorMessage);
    throw new Error(errorMessage);
  }
}