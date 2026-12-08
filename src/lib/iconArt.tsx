/** Hình icon app (vẽ bằng SVG, không cần file ảnh): hai tờ tiền trên nền xanh lá. */
export function IconArt({ size }: { size: number }) {
  return (
    <div style={{ width: size, height: size, display: "flex" }}>
      <svg width={size} height={size} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1fa86a" />
            <stop offset="1" stopColor="#0b6b3e" />
          </linearGradient>
        </defs>
        <rect width="512" height="512" fill="url(#bg)" />
        {/* tờ tiền phía sau */}
        <g transform="rotate(-12 256 256)">
          <rect x="108" y="150" width="296" height="170" rx="26" fill="#bfe9d3" />
        </g>
        {/* tờ tiền phía trước */}
        <g transform="rotate(8 256 270)">
          <rect x="96" y="190" width="320" height="188" rx="28" fill="#ffffff" />
          <rect x="116" y="210" width="280" height="148" rx="18" fill="none" stroke="#148a52" strokeWidth="6" />
          <circle cx="256" cy="284" r="48" fill="#148a52" />
          <circle cx="256" cy="284" r="30" fill="none" stroke="#ffffff" strokeWidth="7" />
          <circle cx="150" cy="284" r="10" fill="#148a52" />
          <circle cx="362" cy="284" r="10" fill="#148a52" />
        </g>
      </svg>
    </div>
  );
}
