'use client';

import { useState, useTransition } from 'react';
import { deletePhoto, uploadPhoto } from '@/app/admin/photoActions';
import { isUpload, photoNames } from '@/lib/photos';
import { Photo } from '../ui';
import Ask from './Ask';

// Draws the photo again as a JPEG of at most this width and size. That also drops its hidden data, like the
// place where it was taken.
async function jpeg(image, width, maxBytes) {
  const scale = Math.min(1, width / image.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#fff'; // behind see through images
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(image, 0, 0, canvas.width, canvas.height);
  let blob;
  for (const quality of [0.82, 0.7, 0.5, 0.3]) {
    blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', quality));
    if (blob.size <= maxBytes) break;
  }
  return blob;
}

export default function PhotoField({ field, value, error, uploads: saved }) {
  const [pic, setPic] = useState(value);
  const [uploads, setUploads] = useState(saved);
  const [problem, setProblem] = useState('');
  const [asking, setAsking] = useState(false);
  const [busy, start] = useTransition();
  const id = `c-${field.name}`;
  const message = problem || error;

  const upload = (e) => {
    const [file] = e.target.files;
    e.target.value = ''; // the same file can be chosen again
    if (!file) return;
    setProblem('');
    start(async () => {
      const form = new FormData();
      try {
        const image = await createImageBitmap(file);
        form.set('small', await jpeg(image, 640, 150_000));
        form.set('large', await jpeg(image, 1400, 750_000)); // both together fit the 1 MB of a Server Action
      } catch {
        return setProblem('This file is not a photo we can open. Use a JPG or PNG.');
      }
      const answer = await uploadPhoto(form).catch(() => ({ error: 'No connection. Please try again.' }));
      if (answer.error) return setProblem(answer.error);
      setUploads((list) => [answer.pic, ...list]);
      setPic(answer.pic);
    });
  };

  const remove = () => start(async () => {
    setAsking(false);
    const answer = await deletePhoto(pic).catch(() => ({ error: 'No connection. Please try again.' }));
    if (answer.error) return setProblem(answer.error);
    setProblem('');
    setUploads((list) => list.filter((x) => x !== pic));
    setPic(value === pic ? undefined : value);
  });

  return (
    <fieldset className="ff full" aria-describedby={message ? `${id}-e` : undefined}>
      <legend>{field.label}</legend>
      {pic && <div className="pic-now"><Photo pic={pic} sizes="240px" /></div>}
      <div className="pic-tools">
        <label className={`btn btn-l btn-s${busy ? ' busy' : ''}`}><input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={busy} data-upload={field.name} />{busy ? 'One moment' : 'Upload a photo'}</label>
        {pic && isUpload(pic) && <button type="button" className="btn btn-d btn-s" onClick={() => setAsking(true)} disabled={busy}>Delete this photo</button>}
      </div>
      {asking && <Ask title="Delete this photo?" text="It is deleted for good and cannot be brought back." pics={[pic]} onClose={() => setAsking(false)}><button className="btn btn-d" type="button" onClick={remove}>Yes, delete it</button></Ask>}
      {message && <p className="err" role="alert" id={`${id}-e`}>{message}</p>}
      <details className="pic-all" open={!pic}>
        <summary>{pic ? 'Choose another photo' : 'Choose a photo'}</summary>
        <div className="pics">{[...uploads, ...photoNames].map((name, i) => (
          <label key={name}><input type="radio" name={field.name} value={name} checked={pic === name} onChange={() => { setPic(name); setProblem(''); }} aria-invalid={error ? true : undefined} /><Photo pic={name} alt={isUpload(name) ? `Your photo ${i + 1}` : name.replaceAll('-', ' ')} sizes="110px" /></label>
        ))}</div>
      </details>
    </fieldset>
  );
}
