'use client';

import React from 'react';

interface FootballKickerProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export default function FootballKicker({ className = '', size = 300, glow = true }: FootballKickerProps) {
  return (
    <div
      className={`relative select-none pointer-events-none flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Glow backing */}
      {glow && (
        <div className="absolute inset-0 bg-brand-gold/10 rounded-full blur-[80px] scale-75 animate-pulse" />
      )}

      {/* SVG Footballer Kicking */}
      <svg
        viewBox="0 0 400 400"
        className="w-full h-full text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.15)] animate-[float_5s_infinite_ease-in-out]"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          {/* Football Player Silhouette Path */}
          {/* Designed to closely match the action kick stance in the mockup image */}
          <path
            d="
              M 205,108 
              C 202,102 204,95 209,92
              C 214,89 220,91 223,97
              C 226,103 224,110 219,113
              C 214,116 208,114 205,108 Z 
              
              M 226,122
              C 223,121 218,122 214,124
              C 205,129 194,142 186,151
              C 175,164 163,185 152,198
              C 142,210 128,218 114,213
              C 108,211 103,205 97,208
              C 92,211 88,220 93,225
              C 101,232 110,237 122,238
              C 134,239 146,233 154,224
              C 161,216 167,204 172,194
              C 178,181 184,171 192,162
              C 197,157 202,156 205,160
              C 208,164 208,170 206,176
              C 202,190 197,205 190,219
              C 183,233 174,246 169,256
              C 162,269 158,280 156,288
              C 152,301 146,312 135,322
              C 129,328 122,330 119,336
              C 117,341 123,347 129,346
              C 137,345 145,340 151,333
              C 161,321 169,308 174,293
              C 178,281 183,270 190,260
              C 197,250 206,243 216,240
              C 222,238 226,241 228,247
              C 231,257 230,268 228,278
              C 225,291 220,305 222,319
              C 223,327 228,333 227,341
              C 226,347 218,351 216,357
              C 214,363 220,366 226,365
              C 234,364 241,357 245,349
              C 251,338 253,324 252,311
              C 251,296 248,282 245,268
              C 243,258 243,248 245,238
              C 246,233 249,230 253,233
              C 264,242 278,255 291,268
              C 298,275 304,283 311,292
              C 317,300 318,309 321,318
              C 322,323 322,329 327,331
              C 333,334 340,329 344,324
              C 349,318 348,310 341,306
              C 334,302 327,298 322,291
              C 315,282 309,273 302,264
              C 293,252 283,241 272,232
              C 265,226 259,222 253,219
              C 246,215 242,207 241,199
              C 239,183 239,166 241,149
              C 242,141 247,137 254,136
              C 267,135 281,131 294,124
              C 305,118 317,109 328,100
              C 337,92 344,81 354,73
              C 358,70 364,68 365,62
              C 366,55 358,52 353,53
              C 346,55 339,60 333,65
              C 323,73 314,83 303,91
              C 292,100 279,107 265,112
              C 255,116 245,119 235,121
              L 226,122 Z
            "
            className="fill-white"
          />

          {/* Connected Soccer Ball path at the kicker's foot */}
          <g transform="translate(196, 335) scale(0.065)" className="fill-white stroke-black stroke-[3px]">
            <circle cx="256" cy="256" r="240" fill="#FFFFFF" stroke="#000000" strokeWidth="16" />
            <polygon fill="#000000" stroke="#000000" strokeWidth="12" points="256,190 318,235 294,308 218,308 194,235" />
            <line x1="256" y1="190" x2="256" y2="86" stroke="#000000" strokeWidth="16" />
            <line x1="318" y1="235" x2="415" y2="204" stroke="#000000" strokeWidth="16" />
            <line x1="294" y1="308" x2="354" y2="394" stroke="#000000" strokeWidth="16" />
            <line x1="218" y1="308" x2="158" y2="394" stroke="#000000" strokeWidth="16" />
            <line x1="194" y1="235" x2="97" y2="204" stroke="#000000" strokeWidth="16" />
            <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="256,86 210,50 302,50" />
            <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="415,204 466,160 448,256" />
            <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="354,394 425,350 326,456" />
            <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="158,394 87,350 186,456" />
            <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="97,204 46,160 64,256" />
            <line x1="210" y1="50" x2="97" y2="204" stroke="#000000" strokeWidth="16" />
            <line x1="302" y1="50" x2="415" y2="204" stroke="#000000" strokeWidth="16" />
            <line x1="448" y1="256" x2="354" y2="394" stroke="#000000" strokeWidth="16" />
            <line x1="326" y1="456" x2="186" y2="456" stroke="#000000" strokeWidth="16" />
            <line x1="158" y1="394" x2="64" y2="256" stroke="#000000" strokeWidth="16" />
          </g>
        </g>
      </svg>
    </div>
  );
}
