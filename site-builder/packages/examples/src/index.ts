import type { NestedSite } from '@sb/schema';
import { padaria } from './padaria';
import { estudio } from './estudio';

export { padaria, estudio };

export const EXAMPLES: Record<string, NestedSite> = {
  [padaria.siteId!]: padaria,
  [estudio.siteId!]: estudio,
};
