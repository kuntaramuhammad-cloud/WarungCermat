import React from 'react';
import { APP_IMAGES } from '../data/initialData';
import { SafeImage } from './SafeImage';

interface IngredientVisualProps {
  name: string;
  img?: string;
  categoryHint?: string;
  className?: string;
}

type VisualKey =
  | 'gula'
  | 'terigu'
  | 'tapioka'
  | 'minyak'
  | 'mi'
  | 'rawit'
  | 'bawang-merah'
  | 'bawang-putih'
  | 'kentang'
  | 'wortel'
  | 'daun-bawang'
  | 'kecap'
  | 'saus-sambal'
  | 'santan'
  | 'garam'
  | 'penyedap';

function resolvePhotoUrl(name: string, explicitImg?: string): string | undefined {
  if (explicitImg) return explicitImg;
  const n = name.toLowerCase();
  if (n.includes('beras')) return APP_IMAGES.beras;
  if (n.includes('gula')) return APP_IMAGES.gulaPasir;
  if (n.includes('minyak')) return APP_IMAGES.minyakGoreng;
  if (n.includes('ayam')) return APP_IMAGES.ayam;
  if (n.includes('ikan')) return APP_IMAGES.ikan;
  if (n.includes('telur')) return APP_IMAGES.telur;
  if (n.includes('tahu')) return APP_IMAGES.tahu;
  if (n.includes('tempe')) return APP_IMAGES.tempe;
  if (n.includes('cabai merah')) return APP_IMAGES.cabaiMerah;
  if (n.includes('bawang merah')) return APP_IMAGES.bawangMerah;
  if (n.includes('bawang putih')) return APP_IMAGES.bawangPutih;
  if (n.includes('tomat')) return APP_IMAGES.tomat;
  if (n.includes('kentang')) return APP_IMAGES.kentang;
  if (n.includes('kol')) return APP_IMAGES.kol;
  if (n.includes('wortel')) return APP_IMAGES.wortel;
  return undefined;
}

function resolveSvgKey(name: string): VisualKey | null {
  const n = name.toLowerCase();
  if (n.includes('gula')) return 'gula';
  if (n.includes('terigu')) return 'terigu';
  if (n.includes('tapioka')) return 'tapioka';
  if (n.includes('minyak')) return 'minyak';
  if (n.includes('mi instan') || n.includes('mie instan')) return 'mi';
  if (n.includes('rawit')) return 'rawit';
  if (n.includes('bawang merah')) return 'bawang-merah';
  if (n.includes('bawang putih')) return 'bawang-putih';
  if (n.includes('kentang')) return 'kentang';
  if (n.includes('wortel')) return 'wortel';
  if (n.includes('daun bawang')) return 'daun-bawang';
  if (n.includes('kecap')) return 'kecap';
  if (n.includes('saus sambal') || n.includes('sambal botol')) return 'saus-sambal';
  if (n.includes('santan')) return 'santan';
  if (n.includes('garam')) return 'garam';
  if (n.includes('penyedap') || n.includes('kaldu')) return 'penyedap';
  return null;
}

