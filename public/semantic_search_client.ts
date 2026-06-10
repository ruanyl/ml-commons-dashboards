/*
 * Copyright OpenSearch Contributors
 * SPDX-License-Identifier: Apache-2.0
 */

interface DeployTask {
  taskId: string;
  type: 'deploy';
  status: 'created' | 'running' | 'completed' | 'failed';
  dataSourceId: string;
  indexName: string;
  modelFieldMappings: Array<{ modelId: string; fields: string[] }>;
  autoApply: boolean;
  createdAt: string;
}

interface FinetuneTask {
  taskId: string;
  type: 'finetune';
  status: 'created' | 'running' | 'completed' | 'failed';
  dataSourceId: string;
  indexName: string;
  baseModelId: string;
  finetuneModelId: string;
  fields: string[];
  createdAt: string;
}

interface EvaluationReport {
  candidates: Array<{
    type: 'bm25' | 'model' | 'finetuned';
    modelId?: string;
    baseModelId?: string;
    metrics: {
      ndcg: number;
      precision: number;
      recall: number;
      mrr: number;
    };
  }>;
}

interface EvaluationTask {
  taskId: string;
  type: 'evaluation';
  status: 'created' | 'running' | 'completed' | 'failed';
  dataSourceId: string;
  indexName: string;
  fields: string[];
  modelIds: string[];
  finetuneConfig?: { baseModelId: string };
  report?: EvaluationReport;
  createdAt: string;
}

const MOCK_TASKS: Array<DeployTask | FinetuneTask | EvaluationTask> = [
  {
    taskId: 'deploy-task-x7y8z9',
    type: 'deploy',
    status: 'running',
    dataSourceId: 'ds-001',
    indexName: 'my-index',
    modelFieldMappings: [
      { modelId: '38d93h', fields: ['title'] },
      { modelId: '9c1e5d', fields: ['description'] },
    ],
    autoApply: false,
    createdAt: '2026-06-09T10:00:00.000Z',
  },
  {
    taskId: 'deploy-task-m3n4o5',
    type: 'deploy',
    status: 'completed',
    dataSourceId: 'ds-001',
    indexName: 'products',
    modelFieldMappings: [{ modelId: 'b2f8a1', fields: ['product_name', 'product_description'] }],
    autoApply: true,
    createdAt: '2026-06-07T08:15:00.000Z',
  },
  {
    taskId: 'deploy-task-p6q7r8',
    type: 'deploy',
    status: 'failed',
    dataSourceId: 'ds-002',
    indexName: 'logs',
    modelFieldMappings: [{ modelId: 'e6d4c9', fields: ['message'] }],
    autoApply: true,
    createdAt: '2026-06-08T19:45:00.000Z',
  },
  {
    taskId: 'ft-task-a1b2c3',
    type: 'finetune',
    status: 'completed',
    dataSourceId: 'ds-001',
    indexName: 'my-index',
    baseModelId: '38d93h',
    finetuneModelId: 'ft-model-001',
    fields: ['title', 'description'],
    createdAt: '2026-06-08T14:30:00.000Z',
  },
  {
    taskId: 'ft-task-d4e5f6',
    type: 'finetune',
    status: 'running',
    dataSourceId: 'ds-001',
    indexName: 'products',
    baseModelId: 'b2f8a1',
    finetuneModelId: '',
    fields: ['product_name'],
    createdAt: '2026-06-09T12:00:00.000Z',
  },
  {
    taskId: 'ft-task-g7h8i9',
    type: 'finetune',
    status: 'created',
    dataSourceId: 'ds-002',
    indexName: 'articles',
    baseModelId: '9c1e5d',
    finetuneModelId: '',
    fields: ['headline', 'body'],
    createdAt: '2026-06-10T06:30:00.000Z',
  },
  {
    taskId: 'eval-k9l0m1',
    type: 'evaluation',
    status: 'completed',
    dataSourceId: 'ds-001',
    indexName: 'my-index',
    fields: ['title', 'description'],
    modelIds: ['38d93h', '9c1e5d'],
    finetuneConfig: { baseModelId: '38d93h' },
    report: {
      candidates: [
        {
          type: 'bm25',
          metrics: { ndcg: 0.42, precision: 0.38, recall: 0.55, mrr: 0.45 },
        },
        {
          type: 'model',
          modelId: '38d93h',
          metrics: { ndcg: 0.68, precision: 0.62, recall: 0.74, mrr: 0.71 },
        },
        {
          type: 'model',
          modelId: '9c1e5d',
          metrics: { ndcg: 0.72, precision: 0.65, recall: 0.78, mrr: 0.75 },
        },
        {
          type: 'finetuned',
          baseModelId: '38d93h',
          metrics: { ndcg: 0.81, precision: 0.76, recall: 0.85, mrr: 0.83 },
        },
      ],
    },
    createdAt: '2026-06-09T15:00:00.000Z',
  },
];

