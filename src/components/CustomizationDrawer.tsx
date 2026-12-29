import { MoonStar, Sun } from 'lucide-react';
import { OUTFIT_PALETTES, type HairStyle, type TimeOfDay } from '../game/types';

interface CustomizationDrawerProps {
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  onChangePalette: (paletteId: string) => void;
  onChangeHairStyle: (style: HairStyle) => void;
  onChangeTimeOfDay: (timeOfDay: TimeOfDay) => void;
  footerNote?: string;
}

export function CustomizationDrawer({
  paletteId,
  hairStyle,
  timeOfDay,
  onChangePalette,
  onChangeHairStyle,
  onChangeTimeOfDay,
  footerNote,
}: CustomizationDrawerProps) {
  return (
    <aside className="fixed right-4 top-16 z-30 w-[272px] max-w-[calc(100vw-2rem)] rounded-xl border border-black/10 bg-[#FFFCF5]/97 p-4 text-[#24322A] shadow-lg sm:right-7 sm:top-[4.5rem]">
      <div>
        <p className="mb-2 text-xs font-semibold text-[#56635B]">Trang phục bé gái</p>
        <div className="grid grid-cols-2 gap-1.5">
          {OUTFIT_PALETTES.map((palette) => {
            const selected = paletteId === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => onChangePalette(palette.id)}
                className={`flex h-9 items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition ${
                  selected
                    ? 'border-[#24322A] bg-white text-[#24322A] shadow-xs'
                    : 'border-transparent bg-black/[0.04] text-[#455149] hover:bg-black/[0.08]'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: palette.swatch }}
                />
                <span className="truncate">{palette.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <hr className="my-3.5 border-black/[0.08]" />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="mb-1.5 text-xs font-semibold text-[#56635B]">Kiểu tóc</p>
          <div className="flex flex-col gap-1">
            {(
              [
                ['pigtails', 'Buộc 2 bên'],
                ['bob', 'Tóc bob'],
              ] as Array<[HairStyle, string]>
            ).map(([style, label]) => (
              <button
                key={style}
                type="button"
                onClick={() => onChangeHairStyle(style)}
                className={`h-8 whitespace-nowrap rounded-md px-2 text-xs font-medium transition ${
                  hairStyle === style
                    ? 'bg-[#24322A] text-[#FFFDF8]'
                    : 'bg-black/[0.05] text-[#24322A] hover:bg-black/[0.09]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold text-[#56635B]">Thời gian</p>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('day')}
              className={`inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-medium transition ${
                timeOfDay === 'day'
                  ? 'bg-[#24322A] text-[#FFFDF8]'
                  : 'bg-black/[0.05] text-[#24322A] hover:bg-black/[0.09]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Ban ngày</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('sunset')}
              className={`inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-medium transition ${
                timeOfDay === 'sunset'
                  ? 'bg-[#24322A] text-[#FFFDF8]'
                  : 'bg-black/[0.05] text-[#24322A] hover:bg-black/[0.09]'
              }`}
            >
              <MoonStar className="h-3.5 w-3.5" />
              <span>Hoàng hôn</span>
            </button>
          </div>
        </div>
      </div>

      {footerNote && (
        <>
          <hr className="my-3.5 border-black/[0.08]" />
          <p className="text-[11px] leading-relaxed text-[#56635B]">{footerNote}</p>
        </>
      )}
    </aside>
  );
}
