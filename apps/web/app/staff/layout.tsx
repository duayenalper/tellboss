import type { ReactNode } from 'react';
import { staffContext } from './api';
import { settingsSections } from './settings/navigation';
import StaffNavigation from './navigation';

export default async function StaffLayout({ children }: { children: ReactNode }) {
  const context = await staffContext();
  const permissions = context.ok && context.value.selected && !context.value.accessLost ? context.value.permissions : [];
  return <>
    {context.ok && <StaffNavigation requests={permissions.includes('requests.read')} reports={permissions.includes('reports.read')} settings={settingsSections(context.value).length > 0} notifications={permissions.includes('requests.read')} />}
    {children}
  </>;
}
