import { Building2, Network, Users, type LucideIcon } from 'lucide-react';
import { LANDING_FEATURES, LANDING_INDUSTRIES, LANDING_USE_CASES } from '@/features/landing/constants';

export type SolutionCategoryId = 'use-case' | 'size' | 'industry' | 'integrations';

export type SolutionMenuItem = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

export const solutionMenuCategories: {
  id: SolutionCategoryId;
  title: string;
  icon: LucideIcon;
  items: SolutionMenuItem[];
}[] = [
  {
    id: 'use-case',
    title: 'By Use Case',
    icon: Network,
    items: LANDING_USE_CASES.map((item) => ({
      title: item.title,
      description: item.description,
      href: `/#${item.id}`,
      icon: item.icon,
    })),
  },
  {
    id: 'size',
    title: 'By Size',
    icon: Building2,
    items: [
      {
        title: 'Small teams',
        description: 'Start with templates, customer notifications, and delivery tracking.',
        href: '/#features',
        icon: Users,
      },
      {
        title: 'Growing businesses',
        description: 'Connect messaging to the systems and workflows you already use.',
        href: '/#developer-integrations',
        icon: Network,
      },
      {
        title: 'Multi-team operations',
        description: 'Manage multiple WhatsApp numbers with shared, role-based access.',
        href: '/#multiple-numbers',
        icon: Building2,
      },
    ],
  },
  {
    id: 'industry',
    title: 'By Industry',
    icon: Building2,
    items: LANDING_INDUSTRIES.map((industry) => ({
      title: industry.title,
      description: industry.description,
      href: '/#industries',
      icon: industry.icon,
    })),
  },
  {
    id: 'integrations',
    title: 'By Integrations',
    icon: Network,
    items: LANDING_FEATURES.filter((feature) =>
      ['api-integrations', 'outbound-webhooks', 'multiple-numbers'].includes(feature.id),
    ).map((feature) => ({
      title: feature.title,
      description: feature.description,
      href: `/#${feature.id}`,
      icon: feature.icon,
    })),
  },
];
