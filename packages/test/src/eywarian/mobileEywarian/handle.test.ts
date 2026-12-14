/// <reference types="jest" />
import { mobileEywarianDef, mobileEywarianRuntimeSummary } from '@eywaria-tpl-expo/eywarian';
import { createFakeTaskContext, createTestTask } from '@eywaria/eywarian-core/testing';

/** A task id is server-supplied, so the handler is exercised with hostile input too. */
const taskIds = ['task-42', '<script>alert(1)</script>', '../../etc/passwd'];

describe('mobileEywarianDef.taskHandler.handle', () => {
  it.each(taskIds)('acknowledges task %j by echoing its id back as text', async (id) => {
    const result = await mobileEywarianDef.taskHandler?.handle(
      createTestTask({ id }),
      createFakeTaskContext(),
    );

    expect(result).toEqual({
      type: 'text',
      data: `${mobileEywarianRuntimeSummary.id} received task: ${id}`,
    });
  });
});
