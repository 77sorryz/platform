// The first screen of a new account: try a demo project, or skip it (docs/adr/0026).
import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { wordsOf } from '../kit/session.tsx';
import { useProjects } from './projects.tsx';

const TRY = ['See what its page says about the repository.', 'Press Deploy and watch each step.', 'Leave practice, then add your own project.'];

export function Welcome({ onSkip }: { onSkip: () => void }) {
  const { openDemo } = useProjects();
  const [problem, setProblem] = useState('');
  const open = async () => { setProblem(''); try { await openDemo(); } catch (e) { setProblem(wordsOf(e)); } };
  return (
    <Card padding={6} width="100%">
      <VStack gap={5}>
        <VStack gap={2}>
          <Heading level={2}>New here? Try a demo project first</Heading>
          <Text color="secondary">A small to-do app is ready for you. It opens in practice: nothing is real, nothing costs money and nothing changes in your GitHub.</Text>
        </VStack>
        <VStack gap={2}>{TRY.map((text, i) => <Text key={text}>{`${i + 1}. ${text}`}</Text>)}</VStack>
        {problem && <Banner status="error" title={problem} />}
        <HStack gap={3} wrap="wrap"><Button variant="primary" label="Open the demo project" clickAction={open} /><Button variant="ghost" label="Skip" onClick={onSkip} /></HStack>
      </VStack>
    </Card>
  );
}