const MOCK_MODELS = [
  {
    modelId: '38d93h',
    modelName: 'opensearch-neural-sparse-v1',
    type: 'sparse',
    baseModel: '',
  },
  {
    modelId: '4f7a2b',
    modelName: 'catalog-embeddings-v1',
    type: 'dense',
    baseModel: 'amazon.titan-embed-text-v2',
  },
  {
    modelId: '9c1e5d',
    modelName: 'amazon.titan-embed-text-v1',
    type: 'dense',
    baseModel: '',
  },
  {
    modelId: 'b2f8a1',
    modelName: 'cohere-embed-multilingual-v3',
    type: 'dense',
    baseModel: '',
  },
  {
    modelId: 'e6d4c9',
    modelName: 'opensearch-neural-sparse-encoding-v2',
    type: 'sparse',
    baseModel: '',
  },
  {
    modelId: '7a3f1e',
    modelName: 'bedrock-embeddings-v1',
    type: 'dense',
    baseModel: '',
  },
];

export class SemanticSearchClient {
  /**
   * Get semantic fields and corresponding models of an index
   *
   * @param options - The options for listing fields
   * @param options.dataSourceId - The ID of the data source to query
   * @param options.indexName - The name of the index to retrieve fields from
   * @returns A list of semantic fields with their associated ingestion and search models
   */
  async listFields(options: { dataSourceId: string; indexName: string }) {
    return new Promise<Array<{ fieldName: string; ingestionModel: string; searchModel: string }>>(
      (resolve) => {
        setTimeout(() => {
          resolve([
            {
              fieldName: 'title',
              ingestionModel: 'opensearch-neural-sparse-v1',
              searchModel: 'opensearch-neural-sparse-v1',
            },
            {
              fieldName: 'description',
              ingestionModel: 'amazon.titan-embed-text-v1',
              searchModel: 'amazon.titan-embed-text-v1',
            },
          ]);
        }, Math.random() * 1000);
      }
    );
  }

