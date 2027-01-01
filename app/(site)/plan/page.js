import { Suspense } from 'react';
import Planner, { PlanStep } from '@/components/Planner';

export const metadata = { title: 'Plan a trip', description: 'Choose the places, dates, people, car, hotel and budget. We send back a plan and one price.' };

// The finished page holds step 1. Opened on a later step, it stays hidden until the browser has read the address.
const hideOtherSteps = "if(new URLSearchParams(location.search).has('step'))document.currentScript.parentNode.style.visibility='hidden'";

export default function Plan() {
  return (
    <Suspense fallback={<div><script dangerouslySetInnerHTML={{ __html: hideOtherSteps }} /><PlanStep step={1} /></div>}>
      <Planner />
    </Suspense>
  );
}
