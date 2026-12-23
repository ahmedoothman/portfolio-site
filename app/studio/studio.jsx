'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

async function send(method, body) {
  const isForm = body instanceof FormData;
  const response = await fetch('/api/studio', {
    method,
    headers: isForm ? undefined : { 'Content-Type': 'application/json' },
    body: isForm ? body : JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'Something went wrong');
  return result;
}

export default function Studio({ projects, initialMedia }) {
  const [media, setMedia] = useState(initialMedia);
  const [activeId, setActiveId] = useState(projects[0].id);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [checks, setChecks] = useState({});
  const input = useRef(null);

  const project = projects.find((p) => p.id === activeId);
  const entry = media[activeId] || {};
  const images = entry.images || [];
  const offline = entry.offline || [];

  const patch = async (change) => {
    try {
      const result = await send('PATCH', { id: activeId, ...change });
      setMedia((all) => ({ ...all, [activeId]: result.entry }));
      setStatus('Saved');
    } catch (error) {
      setStatus(error.message);
    }
  };

  const upload = useCallback(
    async (files) => {
      const list = [...files];
      if (!list.length) return;
      const failed = [];
      setBusy(true);
      for (const [index, file] of list.entries()) {
        setStatus(`Uploading ${index + 1} of ${list.length}`);
        const form = new FormData();
        form.append('id', activeId);
        form.append('file', file);
        try {
          const result = await send('POST', form);
          setMedia((all) => ({ ...all, [activeId]: result.entry }));
        } catch (error) {
          failed.push(`${file.name}: ${error.message}`);
        }
      }
      setBusy(false);
      const added = list.length - failed.length;
      setStatus(
        [added && `Added ${added} ${added === 1 ? 'image' : 'images'}`, ...failed]
          .filter(Boolean)
          .join('. ')
      );
    },
    [activeId]
  );

  useEffect(() => {
    const onPaste = (event) => {
      const files = [...event.clipboardData.files];
      if (files.length && !busy) upload(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [upload, busy]);

  const checkLinks = async () => {
    setBusy(true);
    setStatus('Checking links');
    try {
      const { results } = await send('PATCH', { id: activeId, action: 'check-links' });
      setChecks((all) => ({ ...all, ...results }));
      const dead = Object.values(results).filter((ok) => !ok).length;
      setStatus(dead ? `${dead} not responding` : 'All links respond');
    } catch (error) {
      setStatus(error.message);
    }
    setBusy(false);
  };

  return (
    <div className='studio'>
      <aside>
        <Link href='/' className='brand'>Back to site</Link>
        <nav aria-label='Projects'>
          {projects.map((p) => (
            <button
              key={p.id}
              disabled={busy}
              aria-current={p.id === activeId}
              onClick={() => {
                setActiveId(p.id);
                setStatus('');
              }}
            >
              <i style={{ background: media[p.id]?.color }} />
              <span dir='auto'>{p.name}</span>
              <b>{media[p.id]?.images?.length || 0}</b>
            </button>
          ))}
        </nav>
      </aside>

      <main>
        <header>
          <h1 dir='auto'>{project.name}</h1>
          <Link href={`/projects/${project.id}`} className='pill'>View page</Link>
          <label className='swatch'>
            Card colour
            <input
              key={activeId}
              type='color'
              defaultValue={entry.color || '#d9d4cc'}
              onBlur={(e) => {
                if (e.target.value !== entry.color) patch({ action: 'color', color: e.target.value });
              }}
            />
          </label>
        </header>

        <button
          className='drop'
          data-over={dragging}
          disabled={busy}
          onClick={() => input.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!busy) upload(e.dataTransfer.files);
          }}
        >
          <strong>Drop screenshots here</strong>
          <span>or click to choose, or paste with ⌘V. PNG, JPG, WebP or AVIF, up to 40 MB each.</span>
        </button>
        <input
          ref={input}
          type='file'
          accept='image/png,image/jpeg,image/webp,image/avif'
          multiple
          hidden
          onChange={(e) => {
            upload(e.target.files);
            e.target.value = '';
          }}
        />
        <p className='status' role='status'>{status}</p>

        <ul className='shots'>
          {project.mainImage && (
            <li>
              <img src={project.mainImage} alt='Original cover' />
              <p>Original cover</p>
              <div>
                <button disabled={!entry.cover} onClick={() => patch({ action: 'cover' })}>
                  {entry.cover ? 'Use as cover' : 'Current cover'}
                </button>
              </div>
            </li>
          )}
          {images.map((image, index) => (
            <li key={image.src}>
              <img src={image.src} alt={image.caption || `Screenshot ${index + 1}`} />
              <input
                aria-label={`Caption for screenshot ${index + 1}`}
                placeholder='Add a caption'
                defaultValue={image.caption}
                maxLength={200}
                onBlur={(e) => {
                  if (e.target.value !== image.caption) {
                    patch({ action: 'caption', src: image.src, caption: e.target.value });
                  }
                }}
              />
              <div>
                <button
                  disabled={entry.cover === image.src}
                  onClick={() => patch({ action: 'cover', src: image.src })}
                >
                  {entry.cover === image.src ? 'Current cover' : 'Use as cover'}
                </button>
                <button
                  aria-label='Move earlier'
                  disabled={index === 0}
                  onClick={() => patch({ action: 'move', src: image.src, by: -1 })}
                >
                  ←
                </button>
                <button
                  aria-label='Move later'
                  disabled={index === images.length - 1}
                  onClick={() => patch({ action: 'move', src: image.src, by: 1 })}
                >
                  →
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Delete this image from the project folder?')) {
                      patch({ action: 'delete', src: image.src });
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>

        {project.links.length > 0 && (
          <section>
            <header>
              <h2>Links</h2>
              <button className='pill' disabled={busy} onClick={checkLinks}>Check links</button>
            </header>
            <p>Mark a link offline and the site shows it as no longer available, without sending visitors to an error page.</p>
            {project.links.map((link) => (
              <label key={link.url} className='link-row'>
                <input
                  type='checkbox'
                  checked={offline.includes(link.url)}
                  onChange={(e) => patch({ action: 'offline', url: link.url, offline: e.target.checked })}
                />
                <span>
                  <b>{link.label}</b>
                  <small>{link.url}</small>
                </span>
                <em>
                  {link.url in checks ? (checks[link.url] ? 'Responds' : 'Not responding') : ''}
                  {offline.includes(link.url) ? ' (offline)' : ''}
                </em>
              </label>
            ))}
          </section>
        )}
        <p className='hint'>Images are saved in public/projects. Commit and push to publish them.</p>
      </main>
    </div>
  );
}
