import { ClientAuthenticationStatus } from '@eywaria/authentication-rpc';
import {
  activateDefinition,
  ClientServerModuleName,
  EywariaClientEventType,
  type AnyEywariaClient,
} from '@eywaria/eywaria-client';
import type { AnyEywariaEntityDefinition } from '@eywaria/eywaria-core';

/**
 * Registers the app's definition as an instance on the server each time the client's session is authenticated, and
 * hands the definition its activation once. Returns the call that stops listening.
 *
 * What the SolidJS bootstrapper does for a client it brings online (`CommonEywariaClientSolidJSBootstrapperImpl`),
 * in the same terms:
 *
 * - **Authenticated, not at start.** Registration lives on the authenticated Eywaria service, so an anonymous client
 *   has nothing to register; it happens on the state change that makes the session authenticated, which is also how a
 *   resumed or newly signed-in account gets registered.
 * - **An instance per signed-in session** (`keyBySession`): two people with the app open are two instances of it, and
 *   one person's relaunch reattaches their own rather than taking over somebody else's.
 * - **Activation once**, not per registration: re-authenticating registers again, and a definition that took its
 *   context at activation must not be handed a second one mid-session.
 * - **One registration in flight at a time**: a second authenticated event while one is under way joins it.
 *
 * A failure is the definition's own and reaches the console, never the person: the app works without the
 * registration, and a `PermissionDeniedError` (an account with no right to register) is the expected refusal for
 * some accounts and is not reported.
 */
export function registerDefinitionOnSession(
  client: AnyEywariaClient,
  definition: AnyEywariaEntityDefinition,
): () => void {
  let activated = false;
  let registration: Promise<void> | undefined;

  const register = (): Promise<void> => {
    registration ??= client
      .getAuthenticatedServices()
      [ClientServerModuleName.EywariaService].registerInstance(definition, { keyBySession: true })
      .then(async () => {
        if (activated) return;
        activated = true;
        await activateDefinition(client, definition);
      })
      .finally(() => {
        registration = undefined;
      });
    return registration;
  };

  const onAuthenticationState = (event: {
    readonly state: { readonly status: ClientAuthenticationStatus };
  }): void => {
    if (event.state.status !== ClientAuthenticationStatus.AUTHENTICATED) return;
    register().catch((error: unknown) => {
      if (error instanceof Error && error.name === 'PermissionDeniedError') return;
      console.error(`[eywaria-client] Failed to register definition "${definition.id}".`, error);
    });
  };

  client.on(EywariaClientEventType.AUTHENTICATION_STATE_CHANGED, onAuthenticationState);
  return () => {
    client.off(EywariaClientEventType.AUTHENTICATION_STATE_CHANGED, onAuthenticationState);
  };
}
