/// <reference types="jest" />
import {
  SocialBindingPurpose,
  SocialFlowError,
  SocialFlowErrorCode,
  type AnyEywariaClient,
  type SocialBindingStore,
} from '@eywaria/eywaria-client-core';
import { createSocialAccountPort } from '@eywaria-tpl-expo/app/account/social/createSocialAccountPort';

type Binding = NonNullable<Awaited<ReturnType<SocialBindingStore['take']>>>;

function storeHolding(binding: Binding | undefined): SocialBindingStore & { saves: Binding[] } {
  let held = binding;
  const saves: Binding[] = [];
  return {
    saves,
    take: async () => {
      const taken = held;
      held = undefined;
      return taken;
    },
    save: async (next: Binding) => {
      saves.push(next);
      held = next;
    },
  } as SocialBindingStore & { saves: Binding[] };
}

const noClient = {} as AnyEywariaClient;
const bindingOf = (purpose: string): Binding => ({ purpose }) as unknown as Binding;

describe('createSocialAccountPort', () => {
  describe('pendingKind', () => {
    it('is undefined when no flow was started here', async () => {
      const port = createSocialAccountPort(noClient, storeHolding(undefined));
      await expect(port.pendingKind()).resolves.toBeUndefined();
    });

    it('says what the return will complete, and leaves the binding for the redeem', async () => {
      const link = storeHolding(bindingOf(SocialBindingPurpose.LINK));
      await expect(createSocialAccountPort(noClient, link).pendingKind()).resolves.toBe('linked');
      expect(link.saves).toHaveLength(1);

      const signIn = storeHolding(bindingOf(SocialBindingPurpose.SIGN_IN));
      await expect(createSocialAccountPort(noClient, signIn).pendingKind()).resolves.toBe(
        'signed-in',
      );
    });
  });

  describe('redeem', () => {
    it('refuses a ticket nobody started here, or one already used, with its own error code', async () => {
      const port = createSocialAccountPort(noClient, storeHolding(undefined));
      const failure = await port.redeem('t-1').catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(SocialFlowError);
      expect((failure as SocialFlowError).code).toBe(SocialFlowErrorCode.BINDING_MISSING);
    });

    it('spends the binding: a second redeem of the same return finds none', async () => {
      const store = storeHolding(undefined);
      const port = createSocialAccountPort(noClient, store);
      await port.redeem('t-1').catch(() => undefined);
      const second = await port.redeem('t-1').catch((error: unknown) => error);
      expect((second as SocialFlowError).code).toBe(SocialFlowErrorCode.BINDING_MISSING);
    });
  });
});
