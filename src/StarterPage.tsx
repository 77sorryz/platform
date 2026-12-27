// A page of ours, online with one press, for a person who has nothing to deploy yet (docs/adr/0024). Then how to make it their own.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Link } from '@astryxdesign/core/Link';
import { Spinner } from '@astryxdesign/core/Spinner';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { CallError, signInUrl, useSession, wordsOf } from '../kit/session.tsx';
import { STARTER } from '../worker/starter.js';
import { shipHome, shipStarter } from './api.ts';
import { whyFailed } from './deploy-reason.ts';
import { useProjects } from './projects.tsx';
import { isBusy, isUp } from './services.ts';
import { signInAgainUrl } from './signInAgain.ts';
import { newRepoUrl, OWN_REPO, ownPageUrl, rememberPress, takePress } from './starter.ts';
import { count } from './steps.ts';
import { useShip } from './useShip.ts';

const ABOUT = 'We have a small page ready. Put it online under your name, open it on your phone, then make it yours. It is free, and you need no provider account.';

function Mine({ login, address }: { login: string; address: string }) {
  return (
    <VStack gap={5}>
      <VStack gap={2}>
        <Text role="status">Your page is online at <Link href={`https://${address}`} isExternalLink>{address}</Link></Text>
        <HStack gap={2} wrap="wrap"><Button variant="primary" label="Open your page" href={`https://${address}`} target="_blank" rel="noopener" /><Button variant="ghost" label="Delete it in Ship" href={shipHome(login)} target="_blank" rel="noopener" /></HStack>
      </VStack>
      <VStack gap={2}>
        <Heading level={3}>Make it yours</Heading>
        <Text>1. <Link href={newRepoUrl} isExternalLink>Make a repository on GitHub</Link>. Keep the name my-page and press Create repository.</Text>
        <Text>2. <Link href={ownPageUrl(login)} isExternalLink>Add the page to it</Link>. Change the words in the file and press Commit changes.</Text>
        <Text>3. <Link href={`/new?repo=${encodeURIComponent(`${login}/${OWN_REPO}`)}`}>Add it here as a project</Link>, press Deploy and choose Ship. Your page gets an address of its own, and each change that you commit goes online by itself.</Text>
      </VStack>
    </VStack>
  );
}

function Yours({ login }: { login: string }) {
  const ship = useShip(STARTER.repo);
  const [problem, setProblem] = useState<CallError | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const app = ship?.app;
  const again = ship?.again;
  const start = useCallback(async () => {
    setIsStarting(true);
    setProblem(null);
    count('deploy-pressed');
    try { await shipStarter(); await again?.(); } catch (e) { setProblem(e instanceof CallError ? e : new CallError(wordsOf(e))); }
    setIsStarting(false);
  }, [again]);
  // The button was pressed before the sign-in. It goes on once Ship has said that the page is not there yet.
  const isKnown = Boolean(ship && !ship.loading && !ship.error);
  const isThere = isUp(app) || isBusy(app?.status);
  const isAsked = useRef(false);
  useEffect(() => {
    if (!isKnown || isAsked.current) return;
    isAsked.current = true;
    if (takePress(sessionStorage) && !isThere) void start();
  }, [isKnown, isThere, start]);
  if (app?.domain && isUp(app) && !isBusy(app.status)) return <Mine login={login} address={app.domain} />;
  if (isStarting || isBusy(app?.status)) return <HStack gap={3} vAlign="center" role="status"><Spinner size="sm" aria-label="Ship is working" /><Text>Putting your page online. It takes less than a minute.</Text></HStack>;
  const failed = app?.status === 'failed' ? whyFailed(app.reason) ?? (app.reason || 'Ship has the log') : '';
  return (
    <VStack gap={4}>
      <Text>{ABOUT}</Text>
      {(problem || failed || ship?.error) && <Banner status="error" title={problem?.message ?? (failed || ship?.error)}
        endContent={problem?.needs === 'signin' ? <Button size="sm" label="Sign in" href={signInAgainUrl(login)} /> : undefined} />}
      <HStack><Button variant="primary" label="Put it online" isLoading={ship?.loading} clickAction={start} /></HStack>
    </VStack>
  );
}

export function StarterPage() {
  const { who } = useSession();
  const { practice } = useProjects();
  // Practice puts nothing online, and until it is known the person may be in it.
  if (who === undefined || (who && practice?.active !== false)) return null;
  return (
    <Card padding={5} width="100%">
      <VStack gap={4}>
        <Heading level={2}>Nothing to deploy yet? Start with our page</Heading>
        {who ? <Yours login={who.login} /> : (
          <>
            <Text>{ABOUT}</Text>
            <HStack><Button variant="primary" label="Sign in and put it online" href={signInUrl('/start')} onClick={() => rememberPress(sessionStorage)} /></HStack>
          </>
        )}
      </VStack>
    </Card>
  );
}
