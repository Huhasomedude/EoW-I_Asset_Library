/** Original Ethics of War I emblem: the No. 7 sheave wheel, the two Peaks, a single cyan lamp. */
export function emblemSVG(size = 400): string {
  const C = 200;
  const polar = (a: number, r: number) => `${(C + Math.cos(a) * r).toFixed(1)},${(C + Math.sin(a) * r).toFixed(1)}`;
  const teeth = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return `<polygon points="${polar(a - 0.085, 176)} ${polar(a - 0.052, 196)} ${polar(a + 0.052, 196)} ${polar(a + 0.085, 176)}" fill="url(#brz)"/>`;
  }).join('');
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return `<path d="M${polar(a, 96)} L${polar(a, 158)}" stroke="url(#brz)" stroke-width="13"/>`;
  }).join('');
  const rivets = Array.from({ length: 20 }, (_, i) => `<circle cx="${polar((i / 20) * Math.PI * 2 + 0.157, 167).split(',')[0]}" cy="${polar((i / 20) * Math.PI * 2 + 0.157, 167).split(',')[1]}" r="3.4" fill="#2a2320"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}">
<defs><linearGradient id="brz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3bf7a"/><stop offset=".45" stop-color="#a9793f"/><stop offset="1" stop-color="#5a3c22"/></linearGradient>
<linearGradient id="irn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3735"/><stop offset="1" stop-color="#141213"/></linearGradient></defs>
${teeth}<circle cx="200" cy="200" r="178" fill="url(#brz)"/><circle cx="200" cy="200" r="156" fill="url(#irn)"/>${rivets}${spokes}
<polygon points="200,94 292,147 292,253 200,306 108,253 108,147" fill="url(#irn)" stroke="url(#brz)" stroke-width="10"/>
<path d="M118 252 L164 196 L186 222 L224 172 L282 252 L200 298 Z" fill="#8a3b1f"/>
<path d="M173 128 H227 V144 H214 V232 H227 V248 H173 V232 H186 V144 H173 Z" fill="#efe6d0" stroke="#1b1718" stroke-width="4"/>
<circle cx="200" cy="111" r="9" fill="#54e7f5"/><circle cx="200" cy="111" r="15" fill="none" stroke="#54e7f5" stroke-opacity=".35" stroke-width="5"/>
</svg>`;
}
