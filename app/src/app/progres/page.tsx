import { ACQUIRED, MAP_STEPS } from '@/components/flow/map-steps';
import { Parcours } from '@/components/screens/Parcours';
import { FlowShell } from '@/components/shell/FlowShell';

export const metadata = { title: 'Ton parcours · Pretia' };

/** The skill map once a course is finished: the new skill turns green, the next course is prepared. */
export default function Page() {
  return (
    <FlowShell>
      <Parcours steps={MAP_STEPS} acquired={ACQUIRED} after />
    </FlowShell>
  );
}
