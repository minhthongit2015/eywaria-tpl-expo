/** What the mount does with the app's own screens: show them, wait, say the server cannot be reached, or hand over to the sign-in. */
export type AccountGateDecision = 'children' | 'checking' | 'unreachable' | 'sign-in';
