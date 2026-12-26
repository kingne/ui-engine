import { useId, useState } from 'react';
import type { ApiProp } from '../component-api';

export type { ApiProp };

const initialCount = 7;

export function ApiTable({ props }: { props: ApiProp[] }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const visible = expanded ? props : props.slice(0, initialCount);

  return (
    <div className="@container min-w-0 overflow-hidden rounded-xl border border-border bg-background">
      <table
        id={id}
        aria-label="组件属性"
        className="block w-full text-left text-sm leading-5 @min-[34rem]:table @min-[34rem]:table-fixed"
      >
        <thead className="sr-only bg-muted/60 text-xs text-muted-foreground @min-[34rem]:not-sr-only">
          <tr>
            <th scope="col" className="w-[26%] px-4 py-3 font-medium">
              属性
            </th>
            <th scope="col" className="w-[33%] px-4 py-3 font-medium">
              类型
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              说明
            </th>
          </tr>
        </thead>
        <tbody className="block @min-[34rem]:table-row-group">
          {visible.map((prop) => (
            <tr
              key={prop.name}
              className="grid gap-1 border-border px-4 py-3 align-top [overflow-wrap:anywhere] not-first:border-t hover:bg-muted/40 @min-[34rem]:table-row @min-[34rem]:border-t"
            >
              <th scope="row" className="font-medium @min-[34rem]:px-4 @min-[34rem]:py-3">
                <code className="font-mono text-[13px] text-foreground">{prop.name}</code>
                {prop.required && (
                  <span className="ms-1.5 inline-block rounded bg-primary/10 px-1 align-middle text-[10px] leading-4 text-primary">
                    必填
                  </span>
                )}
              </th>
              <td className="text-muted-foreground @min-[34rem]:px-4 @min-[34rem]:py-3">
                <code className="font-mono text-xs">{prop.type}</code>
              </td>
              <td className="text-[13px] text-foreground/80 @min-[34rem]:px-4 @min-[34rem]:py-3">
                {prop.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {props.length > initialCount && (
        <button
          type="button"
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 border-t border-border text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground focus-visible:-outline-offset-2"
        >
          {expanded ? '收起属性' : `展开其余 ${props.length - initialCount} 个属性`}
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={expanded ? 'rotate-180' : ''}
          >
            <path
              d="m4 6 4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
