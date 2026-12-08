/** Icon app, vẽ bằng SVG: hai tấm thẻ (vàng ở sau, xanh lá ở trước) trên nền sáng. */
export function IconArt({ size }: { size: number }) {
  return (
    <div style={{ width: size, height: size, display: "flex" }}>
      <svg width={size} height={size} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e4e8ef" />
          </linearGradient>
        </defs>
        <rect width="512" height="512" fill="url(#bg)" />

        {/* thẻ vàng phía sau, nghiêng */}
        <g transform="rotate(-26 292 236)">
          <rect x="150" y="140" width="300" height="196" rx="20" fill="#f5b800" />
          <rect x="150" y="172" width="300" height="38" fill="#2b2f36" />
        </g>

        {/* thẻ xanh lá phía trước */}
        <g>
          <rect x="72" y="214" width="312" height="196" rx="20" fill="#148a52" />
          {/* chip */}
          <rect x="98" y="244" width="54" height="42" rx="8" fill="#f3d97a" />
          <rect x="98" y="258" width="54" height="4" fill="#148a52" opacity=".45" />
          <rect x="98" y="270" width="54" height="4" fill="#148a52" opacity=".45" />
          <rect x="120" y="244" width="4" height="42" fill="#148a52" opacity=".45" />
          {/* ô hiển thị vàng */}
          <rect x="186" y="244" width="170" height="46" rx="10" fill="#f5b800" />
          {/* bốn ô số */}
          <rect x="98" y="320" width="56" height="26" rx="6" fill="#ffffff" />
          <rect x="166" y="320" width="56" height="26" rx="6" fill="#ffffff" />
          <rect x="234" y="320" width="56" height="26" rx="6" fill="#ffffff" />
          <rect x="302" y="320" width="54" height="26" rx="6" fill="#ffffff" />
          {/* thanh dưới */}
          <rect x="98" y="362" width="258" height="26" rx="6" fill="#0d6b3e" />
        </g>
      </svg>
    </div>
  );
}
