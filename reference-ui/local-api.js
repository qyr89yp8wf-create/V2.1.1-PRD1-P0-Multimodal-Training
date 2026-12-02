window.bootcampPreview = (() => {
    const storageKey = 'bootcamp-phase-one-preview-v1';
    const seed = window.bootcampSeed;
    let db, files, workspace, arenaSettings;
    function load(raw) {
        let saved;
        try {
            saved = JSON.parse(raw);
        } catch {
            saved = null;
        }
        db = saved?.db || structuredClone(seed);
        files = saved?.files || {};
        workspace = saved?.workspace || {};
        arenaSettings = saved?.arenaSettings || {};
    }
    try {
        load(window.detailFixture ? JSON.stringify(window.detailFixture) : localStorage.getItem(storageKey));
    } catch {
        load(null);
    }
    window.addEventListener('storage', (event) => {
        if (event.key === storageKey) load(event.newValue);
    });
    const clock = () => new Date().toISOString();
    const nextId = () => Date.now() * 100 + (nextId.sequence++ % 100);
    nextId.sequence = 0;
    function save() { if (window.detailFixture) { window.saveDetailState(db); return; }
        try {
            localStorage.setItem(storageKey, JSON.stringify({ db, files, workspace, arenaSettings }));
        } catch {
            // This session remains usable when browser storage is unavailable or full.
        }
    }

    const localLog = URL.createObjectURL(new Blob([
        '[本地演示] 配置检查通过\n[本地演示] 已载入示例结果\n',
    ], { type: 'text/plain' }));
    const logUrl = () => localLog;
    const sampleLine = () => JSON.stringify({
        instruction: '计算 12 + 8', input: '', output: '20', question: '12 + 8 = ?', answer: '20',
        messages: [{ role: 'user', content: '计算 12 + 8' }],
    }) + '\n';
    const fileUrl = (key) => URL.createObjectURL(new Blob([files[key]?.content ?? sampleLine()], { type: 'text/plain' }));
    const presigned = (key = 'sample.jsonl') => ({
        fileKey: key, filename: files[key]?.name || key, presignUrl: fileUrl(key), presignedUrlExpiry: Math.floor(Date.now() / 1000) + 3600,
    });
    const log = () => ({ remoteFile: logUrl(), expire: Math.floor(Date.now() / 1000) + 3600 });
    const connectedModels = () => db.api_keys.flatMap((record) => (record.models || []).map((model) => ({
        ...model, apiKeyId: record.id, apiKeyName: record.name, apiType: record.apiType, seriesName: record.seriesName, apiBaseUrl: record.apiBaseUrl,
    })));
    const byId = (list, id) => list?.find((item) => String(item.id) === String(id));
    const trainingMetrics = {
    "lr": [
        1.05e-06,
        1.3e-06,
        1.19e-06
    ],
    "grad_norm": [
        134,
        126,
        132
    ],
    "loss/local_loss": [
        1.49,
        1.34,
        1.47
    ],
    "loss/maxvio": [
        16,
        16,
        16
    ],
    "loss/reduced_balancing_loss": [
        0.085,
        0.085,
        0.085
    ],
    "loss/reduced_llm_loss": [
        0.65,
        0.595,
        0.64
    ],
    "loss/reduced_mtp_loss": [
        0.75,
        0.69,
        0.76
    ],
    "memory/max_memory_GB": [
        69,
        69,
        69
    ],
    "memory/reserved_memory_GB": [
        72,
        72,
        72
    ],
    "runtime_info/approximate_total_consumed_tokens": [
        32000,
        64000,
        96000
    ],
    "runtime_info/efficient_attn_ratio": [
        0.019,
        0.02,
        0.0195
    ],
    "runtime_info/exp_tgs": [
        16,
        32,
        47
    ],
    "runtime_info/img_efficient_attn_ratio": [
        0,
        0,
        0
    ],
    "runtime_info/seqlen_tgs": [
        15,
        480,
        766
    ],
    "runtime_info/seqlen_tokens": [
        4096,
        4096,
        4096
    ],
    "runtime_info/text_tokens": [
        4050,
        4050,
        4090
    ],
    "runtime_info/tgs": [
        17,
        471,
        765
    ],
    "time/data_time": [
        0.237,
        0.012,
        0.006
    ],
    "time/eta_seconds": [
        475,
        24,
        5
    ],
    "time/step_time": [
        236,
        13,
        6
    ],
    "time/train_time": [
        237,
        249,
        255
    ]
};
    // Synthetic six-step snapshots for the explicitly labelled multimodal demo.
    const visionMetrics = {
        lr:[.00003,.000027,.000021,.000015,.000009,.000003],
        grad_norm:[2.2,1.9,2.05,1.6,1.4,1.28],
        'loss/local_loss':[2.22,1.95,1.64,1.42,1.20,1.08],
        'loss/reduced_llm_loss':[1.75,1.55,1.32,1.14,.96,.86],
        'loss/reduced_balancing_loss':[.055,.052,.049,.046,.043,.042],
        'loss/maxvio':[2.4,2.0,1.8,2.1,1.6,1.5],
        'loss/reduced_mtp_loss':[.41,.35,.27,.23,.20,.18],
        'memory/max_memory_GB':[42,42.8,43,43.4,43,43.1],
        'memory/reserved_memory_GB':[46,47,47,48,48,48],
        img_tokens:[1024,1152,1280,1024,1152,1280],
        'runtime_info/text_tokens':[3980,3940,4008,4050,4020,4072],
        'runtime_info/seqlen_tokens':[4096,4096,4096,4096,4096,4096],
        'runtime_info/approximate_total_consumed_tokens':[79600,158400,238560,319560,399960,481400],
        'runtime_info/tgs':[1592,1642,1822,1841,1914,1939],
        'runtime_info/seqlen_tgs':[1638,1707,1862,1862,1950,1950],
        'runtime_info/exp_tgs':[1592,1616,1680,1717,1754,1786],
        'runtime_info/efficient_attn_ratio':[.72,.74,.76,.78,.77,.79],
        'runtime_info/img_efficient_attn_ratio':[.65,.67,.68,.70,.69,.71],
        'time/data_time':[.34,.32,.24,.20,.22,.19],
        'time/step_time':[2.5,2.4,2.2,2.2,2.1,2.1],
        'time/train_time':[50,98,142,186,228,270],
        'time/eta_seconds':[250,192,132,88,42,0]
    };
    function getMetrics(row, query) {
        const maxStep = row.status === 'success' ? 120 : Math.floor(120 * (row.progress || 0) / 100);
        const series=String(row.id)==="504"?visionMetrics:trainingMetrics;
        const keys = query.tags ? String(query.tags).split(',') : Object.keys(series);
        const metrics = Object.fromEntries(keys.filter(tag => series[tag] &&
            (tag !== 'eval/loss' || row.validationDatasets?.length || Number(row.validationDatasetSplitPercent)>0) &&
            (!['图像 tokens／step','文本 tokens／step'].includes(tag) || ['图文','图文理解'].includes(row.taskModality))).map((tag) => {
            const values = series[tag];
            const points = values.map((value, index) => ({ step: (series===visionMetrics?20:1) * (index + 1), wallTime: 45 * index, value }))
                .filter(({ step }) => step <= maxStep && step > (Number(query.afterStep) || 0));
            return [tag, { tag, min: Math.min(...values), max: Math.max(...values), last: points.at(-1)?.value, steps: points.length, points }];
        }));
        return { id: row.id, status: row.status, trainMethod: row.trainMethod, maxStep, elapsedSeconds: Math.round(maxStep * 2.3), hasMore: false, metrics };
    }

    function paginate(items, query) {
        const page = Math.max(1, Number(query.page) || 1);
        const size = Math.max(1, Number(query.pageSize ?? query.page_size) || 10);
        return { list: items.slice((page - 1) * size, page * size), total: items.length };
    }

    function filter(items, query, table) {
        const keyword = String(query.keyword || query.name || '').trim().toLowerCase();
        const matches = Object.entries({ ...query, id: query.ids }).filter(([field, value]) =>
            ['id', 'status', 'usage', 'trainMethod', 'paramUpdate', 'paramUpdateMethod', 'baseModelName', 'kind', 'buildStatus', 'requireGpu',
                'evalDatasetType', 'apiType', 'healthStatus', 'vendor', 'modality', 'modalityType', 'trainType', 'modelId', 'trainingGroupId', 'apiKeyId', 'mode'].includes(field)
            && value !== undefined && value !== null && value !== '' && value !== 'all');
        const result = items.filter((item) => {
            const searchable = [item.id, item.name, item.title, item.modelName, item.displayName, item.seriesName, item.trainingGroupName].join(' ').toLowerCase();
            return (!keyword || searchable.includes(keyword))
                && matches.every(([field, value]) => String(value).split(',').includes(String(item[field])))
                && (table !== 'datasets' || query.usage || item.usage !== 'model_testing_general');
        });
        const orderBy = query.orderBy || query.order_by || 'updatedAt';
        return result.sort((a, b) => {
            const left = a[orderBy] ?? a.updated_at ?? '';
            const right = b[orderBy] ?? b.updated_at ?? '';
            const comparison = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right));
            return query.order === 'asc' ? comparison : -comparison;
        });
    }

    function updateRow(table, row, values) {
        const updated = { ...row, ...values, updatedAt: clock() };
        if (row) db[table][db[table].indexOf(row)] = updated;
        else db[table].unshift(updated);
        save();
        return updated;
    }

    function enrich(table, body) {
        if (table === 'datasets' && body.files) {
            const attached = body.files.map((file, index) => ({
                id: index + 1, name: file.key.split('/').at(-1), status: 'success', ...files[file.key], ...file, content: undefined,
            }));
            return { files: attached, sampleCount: attached.reduce((sum, file) => sum + (file.sampleCount || 0), 0) };
        }
        if (table === 'api_keys' && body.models) {
            const models = body.models.map((model) => ({ ...model, modelId: model.modelId || nextId(), healthStatus: 'healthy' }));
            return { models, modelsCount: models.length, modelsOkCount: models.length, status: 'active' };
        }
        if (table === 'training-groups') {
            const image = byId(db.images, body.imageId);
            return image ? { imageName: image.name } : {};
        }
        if (table === 'images') {
            const image = byId(db.images, body.baseImageId);
            const pipPackages = (body.pipPackagesRaw || '').split(/\r?\n/).filter(Boolean).map((line) => {
                const [, name, operator, version] = line.match(/^([^=<>!~]+)([=<>!~]+)?(.*)$/) || [];
                return { name, operator, version };
            });
            return image ? { baseImageName: image.name, osName: image.osName, runtimeLanguage: image.runtimeLanguage,
                frameworks: image.frameworks, cudaVersion: image.cudaVersion, pipPackages } : {};
        }
        if (table === 'training-tasks') {
            const model = byId(db['base-models'], body.baseModelId) || byId(db['ai-models'], body.trainedModelId);
            return model ? { modelName: model.name, baseModelName: model.baseModelName || model.name } : {};
        }
        if (['evaluation-tasks', 'model-testings', 'inference-tasks'].includes(table)) {
            const model = connectedModels().find((item) => String(item.modelId) === String(body.apiKeyModelId ?? body.modelId));
            const arena = byId(db['training-groups'], body.trainingGroupId);
            const datasetIds = body.datasetIds ?? body.evalDatasetIds;
            const datasets = Array.isArray(datasetIds) ? datasetIds.map((id) => byId(db.datasets, id)).filter(Boolean) : undefined;
            const extras = model ? { apiKeyModel: model, modelName: model.modelName } : {};
            if (arena) extras.trainingGroupName = arena.name;
            if (table === 'inference-tasks' && datasets) extras.datasets = datasets;
            if (table === 'model-testings' && datasets) extras.datasets = datasets.map((d) => ({
                ...d, datasetType: body.evalDatasetType, category: d.evalCategory, evalMethod: body.evalMethod,
            }));
            if (table === 'evaluation-tasks' && datasets) {
                extras.evalDatasetList = datasets;
                extras.evalDatasetNames = datasets.map((item) => item.name);
            }
            return extras;
        }
        return {};
    }

    function compare(body, checkOnly) {
        const base = byId(db['model-testings'], body.baseTaskId);
        const candidates = (body.compareTaskIds || []).map((id) => byId(db['model-testings'], id)).filter(Boolean);
        const eligible = (item) => item.status === 'success' && item.modelId !== base?.modelId
            && item.evalDatasetIds.some((id) => base?.evalDatasetIds.includes(id));
        if (checkOnly) {
            return { results: Object.fromEntries(candidates.map((item) => [item.id, {
                taskId: item.id, canCompare: eligible(item),
                reason: item.status !== 'success' ? '任务未完成' : item.modelId === base?.modelId ? '与基准同模型' : '无共同评测集',
            }])) };
        }
        const tasks = base ? [base, ...candidates.filter(eligible)] : [];
        const scores = tasks.map((task) => task.overallScore ?? 0);
        const models = tasks.map((task) => ({
            modelKey: String(task.id), modelId: task.modelId, modelSource: task.modelSource, model: task.apiKeyModel,
            taskIds: [task.id], taskNames: [task.name], overallScore: task.overallScore, recordCount: task.sampleCount,
            rank: 1 + new Set(scores.filter((score) => score > task.overallScore)).size,
            isMax: task.overallScore === Math.max(...scores), isBase: task === base,
        }));
        const datasets = (base?.datasets || []).filter((item) => tasks.every((task) => task.evalDatasetIds.includes(item.id))).map((item) => {
            const values = tasks.map((task) => task.datasets?.find((dataset) => dataset.id === item.id)?.coreAvgScore);
            return { ...item, scores: models.map((model, index) => ({
                modelKey: model.modelKey, score: values[index], isMax: values[index] === Math.max(...values), recordCount: item.sampleCount,
            })) };
        });
        return { models, datasets };
    }

    function workspaceFiles(key) {
        if (!workspace[key]) {
            const initial = key.startsWith('function/') ? { 'main.py': 'def run(answer, reference):\n    return int(answer == reference)\n' }
                : /^arena\/(301|302)$/.test(key) ? { 'main.py': 'def evaluate(answer, reference):\n    return int(answer == reference)\n', 'README.md': '# 数学推理任务环境\n' } : {};
            workspace[key] = Object.fromEntries(Object.entries(initial).map(([path, content]) => [path, { content }]));
        }
        return workspace[key];
    }

    function treeOf(entries) {
        const root = { name: 'workspace', path: '', is_directory: true, isDir: true, children: [] };
        for (const [entry, data] of Object.entries(entries)) {
            const segments = entry.split('/').filter(Boolean);
            let parent = root;
            for (const [index, name] of segments.entries()) {
                const directory = index !== segments.length - 1 || Boolean(data.directory);
                let node = parent.children.find((child) => child.name === name);
                if (!node) {
                    node = { name, path: segments.slice(0, index + 1).join('/'), is_directory: directory, isDir: directory, children: [] };
                    parent.children.push(node);
                }
                parent = node;
            }
        }
        return root;
    }

    function changeWorkspace(key, action, body, query) {
        const record = workspaceFiles(key);
        const path = String(body.path || query.path || '').replace(/^\/+/, '');
        if (action === 'read') return { content: record[path]?.content || '' };
        if (action === 'delete') {
            for (const name of Object.keys(record)) {
                if (name === path || name.startsWith(path + '/')) delete record[name];
            }
        } else if (action === 'rename') {
            const nextPath = body.new_path || [...path.split('/').slice(0, -1), body.new_name].join('/');
            for (const name of Object.keys(record)) {
                if (name === path || name.startsWith(path + '/')) {
                    record[nextPath + name.slice(path.length)] = record[name];
                    delete record[name];
                }
            }
        } else if (path) {
            record[path] = { content: body.content || '', directory: body.is_directory };
        }
        save();
        return { sync_version: Number(body.sync_version || 1) + 1, tree: treeOf(record) };
    }

    function codeAgent(path, query, method, body) {
        const [area, sub, id, action, detail] = path;
        if (area === 'config') return { templates: [] };
        if (area === 'projects') {
            const key = 'arena/' + sub;
            if (id === 'tree') {
                if (query.copyFrom && !workspace[key]) workspace[key] = structuredClone(workspaceFiles('arena/' + query.copyFrom));
                return { tree: treeOf(workspaceFiles(key)), sync_version: 1 };
            }
            if (id === 'session') return { project_id: sub, session_id: 'demo-' + sub, turns: [], total: 0 };
            if (id === 'diffs') return { diffs: [], total: 0 };
            if (id === 'upload') throw new Error('代码包导入需要一期产品服务。');
            if (id === 'files' || id === 'rename') {
                if (action === 'content') return changeWorkspace(key, 'read', body, query);
                return changeWorkspace(key, id === 'rename' ? 'rename' : method, body, query);
            }
        }
        if (area === 'v1' && sub === 'function-file-tree') {
            return { tree: treeOf(workspaceFiles('function/' + query.function_id)), sync_version: 1, function: byId(db.function, query.function_id) };
        }
        if (area === 'v1' && sub === 'function-file') {
            if (id === 'import') throw new Error('函数代码包导入需要一期产品服务。');
            return changeWorkspace('function/' + (query.function_id || body.function_id), id === 'get' ? 'read' : id, body, query);
        }
        if (area === 'v1' && sub === 'project-training-config') {
            const key = query.training_group_id || body.training_group_id;
            if (id === 'update') {
                arenaSettings[key] = body;
                save();
            }
            return { training_group_id: key, multi_turn_enabled: false, function_reference_enabled: false,
                ...arenaSettings[key], functions: [], sync_version: Number(body.sync_version || 1) + 1 };
        }
        throw new Error('未配置演示接口：' + [area, sub, id, action, detail].filter(Boolean).join('/'));
    }

    function createSession(body) {
        const id = nextId();
        const models = connectedModels();
        const branches = (body.modelIds || []).map((apiKeyModelId) => ({
            id: nextId(), apiKeyModelId, apiKeyModelName: models.find((item) => String(item.modelId) === String(apiKeyModelId))?.modelName,
            active: true, messages: [],
        }));
        return updateRow('verify', null, { id, ...body, branches, createdAt: clock(), sessionUid: 'demo-' + id });
    }

    function respond(path, query, method, body, source) {
        const [table, id, action, section, extra] = path;
        if (source === 'codeagent') return codeAgent(path, query, method, body);
        if (table === 'users') return id === 'self' ? {
            uid: 1, thirdUserId: 'bootcamp-preview', username: '演示用户', email: 'demo@example.invalid',
        } : null;
        if (table === 'messages') {
            if (id === 'list') {
                const unread = db.messages.filter((item) => item.status === 'unread').length;
                const { list, total } = paginate(filter(db.messages, query), query);
                return { items: list, total, unread_count: unread, page: query.page || 1, page_size: query.page_size || 10,
                    has_more: (query.page || 1) * (query.page_size || 10) < total };
            }
            let updatedCount = 0;
            for (const item of db.messages) {
                if (item.status === 'unread' && (id === 'mark-all-read' || item.id === Number(body.id))) {
                    item.status = 'read';
                    updatedCount++;
                }
            }
            save();
            return { updated_count: updatedCount };
        }
        if (table === 'verify' && id === 'sessions') {
            if (!action) {
                if (method === 'post') return createSession(body);
                return paginate(filter(db.verify.map((session) => ({
                    ...session, modelNames: session.branches.map((branch) => branch.apiKeyModelName),
                })), query), query);
            }
            const session = byId(db.verify, action);
            if (!session) throw new Error('未找到演示会话');
            if (section === 'params') {
                const branch = byId(session.branches, body.branchId);
                if (branch) Object.assign(branch, { generationParams: body.generationParams, systemPrompt: body.systemPrompt });
                save();
            } else if (method === 'delete') {
                db.verify = db.verify.filter((item) => item !== session);
                save();
                return null;
            }
            return session;
        }
        if (table === 'verify' && id === 'branches') {
            const session = db.verify.find((item) => byId(item.branches, action));
            const branch = byId(session?.branches, action);
            return { ...branch, branchId: branch?.id, sessionId: session?.id };
        }
        if (table === 'eval-datasets') return { list: db['training-groups'].map((group) => ({
            trainingGroupId: group.id, trainingGroupName: group.name, sampleCount: 200,
            datasets: [{ ...db.datasets[0], id: 209, name: '数学推理评估结果', modelId: 711, modelName: 'Qwen3-8B', trainingGroupId: group.id }],
        })).filter((group) => !query.trainingGroupId || String(group.trainingGroupId) === String(query.trainingGroupId)) };
        if (table === 'image-list') {
            const columns = { os_name: 'osName', runtime_language: 'runtimeLanguage', cuda_version: 'cudaVersion', cudnn_version: 'cudnnVersion', frameworks: 'frameworks' };
            const images = db.images.filter((item) => (body.isOfficial === true ? item.isOfficial : body.includeOfficial || !item.isOfficial)
                && Object.entries(body.runtime || {}).every(([field, values]) => !values.length
                    || values.some((value) => [item[columns[field]]].flat().includes(value))));
            return paginate(filter(images, body), body);
        }
        if (table === 'images-options') return { runtime: [
            { key: 'os_name', values: ['Ubuntu 22.04'] }, { key: 'runtime_language', values: ['Python 3.10'] },
            { key: 'cuda_version', values: ['12.4'] }, { key: 'frameworks', values: ['PyTorch 2.5'] },
        ] };
        if (table === 'files') {
            if (id === 'upload-presigned') {
                const key = nextId() + '/' + (query.name || query.filename || 'data.jsonl');
                return { fileKey: key, presignUrl: 'preview-upload:' + key };
            }
            if (id === 'upload-complete') {
                const key = body.file?.presign?.fileKey;
                if (key && files[key]) files[key].source = body.file.source;
                save();
                return {};
            }
            if (id === 'metadata') {
                const file = files[query.path];
                return { path: query.path, scene: query.scene, sizeBytes: file?.sizeBytes, checkProgress: 100, checkResult: file?.checkResult };
            }
            if (id === 'scoped') {
                delete files[extra || section];
                save();
                return {};
            }
        }
        if (table === 'api_keys' && id === 'models') {
            if (method === 'get') return paginate(filter(connectedModels(), query), query);
            const row = byId(db.api_keys, action);
            if (row) return updateRow(table, row, { ...body, ...enrich(table, body) });
        }
        if (table === 'model-testings' && id === 'compare') return compare(body, action === 'check');
        if (table === 'code') {
            const group = byId(db['training-groups'], body.trainingGroupId || query.trainingGroupId);
            if (id === 'releases' && group) updateRow('training-groups', group, { status: 'released' });
            if (id === 'upload') throw new Error('代码包导入需要一期产品服务。');
            if (id === 'file-tree') return { fileTree: treeOf(workspaceFiles('arena/' + group?.id)), versionNo: 1 };
            if (id === 'download') return new Blob([sampleLine()], { type: 'text/plain' });
            if (action === 'log') return { ...log(), status: 'success' };
            if (id === 'run' || id === 'releases') return { ...group, status: action === 'cancel' ? 'cancelled' : 'success', runCount: 1 };
        }
        if (table === 'function-debug-log') return { remote_file: logUrl(), expire: Math.floor(Date.now() / 1000) + 3600 };
        if (table === 'function-debug') {
            const row = byId(db.function, body.function_id);
            return row ? updateRow('function', row, { current_version: { ...row.current_version, debug_run_count: 1,
                debug_image_id: body.image_id, debug_input: body.input, debug_status: id === 'cancel' ? 'cancelled' : 'success', debug_result: { output: 1 } } }) : {};
        }
        if (table === 'function' && id) {
            const row = byId(db.function, query.id || body.id || body.function_id);
            if (id === 'list') return paginate(filter(db.function, query), query);
            if (id === 'get' && row) return row;
            if (id === 'create') {
                const newId = nextId();
                return updateRow(table, null, { id: newId, ...body, sync_version: 1, status: 'draft', reference_count: 0,
                    created_at: clock(), updated_at: clock(), current_version: { id: newId + 1, debug_status: 'draft' } });
            }
            if (id === 'sync') return { success: true, sync_version: Number(body.sync_version || 1) + 1 };
            if (id === 'update' && row) return updateRow(table, row, { ...body, updated_at: clock() });
            if (id === 'release' && row) return updateRow(table, row, { status: 'released', current_version: { ...row.current_version, status: 'released' } });
            if (id === 'delete' && row) {
                db.function = db.function.filter((item) => item !== row);
                save();
                return {};
            }
            if (id === 'download') return new Blob([workspaceFiles('function/401')['main.py']?.content || ''], { type: 'text/plain' });
        }

        if (!Object.hasOwn(db, table)) throw new Error('未配置演示接口：' + path.join('/'));
        if (!id) {
            if (method === 'get') return paginate(filter(db[table], query, table), query);
            const newId = nextId();
            const defaults = {
                datasets: { status: 'pending', taskCount: 0 }, images: { buildStatus: 'draft' },
                'training-groups': { status: 'draft', datasetBuildType: 'auto', trainingTaskCount: 0, evaluationTaskCount: 0 },
                'open-api-keys': { status: 'active', requestCount: 0, key: 'demo-local-' + newId, keyPrefix: 'demo-••••-' + String(newId).slice(-4) },
                api_keys: { status: 'inactive', models: [], modelsCount: 0, modelsOkCount: 0 },
            };
            return updateRow(table, null, { id: newId, createdAt: clock(), ...(defaults[table] || { status: 'draft', progress: 0 }),
                ...body, ...enrich(table, body) });
        }

        const row = byId(db[table], id);
        if (!row) throw new Error('未找到演示记录');
        if (!action) {
            if (method === 'get') return row;
            if (method === 'delete') {
                db[table] = db[table].filter((item) => item !== row);
                save();
                return { id: row.id };
            }
            return updateRow(table, row, { ...body, ...enrich(table, body) });
        }
        if (action === 'publish') return updateRow(table, row, { status: 'published' });
        if (action === 'build' && section && extra === 'log') return log();
        if (action === 'build') return updateRow(table, row, { buildStatus: 'success', buildId: nextId() });
        if (action === 'dataset-generation') {
            if (method !== 'get') updateRow(table, row, { datasetGenStatus: section === 'cancel' ? 'cancelled' : 'success' });
            return { trainingGroupId: row.id, status: section === 'cancel' ? 'cancelled' : byId(db[table], id).datasetGenStatus, downloadUrl: fileUrl('sample.jsonl') };
        }
        if (['submit', 'rerun', 'resume', 'cancel'].includes(action)) {
            return updateRow(table, row, { ...body, ...enrich(table, body), status: action === 'cancel' ? 'cancelled' : 'pending', progress: 0 });
        }
        if (action === 'log') return log();
        if (action === 'files') return presigned(byId(row.files, section)?.key);
        if (['presigned', 'result', 'badcase'].includes(action)) return presigned(row.files?.[0]?.key);
        if (action === 'metrics') return getMetrics(row, query);
        if (action === 'checkpoints') {
            if (row.status !== 'success') return { list: [], total: 0 };
            if (extra === 'sync') {
                const model = updateRow('ai-models', null, { id: nextId(), name: body.name || row.name + ' · checkpoint-120',
                    createdAt: clock(), baseModelName: row.baseModelName, trainingTaskId: row.id, trainingTaskName: row.name,
                    trainMethod: row.trainMethod, paramUpdate: row.paramUpdateMethod });
                updateRow(table, row, { syncedModelId: model.id });
                return { id: 1, syncStatus: 'synced', aiModelID: model.id };
            }
            return { list: [{ id: 1, name: 'checkpoint-120', trainingTaskId: row.id, storagePath: 'demo/checkpoint-120',
                fileSizeBytes: 33554432, syncStatus: row.syncedModelId ? 'synced' : 'unsynced', aiModelID: row.syncedModelId, createdAt: row.updatedAt }], total: 1 };
        }
        if (action === 'runs') {
            if (!section) return { list: row.runs || [] };
            if (extra) return extra === 'context-log' ? { contextLog: [], sourceFile: 'sample.jsonl' } : presigned();
            return { ...byId(row.runs, section), snapshot: row.runConfig, contextLogPath: logUrl() };
        }
        throw new Error('未配置演示接口：' + path.join('/'));
    }

    async function adapter(config) {
        const url = new URL(config.url, location.href);
        const match = url.pathname.match(/^\/(api\/v1|codeagent\/api)\/(.+)$/);
        const query = { ...Object.fromEntries(url.searchParams), ...config.params };
        const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {};
        let payload;
        try {
            if (url.origin !== location.origin || !match) throw new Error('本地预览仅使用演示接口');
            payload = respond(match[2].split('/').map(decodeURIComponent), query, config.method, body, match[1].split('/')[0]);
        } catch (error) {
            console.warn(error.message, url.pathname);
            payload = { code: 1, msg: error.message, data: null };
        }
        return { data: structuredClone(payload), status: 200, statusText: 'OK', headers: {}, config };
    }

    async function upload(url, file, onProgress) {
        const key = url.slice('preview-upload:'.length);
        const content = await file.text();
        const lines = content.split(/\r?\n/).filter((line) => line.trim());
        let error;
        for (const [index, line] of lines.entries()) {
            try {
                const value = JSON.parse(line);
                if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
            } catch {
                error = { line: index + 1, reason: 'invalid_json', message: '该行需为 JSON 对象' };
                break;
            }
        }
        if (!lines.length) error = { line: 1, reason: 'empty_file', message: '文件没有可校验的记录' };
        files[key] = { name: file.name, content, sizeBytes: file.size, sampleCount: lines.length,
            checkResult: { success: !error, totalLine: lines.length, err: error } };
        save();
        onProgress?.(100);
        return 'preview-checksum';
    }

    async function stream(_url, { body, signal }) {
        if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
        const request = JSON.parse(body);
        const session = byId(db.verify, request.sessionId);
        if (!session) return new Response('未找到演示会话', { status: 404 });
        const events = [];
        for (const branch of session.branches) {
            const content = '这是在线推理的本地演示回复。可以切换模型或修改生成参数，查看一期页面的交互。';
            const messageId = nextId();
            branch.messages.push({ id: nextId(), role: 'user', content: request.content, status: 'success' },
                { id: messageId, role: 'assistant', content, status: 'success', latencyMs: 180 });
            events.push(['content', { branchId: branch.id, content }], ['done', { branchId: branch.id, messageId, latencyMs: 180,
                usage: { promptTokens: 10, completionTokens: 25, totalTokens: 35 } }]);
        }
        session.title ||= request.content.slice(0, 28);
        session.messageCount = (session.messageCount || 0) + 2;
        session.lastTimestamp = clock();
        save();
        return new Response(events.map(([type, data]) => 'event: ' + type + '\ndata: ' + JSON.stringify(data) + '\n\n').join('') + 'event: end\ndata: {}\n\n',
            { headers: { 'Content-Type': 'text/event-stream' } });
    }

    class CodeSocket {
        readyState = 0;
        constructor() {
            queueMicrotask(() => {
                if (this.readyState !== 0) return;
                this.readyState = 1;
                this.onopen?.();
            });
        }
        send(raw) {
            const request = JSON.parse(raw);
            if (request.type === 'ping') return;
            queueMicrotask(() => this.onmessage?.({ data: JSON.stringify({
                type: 'error', data: { code: 'PREVIEW_ONLY', message: '代码助手为本地界面预览，生成代码需连接一期产品服务。' },
            }) }));
        }
        close() {
            this.readyState = 3;
        }
    }

    return { adapter, upload, fileUrl, logUrl, stream, CodeSocket };
})();

