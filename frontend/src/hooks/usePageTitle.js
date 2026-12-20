import { useEffect } from 'react';

const APP_TITLE = 'Smart Career Assistant';

export default function usePageTitle(pageTitle) {
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} | ${APP_TITLE}` : APP_TITLE;
  }, [pageTitle]);
}
