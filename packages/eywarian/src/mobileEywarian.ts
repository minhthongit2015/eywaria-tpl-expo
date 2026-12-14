// The narrow subpath, not the package root: the root index reaches the agent
// and tool runtimes, which drag the MCP SDK and its Node-only dependencies
// into a browser bundle that never runs any of them - and the build fails on
// `child_process` rather than on anything this app wrote.
import { defineEywarian } from '@eywaria/eywarian-core/define';
import { mobileEywarianAPI, type MobileEywarianAPI } from './MobileEywarianAPI';
import { describeEcosystem } from './ecosystemDemo';
import { setEcosystem } from './mobileEywarianEcosystem';

export interface MobileEywarianPrivateFields {
  templateId: string;
}

export const mobileEywarianRuntimeSummary = {
  id: 'eywaria-tpl-expo',
  name: 'Cross-Platform Mobile App',
  description: 'Expo Router app exposed to the Eywaria ecosystem through its core API.',
} as const;

export const mobileEywarianDef = defineEywarian<MobileEywarianPrivateFields, MobileEywarianAPI>({
  id: mobileEywarianRuntimeSummary.id,
  info: {
    name: mobileEywarianRuntimeSummary.name,
    description: mobileEywarianRuntimeSummary.description,
  },
  privateFields: {
    templateId: mobileEywarianRuntimeSummary.id,
  },
  api: mobileEywarianAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser. This app registers itself through its client, so the runtime that resolves the entity is
    the server, across LiteRPC — and a context cannot make that trip: `entityMap` is a `Map`,
    which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so the activation fails
    rather than handing over a context that only looks right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('mobileEywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return {
        type: 'text',
        data: `${mobileEywarianRuntimeSummary.id} received task: ${task.id}`,
      };
    },
  },
});
