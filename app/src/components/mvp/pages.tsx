// The MVP's flow pages (server): each reads the employee's real data, then renders the same screens as the demo.
import { redirect } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { BravoView } from '@/components/screens/Bravo';
import { getSession } from '@/lib/auth';
import { getStore } from '@/lib/data';
import { getAnalysis, hasQuiz } from '@/lib/engine/onboarding';
import { nextAfter } from '@/lib/engine/onboarding';
import { mvpEmployee, resumePath, toMapStep } from './data';
import { MvpAnalyse } from './MvpAnalyse';
import { MvpDoor } from './MvpDoor';
import { MvpParcours, MvpPret, MvpProgres } from './MvpParcours';
import { MvpQuiz } from './MvpQuiz';

const YOU = ['Tes compétences acquises', 'Tes points à renforcer', 'Tes points forts à pousser'];
const FIRM = ['Les objectifs 2027 du cabinet', 'Ce qu’on attend de ton rôle aujourd’hui', 'Les outils et workflows du cabinet'];

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

/** Reading cookies and the database must sit under Suspense (cacheComponents). */
export function Mvp({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

export async function MvpHome() {
  const session = await getSession();
  const user = session?.access === 'employee' ? await getStore().getUser(session.userId) : null;
  const resume = user ? { name: user.name, href: await resumePath(user.id) } : null;
  return <MvpDoor resume={resume} />;
}

/** The deck and Ali's survey are not part of the MVP: the role comes from the account. */
export async function MvpToQuiz(): Promise<never> {
  const { user } = await mvpEmployee();
  redirect(await resumePath(user.id));
}

export async function MvpQuizPage() {
  await mvpEmployee();
  return <MvpQuiz />;
}

export async function MvpAnalysePage() {
  const { user, job } = await mvpEmployee();
  if (!(await hasQuiz(user.id))) redirect('/quiz');
  const analysis = await getAnalysis(user.id);
  return (
    <MvpAnalyse
      name={user.name}
      job={job}
      labels={{ you: YOU, firm: FIRM }}
      initial={analysis ? { you: analysis.you, firm: analysis.firm } : null}
    />
  );
}

/** The first training: the analysis's pick while it is still open, else the next open skill. */
async function firstTraining() {
  const data = await mvpEmployee();
  const analysis = await getAnalysis(data.user.id);
  if (!analysis) redirect('/analyse');
  const open = data.nodes.filter((n) => n.status === 'available' || n.status === 'in_progress');
  const first = open.find((n) => n.id === analysis.first) ?? open.sort((a, b) => a.depth - b.depth)[0];
  return { ...data, analysis, first };
}

export async function MvpParcoursPage() {
  const { job, nodes, analysis, first } = await firstTraining();
  return (
    <MvpParcours
      job={job}
      steps={nodes.map(toMapStep)}
      known={nodes.filter((n) => n.status === 'done').map((n) => n.id)}
      firstId={first?.id}
      why={first?.id === analysis.first ? analysis.why : 'C’est la prochaine compétence ouverte sur ta carte.'}
    />
  );
}

export async function MvpPretPage() {
  const { first } = await firstTraining();
  if (!first) redirect('/app/carte');
  return <MvpPret step={toMapStep(first)} />;
}

async function validatedStep(searchParams: Search) {
  const data = await mvpEmployee();
  const { step } = await searchParams;
  const node = data.nodes.find((n) => n.id === step && n.status === 'done');
  if (!node) redirect('/app/carte');
  return { ...data, node };
}

export async function MvpBravoPage({ searchParams }: { searchParams: Search }) {
  const { user, node } = await validatedStep(searchParams);
  const map = await getStore().getLessonMap(user.id, node.id);
  return (
    <BravoView
      firstName={user.name.split(' ')[0]}
      step={toMapStep(node)}
      can={map?.stations.map((s) => s.title) ?? []}
      href={`/progres?step=${encodeURIComponent(node.id)}`}
    />
  );
}

export async function MvpProgresPage({ searchParams }: { searchParams: Search }) {
  const { user, job, nodes, node } = await validatedStep(searchParams);
  const next = nextAfter(nodes, node.id);
  const prepared = next ? !!(await getStore().getLessonMap(user.id, next.id)) : false;
  return (
    <MvpProgres
      job={job}
      steps={nodes.map(toMapStep)}
      known={nodes.filter((n) => n.status === 'done' && n.id !== node.id).map((n) => n.id)}
      firstId={next?.id}
      why={next ? `Elle s’appuie sur « ${node.title} », que tu viens de valider.` : ''}
      fresh={node.id}
      next={next ? { id: next.id, title: next.title } : null}
      prepared={prepared}
    />
  );
}
