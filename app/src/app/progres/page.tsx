import { ACQUIRED, MAP_STEPS } from '@/components/flow/map-steps';
import { Parcours } from '@/components/screens/Parcours';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpProgresPage } from '@/components/mvp/pages';

// MVP: the next lesson is written from this page (a server action), which can take a few minutes with a slow model
export const maxDuration = 300;

export const metadata = { title: 'Ton parcours · Pretia' };

/** The skill map once a course is finished: the new skill turns green, the next course is prepared. */
export default function Page(props: PageProps<'/progres'>) {
  if (IS_MVP) return <FlowShell><Mvp><MvpProgresPage searchParams={props.searchParams} /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Parcours steps={MAP_STEPS} acquired={ACQUIRED} after />
    </FlowShell>
  );
}
