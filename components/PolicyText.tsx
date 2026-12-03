import { Fragment } from 'react';

/** Negritas **así** dentro de una línea. */
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-medium text-ciruela-800">{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/** Muestra un texto de política escrito en Markdown sencillo. */
export function PolicyText({ body, compact = false }: { body: string; compact?: boolean }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (!list.length) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="ml-5 list-disc space-y-1 marker:text-rosa-400">
        {list.map((li, i) => <li key={i}>{inline(li)}</li>)}
      </ul>,
    );
    list = [];
  };
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith('- ')) { list.push(line.slice(2)); continue; }
    flush();
    if (line.startsWith('## ')) {
      blocks.push(
        <h3 key={blocks.length} className={`font-serif text-ciruela-800 ${compact ? 'mt-3 text-[18px]' : 'mt-6 text-[22px]'}`}>{line.slice(3)}</h3>,
      );
    } else {
      blocks.push(<p key={blocks.length}>{inline(line)}</p>);
    }
  }
  flush();
  return <div className={`grid text-tinta-700 ${compact ? 'gap-2 text-[15px]' : 'gap-3 text-[17px] leading-relaxed'}`}>{blocks}</div>;
}
