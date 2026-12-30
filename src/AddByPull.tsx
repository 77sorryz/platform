// One press puts a change in the person's repository as a pull request (docs/adr/0028). They read it and merge it on GitHub.
import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Layout, LayoutContent } from '@astryxdesign/core/Layout';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { CallError, wordsOf } from '../kit/session.tsx';
import { addByPull, type Added } from './api.ts';
import { signInAgainUrl } from './signInAgain.ts';

type Ask = Parameters<typeof addByPull>[0];
const openOn = (label: string, href: string) => <Button size="sm" label={label} href={href} target="_blank" rel="noopener" />;

export function AddByPull({ ask, login, isMain = true }: { ask: Ask; login?: string; isMain?: boolean }) {
  const [made, setMade] = useState<Added | null>(null);
  const [problem, setProblem] = useState<CallError | null>(null);
  const run = async () => {
    setProblem(null);
    try { setMade(await addByPull(ask)); } catch (e) { setProblem(e instanceof CallError ? e : new CallError(wordsOf(e))); }
  };
  if (made?.isThere) return <Banner status="success" title="It is in your repository already" />;
  if (made?.isNotFound) return <Banner status="info" title="No page with a <head> was found" description="Copy the tag below into your page yourself." />;
  if (made?.url) return <Banner status="success" title={made.isEarlier ? 'You asked for this before' : 'The pull request is open'} description="Nothing changes until you merge it on GitHub." endContent={openOn('Open it on GitHub', made.url)} />;
  const way = problem?.needs;
  return (
    <VStack gap={2}>
      {problem && <Banner status="error" title={problem.message} endContent={
        way === 'signin' ? <Button size="sm" label="Sign in" href={signInAgainUrl(login)} />
          : way?.startsWith('https://github.com/apps/') ? openOn('Choose repositories', way)
            : way === 'https://account.flisk.si/' ? openOn('Open your account', way) : undefined} />}
      <HStack><Button variant={isMain ? 'primary' : 'secondary'} label="Open a pull request" clickAction={run} /></HStack>
    </VStack>
  );
}

/** GEL for one repository. The filled-in file on GitHub stays for a person who did not connect GitHub. */
export function GelDialog({ repo, login, fileUrl, isOpen, setIsOpen }: { repo: string; login?: string; fileUrl: string; isOpen: boolean; setIsOpen: (o: boolean) => void }) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={setIsOpen} width={520} purpose="info">
      <Layout header={<DialogHeader title="Add GEL" onOpenChange={setIsOpen} />} content={(
        <LayoutContent>
          <VStack gap={4}>
            <Text>{`GEL checks every pull request. This adds one file to ${repo}: .github/workflows/gel.yml. It can read your code and cannot change it.`}</Text>
            <AddByPull ask={{ add: 'gel', repo }} login={login} />
            <HStack>{openOn('Or add the file yourself', fileUrl)}</HStack>
          </VStack>
        </LayoutContent>
      )} />
    </Dialog>
  );
}