  /**
   * List available ML models for semantic search
   *
   * @param options - The options for listing models
   * @param options.variant - Filter by model variant: 'base' for base models, 'finetuned' for fine-tuned models
   * @returns A list of models with their IDs, names, types (sparse/dense), and base model identifiers
   */
  async listModels(options?: { variant?: 'base' | 'finetuned' }) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!options?.variant) {
          resolve(MOCK_MODELS);
          return;
        }
        const filtered = MOCK_MODELS.filter((m) =>
          options.variant === 'base' ? m.baseModel === '' : m.baseModel !== ''
        );
        resolve(filtered);
      }, Math.random() * 1000);
    });
  }

  /**
   * Get a specific model by its ID
   *
   * @param options - The options for getting a model
   * @param options.modelId - The ID of the model to retrieve
   * @returns The model details including name, type, and base model identifier, or null if not found
   */
  async getModel(options: { modelId: string }) {
    return new Promise<typeof MOCK_MODELS[number] | null>((resolve) => {
      setTimeout(() => {
        resolve(MOCK_MODELS.find((m) => m.modelId === options.modelId) ?? null);
      }, Math.random() * 1000);
    });
  }

  /**
   * Deploy models to an index by reindexing to create vector embeddings for the specified fields.
   * Each entry maps a model to the fields it should generate embeddings for.
   * Optionally switches the search pipeline to use the deployed models automatically after reindexing.
   *
   * @param options - The options for deploying models
   * @param options.dataSourceId - The ID of the data source containing the index
   * @param options.indexName - The name of the index to reindex with vector embeddings
   * @param options.modelFieldMappings - Array of model-to-fields mappings for embedding generation
   * @param options.autoApply - When true, automatically switches the search pipeline after reindexing
   * @returns A deployment task with its ID, status, and progress information
   */
  async deployModel(options: {
    dataSourceId: string;
    indexName: string;
    modelFieldMappings: Array<{ modelId: string; fields: string[] }>;
    autoApply: boolean;
  }) {
    return new Promise<{
      taskId: string;
      status: 'created' | 'running' | 'completed' | 'failed';
      dataSourceId: string;
      indexName: string;
      modelFieldMappings: Array<{ modelId: string; fields: string[] }>;
      autoApply: boolean;
      createdAt: string;
    }>((resolve) => {
      setTimeout(() => {
        resolve({
          taskId: 'deploy-task-x7y8z9',
          status: 'created',
          dataSourceId: options.dataSourceId,
          indexName: options.indexName,
          modelFieldMappings: options.modelFieldMappings,
          autoApply: options.autoApply,
          createdAt: new Date().toISOString(),
        });
      }, Math.random() * 1000);
    });
  }

  /**
   * Apply the search pipeline for a deployment task. Required when autoApply is false —
   * the deploy task remains pending until the search pipeline is switched or the task is cancelled.
   *
   * @param options - The options for applying the search pipeline
   * @param options.taskId - The ID of the deployment task to apply the search pipeline for
   * @returns The updated task status after applying the search pipeline
   */
  async commitDeployment(options: { taskId: string }) {
    return new Promise<{
      taskId: string;
      status: 'completed';
    }>((resolve) => {
      setTimeout(() => {
        resolve({
          taskId: options.taskId,
          status: 'completed',
        });
      }, Math.random() * 1000);
    });
  }

  /**
   * Start a fine-tuning task for a base model on specific index fields
   *
   * @param options - The options for fine-tuning a model
   * @param options.baseModelId - The ID of the base model to fine-tune
   * @param options.dataSourceId - The ID of the data source containing the training data
   * @param options.indexName - The name of the index containing the training data
   * @param options.fields - The list of fields to use for fine-tuning
   * @returns A fine-tune task with its ID, status, and associated metadata
   */
  async finetuneModel(options: {
    baseModelId: string;
    dataSourceId: string;
    indexName: string;
    fields: string[];
  }) {
    return new Promise<{
      taskId: string;
      status: 'created' | 'running' | 'completed' | 'failed';
      baseModelId: string;
      finetuneModelId: string;
      dataSourceId: string;
      indexName: string;
      fields: string[];
      createdAt: string;
    }>((resolve) => {
      setTimeout(() => {
        resolve({
          taskId: 'ft-task-a1b2c3',
          status: 'created',
          baseModelId: options.baseModelId,
          finetuneModelId: '',
          dataSourceId: options.dataSourceId,
          indexName: options.indexName,
          fields: options.fields,
          createdAt: new Date().toISOString(),
        });
      }, Math.random() * 1000);
    });
  }

  /**
   * List all tasks for the current user
   *
   * @param options - The options for listing tasks
   * @param options.dataSourceId - The ID of the data source to query tasks from
   * @returns A list of tasks, each with a type-specific structure
   */
  async listTasks(options: { dataSourceId: string }) {
    return new Promise<Array<DeployTask | FinetuneTask | EvaluationTask>>((resolve) => {
      setTimeout(() => {
        resolve(MOCK_TASKS);
      }, Math.random() * 1000);
    });
  }

  /**
   * Get details of a specific task by its ID
   *
   * @param options - The options for getting a task
   * @param options.taskId - The ID of the task to retrieve
   * @returns The task details with a type-specific structure, or null if not found
   */
  async getTask(options: { taskId: string }) {
    return new Promise<DeployTask | FinetuneTask | EvaluationTask | null>((resolve) => {
      setTimeout(() => {
        resolve(MOCK_TASKS.find((t) => t.taskId === options.taskId) ?? null);
      }, Math.random() * 1000);
    });
  }

  /**
   * Create a search evaluation to compare search quality metrics across BM25, selected models,
   * and optionally a fine-tuned model. BM25 is always included as the baseline.
   *
   * @param options - The options for creating a search evaluation
   * @param options.dataSourceId - The ID of the data source containing the index
   * @param options.indexName - The name of the index to evaluate against
   * @param options.fields - The list of fields to evaluate search on
   * @param options.modelIds - The list of model IDs to include in the evaluation
   * @param options.finetuneConfig - Optional config to fine-tune a model and include it in the comparison
   * @param options.finetuneConfig.baseModelId - The base model to fine-tune from
   * @returns An evaluation task with its ID, status, and configuration
   */
  async createSearchEvaluation(options: {
    dataSourceId: string;
    indexName: string;
    fields: string[];
    modelIds: string[];
    finetuneConfig?: { baseModelId: string };
  }) {
    return new Promise<{
      evaluationId: string;
      status: 'created' | 'running' | 'completed' | 'failed';
      dataSourceId: string;
      indexName: string;
      fields: string[];
      candidates: Array<{
        type: 'bm25' | 'model' | 'finetuned';
        modelId?: string;
        baseModelId?: string;
      }>;
      createdAt: string;
    }>((resolve) => {
      setTimeout(() => {
        const candidates: Array<{
          type: 'bm25' | 'model' | 'finetuned';
          modelId?: string;
          baseModelId?: string;
        }> = [{ type: 'bm25' }];

        for (const modelId of options.modelIds) {
          candidates.push({ type: 'model', modelId });
        }

        if (options.finetuneConfig) {
          candidates.push({
            type: 'finetuned',
            baseModelId: options.finetuneConfig.baseModelId,
          });
        }

        resolve({
          evaluationId: 'eval-k9l0m1',
          status: 'created',
          dataSourceId: options.dataSourceId,
          indexName: options.indexName,
          fields: options.fields,
          candidates,
          createdAt: new Date().toISOString(),
        });
      }, Math.random() * 1000);
    });
  }

  /**
   * Cancel a running or pending task
   *
   * @param options - The options for cancelling a task
   * @param options.taskId - The ID of the task to cancel
   * @returns The cancelled task status
   */
  async cancelTask(options: { taskId: string }) {
    return new Promise<{
      taskId: string;
      status: 'cancelled';
    }>((resolve) => {
      setTimeout(() => {
        resolve({
          taskId: options.taskId,
          status: 'cancelled',
        });
      }, Math.random() * 1000);
    });
  }
}
