// Hello Minds sign-in for Kult Sports (Minds Connect, OAuth 2.1 + PKCE).
//
// Built separately like the Privy island (npm run build → public/minds/kult-minds.js)
// and loaded only when config.json has a mindsClientId. It exposes:
//
//   const minds = init({ clientId, redirectUri })
//   await minds.signIn()               leaves for Hello Minds; comes back to redirectUri
//   await minds.handleRedirect(search) finishes sign-in on return (code + state from the URL)
//   await minds.accessToken()          a fresh access token, or null when signed out
//   minds.signedIn()                   signed in with every scope below (older sign-ins lack messaging)
//   await minds.signOut()
//
// The access token is only ever sent to the Kult Sports API, which proves it
// against Hello Minds to link the player's Mind (POST /v1/agency/mind), or uses
// it for one "Ask my Mind" (POST /v1/agency/mind/ask: it messages the Mind).

import { MindsOAuth, MindsScope } from "@animocabrands/minds-connect";

// Messaging scopes let the game ask the player's Mind for a match's call.
const SCOPES = [MindsScope.Email, MindsScope.MindsList, MindsScope.ConversationsCreate, MindsScope.MessagingSend, MindsScope.MessagingHistory];

export function init({ clientId, redirectUri }) {
  const oauth = new MindsOAuth({ clientId, redirectUri, scopes: SCOPES });
  return {
    signedIn: () => oauth.hasScopes(SCOPES),
    signIn: () => oauth.signIn(),
    handleRedirect: (search) => oauth.handleRedirect(search),
    accessToken: () => oauth.getAccessToken(),
    signOut: () => oauth.signOut()
  };
}
