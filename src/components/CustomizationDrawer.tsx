import { MoonStar, Sun } from 'lucide-react';
import { OUTFIT_PALETTES, type HairStyle, type TimeOfDay, type UiTheme } from '../game/types';

interface CustomizationDrawerProps {
  uiTheme: UiTheme;
  paletteId: string;
  hairStyle: HairStyle;
  timeOfDay: TimeOfDay;
  onChangeUiTheme: (theme: UiTheme) => void;
  onChangePalette: (paletteId: string) => void;
  onChangeHairStyle: (style: HairStyle) => void;
  onChangeTimeOfDay: (timeOfDay: TimeOfDay) => void;
  footerNote?: string;
}

export function CustomizationDrawer({
  uiTheme,
  paletteId,
  hairStyle,
  timeOfDay,
  onChangeUiTheme,
  onChangePalette,
  onChangeHairStyle,
  onChangeTimeOfDay,
  footerNote,
}: CustomizationDrawerProps) {
  const isXianxia = uiTheme === 'xianxia';

  return (
    <aside
      className={`fixed right-4 top-16 z-30 w-[276px] max-w-[calc(100vw-2rem)] rounded-xl border p-4 shadow-lg sm:right-7 sm:top-[4.5rem] ${
        isXianxia
          ? 'border-[#C9A462]/50 bg-[#1D162B]/96 text-[#FAF2E6]'
          : 'border-black/10 bg-[#FFFCF5]/97 text-[#24322A]'
      }`}
    >
      <div>
        <p className={`mb-2 text-xs font-semibold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#56635B]'}`}>
          Giao diện
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              ['cute', 'Dễ thương'],
              ['xianxia', 'Tiên hiệp'],
            ] as Array<[UiTheme, string]>
          ).map(([id, label]) => {
            const selected = uiTheme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeUiTheme(id)}
                className={`h-8 whitespace-nowrap rounded-lg border text-xs font-semibold transition ${
                  selected
                    ? isXianxia
                      ? 'border-[#E3BC70] bg-[#B62E3A] text-[#FAF2E6]'
                      : 'border-[#3B251B] bg-[#3B251B] text-[#FFFDF8]'
                    : isXianxia
                      ? 'border-white/12 bg-white/5 text-[#DCD0DE] hover:bg-white/10'
                      : 'border-transparent bg-black/[0.04] text-[#455149] hover:bg-black/[0.08]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <hr className={`my-3.5 ${isXianxia ? 'border-[#C9A462]/20' : 'border-black/[0.08]'}`} />

      <div>
        <p className={`mb-2 text-xs font-semibold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#56635B]'}`}>
          {isXianxia ? 'Trang phục nhân vật' : 'Trang phục bé gái'}
        </p>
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
                    ? isXianxia
                      ? 'border-[#E3BC70] bg-[#2D2240] text-[#FAF2E6]'
                      : 'border-[#24322A] bg-white text-[#24322A] shadow-xs'
                    : isXianxia
                      ? 'border-transparent bg-white/5 text-[#DCD0DE] hover:bg-white/10'
                      : 'border-transparent bg-black/[0.04] text-[#455149] hover:bg-black/[0.08]'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20"
                  style={{ backgroundColor: palette.swatch }}
                />
                <span className="truncate">{palette.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <hr className={`my-3.5 ${isXianxia ? 'border-[#C9A462]/20' : 'border-black/[0.08]'}`} />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className={`mb-1.5 text-xs font-semibold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#56635B]'}`}>
            Kiểu tóc
          </p>
          <div className="flex flex-col gap-1">
            {(
              isXianxia
                ? ([
                    ['pigtails', 'Bản chuẩn'],
                    ['bob', 'Nhỏ gọn'],
                  ] as Array<[HairStyle, string]>)
                : ([
                    ['pigtails', 'Tóc bím'],
                    ['bob', 'Tóc ngắn'],
                  ] as Array<[HairStyle, string]>)
            ).map(([style, label]) => (
              <button
                key={style}
                type="button"
                onClick={() => onChangeHairStyle(style)}
                className={`h-8 whitespace-nowrap rounded-md px-2 text-xs font-medium transition ${
                  hairStyle === style
                    ? isXianxia
                      ? 'bg-[#B62E3A] text-[#FAF2E6]'
                      : 'bg-[#24322A] text-[#FFFDF8]'
                    : isXianxia
                      ? 'bg-white/5 text-[#E5D8E5] hover:bg-white/12'
                      : 'bg-black/[0.05] text-[#24322A] hover:bg-black/[0.09]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className={`mb-1.5 text-xs font-semibold ${isXianxia ? 'text-[#E8CFA0]' : 'text-[#56635B]'}`}>
            Thời gian
          </p>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onChangeTimeOfDay('day')}
              className={`inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2 text-xs font-medium transition ${
                timeOfDay === 'day'
                  ? isXianxia
                    ? 'bg-[#B62E3A] text-[#FAF2E6]'
                    : 'bg-[#24322A] text-[#FFFDF8]'
                  : isXianxia
                    ? 'bg-white/5 text-[#E5D8E5] hover:bg-white/12'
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
                  ? isXianxia
                    ? 'bg-[#B62E3A] text-[#FAF2E6]'
                    : 'bg-[#24322A] text-[#FFFDF8]'
                  : isXianxia
                    ? 'bg-white/5 text-[#E5D8E5] hover:bg-white/12'
                    : 'bg-black/[0.05] text-[#24322A] hover:bg-black/[0.09]'
              }`}
            >
              <MoonStar className="h-3.5 w-3.5" />
              <span>{isXianxia ? 'Đêm trăng' : 'Hoàng hôn'}</span>
            </button>
          </div>
        </div>
      </div>

      {footerNote && (
        <>
          <hr className={`my-3.5 ${isXianxia ? 'border-[#C9A462]/20' : 'border-black/[0.08]'}`} />
          <p className={`text-[11px] leading-relaxed ${isXianxia ? 'text-[#C9B7C9]' : 'text-[#56635B]'}`}>
            {footerNote}
          </p>
        </>
      )}
    </aside>
  );
}
