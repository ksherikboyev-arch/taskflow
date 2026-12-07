import { useTaskFlowStore } from '../store/useTaskFlowStore';
import { getTranslations } from '../utils/i18n';

export function useI18n() {
  const language = useTaskFlowStore((s) => s.language);
  return {
    language,
    t: getTranslations(language),
  };
}
