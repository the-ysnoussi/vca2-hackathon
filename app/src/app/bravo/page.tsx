import { LEARNED, MAP_STEPS } from '@/components/flow/map-steps';
import { Bravo } from '@/components/screens/Bravo';
import { FlowShell } from '@/components/shell/FlowShell';
import { IS_MVP } from '@/lib/base';
import { Mvp, MvpBravoPage } from '@/components/mvp/pages';

export const metadata = { title: 'Cours terminé · Pretia' };

export default function Page(props: PageProps<'/bravo'>) {
  if (IS_MVP) return <FlowShell><Mvp><MvpBravoPage searchParams={props.searchParams} /></Mvp></FlowShell>;
  return (
    <FlowShell>
      <Bravo steps={MAP_STEPS} learned={LEARNED} />
    </FlowShell>
  );
}
