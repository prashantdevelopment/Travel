'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { showErrors } from '@/lib/showErrors';
import { cleanPhone, filled, isPhone } from '@/lib/request';
import { sendNow } from '@/lib/send';
import { Field, Mark } from './ui';

const topics = ['A cab booking', 'A tour package', 'The Chardham Yatra', 'Daily pick and drop', 'Something else'];

export default function QuestionForm() {
  const router = useRouter();
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const { name, phone, about, text } = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()]));
    const found = Object.fromEntries(filled([['name', !name && 'Tell us your name.'], ['phone', !isPhone(phone) && 'Enter a 10 digit mobile number.'], ['text', !text && 'Write your question.']]));
    if (showErrors(e.currentTarget, setErrors, found)) return;
    sendNow('Question from the website', [['Question', [['Name', name], ['Mobile', cleanPhone(phone)], ['About', about], ['Question', text]]]], name);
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
