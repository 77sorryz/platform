// The servers tab of the MCP screen: what a person keeps, the block that adds them to their app, and every server there is.
import { useState } from 'react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Button } from '@astryxdesign/core/Button';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { List, ListItem } from '@astryxdesign/core/List';
import { Selector } from '@astryxdesign/core/Selector';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { RectangleStackIcon } from '@heroicons/react/24/outline';
import { useSession } from '../kit/session.tsx';
import { Empty, Failed, LoadingRows } from '../kit/states.tsx';
import { blockOf, found, MCPS, useKept, useKits, type Kits, type Server } from './mcp.ts';

const PICKED = 'flisk-mcp-app';
const remembered = () => { try { return localStorage.getItem(PICKED) ?? 'claude'; } catch { return 'claude'; } };

const Picture = ({ s }: { s: Server }) => <Avatar src={s.icon ? `${MCPS}/icons/${s.icon}.svg` : undefined} name={s.name} alt="" shape="rounded" size={32} tooltip={false} aria-hidden="true" />;

const Rows = ({ servers, kept, onToggle }: { servers: Server[]; kept: string[]; onToggle: (id: string) => void }) => (
  <List hasDividers edge="flush">
    {servers.map((s) => {
      const isKept = kept.includes(s.id);
      return (
        <ListItem key={s.id} startContent={<Picture s={s} />} label={<Text weight="semibold" data-translate="no">{s.name}</Text>}
          description={<Text type="supporting" color="secondary" data-translate="no">{s.text}</Text>}
          endContent={<Button size="sm" variant={isKept ? 'ghost' : 'secondary'} label={isKept ? 'Take out' : 'Keep'} aria-label={`${isKept ? 'Take out' : 'Keep'}: ${s.name}`} onClick={() => onToggle(s.id)} />} />
      );
    })}
  </List>
);

function Block({ kits, mine }: { kits: Kits; mine: Server[] }) {
  const [id, setId] = useState(remembered);
  const app = kits.apps.find((a) => a.id === id) ?? kits.apps[0];
  if (!app) return null;
  const { block, leftOut, needsKey } = blockOf(app, mine);
  const pick = (next: string) => { setId(next); try { localStorage.setItem(PICKED, next); } catch { /* storage is blocked */ } };
  const names = (list: Server[]) => list.map((s) => s.name).join(', ');
  return (
    <VStack gap={3}>
      <Selector label="Add them all to" value={app.id} onChange={pick} options={kits.apps.map((a) => ({ value: a.id, label: a.name }))} />
      {block && <Text color="secondary">{app.where}</Text>}
      {block && <CodeBlock width="100%" isWrapped maxHeight={320} hasLanguageLabel={false} code={block} />}
      {!block && <Text color="secondary">None of your servers can be added here this way.</Text>}
      {needsKey.length > 0 && <Text type="supporting" color="secondary">{`Put your own key in place of YOUR_KEY: ${names(needsKey)}`}</Text>}
      {leftOut.length > 0 && <Text type="supporting" color="secondary">{`Not in this block, because this app cannot add it this way: ${names(leftOut)}`}</Text>}
    </VStack>
  );
}

export function McpServers() {
  const { who } = useSession();
  const { kits, failed, load } = useKits();
  const { kept, toggle } = useKept(who?.id);
  const [q, setQ] = useState('');
  if (failed) return <Failed message="The list of servers did not load." onRetry={() => { void load(); }} />;
  if (!kits) return <LoadingRows rows={4} label="Loading" />;
  const mine = kept.flatMap((id) => kits.servers.find((s) => s.id === id) ?? []);
  const matches = found(kits.servers, q);
  return (
    <VStack gap={8}>
      <VStack gap={4}>
        <VStack gap={0.5}><Heading level={2}>Your servers</Heading><Text color="secondary">Kept in this browser. One block adds them all to your app</Text></VStack>
        {mine.length ? <><Rows servers={mine} kept={kept} onToggle={toggle} /><Block kits={kits} mine={mine} /></>
          : <Empty icon={RectangleStackIcon} title="Nothing kept yet" message="Press Keep on a server below, and the block for your app appears here." />}
      </VStack>
      <VStack gap={4}>
        <Heading level={2}>All servers</Heading>
        <TextInput label="Search servers" isLabelHidden type="search" placeholder="Search servers" startIcon="search" value={q} onChange={setQ} hasClear width="100%" />
        {matches.length ? <Rows servers={matches} kept={kept} onToggle={toggle} /> : <HStack><Text color="secondary">No server matches.</Text></HStack>}
      </VStack>
    </VStack>
  );
}
