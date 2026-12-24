import { PageTop, external } from '@/components/ui';
import { photoCredits } from '@/lib/credits';

export const metadata = { title: 'Photo credits', robots: { index: false } };

export default function Credits() {
  return (
    <>
      <PageTop narrow title="Photo credits" text="These photos come from Wikimedia Commons. We resized them." trail={[['Photo credits']]} />
      <section className="sec"><div className="wrap narrow">
        <table className="table"><tbody>
          {photoCredits.map((p) => <tr key={p.pic}><th scope="row">{p.label}<small>{p.author}, {p.license}</small></th><td><a className="btn btn-l btn-s btn-w" href={p.source} aria-label={`Source of the ${p.label} photo`} {...external}>Source</a></td></tr>)}
        </tbody></table>
      </div></section>
    </>
  );
}
