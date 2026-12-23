import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  BarChart3,
  FileText,
  Inbox,
  Key,
  Megaphone,
  MessagesSquare,
  Phone,
  PhoneCall,
  Plug,
  Users,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { SidebarUserFooter } from '@/components/layout/SidebarUserFooter';
import { useAuth } from '@/features/auth/context/AuthProvider';
import { useUnreadConversationsCount } from '@/features/inbox/hooks/useUnreadConversationsCount';
import { isFeatureEnabled } from '@/config/features';
import { canViewAdminNav } from '@/lib/permissions';
import { cn } from '@/lib/utils';

type NavItem = {
  title: string;
  url: string;
  icon: typeof BarChart3;
  matchPrefix?: boolean;
  adminOnly?: boolean;
  requiresCallingLive?: boolean;
};

type NavSection = {
  label: string;
  items: NavItem[];
  adminOnly?: boolean;
};

const navSections: NavSection[] = [
  {
    label: 'Workspace',
    items: [
      { title: 'Overview', url: '/overview', icon: BarChart3 },
      // { title: 'Lead finder', url: '/lead-finder', icon: MapPinned },
    ],
  },
  {
    label: 'WhatsApp',
    items: [
      { title: 'Inbox', url: '/inbox', icon: Inbox, matchPrefix: true },
      { title: 'Messages', url: '/messages', icon: MessagesSquare },
      { title: 'Campaigns', url: '/campaigns', icon: Megaphone, matchPrefix: true },
      { title: 'Contact groups', url: '/contact-groups', icon: Users },
      { title: 'Templates', url: '/templates', icon: FileText, matchPrefix: true },
      { title: 'Setup', url: '/whatsapp', icon: Phone, adminOnly: true },
    ],
  },
  {
    label: 'Developer',
    items: [
      { title: 'API Keys', url: '/api-keys', icon: Key, adminOnly: true },
      { title: 'Integrations', url: '/integrations', icon: Plug },
      { title: 'Webhooks', url: '/developer/webhooks', icon: Plug },
    ],
  },
  {
    label: 'Calling',
    items: [
      {
        title: 'Calls',
        url: '/calls',
        icon: PhoneCall,
        matchPrefix: true,
        requiresCallingLive: true,
      },
      {
        title: 'Virtual Numbers',
        url: '/virtual-numbers',
        icon: Phone,
        matchPrefix: true,
        requiresCallingLive: true,
      },
      {
        title: 'Get a Number',
        url: '/virtual-numbers/get',
        icon: PhoneCall,
        requiresCallingLive: true,
      },
      {
        title: 'Voice API',
        url: '/developer/voice',
        icon: PhoneCall,
        requiresCallingLive: true,
      },
    ],
  },
];

function isNavItemActive(pathname: string, item: NavItem): boolean {
  if (item.url === '/virtual-numbers') {
    return (
      pathname === '/virtual-numbers' ||
      (pathname.startsWith('/virtual-numbers/') && pathname !== '/virtual-numbers/get')
    );
  }
  if (item.matchPrefix) {
    return pathname === item.url || pathname.startsWith(`${item.url}/`);
  }
  return pathname === item.url;
}

function NavLink({
  item,
  isActive,
  badgeCount,
}: {
  item: NavItem;
  isActive: boolean;
  badgeCount?: number;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const isComingSoon = item.requiresCallingLive && !isFeatureEnabled('callingLive');
  const content = (
    <>
      {isActive ? (
        <span
          className="absolute inset-y-1.5 left-0.5 w-[3px] rounded-full bg-primary"
          aria-hidden
        />
      ) : null}
      <item.icon
        className={cn(
          'size-[18px] shrink-0 stroke-[2px]',
          isActive ? 'text-primary' : 'text-sidebar-foreground/70',
        )}
      />
      <span className="min-w-0 truncate">{item.title}</span>
      {isComingSoon ? (
        <span className="ml-auto shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-medium leading-none text-muted-foreground group-data-[collapsible=icon]:hidden">
          Soon
        </span>
      ) : null}
      {badgeCount && !isComingSoon ? (
        <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      ) : null}
    </>
  );

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        title={isComingSoon ? `${item.title} — Coming soon` : undefined}
        tooltip={isComingSoon ? undefined : item.title}
        className={cn(
          'relative h-9 rounded-lg px-3 text-sm font-medium transition-colors',
          isComingSoon && 'cursor-not-allowed text-sidebar-foreground/55',
          isActive
            ? 'bg-primary/10 font-semibold text-primary shadow-none hover:bg-primary/15 hover:text-primary'
            : 'text-sidebar-foreground/90 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        )}
      >
        {isComingSoon ? (
          <span aria-disabled="true">{content}</span>
        ) : (
          <Link
            to={item.url}
            onClick={() => {
              if (isMobile) setOpenMobile(false);
            }}
          >
            {content}
          </Link>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { state } = useSidebar();
  const showAdminNav = canViewAdminNav(user);
  const collapsed = state === 'collapsed';
  const { data: unreadConversationsCount } = useUnreadConversationsCount(!!user);

  const visibleSections = navSections
    .filter((section) => !section.adminOnly || showAdminNav)
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.adminOnly || showAdminNav),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar">
      <SidebarHeader className="border-b border-sidebar-border p-2.5">
        <div
          className={cn(
            'flex items-center gap-1',
            collapsed ? 'flex-col gap-1.5' : 'justify-between',
          )}
        >
          <SidebarMenu className={cn(collapsed ? 'w-auto' : 'min-w-0 flex-1')}>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                asChild
                tooltip="Dialog"
                className="h-9 rounded-lg px-1.5 hover:bg-transparent active:bg-transparent data-[state=open]:hover:bg-transparent"
              >
                <Link to="/overview" className="flex items-center gap-2">
                  <img src="/trizen-logo.png" alt="" className="size-8 shrink-0 object-contain" />
                  <span className="truncate font-display text-[15px] font-semibold tracking-tight text-sidebar-foreground">
                    Dialog
                  </span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          <SidebarTrigger
            className={cn(
              'size-9 shrink-0 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground',
              collapsed && 'mx-auto',
            )}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2.5 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {visibleSections.map((section, index) => (
          <div key={section.label}>
            {index > 0 ? <SidebarSeparator className="mb-3.5 bg-sidebar-border" /> : null}
            <SidebarGroup className="p-0 pb-4 last:pb-0">
              <SidebarGroupLabel className="mb-1.5 h-auto px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-sidebar-foreground/55">
                {section.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.url}
                      item={item}
                      isActive={isNavItemActive(pathname, item)}
                      badgeCount={item.url === '/inbox' ? unreadConversationsCount : undefined}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </div>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarUserFooter />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
