'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { showErrors } from '@/lib/showErrors';
import { filled, questionErrors, questionGroups, topics } from '@/lib/request';
import { sendNow } from '@/lib/send';
import { useSite } from './SiteContent';
import { Field, Mark } from './ui';

export default function QuestionForm() {
  const router = useRouter();
  const site = useSite();
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const question = Object.fromEntries(new FormData(e.currentTarget));
    if (showErrors(e.currentTarget, setErrors, Object.fromEntries(filled(Object.entries(questionErrors(question)))))) return;
    sendNow(site, 'Question from the website', questionGroups(question), { kind: 'question', question }, question.name.trim());
    router.push('/sent');
  };
  const clear = (e) => setErrors(({ [e.target.name]: _, ...rest }) => rest);

  return (
    <form className="panel stick" noValidate onSubmit={submit} onInput={clear}>
      <h2>Send a question</h2>
      <div className="fields">
        <Field id="a-name" label="Your name" error={errors.name}>{(p) => <input name="name" autoComplete="name" maxLength={60} {...p} />}</Field>
        <Field id="a-phone" label="Mobile number" error={errors.phone}>{(p) => <input name="phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={18} placeholder="10 digits" {...p} />}</Field>
        <Field id="a-about" label="What is it about?">{(p) => <select name="about" {...p}>{topics.map((t) => <option key={t}>{t}</option>)}</select>}</Field>
        <Field id="a-text" label="Your question" error={errors.text}>{(p) => <textarea name="text" maxLength={500} {...p} />}</Field>
        <button className="btn btn-y btn-w" type="submit"><Mark name="wa" />Send on WhatsApp</button>
      </div>
    </form>
  );
}
