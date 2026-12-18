export const Endpoint = ({ method, path, href }) => {
  const [copied, setCopied] = useState(false);
  const url = "{{restApiOrigin}}" + path.replace(/\{([^}]+)\}/g, ":$1");

  const copy = () =>
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });

  return (
    <div className="ds-endpoint" data-method={method.toLowerCase()}>
      <a className="ds-endpoint-link" href={href}>
        <span className="ds-endpoint-method">{method}</span>
        <span className="ds-endpoint-path">
          <code>{path}</code>
        </span>
      </a>
      <button type="button" className="ds-endpoint-copy" onClick={copy} aria-label={copied ? "Copied" : "Copy URL"}>
        {copied ? (
          <svg aria-hidden="true" fill="none" width="16" height="16" viewBox="0 0 16 16">
            <path d="M2.44444 8.44444L5.77778 11.7778L13.5556 4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        ) : (
          <svg aria-hidden="true" fill="none" width="16" height="16" viewBox="0 0 16 16">
            <path d="M5.83335 3.16663H3.83335C3.46516 3.16663 3.16669 3.4651 3.16669 3.83329V13.5C3.16669 13.8681 3.46516 14.1666 3.83335 14.1666H12.1667C12.5349 14.1666 12.8334 13.8681 12.8334 13.5V3.83329C12.8334 3.4651 12.5349 3.16663 12.1667 3.16663H10.1667" stroke="currentColor" strokeLinecap="square" strokeLinejoin="round" strokeWidth="1.5" />
            <path d="M5.83331 2.50004C5.83331 2.13185 6.13179 1.83337 6.49998 1.83337H9.49998C9.86817 1.83337 10.1666 2.13185 10.1666 2.50004V4.16671C10.1666 4.5349 9.86817 4.83337 9.49998 4.83337H6.49998C6.13179 4.83337 5.83331 4.5349 5.83331 4.16671V2.50004Z" stroke="currentColor" strokeLinecap="square" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        )}
      </button>
    </div>
  );
};
