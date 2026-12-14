/// <reference types="jest" />
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileCoreService } from '@eywaria-tpl-expo/core';

describe('MobileCoreService', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('answers ping so a connected server can prove the app is alive', () => {
    expect(new MobileCoreService().ping()).toBe('pong');
  });

  it('reports no preferred name until one is stored', async () => {
    await expect(new MobileCoreService().getPreferredName()).resolves.toBeNull();
  });

  it('persists a preferred name and reads it back', async () => {
    const core = new MobileCoreService();

    await core.setPreferredName('Ada');

    await expect(new MobileCoreService().getPreferredName()).resolves.toBe('Ada');
  });

  it('reports the start time it was constructed with and the last name it saw', async () => {
    const core = new MobileCoreService(new Date('2026-01-01T00:00:00.000Z'));
    await core.setPreferredName('Grace');

    expect(core.getStatus()).toMatchObject({
      startedAt: '2026-01-01T00:00:00.000Z',
      preferredName: 'Grace',
    });
  });
});
