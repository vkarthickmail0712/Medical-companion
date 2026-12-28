export type AbVariant = 'A' | 'B';

export interface AbExperimentDefinition {
  id: string;
  description: string;
  trafficSplitPctA: number;
  variants: {
    A: { primaryCta: string; secondaryCta: string; subheadline: string };
    B: { primaryCta: string; secondaryCta: string; subheadline: string };
  };
}

export const CONSUMER_HERO_EXPERIMENT: AbExperimentDefinition = {
  id: 'consumer_hero_triage_v1',
  description: 'Balances companion booking clarity against 1-minute recovery check-in adoption',
  trafficSplitPctA: 50,
  variants: {
    A: {
      primaryCta: 'Book Human Companion',
      secondaryCta: '1-Min Recovery Check-In',
      subheadline: 'Upfront pricing or 100% Free Seva Volunteer (₹0) if you cannot afford',
    },
    B: {
      primaryCta: 'Request Bedside Helper',
      secondaryCta: 'Start Recovery Log',
      subheadline: 'Transparent shift pricing with Free Seva Support (₹0) for needy families',
    },
  },
};

export function hashSubjectForExperiment(subjectId: string, experimentId: string): number {
  const input = `${experimentId}::${subjectId.trim() || 'guest'}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) % 100;
}

export function assignAbVariant(
  subjectId: string,
  experiment: AbExperimentDefinition = CONSUMER_HERO_EXPERIMENT,
): AbVariant {
  const bucket = hashSubjectForExperiment(subjectId, experiment.id);
  return bucket < experiment.trafficSplitPctA ? 'A' : 'B';
}

export function resolveExperimentCopy(
  subjectId: string,
  experiment: AbExperimentDefinition = CONSUMER_HERO_EXPERIMENT,
) {
  const variant = assignAbVariant(subjectId, experiment);
  return {
    experimentId: experiment.id,
    variant,
    ...experiment.variants[variant],
  };
}
