/// <reference types="jest" />
import AsyncStorage from '@react-native-async-storage/async-storage';
// The `/id` entry rather than the package index: the index pulls in the agent
// stack and the MCP SDK, which do not load under a React Native test
// environment (see `@eywaria/eywarian-core/testing`).
import { eywarianId } from '@eywaria/eywarian-core/id';
import { mobileCoreAPI } from '@eywaria-tpl-expo/core';
import {
  mobileEywarianAPI,
  mobileEywarianDef,
  mobileEywarianRuntimeSummary,
} from '@eywaria-tpl-expo/eywarian';

describe('mobileEywarian definition', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('declares a stable id and a described identity', () => {
    expect(mobileEywarianDef.id).toBe(eywarianId(mobileEywarianRuntimeSummary.id));
    expect(mobileEywarianDef.info.name).toBeTruthy();
    expect(mobileEywarianDef.info.description).toBeTruthy();
  });

  it('hands the server the same API object the definition carries', () => {
    expect(mobileEywarianDef.api).toBe(mobileEywarianAPI);
    expect(mobileEywarianAPI.core.ping()).toBe('pong');
  });

  it('writes into the same on-device store the preferences screen reads', async () => {
    await mobileEywarianAPI.core.setPreferredName('Margaret');

    await expect(mobileCoreAPI.getPreferredName()).resolves.toBe('Margaret');
  });
});
