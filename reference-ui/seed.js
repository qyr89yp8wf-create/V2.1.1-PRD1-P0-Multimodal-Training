window.bootcampSeed = (() => {
    const stamp = '2026-11-26T08:22:00Z';
    const times = { createdAt: stamp, updatedAt: stamp };
    const dataset = (id, name, usage, extra = {}) => ({
        ...times, id, name, usage, status: 'published', sampleCount: 200, sizeBytes: 25600, taskCount: 2,
        description: '一期基线演示数据', createdBy: '演示用户', modalityType: 'text_generation', trainType: 'sft',
        files: [{ id: 1, key: 'sample.jsonl', name: 'sample.jsonl', sizeBytes: 25600, sampleCount: 200, source: 'local', status: 'success' }],
        ...extra,
    });
    const apiModel = (modelId, modelName) => ({
        modelId, modelName, displayName: modelName, healthStatus: 'healthy', apiKeyId: 701,
        apiKeyName: '演示接入', seriesName: '通义千问', apiType: 'Qwen', apiBaseUrl: 'https://example.invalid/v1',
        keepChainOfThought: modelId === 711,
    });
    const connectedModels = [apiModel(711, 'Qwen3-8B'), apiModel(712, 'Qwen3-4B')];
    const benchmarks = [
        dataset(205, 'IFEval', 'model_testing_general', { evalCategory: 'language', evalCoreMetrics: ['acc'] }),
        dataset(206, 'MMLU-Pro', 'model_testing_general', { evalCategory: 'knowledge', evalCoreMetrics: ['acc'] }),
        dataset(207, 'AIME 2025', 'model_testing_general', { evalCategory: 'math', evalCoreMetrics: ['acc'] }),
    ];
    const testing = (id, name, model, status, score) => ({
        ...times, id, name, status, description: '模型选型演示任务', modelId: model.modelId, apiKeyModel: model,
        modelSource: 'api_key_model', evalDatasetType: 'general', evalDatasetIds: [205, 206], evalMethod: 'rule', evalMetrics: ['acc'],
        overallScore: score, sampleCount: 400, evalSampleCount: score ? 400 : 0, progress: score ? 100 : 0,
        datasets: benchmarks.slice(0, 2).map((item) => ({
            id: item.id, datasetType: 'general', name: item.name, category: item.evalCategory,
            evalMethod: 'rule', sampleCount: item.sampleCount, coreAvgScore: score, coreMetrics: score ? [{ name: 'acc', score }] : [],
        })),
    });
    const arena = {
        ...times, id: 301, name: '数学推理任务环境', description: '用规则评分验证模型对算术题的回答',
        datasetBuildType: 'manual', status: 'released', imageId: 801, imageName: 'PyTorch 训练镜像',
        trainingTaskCount: 2, evaluationTaskCount: 1, datasets: [{ id: 1, datasetId: 202, usage: 'train' }],
        datasetIds: [202], codeRunStatus: 'success',
    };
    const mirror = {
        ...times, id: 801, name: 'PyTorch 训练镜像', description: '训练环境演示镜像', buildId: 1,
        osName: 'Ubuntu 22.04', cudaVersion: '12.4', runtimeLanguage: 'Python 3.10', frameworks: ['PyTorch 2.5'],
        buildStatus: 'success', requireGpu: true, sizeBytes: 1073741824, baseImageId: 803, baseImageName: 'PyTorch 2.5 基础镜像',
        dependencyBuildMethod: 'toolkit', pipPackagesRaw: 'numpy==1.26.4', pipPackages: [{ name: 'numpy', operator: '==', version: '1.26.4' }],
    };
    const fn = {
        id: 401, name: '答案评分函数', description: '比较答案和参考值', kind: 'reward', status: 'released',
        reference_count: 1, sync_version: 1, created_at: stamp, updated_at: stamp,
        current_version: { id: 410, version: 1, status: 'released', function_ref: 'exact_match', debug_status: 'success', debug_run_count: 1 },
    };
    const train = {
        ...times, id: 501, name: '科研问答 SFT', description: '在训练集上进行有监督微调', status: 'success',
        baseModelId: 101, baseModelName: 'Qwen3-8B', modelName: 'Qwen3-8B', trainMethod: 'sft', paramUpdateMethod: 'lora',
        progress: 100, totalSteps: 120, validationDatasetType: 'split', validationDatasetSplitPercent: 10,
        trainingDatasets: [{ datasetId: 201, name: '科研问答训练集', usage: 'train', sampleRule: 'all', score: 1 }],
    };
    return {
        'datasets': [
            dataset(201, '科研问答训练集', 'train', { sampleCount: 1200 }),
            dataset(202, '数学推理题库', 'training_group'), dataset(203, '科研问答评测集', 'model_testing_custom'),
            dataset(204, '批量推理输入集', 'inference'), ...benchmarks,
            dataset(208, '待发布问答数据', 'train', { status: 'pending' }),
        ],
        'training-groups': [arena, { ...arena, id: 302, name: '数学推理任务环境（草稿）', status: 'draft', trainingTaskCount: 0, evaluationTaskCount: 0 }],
        'function': [fn, { ...fn, id: 402, name: '样本生成函数', kind: 'generator', status: 'draft', reference_count: 0,
            current_version: { id: 420, function_ref: 'sample_generator', debug_status: 'draft' } }],
        'base-models': [
            { id: 101, name: 'Qwen3-8B', vendor: 'Qwen', modality: 'text', isAvailable: true },
            { id: 102, name: 'InternLM3-8B', vendor: 'Intern', modality: 'text', isAvailable: true },
        ],
        'ai-models': [{ ...times, id: 1001, name: '科研问答 LoRA', baseModelId: 101,
            baseModelName: 'Qwen3-8B', trainMethod: 'sft', paramUpdate: 'lora', trainingTaskName: train.name, trainingTaskId: train.id, storagePath: 'demo/model' }],
        'training-tasks': [train, { ...train, id: 502, name: '科研问答训练草稿', status: 'draft', progress: 0 },
            { ...train, id: 503, name: '数学推理训练', status: 'running', progress: 52 }],
        'evaluation-tasks': [{ ...times, id: 601, name: '数学推理制品评估', status: 'success', progress: 100,
            modelId: 711, modelName: 'Qwen3-8B', trainingGroupId: 301, trainingGroupName: arena.name, apiKeyModel: connectedModels[0],
            datasetBuildType: 'manual', sampleCount: 200, score: 0.83, evalDatasetIds: [202], evalDatasetNames: ['数学推理题库'],
            keepChainOfThought: true, evalParamConfig: { temperature: 0.5, enableThinking: true } }],
        'model-testings': [testing(50, '语言评测 · Qwen3-8B', connectedModels[0], 'success', 0.86),
            testing(52, '语言评测 · Qwen3-4B', connectedModels[1], 'success', 0.81),
            testing(53, '语言评测草稿', connectedModels[0], 'draft')],
        'inference-tasks': [{ ...times, id: 901, name: '科研问答批量推理', description: '对输入集生成问答结果', status: 'success',
            apiKeyModel: connectedModels[0], datasets: [dataset(204, '批量推理输入集', 'inference')], progress: 100,
            sampleCount: 200, totalCount: 200, failedCount: 0, runCount: 1, generationParams: '{"temperature":0.5}', executionPolicy: { concurrency: 4 },
            runConfig: { model: 'Qwen3-8B', datasetIds: [204], generationParams: { temperature: 0.5 }, executionPolicy: { concurrency: 4 } },
            runs: [{ id: 1, runNo: 1, runType: 'initial', status: 'success', totalSampleCount: 200, completedSampleCount: 200,
                successSampleCount: 200, failedSampleCount: 0, tokenUsage: { totalTokens: 52400 },
                startedAt: '2026-11-26T08:10:00Z', endedAt: stamp }] }],
        'images': [mirror, { ...mirror, id: 802, name: '课程镜像草稿', buildStatus: 'draft' },
            { ...mirror, id: 803, name: 'PyTorch 2.5 基础镜像', isOfficial: true }],
        'api_keys': [{ ...times, id: 701, name: '演示接入', seriesName: '通义千问', apiType: 'Qwen',
            apiKey: 'demo-only', apiBaseUrl: 'https://example.invalid/v1', status: 'active', models: connectedModels, modelsCount: 2, modelsOkCount: 2 }],
        'open-api-keys': [{ ...times, id: 751, name: '课程演示密钥', keyPrefix: 'demo-••••-0001', requestCount: 12, lastUsedAt: stamp, status: 'active' }],
        'messages': [
            { id: 1, biz_type: 'model_train', biz_event: 'success', biz_id: 501, event_object_name: train.name, status: 'unread', created_at: stamp },
            { id: 2, biz_type: 'model_evaluation', biz_event: 'success', biz_id: 601, event_object_name: '数学推理制品评估', status: 'read', created_at: stamp },
        ],
        'verify': [],
    };
})();