const SvgStudioVisual: React.FC<{ variant: VisualKey; alt: string }> = ({ variant, alt }) => {
  switch (variant) {
    case 'gula':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="gulaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF7E8" />
              <stop offset="100%" stopColor="#F5E6C8" />
            </linearGradient>
          </defs>
          <rect width="120" height="120" fill="url(#gulaBg)" />
          <ellipse cx="60" cy="92" rx="38" ry="9" fill="#D7BD96" opacity="0.55" />
          <path d="M26 58 Q60 48 94 58 L88 86 Q60 95 32 86 Z" fill="#A46B39" />
          <path d="M26 58 Q60 68 94 58 Q60 48 26 58 Z" fill="#C48850" />
          <path d="M32 58 Q60 32 88 58 Q60 66 32 58 Z" fill="#FFFDF8" />
          <circle cx="48" cy="50" r="1.4" fill="#E6D5B8" />
          <circle cx="58" cy="46" r="1.5" fill="#E6D5B8" />
          <circle cx="67" cy="51" r="1.3" fill="#E6D5B8" />
          <circle cx="53" cy="55" r="1.2" fill="#E6D5B8" />
          <circle cx="72" cy="54" r="1.4" fill="#E6D5B8" />
          <path d="M68 48 L96 24 L100 28 L72 52 Z" fill="#8C5629" />
          <ellipse cx="68" cy="49" rx="9" ry="5" transform="rotate(-30 68 49)" fill="#BA7E48" />
        </svg>
      );

    case 'terigu':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FBF5EB" />
          <ellipse cx="58" cy="96" rx="36" ry="8" fill="#DFCEB4" opacity="0.6" />
          <path d="M34 38 L82 38 L88 88 Q60 96 28 88 Z" fill="#EADCC5" stroke="#CBB592" strokeWidth="2" />
          <path d="M36 38 Q58 28 80 38 Z" fill="#FFFFFF" />
          <rect x="40" y="54" width="36" height="20" rx="4" fill="#D49B4B" opacity="0.9" />
          <path d="M58 58 L58 70 M54 61 L58 57 L62 61 M53 66 L58 62 L63 66" stroke="#FFF9EE" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M84 82 Q96 66 102 42" stroke="#D19A3E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="98" cy="48" rx="3" ry="6" transform="rotate(20 98 48)" fill="#E3B152" />
          <ellipse cx="94" cy="58" rx="3" ry="6" transform="rotate(20 94 58)" fill="#E3B152" />
        </svg>
      );

    case 'tapioka':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#F2F7F4" />
          <ellipse cx="56" cy="92" rx="36" ry="9" fill="#CAD9D0" />
          <path d="M24 58 L88 58 Q84 89 56 90 Q28 89 24 58 Z" fill="#2E6F4E" />
          <ellipse cx="56" cy="58" rx="32" ry="8" fill="#3D8A63" />
          <path d="M30 58 Q56 30 82 58 Q56 64 30 58 Z" fill="#FFFFFF" />
          <path d="M74 78 Q92 68 104 76 Q98 92 78 90 Z" fill="#8B5A3C" />
          <ellipse cx="77" cy="83" rx="6" ry="8" fill="#FFF8E7" />
        </svg>
      );

    case 'minyak':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FFF8E1" />
          <ellipse cx="60" cy="100" rx="28" ry="7" fill="#E8D19A" />
          <rect x="49" y="16" width="22" height="11" rx="3" fill="#D97706" />
          <path d="M51 27 L69 27 L73 42 L82 54 L82 94 Q60 100 38 94 L38 54 L47 42 Z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
          <path d="M40 58 L80 58 L80 92 Q60 98 40 92 Z" fill="#F59E0B" opacity="0.85" />
          <rect x="45" y="65" width="30" height="18" rx="4" fill="#FFFFFF" opacity="0.92" />
          <circle cx="60" cy="74" r="5" fill="#F59E0B" />
          <path d="M45 48 L45 86" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case 'mi':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FFF2EC" />
          <ellipse cx="60" cy="96" rx="38" ry="8" fill="#E8C6B8" />
          <rect x="22" y="34" width="76" height="54" rx="8" fill="#DC2626" />
          <rect x="26" y="38" width="68" height="46" rx="5" fill="#FEF3C7" />
          <rect x="26" y="38" width="68" height="16" rx="4" fill="#EA580C" />
          <path d="M34 64 Q42 58 50 64 T66 64 T82 64" stroke="#F59E0B" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M34 72 Q42 66 50 72 T66 72 T82 72" stroke="#D97706" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="78" cy="46" r="5" fill="#FACC15" />
        </svg>
      );

    case 'rawit':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FEF1EE" />
          <ellipse cx="60" cy="94" rx="38" ry="8" fill="#E4C1B9" />
          <path d="M30 74 Q42 54 68 48 Q64 66 44 78 Q34 80 30 74 Z" fill="#EF4444" />
          <path d="M68 48 L74 42" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
          <path d="M42 84 Q58 64 88 64 Q80 80 56 88 Q45 90 42 84 Z" fill="#DC2626" />
          <path d="M88 64 L95 58" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
          <path d="M28 54 Q46 38 72 42 Q62 56 38 60 Z" fill="#F97316" />
          <path d="M72 42 L79 37" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'bawang-merah':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FAF0F7" />
          <ellipse cx="60" cy="94" rx="36" ry="8" fill="#DFC3D7" />
          <path d="M46 32 Q50 42 64 52 Q72 68 60 86 Q48 92 36 86 Q24 68 32 52 Q42 42 46 32 Z" fill="#9D174D" />
          <path d="M46 32 Q50 46 56 64 Q56 80 48 88" stroke="#F472B6" strokeWidth="2" fill="none" opacity="0.55" />
          <path d="M74 44 Q78 52 88 60 Q94 74 84 88 Q72 93 62 88 Q54 74 62 60 Q70 52 74 44 Z" fill="#BE185D" />
          <circle cx="88" cy="84" r="10" fill="#FBCFE8" stroke="#9D174D" strokeWidth="2" />
          <circle cx="88" cy="84" r="5" fill="#FDF2F8" stroke="#DB2777" strokeWidth="1.5" />
        </svg>
      );

    case 'bawang-putih':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#F6F4EE" />
          <ellipse cx="58" cy="94" rx="36" ry="8" fill="#DAD4C5" />
          <path d="M52 24 L56 38 Q78 48 80 70 Q76 88 54 90 Q32 88 28 70 Q30 48 48 38 Z" fill="#FAF7F0" stroke="#DDD5C5" strokeWidth="2" />
          <path d="M52 38 Q42 58 44 88 M54 38 Q64 58 62 88" stroke="#E5DEC9" strokeWidth="2" fill="none" />
          <path d="M76 74 Q88 64 94 74 Q94 88 80 88 Q74 84 76 74 Z" fill="#FFFDF8" stroke="#DCD3BE" strokeWidth="1.5" />
        </svg>
      );

    case 'kentang':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#F7F1E5" />
          <ellipse cx="60" cy="94" rx="38" ry="8" fill="#D8C8AE" />
          <ellipse cx="48" cy="68" rx="26" ry="20" transform="rotate(-12 48 68)" fill="#C69553" />
          <ellipse cx="76" cy="74" rx="22" ry="16" transform="rotate(14 76 74)" fill="#B58242" />
          <ellipse cx="62" cy="52" rx="18" ry="13" fill="#D7A766" />
          <circle cx="42" cy="64" r="1.5" fill="#8C5E28" />
          <circle cx="56" cy="74" r="1.5" fill="#8C5E28" />
          <circle cx="80" cy="72" r="1.5" fill="#8C5E28" />
        </svg>
      );

    case 'wortel':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FFF3E8" />
          <ellipse cx="60" cy="96" rx="36" ry="7" fill="#E6C9B0" />
          <path d="M78 36 Q90 22 98 28 M76 38 Q92 34 100 42 M74 34 Q82 18 88 18" stroke="#16A34A" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M74 32 Q84 36 82 48 L36 86 Q28 90 26 84 L62 34 Q68 28 74 32 Z" fill="#F97316" />
          <path d="M56 44 L62 50 M46 54 L52 60 M38 66 L43 71" stroke="#C2410C" strokeWidth="2" strokeLinecap="round" />
          <circle cx="82" cy="82" r="9" fill="#FB923C" />
          <circle cx="82" cy="82" r="4" fill="#FDBA74" />
        </svg>
      );

    case 'daun-bawang':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#EEF8F1" />
          <ellipse cx="60" cy="96" rx="38" ry="7" fill="#C4DFCD" />
          <path d="M26 84 L82 28 L90 36 L34 90 Z" fill="#16A34A" />
          <path d="M26 84 L40 70 L48 78 L34 90 Z" fill="#F8FAFC" />
          <path d="M38 90 L94 34 L100 40 L44 96 Z" fill="#22C55E" />
          <path d="M38 90 L52 76 L58 82 L44 96 Z" fill="#FFFFFF" />
          <circle cx="86" cy="84" r="5" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <circle cx="72" cy="88" r="5" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
        </svg>
      );

    case 'kecap':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#F5EFEA" />
          <ellipse cx="60" cy="100" rx="26" ry="6" fill="#CFC0B4" />
          <rect x="52" y="16" width="16" height="10" rx="2" fill="#B91C1C" />
          <path d="M53 26 L67 26 L70 42 L77 52 L77 95 Q60 100 43 95 L43 52 L50 42 Z" fill="#29170D" />
          <rect x="45" y="57" width="30" height="24" rx="3" fill="#FEF3C7" />
          <circle cx="60" cy="67" r="6" fill="#14532D" />
          <rect x="49" y="75" width="22" height="3" rx="1.5" fill="#B45309" />
        </svg>
      );

    case 'saus-sambal':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FEF0EE" />
          <ellipse cx="60" cy="100" rx="26" ry="6" fill="#DFBEB9" />
          <rect x="52" y="16" width="16" height="10" rx="2" fill="#DC2626" />
          <path d="M53 26 L67 26 L70 42 L77 52 L77 95 Q60 100 43 95 L43 52 L50 42 Z" fill="#B91C1C" />
          <rect x="45" y="56" width="30" height="25" rx="3" fill="#FFF7ED" />
          <path d="M54 73 Q60 60 66 64 Q64 73 54 73 Z" fill="#EF4444" />
          <path d="M66 64 L69 61" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'santan':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#EAF7F0" />
          <ellipse cx="60" cy="96" rx="34" ry="7" fill="#BDD8CA" />
          <path d="M36 90 L60 28 L84 90 Z" fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M43 84 L60 40 L77 84 Z" fill="#FFFFFF" opacity="0.92" />
          <circle cx="60" cy="69" r="9" fill="#5C3A21" />
          <circle cx="60" cy="69" r="6" fill="#FFFFFF" />
          <circle cx="60" cy="69" r="3" fill="#DCFCE7" />
        </svg>
      );

    case 'garam':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#EDF5FA" />
          <ellipse cx="60" cy="96" rx="34" ry="7" fill="#C4D7E5" />
          <rect x="34" y="30" width="52" height="60" rx="8" fill="#0284C7" />
          <rect x="38" y="34" width="44" height="52" rx="5" fill="#F0F9FF" />
          <rect x="38" y="34" width="44" height="18" rx="4" fill="#0369A1" />
          <path d="M44 76 Q60 56 76 76 Z" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
          <circle cx="56" cy="69" r="1.5" fill="#7DD3FC" />
          <circle cx="63" cy="71" r="1.5" fill="#7DD3FC" />
        </svg>
      );

    case 'penyedap':
      return (
        <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label={alt}>
          <rect width="120" height="120" fill="#FFF8E6" />
          <ellipse cx="60" cy="96" rx="34" ry="7" fill="#E3D2AC" />
          <rect x="32" y="28" width="56" height="62" rx="7" fill="#F59E0B" />
          <rect x="36" y="32" width="48" height="54" rx="4" fill="#FEF3C7" />
          <rect x="36" y="32" width="48" height="18" rx="3" fill="#DC2626" />
          <path d="M44 64 Q60 52 76 64 L72 78 Q60 83 48 78 Z" fill="#D97706" />
          <ellipse cx="60" cy="64" rx="16" ry="5" fill="#FBBF24" />
        </svg>
      );
  }
};

export const IngredientVisual: React.FC<IngredientVisualProps> = ({
  name,
  img,
  categoryHint,
  className = 'w-full h-full object-cover',
}) => {
  const photoUrl = resolvePhotoUrl(name, img);
  if (photoUrl) {
    return (
      <SafeImage
        src={photoUrl}
        alt={name}
        className={className}
        categoryHint={categoryHint || name}
      />
    );
  }

  const svgKey = resolveSvgKey(name);
  if (svgKey) {
    return <SvgStudioVisual variant={svgKey} alt={name} />;
  }

  return (
    <SafeImage
      alt={name}
      className={className}
      categoryHint={categoryHint || name}
      fallbackLabel={name.slice(0, 10)}
    />
  );
};
