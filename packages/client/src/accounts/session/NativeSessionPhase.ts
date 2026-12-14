/**
 * What an app may show, given what it knows about the session and the server.
 *
 * Four answers rather than "signed in or not", because two of them are not about the reader at all: a server that has
 * not answered yet and one that cannot be reached both leave the session unknown, and collapsing either into
 * `signed-out` sends a person with a valid session to the sign-in on every start without a connection.
 *
 * - `checking`: the first answer is on its way (or a saved sign-in is being tried). Show a wait, never the sign-in.
 * - `unreachable`: the server has never answered here and cannot be reached; the client keeps trying by itself.
 * - `signed-in`: the server confirmed a session, possibly being refreshed right now.
 * - `signed-out`: the server confirmed there is none. Show the sign-in.
 */
export type NativeSessionPhase = 'checking' | 'unreachable' | 'signed-in' | 'signed-out';
