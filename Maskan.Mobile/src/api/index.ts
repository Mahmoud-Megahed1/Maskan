import { USE_MOCK } from '../config';
import { Api } from './contract';
import { mockApi } from './mock';
import { realApi } from './real';

export { errorMessage } from './real';

export const api: Api = USE_MOCK ? mockApi : realApi;
