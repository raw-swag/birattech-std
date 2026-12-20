import { AppError } from '@shared/errors';
import { ScriptSceneSchema, type ScriptContent } from '@shared/schemas/script';
import type { LlmProvider } from '../../ai/types';
import type { Db } from '../../db/client';
import { ScriptsRepository } from './repository';

export class ScriptsService {
  readonly repo: ScriptsRepository;

  constructor(db: Db) {
    this.repo = new ScriptsRepository(db);
  }

  async regenerateScene(
    provider: LlmProvider,
    model: string,
    scriptId: string,
    sceneIndex: number,
    instruction: string,
  ) {
    const data = this.repo.get(scriptId);
    if (!data) throw new AppError('NOT_FOUND', `Script "${scriptId}" not found`, scriptId);

    const current =
      data.versions.find((v) => v.id === data.script.currentVersionId) ?? data.versions[0];
    if (!current) throw new AppError('NOT_FOUND', 'No script version found', scriptId);
    if (current.locked) {
      throw new AppError('FORBIDDEN', 'Locked script version cannot be modified.', scriptId);
    }

    const targetScene = current.scenes[sceneIndex];
    if (!targetScene) {
      throw new AppError('NOT_FOUND', `Scene index ${sceneIndex} out of range`, scriptId);
    }

    const res = await provider.generateStructured({
      schema: ScriptSceneSchema,
      system: 'Regenerate ONLY the requested Reel scene as valid JSON.',
      user: `Current scene: ${JSON.stringify(targetScene)}\nInstruction: ${instruction}`,
      params: { model, temperature: 0.6, maxTokens: 512 },
    });

    if (!res.ok || !res.value) {
      throw new AppError(
        'INTERNAL_ERROR',
        `Scene regeneration failed: ${res.errorCode ?? 'INVALID_OUTPUT'}`,
        scriptId,
      );
    }

    const updatedScenes = current.scenes.map((s, idx) =>
      idx === sceneIndex ? { ...res.value!, id: s.id, order: s.order } : s,
    );

    const nextContent: ScriptContent = {
      hooks: current.hooks,
      selectedHookIndex: 0,
      scenes: updatedScenes,
      voiceover: current.voiceover,
      cta: current.cta,
      caption: current.caption,
      hashtags: current.hashtags,
    };

    return this.repo.saveNewVersion(scriptId, nextContent);
  }
}
