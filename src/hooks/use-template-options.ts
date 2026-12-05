import { useQuery } from '@tanstack/react-query';

import { isDevMockAuthEnabled } from '@/config/dev-mock-auth';

import { DEV_MOCK_TEMPLATES } from '@/config/dev-mock-data';

import { listTemplates } from '@/features/templates/api/listTemplates';

import { templateKeys } from '@/features/templates/queryKeys';
import { useWhatsAppAccounts } from '@/hooks/use-whatsapp-accounts';



export type TemplateOption = {

  id: string;

  label: string;

};



const APPROVED_MOCK_OPTIONS: TemplateOption[] = DEV_MOCK_TEMPLATES.filter(

  (t) => t.metaStatus === 'APPROVED',

).map((template) => ({

  id: template.id,

  label: `${template.metaTemplateName} (${template.language})`,

}));



/** Cross-feature template picker — see frontend-architecture import rules. */

export function useTemplateOptions(enabled = true) {

  const useMockData = isDevMockAuthEnabled();
  const { defaultAccountId } = useWhatsAppAccounts();
  const params = {
    page: 1,
    limit: 100,
    metaStatus: 'APPROVED' as const,
    whatsAppAccountId: defaultAccountId,
  };



  return useQuery<TemplateOption[]>({

    queryKey: templateKeys.list(params),

    queryFn: async () => {

      if (useMockData) return APPROVED_MOCK_OPTIONS;

      if (!defaultAccountId) {
        throw new Error('No connected WhatsApp account available for templates');
      }

      const data = await listTemplates(params);

      return data.items.map((template) => ({

        id: template.id,

        label: `${template.metaTemplateName} (${template.language})`,

      }));

    },

    enabled: enabled && Boolean(defaultAccountId),

  });

}


