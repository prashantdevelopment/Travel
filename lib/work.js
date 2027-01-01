// Everything that talks to MongoDB, in one list. lib/store.js decides where it runs.
import { changeSet, readContent } from './content.js';
import { allow } from './rateLimit.js';
import * as requests from './requests.js';

export const work = { ...requests, allow, changeSet, readContent };
