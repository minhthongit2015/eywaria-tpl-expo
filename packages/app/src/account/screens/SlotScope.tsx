import { Fragment, type PropsWithChildren } from 'react';
import { useNativeAccounts } from '../state/useNativeAccounts';

/**
 * Draws its children afresh for each account: a form half filled in for one account is not carried over to
 * another when the person switches or adds one, the way each account has a page of its own on the web.
 */
export function SlotScope({ children }: PropsWithChildren) {
  const { snapshot } = useNativeAccounts();
  return <Fragment key={snapshot.activeSlot}>{children}</Fragment>;
}
