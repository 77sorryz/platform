// Signed out: start a project, or check one you have. Signed in: your projects.
import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Spinner } from '@astryxdesign/core/Spinner';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { FolderIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { go, useRoute } from '../../kit/router.ts';
import { signInUrl, useSession } from '../../kit/session.tsx';
import { Cover, Covers, OpeningPage, Part } from '../../kit/Show.tsx';
import { Empty, Failed, LoadingRows } from '../../kit/states.tsx';
import { checkUrl, type Project } from '../api.ts';
import { UpMark } from '../Connections.tsx';
import app from '../opening.svg';
import { useProjects } from '../projects.tsx';
import { PracticeBanner } from '../PracticeBanner.tsx';
import { setWelcomed, wasWelcomed } from '../demo.ts';
import { COURSE_URL } from '../samples.ts';
import { STARTS } from '../starts.ts';
import { TargetInput } from '../TargetInput.tsx';
import { useCheck } from '../useCheck.ts';
import { Welcome } from '../Welcome.tsx';

// Only what a new project can use today.
const ADDS = [
  { name: 'A public address', about: 'Ship builds your repository and puts it online.', picture: 'ship', color: 'blue', to: '/start' },
  { name: 'Analytics', about: 'Visits without cookies. Free for 3 websites.', picture: 'flisk-analytics', color: 'yellow', to: '/developers' },
  { name: 'AI', about: 'A free model with an OpenAI-style API. Everyone shares its daily limit.', picture: 'flisk-inference', color: 'pink', to: '/developers' },
  { name: 'Checks', about: 'See if links, email, README and AI answers show your project well.', picture: 'checks', color: 'green', to: '/developers' },
] as const;
const LOOKS = { react: { picture: 'websites', color: 'cyan' }, next: { picture: 'stack', color: 'purple' }, api: { picture: 'flisk-cli', color: 'orange' } } as const;

// The ways to begin, on the front page and on the first screen of a new account.
function startNew() {
  return (
    <Part title="Start something new">
      <Covers columns={4}><Cover title="A first page" label="Put a first page online" href="/start" picture="put-my-page-online" color="yellow"><Text color="secondary">Online with one press. No code of your own and no provider account.</Text></Cover>{STARTS.map((s) => <Cover key={s.id} title={s.name} label={`Start with ${s.name}`} href={`/start?with=${s.id}`} {...LOOKS[s.id as keyof typeof LOOKS]}><Text color="secondary">{s.about}</Text></Cover>)}</Covers>
    </Part>
  );
}

function Start() {
  const { query } = useRoute();
  const [isFailed] = useState(() => query.get('signin') === 'failed');
  return (
    <OpeningPage title="Put your app online, then connect what it needs" lead="For developers. Start with React or bring your own code. Your code stays in your GitHub." picture={app}
      notice={isFailed && <Banner status="error" title="Sign-in did not finish" description="The sign-in link works for one minute, in the browser that started it. Try again." endContent={<Button size="sm" label="Sign in" href={signInUrl('/')} />} />}
      action={<TargetInput label="Your GitHub repository or website" description="See where it can run and what to fix. Free, no sign-in." placeholder="owner/repo or example.com" button="Check it" size="lg" hasAutoFocus onTarget={(t) => go(checkUrl(t))} />}>
      {startNew()}
      <Part title="What you can add">
        <Covers columns={4}>{ADDS.map((x) => <Cover key={x.name} title={x.name} href={x.to} picture={x.picture} color={x.color}><Text color="secondary">{x.about}</Text></Cover>)}</Covers>
        <Text color="secondary">Error reports are not open to other apps yet. <Link href="/services">See every service</Link></Text>
      </Part>
    </OpeningPage>
  );
}

function ProjectCard({ p }: { p: Project }) {
  const { results, busy } = useCheck(p);
  const scores = ([['AI', results.citable], ['Links', results.preview], ['README', results.readme]] as const).flatMap(([name, r]) => (r?.score === undefined ? [] : [`${name} ${Math.round(r.score)}`])).join(' · ');
  const words = scores || (busy ? 'Reading scores…' : 'No scores yet');
  return (
    <Cover title={p.name} href={`/p/${p.id}`} mark={busy && !results.site ? <Spinner size="sm" aria-label={`Checking ${p.name}`} /> : <UpMark site={p.site} results={results} />}>
      <Text color="secondary" maxLines={1}>{[p.site, p.repo].filter(Boolean).join(' · ')}</Text>
      <Text type="supporting" color="secondary" hasTabularNumbers>{words}</Text>
    </Cover>
  );
}

function Overview() {
  const { projects, error, load, practice } = useProjects();
  const [isWelcomed, setIsWelcomed] = useState(wasWelcomed);
  const skip = () => { setWelcomed(); setIsWelcomed(true); };
  const body = () => {
    if (!projects) return <LoadingRows label="Loading your projects" />;
    if (error && !projects.length) return <Failed message={error} onRetry={() => { void load(); }} />;
    if (!projects.length && !isWelcomed && practice?.active === false) return <Welcome onSkip={skip} />;
    if (!projects.length) return <VStack gap={8}><Empty icon={FolderIcon} title="No projects yet" message="Start with React, or add a repository or a website that you already have."
      action={(
        <VStack gap={4} hAlign="center">
          <HStack gap={2} wrap="wrap" hAlign="center"><Button variant="primary" label="Start a project" href="/start" /><Button label="Add what I have" href="/new" /></HStack>
          <Text type="supporting" color="secondary" justify="center">Want to learn it lesson by lesson? <Link href={COURSE_URL} isExternalLink>Take the free course</Link></Text>
        </VStack>
      )} />{startNew()}</VStack>;
    return <Covers>{projects.map((p) => <ProjectCard key={p.id} p={p} />)}</Covers>;
  };
  return (
    <Page title="Your projects" about="Each one is a website, a repository, or both." width="wide">
      <VStack gap={8}>
        <PracticeBanner />{body()}
        <List edge="flush"><ListItem href="/agents" label={<Text weight="semibold">Tools for your agents</Text>} description={<Text type="supporting" color="secondary">MCP servers to keep, and what your agents did</Text>} endContent={<Icon icon="chevronRight" size="sm" />} /></List>
      </VStack>
    </Page>
  );
}

export default function Home() {
  const { who } = useSession();
  if (who === undefined) return <Page title="Flisk Platform" width="mixed"><LoadingRows label="Opening the platform" /></Page>;
  return who ? <Overview /> : <Start />;
}
