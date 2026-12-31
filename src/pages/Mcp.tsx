// MCP in the platform: the servers a person keeps, and the agents they connected to Flisk Connectors, what they did and what waits for a yes (docs/adr/0021). It only reads: a yes, a no
// and a disconnect are on account.flisk.si. The first tab has the servers themselves (docs/adr/0023).
import { useEffect } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Collapsible } from '@astryxdesign/core/Collapsible';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { CpuChipIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { go, useRoute } from '../../kit/router.ts';
import { Empty, Failed, LoadingRows } from '../../kit/states.tsx';
import type { Agent, AgentsAnswer } from '../api.ts';
import { agoOf, dayOf } from '../days.ts';
import { useProjects } from '../projects.tsx';
import { McpServers } from '../McpServers.tsx';
import { PracticeBanner } from '../PracticeBanner.tsx';
import { useAsked } from '../ServiceScreen.tsx';

const SERVICE = { name: 'Flisk Connectors', url: 'https://account.flisk.si/', picture: 'connectors' };
const CONNECT = 'https://mcps.flisk.si/#one';

/** When the agent was last here, and how much it did today. */
export const activityOf = (a: Agent) => [a.lastUsed ? `Last used ${agoOf(a.lastUsed)}` : 'Not used yet', `Calls today: ${a.callsToday}`, `Connected on ${dayOf(a.created)}`].join(' · ');

const Waiting = ({ waiting }: { waiting: AgentsAnswer['waiting'] }) => (
  <List hasDividers edge="flush" header={<VStack gap={0.5}><Heading level={2}>Waiting for your yes</Heading><Text color="secondary">Without it, nothing happens</Text></VStack>}>
    {waiting.map((w) => (
      <ListItem key={`${w.expires} ${w.summary}`} label={<Text weight="semibold" data-translate="no">{w.summary}</Text>}
        description={<Text type="supporting" color="secondary" data-translate="no">{w.connector}</Text>}
        endContent={<Button size="sm" label="Answer" aria-label={`Answer: ${w.summary}`} href="https://account.flisk.si/waiting" target="_blank" rel="noopener" />} />
    ))}
  </List>
);

const Calls = ({ recent }: { recent: Agent['recent'] }) => (
  <List hasDividers edge="flush">
    {recent.map((r, i) => (
      <ListItem key={`${r.at} ${i}`} label={<Text data-translate="no">{r.connector ?? SERVICE.name}</Text>}
        description={<Text type="supporting" color="secondary" data-translate="no" wordBreak="break-all">{r.action}</Text>}
        endContent={<HStack gap={2} vAlign="center">{r.failed && <Badge variant="error" label="Did not work" />}<Text type="supporting" color="secondary">{agoOf(r.at)}</Text></HStack>} />
    ))}
  </List>
);

const One = ({ agent: a }: { agent: Agent }) => (
  <VStack gap={3}>
    <VStack gap={0.5}>
      <Heading level={3} data-translate="no">{a.name}</Heading>
      <Text type="supporting" color="secondary" hasTabularNumbers>{activityOf(a)}</Text>
    </VStack>
    <HStack gap={1} wrap="wrap">{a.connectors.map((c) => <Badge key={c} label={c} data-translate="no" />)}</HStack>
    {a.recent.length > 0 && <Collapsible trigger={<Text color="secondary">Last calls</Text>} defaultIsOpen={false}><Calls recent={a.recent} /></Collapsible>}
  </VStack>
);

function Agents() {
  const { practice } = useProjects();
  const asked = useAsked<AgentsAnswer>(practice && !practice.active ? '/api/agents' : '');
  if (practice?.active) return <EmptyState title="Not in practice" description="This screen shows your real data, and practice has none." headingLevel={2} />;
  if (!asked.data) return asked.error ? <Failed message={asked.error} onRetry={() => { void asked.load(); }} /> : <LoadingRows rows={3} label="Loading" />;
  const { agents, waiting } = asked.data;
  return (
    <VStack gap={8}>
      {asked.error && <Banner status="warning" title={asked.error} />}
      {waiting.length > 0 && <Waiting waiting={waiting} />}
      {agents.length === 0
        ? <Empty icon={CpuChipIcon} title="No agent is connected" message="Add one address to Claude, Cursor or another app and sign in. It appears here with what it did." action={<Button variant="primary" label="Connect an agent" href={CONNECT} target="_blank" rel="noopener" />} />
        : <VStack gap={6}><Heading level={2}>Your agents</Heading>{agents.map((a) => <One key={`${a.name} ${a.created}`} agent={a} />)}</VStack>}
    </VStack>
  );
}

export default function Mcp() {
  const { path, query } = useRoute();
  // Each tab has its own path (.github ADR-0024); `?tab=agents`, the address before, leads there.
  const old = query.get('tab') === 'agents';
  useEffect(() => { if (old) go('/agents/connected', { replace: true }); }, [old]);
  const tab = path === '/agents/connected' ? 'agents' : 'servers';
  const setTab = (next: string) => go(next === 'agents' ? '/agents/connected' : '/agents', { replace: true });
  return (
    <Page title="MCP" about="Tools for your agents, and what your agents did" width="mixed"
      actions={tab === 'agents' ? <Button label="Manage" aria-label="Manage: Flisk Account" href={SERVICE.url} target="_blank" rel="noopener" /> : undefined}
      bar={<TabList value={tab} onChange={setTab}><Tab value="servers" label="Servers" /><Tab value="agents" label="Agents" /></TabList>}>
      <VStack gap={8}>
        <PracticeBanner />
        {tab === 'agents' ? <Agents /> : <McpServers />}
      </VStack>
    </Page>
  );
}
